/**
 * Dragon Nine — Fluid Motion TV YouTube Content Scraper
 * 
 * Usage: node scraper/youtube-ingest.js --category=all --dry-run
 */

const fs = require('fs');
const path = require('path');
const { XMLParser } = require('fast-xml-parser');

// ── CONFIG ──────────────────────────────────────────────────────────
const CONFIG = {
  apiKey: process.env.YOUTUBE_API_KEY,
  rssFallback: true,
  outputDir: path.join(__dirname, '../data/scraped'),
  stateFile: path.join(__dirname, '../data/scraper-state.json'),

  targets: {
    nz_surf_bodyboard: {
      schedule: '0 */4 * * *',     // Every 4 hours
      channels: [
        { id: 'UCo_q6aOlvPH7M-j_XGWVgXg', name: 'WSL', priority: 'high' },
        { id: 'UCNglwUKwP7gY5xDQFwWmD', name: 'The Indi Show', priority: 'medium' },
      ],
      filterKeywords: ['new zealand', 'nz', 'aotearoa', 'bodyboard', 'surf', 'wsl'],
    },
    nz_extreme_outdoors: {
      schedule: '0 */6 * * *',     // Every 6 hours
      channels: [
        { id: 'UCOXXhG6f8', name: 'AB Camping', priority: 'high' },
        { id: 'UCx-Km_Kad', name: 'Chase the Wild NZ', priority: 'medium' },
        { id: 'UChZe4hfYK', name: 'C-WEST Camping', priority: 'medium' },
        { id: 'UCaITXcpch', name: 'Outdoor Adventures KZ', priority: 'medium' },
        { id: 'UCaPBQhw21', name: 'Snow Sports NZ', priority: 'medium' },
        { id: 'UC2IN915W1', name: 'NZ Alpine Team', priority: 'low' },
      ],
      filterKeywords: ['new zealand', 'nz', 'extreme', 'adventure', 'outdoor'],
    },
    underground_music: {
      schedule: '0 */3 * * *',     // Every 3 hours
      channels: [
        { id: 'PLuIRrQLWu9flmosn4T6hfkbDWYnYC8Rgs', name: 'Unearthed Sound NZ Hip Hop', type: 'playlist', priority: 'high' },
        { id: 'UCd9QF5DH7VcVJ', name: 'David Dallas', priority: 'high' },
        { id: 'UCMELODOWNZ', name: 'MELODOWNZ', priority: 'high' },
        { id: 'UCPOETIK', name: 'POETIK', priority: 'high' },
        { id: 'UCVoraDict', name: 'IndieAir', priority: 'medium' },
        { id: 'UCPRvJpnEZ', name: 'Indie Folk Central', priority: 'medium' },
        { id: 'UCS34YVeqt', name: 'Indie Nation', priority: 'medium' },
      ],
      filterKeywords: ['new zealand', 'nz', 'underground', 'indie', 'hip hop', 'rap'],
    },
  },
};

// ── RSS FALLBACK PARSER ─────────────────────────────────────────────
async function fetchRSS(channelId) {
  const url = `https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`;
  try {
    const res = await fetch(url);
    const xml = await res.text();
    const parser = new XMLParser({ ignoreAttributes: false });
    const data = parser.parse(xml);

    const entries = data.feed?.entry || [];
    const entryArray = Array.isArray(entries) ? entries : [entries];
    return entryArray.filter(Boolean).map(e => ({
      videoId: e['yt:videoId'],
      title: e.title,
      link: typeof e.link === 'object' ? e.link['@_href'] : e.link,
      published: e.published,
      updated: e.updated,
      thumbnail: e['media:group']?.['media:thumbnail']?.['@_url'],
      description: e['media:group']?.['media:description'],
      author: e.author?.name,
    }));
  } catch (err) {
    console.error(`RSS fetch failed for ${channelId}:`, err.message);
    return [];
  }
}

