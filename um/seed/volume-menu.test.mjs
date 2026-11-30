/* Headless: Volume sits on the selected Class 2 and on Class 1. Ghost volumes are grouped. */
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
await page.waitForSelector('#um-agg .um-c2-exp', { timeout: 20000 });
await page.waitForSelector('#vol-scope-c2', { timeout: 10000 });

function census() {
  const group = document.querySelector('#um-agg .um-gset');
  const title = group ? group.querySelector('.um-u-h').textContent : '';
  const sliders = [1, 2, 4].map(k => {
    const el = document.getElementById('um-gvol' + k);
    return el ? el.value : null;
  });
  const rows = [...document.querySelectorAll('#um-agg .um-row')].map(row => {
    const key = (row.querySelector('[data-agg]') || {}).dataset;
    return { key: key && key.agg, ov: !!row.querySelector('[data-vol="ov"]'), gv: !!row.querySelector('[data-vol="gv"]') };
  });
  return { title, sliders, rows, obs: window.__umObservedC2 ? __umObservedC2() : null, scopes: !!document.getElementById('vol-scope-c1') && !!document.getElementById('vol-scope-c2') };
}
const before = await page.evaluate(census);
await page.click('#um-agg .um-c2-exp');
await page.waitForFunction(() => window.__umObservedC2 && __umObservedC2() != null, { timeout: 5000 });
const one = await page.evaluate(census);
await page.evaluate(() => {
  const buttons = [...document.querySelectorAll('#um-agg .um-c2-exp')];
  const other = buttons.find(b => b.getAttribute('aria-expanded') !== 'true') || buttons[1];
  other.click();
});
await page.waitForFunction((prev) => window.__umObservedC2 && __umObservedC2() !== prev, { timeout: 5000 }, one.obs);
const two = await page.evaluate(census);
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
function c2ov(rep) {
  return rep.rows.filter(r => r.key && r.key.indexOf('2:') === 0).map(r => r.ov);
}
function c1ov(rep) {
  return rep.rows.filter(r => r.key && r.key.indexOf('1:') === 0);
}
const report = { before, one, two, vols, errors };
console.log(JSON.stringify(report, null, 2));
const oneC2 = c2ov(one);
const twoC2 = c2ov(two);
const ok = !errors.length
  && before.title === 'Volume des fantômes'
  && before.sliders.join(',') === '0,0,0'
  && before.scopes
  && oneC2.filter(Boolean).length === 1
  && twoC2.filter(Boolean).length === 1
  && c1ov(one).length > 0
  && c1ov(one).every(r => r.ov && r.gv)
  && Math.abs(vols.v1 - 2) < 0.05
  && Math.abs(vols.v2 - 0.5) < 0.05
  && Math.abs(vols.v4 - 1) < 0.05
  && Math.abs(vols.all - 1) < 0.05;
if (!ok) process.exit(1);
console.log('volume menu checks passed');
