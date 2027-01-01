/* Headless: on Santé the real Class 4 body follows micro(Z0(τ)) − micro(Z0(T0)). */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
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
await page.waitForFunction(() => window.__C4LIVE && window.__C4LIVE.sys === 'health' && window.__C4LIVE.pos, { timeout: 90000 });

async function at(tau) {
  await page.evaluate((t) => {
    const scrub = document.getElementById('scrub');
    scrub.value = String(Math.round(t * 1000));
    scrub.dispatchEvent(new Event('input', { bubbles: true }));
  }, tau);
  await page.waitForFunction((t) => window.__C4LIVE && Math.abs(window.__C4LIVE.tau - t) < 0.02, { timeout: 5000 }, tau);
  await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.evaluate(() => {
    const live = window.__C4LIVE;
    const p = live.pos;
    const d = Math.hypot(p[0], p[1], p[2]);
    return {
      tau: live.tau,
      pos: p,
      dist: +d.toFixed(5),
      place: live.place,
      standIn: live.standIn,
      copies: live.ghost ? live.ghost.copies : null,
      n: live.ghost ? live.ghost.n : null,
      len: live.ghost ? live.ghost.len : null,
      mode: live.ghost ? live.ghost.mode : null,
      lenMin: live.ghost ? live.ghost.lenMin : null,
      lenMax: live.ghost ? live.ghost.lenMax : null,
      ref: window.__UM_C4ORBIT && window.__UM_C4ORBIT.ref,
      k: window.__UM_C4ORBIT && window.__UM_C4ORBIT.k
    };
  });
}

const samples = [];
for (const t of [0, 0.25, 0.5, 0.75, 1]) samples.push(await at(t));
/* v22.22 (Grok, 31 Dec 2026: /opt/cursor/artifacts cannot be created on his machine, the test failed on main too; Éric, 31 Dec 2026, 19:46: « Complete task b4 push »):
   the screenshot goes to UM_ARTIFACTS if set, else to a folder in the system temp dir, created here. It is only a picture; no check reads it. */
const artDir = process.env.UM_ARTIFACTS || path.join(os.tmpdir(), 'um-artifacts');
fs.mkdirSync(artDir, { recursive: true });
await page.screenshot({ path: path.join(artDir, 'c4-orbit-sante.png') });
await browser.close();
server.close();
const report = { samples, errors };
console.log(JSON.stringify(report, null, 2));
const by = Object.fromEntries(samples.map(s => [s.tau < 0.01 ? 0 : s.tau, s]));
const start = samples[0];
const mid = samples[2];
const end = samples[4];
const away = samples.slice(1).every(s => s.dist > 0.02);
const ok = !errors.length
  && start.dist < 0.002
  && away
  && mid.dist > 0.02
  && end.dist > 0.02
  && samples.every(s => s.standIn === 0 && s.ref === 't0' && s.place.indexOf('micro(Z0') > 0)
  && end.copies === 5
  && end.n === 5
  && end.mode === 'live' && end.len > 0 && end.len <= 1 + 1e-9 && end.lenMin > 0 && end.lenMax > end.lenMin; /* proposed (Éric, voice, 31 Dec 2026, 1 h 35 – 2 h 14): living ghosts for the central object, length set by the ghost volume between min and max; replaces the fixed 22.5 % kept on 27 Dec 2026 (v22.14) */
if (!ok) process.exit(1);
console.log('class 4 orbit checks passed');