// ── API FETCHER ─────────────────────────────────────────────────────
async function fetchAPI(channelId, type = 'channel') {
  if (!CONFIG.apiKey) {
    console.warn('No YOUTUBE_API_KEY set, falling back to RSS');
    return fetchRSS(channelId);
  }

  let url;
  if (type === 'playlist') {
    url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${channelId}&maxResults=10&key=${CONFIG.apiKey}`;
  } else {
    const channelUrl = `https://www.googleapis.com/youtube/v3/channels?part=contentDetails&id=${channelId}&key=${CONFIG.apiKey}`;
    const chRes = await fetch(channelUrl);
    const chData = await chRes.json();
    const uploadsId = chData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
    if (!uploadsId) return fetchRSS(channelId);
    url = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${uploadsId}&maxResults=10&key=${CONFIG.apiKey}`;
  }

  try {
    const res = await fetch(url);
    const data = await res.json();
    return (data.items || []).map(item => ({
      videoId: item.snippet?.resourceId?.videoId || item.snippet?.playlistId,
      title: item.snippet?.title,
      published: item.snippet?.publishedAt,
      thumbnail: item.snippet?.thumbnails?.high?.url || item.snippet?.thumbnails?.default?.url,
      description: item.snippet?.description,
      author: item.snippet?.channelTitle,
    }));
  } catch (err) {
    console.error(`API fetch failed for ${channelId}:`, err.message);
    return fetchRSS(channelId);
  }
}

// ── CONTENT FILTER ──────────────────────────────────────────────────
function filterNZRelevant(items, keywords) {
  return items.filter(item => {
    const text = `${item.title || ''} ${item.description || ''}`.toLowerCase();
    return keywords.some(kw => text.includes(kw.toLowerCase()));
  });
}

// ── SCORE & RANK ────────────────────────────────────────────────────
function scoreContent(item) {
  let score = 0.5;

  const nzTerms = ['nz', 'new zealand', 'aotearoa', 'kiwi', 'auckland', 'wellington', 'christchurch', 'dunedin'];
  const text = `${item.title || ''} ${item.description || ''}`.toLowerCase();
  nzTerms.forEach(term => { if (text.includes(term)) score += 0.1; });

  const age = Date.now() - new Date(item.published || Date.now()).getTime();
  if (age < 24 * 60 * 60 * 1000) score += 0.15;
  else if (age < 7 * 24 * 60 * 60 * 1000) score += 0.1;

  if (age > 30 * 24 * 60 * 60 * 1000) score -= 0.2;

  return Math.min(Math.max(score, 0), 1);
}

// ── STATE MANAGEMENT ────────────────────────────────────────────────
function loadState() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG.stateFile, 'utf8'));
  } catch {
    return { lastRun: {}, seenIds: [] };
  }
}

function saveState(state) {
  fs.mkdirSync(path.dirname(CONFIG.stateFile), { recursive: true });
  fs.writeFileSync(CONFIG.stateFile, JSON.stringify(state, null, 2));
}

// ── MAIN INGEST ─────────────────────────────────────────────────────
async function ingestCategory(categoryKey, categoryConfig) {
  console.log(`\n🎯 Ingesting: ${categoryKey}`);
  const state = loadState();
  const allNew = [];

  for (const channel of categoryConfig.channels) {
    console.log(`  📡 ${channel.name} (${channel.type || 'channel'})`);

    const items = channel.type === 'playlist' 
      ? await fetchAPI(channel.id, 'playlist')
      : CONFIG.apiKey 
        ? await fetchAPI(channel.id) 
        : await fetchRSS(channel.id);

    const newItems = items.filter(i => i.videoId && !state.seenIds.includes(i.videoId));
    const relevant = filterNZRelevant(newItems, categoryConfig.filterKeywords);

    const scored = relevant.map(item => ({
      ...item,
      score: scoreContent(item),
      category: categoryKey,
      source: channel.name,
      priority: channel.priority,
      ingestedAt: new Date().toISOString(),
    }));

    allNew.push(...scored);
    state.seenIds.push(...newItems.map(i => i.videoId));

    console.log(`    ✓ ${items.length} fetched, ${newItems.length} new, ${relevant.length} NZ-relevant`);
  }

  state.lastRun[categoryKey] = new Date().toISOString();
  saveState(state);

  return allNew.sort((a, b) => b.score - a.score);
}

// ── OUTPUT & SYNDICATION ────────────────────────────────────────────
function writeBatch(items, category) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const file = path.join(CONFIG.outputDir, `${category}_${ts}.json`);
  fs.mkdirSync(CONFIG.outputDir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(items, null, 2));
  console.log(`  💾 Written: ${file} (${items.length} items)`);
  return file;
}

function generateBroadcastManifest(items) {
  const autoPublish = items.filter(i => i.score >= 0.85);
  const manualReview = items.filter(i => i.score >= 0.60 && i.score < 0.85);
  const rejected = items.filter(i => i.score < 0.60);

  return {
    generatedAt: new Date().toISOString(),
    total: items.length,
    autoPublish: autoPublish.length,
    manualReview: manualReview.length,
    rejected: rejected.length,
    bySatellite: {
      club: items.filter(i => /music|hiphop|indie|rap/.test(i.category)).map(i => i.videoId),
      shop: items.filter(i => /surf|bodyboard|camping|outdoor|event/.test(i.category)).map(i => i.videoId),
      holiday_park: items.filter(i => /surf|bodyboard|camping|outdoor/.test(i.category)).map(i => i.videoId),
      port_wharf: items.filter(i => /local|community/.test(i.title)).map(i => i.videoId),
    },
    items: items,
  };
}

// ── CLI ─────────────────────────────────────────────────────────────
async function main() {
  const args = process.argv.slice(2);
  const category = args.find(a => a.startsWith('--category='))?.split('=')[1] || 'all';
  const dryRun = args.includes('--dry-run');

  console.log('╔══════════════════════════════════════════════════════════════╗');
  console.log('║  Dragon Nine — Fluid Motion TV Content Scraper               ║');
  console.log('║  D9 Temporal: ' + new Date().toISOString() + '                    ║');
  console.log('╚══════════════════════════════════════════════════════════════╝');

  const categories = category === 'all' 
    ? Object.keys(CONFIG.targets) 
    : [category];

  let allItems = [];

  for (const cat of categories) {
    if (!CONFIG.targets[cat]) {
      console.error(`Unknown category: ${cat}`);
      continue;
    }
    const items = await ingestCategory(cat, CONFIG.targets[cat]);
    allItems.push(...items);
    if (!dryRun && items.length > 0) {
      writeBatch(items, cat);
    }
  }

  if (allItems.length > 0) {
    const manifest = generateBroadcastManifest(allItems);
    const manifestFile = path.join(CONFIG.outputDir, `broadcast_manifest_${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    fs.mkdirSync(CONFIG.outputDir, { recursive: true });
    fs.writeFileSync(manifestFile, JSON.stringify(manifest, null, 2));

    console.log(`\n📋 Broadcast Manifest:`);
    console.log(`   Auto-publish: ${manifest.autoPublish}`);
    console.log(`   Manual review: ${manifest.manualReview}`);
    console.log(`   Rejected: ${manifest.rejected}`);
    console.log(`   Syndication → Club: ${manifest.bySatellite.club.length}, Shop: ${manifest.bySatellite.shop.length}, Holiday Park: ${manifest.bySatellite.holiday_park.length}`);
    console.log(`   💾 ${manifestFile}`);
  } else {
    console.log('\n📭 No new content found.');
  }

  console.log('\n✅ Scrape complete.');
}

main().catch(console.error);
