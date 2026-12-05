// Polls community ADS-B feeds for AF080 (Paris to San Francisco, 5 December 2026)
// and folds the sighting into a small status file for btrbot.com/beibi/.
// Usage: node beibi-poll.mjs <previous.json> <output.json>
// Writes nothing when outside the flight window or when no feed answered.
import { readFileSync, writeFileSync } from 'node:fs';

const MIN = 60000, HOUR = 3600000;
const DEP0 = Date.UTC(2026, 11, 5, 9, 10), ARR0 = Date.UTC(2026, 11, 5, 20, 3);
const CDG = [49.0097, 2.5479], SFO = [37.6213, -122.3790], CALLS = ['AFR080', 'AFR80'];
const APIS = [
  'https://api.adsb.lol/v2/callsign/',
  'https://api.airplanes.live/v2/callsign/',
  'https://opendata.adsb.fi/api/v2/callsign/',
];

const rad = (x) => (x * Math.PI) / 180;
const km = (p, q) => {
  const a = Math.sin(rad(q[0] - p[0]) / 2) ** 2 + Math.cos(rad(p[0])) * Math.cos(rad(q[0])) * Math.sin(rad(q[1] - p[1]) / 2) ** 2;
  return 2 * Math.asin(Math.sqrt(a)) * 6371;
};
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

// Same logic as observe() in beibi/app.js.
function observe(prev, ac, now) {
  prev = prev || {};
  const s = {
    checkedAt: now, seen: false, onGround: prev.onGround == null ? null : prev.onGround,
    lat: num(prev.lat), lon: num(prev.lon), alt: num(prev.alt), gs: num(prev.gs), posAt: num(prev.posAt),
    tookOffAt: num(prev.tookOffAt), landedAt: num(prev.landedAt),
  };
  if (!ac || num(ac.lat) === null || num(ac.lon) === null) return s;
  const posAt = now - Math.round((num(ac.seen_pos) || 0) * 1000);
  if (s.posAt && posAt < s.posAt) return s;
  const gs = num(ac.gs);
  const ground = ac.alt_baro === 'ground' || (gs !== null && gs < 80 && !(num(ac.alt_baro) > 3000));
  Object.assign(s, { seen: true, onGround: ground, lat: ac.lat, lon: ac.lon, alt: ground ? 0 : num(ac.alt_baro), gs, posAt });
  const p = [ac.lat, ac.lon];
  if (!ground && !s.tookOffAt && posAt > DEP0 - 30 * MIN) s.tookOffAt = Math.max(DEP0 - 30 * MIN, Math.round(posAt - (km(CDG, p) / 800) * HOUR));
  if (ground && s.tookOffAt && !s.landedAt && km(p, SFO) < 25) s.landedAt = posAt;
  return s;
}

async function find() {
  let answered = false;
  for (const api of APIS) {
    for (const call of CALLS) {
      try {
        const r = await fetch(api + call, { headers: { 'User-Agent': 'beibi-tracker (btrbot.com/beibi)' }, signal: AbortSignal.timeout(8000) });
        if (!r.ok) { console.log(api + call, 'HTTP', r.status); continue; }
        const j = await r.json();
        answered = true;
        const ac = (j.ac || j.aircraft || []).find((a) => CALLS.includes(String(a.flight || '').trim()) && num(a.lat) !== null);
        console.log(api + call, ac ? 'found' : 'not in range');
        if (ac) return { answered, ac, source: new URL(api).hostname };
      } catch (e) {
        console.log(api + call, 'failed:', e.message);
      }
      await new Promise((res) => setTimeout(res, 1100)); // feeds allow about one request a second
    }
  }
  return { answered, ac: null, source: null };
}

const [prevPath, outPath] = process.argv.slice(2);
const now = Date.now();
let prev = {};
try { prev = JSON.parse(readFileSync(prevPath, 'utf8')); } catch {}

if (now < DEP0 - 4 * HOUR || now > ARR0 + 12 * HOUR || (prev.landedAt && now - prev.landedAt > HOUR)) {
  console.log('Outside the flight window, nothing to do.');
} else {
  const { answered, ac, source } = await find();
  if (!answered) {
    console.log('No feed answered, keeping the previous status.');
  } else {
    const s = observe(prev, ac, now);
    s.source = ac ? source : prev.source || null;
    s.flight = 'AF080';
    writeFileSync(outPath, JSON.stringify(s, null, 1) + '\n');
    console.log(JSON.stringify(s));
  }
}
