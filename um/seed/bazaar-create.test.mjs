/* Headless: Create mode asks at least two questions, then builds inside the scene. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

function loadPuppeteer() {
  const candidates = [process.env.PUPPETEER_CORE, '/tmp/chrome-driver/package.json'].filter(Boolean);
  for (const pkg of candidates) {
    if (!fs.existsSync(pkg)) continue;
    try { return createRequire(pkg)('puppeteer-core'); } catch (e) {}
  }
  return createRequire(import.meta.url)('puppeteer-core');
}
const puppeteer = loadPuppeteer();
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const c of ['/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/usr/bin/chromium']) {
    if (fs.existsSync(c)) return c;
  }
  return execSync('command -v google-chrome || command -v chromium', { encoding: 'utf8' }).trim().split('\n')[0];
}
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.csv': 'text/csv', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(root, rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end('no'); return; }
  res.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream');
  res.setHeader('access-control-allow-origin', '*');
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e.message || e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const shotDir = process.env.UM_SHOT_DIR || '/opt/cursor/artifacts';
fs.mkdirSync(shotDir, { recursive: true });

const csv = 'city,region,pop_a,pop_b,colour\nMontreal,East,100,120,blue\nToronto,East,200,210,red\nVancouver,West,80,90,green\n';
await page.goto(base + '/um/?bridget=1#/world', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => {
  const el = document.getElementById('um-bridget-caption');
  return el && /Knowledge bank connected/.test(el.textContent || '');
}, { timeout: 30000 });
const bankLine = await page.$eval('#um-bridget-caption', el => el.textContent);
const creer = await page.$eval('#um-creer', el => (el.textContent || '').replace(/\s+/g, ' ').trim());

async function say(text) {
  return page.evaluate(async (t) => {
    const r = await window.BridgetDemo.ask(t, { scene: true });
    const st = window.UM_BAZAAR.state;
    return {
      said: (r && r.said) || '',
      phase: st.phase,
      transcript: st.transcript.map(x => x.role + ': ' + x.text)
    };
  }, text);
}

const first = await page.evaluate((body) => {
  const said = window.UM_BAZAAR.ingest(body, { source: 'script.csv', name: 'Harbour' });
  if (window.UM_BAZAAR_SAY) window.UM_BAZAAR_SAY(said);
  return said;
}, csv);
const q2 = await say('group by region');
const q3 = await say('T0 pop_a and T1 pop_b');
const colour = await say('skip');
const plan = await say('none');
const built = await say('yes');
const scene = await page.evaluate(() => {
  const id = document.getElementById('sys').value;
  const lib = (typeof LIB !== 'undefined' && LIB) || window.LIB || [];
  const rec = lib.filter(s => s && s.id === id)[0];
  const agg = window.__umAggregates ? __umAggregates() : { c1Items: [], c2: [] };
  const labels = [...document.querySelectorAll('#um-universes [data-universe]')].map(b => b.textContent.trim());
  return {
    id: id,
    rows: rec && rec.data && rec.data.t ? rec.data.t.length : 0,
    groups: rec && rec.data && rec.data.c2 ? rec.data.c2.map(c => c.name) : [],
    liveRows: (agg.c1Items || []).length,
    liveGroups: (agg.c2 || []).map(c => c.name),
    labels: labels,
    caption: (document.getElementById('um-bridget-caption') || {}).textContent || ''
  };
});
await page.screenshot({ path: path.join(shotDir, 'bazaar-scripted.png') });

const pubPage = await browser.newPage();
pubPage.on('pageerror', e => errors.push('pub ' + String(e.message || e)));
pubPage.on('console', m => { if (m.type() === 'error') errors.push('pub ' + m.text()); });
await pubPage.goto(base + '/um/?bridget=1#/world', { waitUntil: 'domcontentloaded', timeout: 120000 });
await pubPage.waitForFunction(() => {
  const el = document.getElementById('um-bridget-caption');
  return el && /Knowledge bank connected/.test(el.textContent || '');
}, { timeout: 30000 });
const pubUrl = 'https://raw.githubusercontent.com/plotly/datasets/master/2014_usa_states.csv';
const pub = await pubPage.evaluate(async (url) => {
  const r = await window.BridgetDemo.ask('build an environment from this file ' + url, { scene: true });
  const st = window.UM_BAZAAR.state;
  return {
    said: (r && r.said) || '',
    rows: st.table ? st.table.rows.length : 0,
    headers: st.table ? st.table.headers : [],
    phase: st.phase
  };
}, pubUrl);
await pubPage.screenshot({ path: path.join(shotDir, 'bazaar-public.png') });

await browser.close();
server.close();
const transcript = [first, q2.said, q3.said, plan.said, built.said];
const report = { bankLine, creer, transcript, scene, pub, errors };
fs.writeFileSync(path.join(shotDir, 'bazaar-transcript.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
const asked = transcript.filter(t => /Which column/.test(t));
const ok = !errors.length
  && /Knowledge bank connected — v21\.25/.test(bankLine)
  && /En construction/.test(creer)
  && asked.length >= 2
  && /Plan\./.test(plan.said)
  && scene.id === 'bazaar-harbour'
  && scene.rows === 3
  && scene.liveRows === 3
  && scene.groups.join('|') === 'East|West'
  && scene.liveGroups.join('|') === 'East|West'
  && scene.labels.indexOf('Harbour') >= 0
  && pub.rows > 10
  && pub.headers.indexOf('State') >= 0
  && /Which column/.test(pub.said);
if (!ok) process.exit(1);
console.log('bazaar create checks passed');
