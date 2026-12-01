/* Headless, v21.27: three volumes on the top bar (Classe 1, Classe 2, Fantôme), the selection strip with its own volume and
   ghost, the Class 2 row that lists only what the scene shows and opens its visible members, ghost volumes still grouped. */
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
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  let rel = decodeURIComponent(url.pathname);
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.join(root, rel);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end('no'); return; }
  res.setHeader('content-type', types[path.extname(file)] || 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await puppeteer.launch({ executablePath: chromePath(), headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', e => errors.push(String(e.message || e)));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await page.setViewport({ width: 1280, height: 800 });
await page.goto(base + '/um/#/sante', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('#um-agg .um-gset', { timeout: 20000 });
await page.waitForFunction(() => window.__umProbe && document.querySelector('#um-u-c2 [data-c2]'), { timeout: 20000 });

function census() {
  const group = document.querySelector('#um-agg .um-gset');
  const title = group ? group.querySelector('.um-u-h').textContent : '';
  const sliders = [1, 2, 4].map(k => { const el = document.getElementById('um-gvol' + k); return el ? el.value : null; });
  const p = __umProbe();
  const vis2 = p.visible.filter(v => v.kind === 2).map(v => v.idx);
  const vis1 = new Set(p.visible.filter(v => v.kind === 1).map(v => v.idx));
  const row = [...document.querySelectorAll('#um-u-c2 [data-c2]')].map(b => +b.dataset.c2);
  const nest = [...document.querySelectorAll('#um-u-c2 .um-u-nest [data-c1]')].map(b => +b.dataset.c1);
  const bar = ['volC1Minus', 'volC1Plus', 'volC2Minus', 'volC2Plus', 'gvolMinus', 'gvolPlus', 'volNum'].every(id => !!document.getElementById(id));
  return {
    title, sliders, vis2, row, nest, nestVisible: nest.every(i => vis1.has(i)), bar,
    aggC2Rows: document.querySelectorAll('#um-agg [data-agg^="2:"]').length,
    loose: !!document.querySelector('#um-agg .um-loose'),
    strip: !document.getElementById('selStrip').hidden,
    chips: document.querySelectorAll('#selChips .selchip').length,
    obs: window.__umObservedC2 ? __umObservedC2() : null,
    sel: window.__umSelObs ? __umSelObs() : null
  };
}
const before = await page.evaluate(census);
await page.click('#um-u-c2 [data-c2]');
await page.waitForFunction(() => window.__umObservedC2 && __umObservedC2() != null && document.querySelector('#um-u-c2 .um-u-nest'), { timeout: 5000 });
const one = await page.evaluate(census);
await page.evaluate(() => { const b = document.querySelectorAll('#um-u-c2 > .um-pick > .um-sel')[1]; b.click(); });
await page.waitForFunction(() => window.__umSelObs && __umSelObs().c2.length === 2 && !document.getElementById('selStrip').hidden, { timeout: 5000 });
const two = await page.evaluate(census);
for (let k = 0; k < 2; k++) await page.click('#selVolPlus');
const sized = await page.evaluate(() => {
  const s = __umSelObs(), p = __umProbe();
  const other = p.visible.filter(v => v.kind === 2).map(v => v.idx).find(i => s.c2.indexOf(i) < 0);
  return { vol: s.vol, a: __umObjScale(2, s.c2[0]), b: __umObjScale(2, s.c2[1]), other: other == null ? null : __umObjScale(2, other) };
});
await page.click('#selReset');
const reset = await page.evaluate(() => { const s = __umSelObs(); return { vol: s.vol, ghost: s.ghost, a: __umObjScale(2, s.c2[0]) }; });
await page.click('#volC2Plus');
const bar = await page.evaluate(() => ({ c2: window.__umVol.c2, f: document.getElementById('volC2F').textContent }));
await page.$eval('#um-gvol1', el => { el.value = '100'; el.dispatchEvent(new Event('change', { bubbles: true })); });
await page.$eval('#um-gvol2', el => { el.value = '-100'; el.dispatchEvent(new Event('change', { bubbles: true })); });
const vols = await page.evaluate(() => {
  const g = window.__umGhostClass.get();
  return { v1: g.vol[1], v2: g.vol[2], v4: g.vol[4], all: window.__umVol && window.__umVol.all };
});
fs.mkdirSync('/opt/cursor/artifacts', { recursive: true });
await page.screenshot({ path: '/opt/cursor/artifacts/volume-menu-sante.png' });
await browser.close();
server.close();
const report = { before, one, two, sized, reset, bar, vols, errors };
console.log(JSON.stringify(report, null, 2));
const near = (a, b) => Math.abs(a - b) < 0.02;
const ok = !errors.length
  && before.title === 'Volume des fantômes'
  && before.sliders.join(',') === '0,0,0'
  && before.bar
  && before.aggC2Rows === 0 && !before.loose
  && before.row.join(',') === before.vis2.join(',')
  && !before.strip
  && one.obs === one.row[0] && one.nest.length > 0 && one.nestVisible
  && two.strip && two.chips === 2
  && near(sized.vol, 1.5625) && near(sized.a, 1.5625) && near(sized.b, 1.5625) && (sized.other == null || near(sized.other, 1))
  && near(reset.vol, 1) && near(reset.ghost, 1) && near(reset.a, 1)
  && near(bar.c2, 1.25) && bar.f === '×1.25'
  && Math.abs(vols.v1 - 2) < 0.05
  && Math.abs(vols.v2 - 0.5) < 0.05
  && Math.abs(vols.v4 - 1) < 0.05
  && Math.abs(vols.all - 1) < 0.05;
if (!ok) process.exit(1);
console.log('volume menu checks passed');
