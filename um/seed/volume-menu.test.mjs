/* Headless, v21.41: as v21.30, but the selection's volume (−/+) is on the Variations bar, not the top selector. Was v21.30: ONE volume + selector (Classe 1, Classe 2, Fantôme, Sélection, Tout) on the top bar; was v21.27: three volumes (Classe 1, Classe 2, Fantôme), the selection strip with its own volume and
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
await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('um.myClass2.v1')) localStorage.setItem('um.myClass2.v1', JSON.stringify([{ id: 't1', name: 'Ma création', parts: [{ kind: 2, idx: 0 }] }])); } catch (e) {} });
await page.goto(base + '/um/#/sante', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('#um-varbar', { timeout: 20000 });
await page.waitForFunction(() => window.__umProbe && document.querySelector('#um-u-c2 [data-c2]'), { timeout: 20000 });

function census() {
  const p = __umProbe();
  const vis2 = p.visible.filter(v => v.kind === 2).map(v => v.idx);
  const vis1 = new Set(p.visible.filter(v => v.kind === 1).map(v => v.idx));
  const row = [...document.querySelectorAll('#um-u-c2 [data-c2]')].map(b => +b.dataset.c2);
  const nest = [...document.querySelectorAll('#um-u-c2 .um-u-nest [data-c1]')].map(b => +b.dataset.c1);
  const bar = ['volMinus', 'volPlus', 'vol', 'volNum'].every(id => !!document.getElementById(id)) && [...document.querySelectorAll('#volSel [data-vt]')].map(b => b.dataset.vt).join(',') === 'c1,c2,ghost,sel,all';
  const gone = ['volC1Minus', 'volC2Minus', 'gvolMinus', 'gvol', 'selGhMinus'].every(id => !document.getElementById(id)) && !document.querySelector('#um-agg .um-gset, #um-agg input[type=range], #um-varbar input[type=range]');
  const selBtn = document.querySelector('#volSel [data-vt=sel]');
  return {
    vis2, row, nest, nestVisible: nest.every(i => vis1.has(i)), bar, gone,
    selChipHidden: !!selBtn && selBtn.hidden,
    aggC2Rows: document.querySelectorAll('#um-agg [data-agg^="2:"]').length,
    loose: !!document.querySelector('#um-agg .um-loose'),
    strip: !document.getElementById('selStrip').hidden,
    chips: document.querySelectorAll('#selChips .selchip').length,
    obs: window.__umObservedC2 ? __umObservedC2() : null,
    sel: window.__umSelObs ? __umSelObs() : null
  };
}
async function target(list) {
  await page.evaluate(want => {
    const btns = [...document.querySelectorAll('#volSel [data-vt]')];
    want.forEach(k => { const b = btns.find(x => x.dataset.vt === k); if (b.getAttribute('aria-pressed') !== 'true') b.click(); });
    btns.forEach(b => { if (want.indexOf(b.dataset.vt) < 0 && b.getAttribute('aria-pressed') === 'true') b.click(); });
  }, list);
}
const before = await page.evaluate(census);
await page.click('#um-u-c2 [data-c2]');
/* v21.53 (Éric, voice, 8 Dec 2026, 22 h 08): the name selects the whole group without unrolling it; the round ▸ beside it unrolls. */
await page.waitForFunction(() => window.__umObservedC2 && __umObservedC2() != null && !document.querySelector('#um-u-c2 .um-u-nest'), { timeout: 5000 });
await page.click('#um-u-c2 > .um-pick > .um-unroll');
await page.waitForFunction(() => window.__umObservedC2 && __umObservedC2() != null && document.querySelector('#um-u-c2 .um-u-nest'), { timeout: 5000 });
const one = await page.evaluate(census);
await page.evaluate(() => { const b = document.querySelectorAll('#um-u-c2 > .um-pick > .um-sel')[1]; b.click(); });
await page.waitForFunction(() => window.__umSelObs && __umSelObs().c2.length === 2 && !document.getElementById('selStrip').hidden, { timeout: 5000 });
const two = await page.evaluate(census);
/* v21.31: ghost state on every pickable item and on the selection (same states as Agrégats). */
const ghState = (kind, idx) => page.evaluate((k, i) => window.__umAgg.of(k, i), kind, idx);
const firstKey = await page.$eval('#um-u-c2 > .um-pick > .um-gh', b => b.dataset.gh);
const firstIdx = +firstKey.slice(2);
await page.click('#um-u-c2 > .um-pick > .um-gh');
const gItem1 = { st: await ghState(2, firstIdx), pressed: await page.$eval('#um-u-c2 > .um-pick > .um-gh', b => b.getAttribute('aria-pressed')) };
await page.click('#um-u-c2 > .um-pick > .um-gh');
const gItem2 = { st: await ghState(2, firstIdx), pressed: await page.$eval('#um-u-c2 > .um-pick > .um-gh', b => b.getAttribute('aria-pressed')) };
const member = await page.$('#um-u-c2 .um-u-nest .um-gh');
let gMember = { present: !!member };
if (member) {
  const mk = await member.evaluate(b => b.dataset.gh), mi = +mk.slice(2);
  await member.click();
  gMember.on = await ghState(1, mi);
  await page.click('#um-u-c2 .um-u-nest .um-gh[data-gh="' + mk + '"]');
  gMember.off = await ghState(1, mi);
}
const mineState = async () => page.evaluate(() => ({ st: __umAggState.get('mine:t1'), pressed: document.querySelector('#um-u-mine .gh').getAttribute('aria-pressed') }));
await page.click('#um-u-mine .gh');
const gMine1 = await mineState();
await page.click('#um-u-mine .gh');
const gMine2 = await mineState();
await page.click('#selGhostBtn');
const gSel1 = await page.evaluate(() => ({ states: __umSelObs().c2.map(i => __umAgg.of(2, i)), pressed: document.getElementById('selGhostBtn').getAttribute('aria-pressed') }));
await page.click('#selGhostBtn');
const gSel2 = await page.evaluate(() => ({ states: __umSelObs().c2.map(i => __umAgg.of(2, i)), pressed: document.getElementById('selGhostBtn').getAttribute('aria-pressed') }));
/* v21.41 (Éric, voice, 4 Dec 2026, 22 h 32): the top bar holds the system only; the selection's volume sits on the Variations bar, in the selection strip. */
const selChipShown = await page.evaluate(() => { const s = document.getElementById('selStrip'); return !!s && s.parentNode.id === 'um-varbar' && !s.hidden && !!document.getElementById('selVolPlus') && getComputedStyle(document.querySelector('#volSel [data-vt=sel]')).display === 'none'; });
/* v21.53 (Éric, voice, 8 Dec 2026, 22 h 08 – 22 h 12): the selection's volume no longer sizes (erases) the selection; − lowers the
   intensity of everything not selected. Up to v21.52 this clicked + twice and checked the selection grew × 1.5625. */
for (let k = 0; k < 2; k++) await page.click('#selVolMinus');
const sized = await page.evaluate(() => {
  const s = __umSelObs(), p = __umProbe();
  const other = p.visible.filter(v => v.kind === 2).map(v => v.idx).find(i => s.c2.indexOf(i) < 0);
  return { vol: s.vol, a: __umObjScale(2, s.c2[0]), b: __umObjScale(2, s.c2[1]), other: other == null ? null : __umObjScale(2, other), rest: __umRestI() };
});
await page.click('#selReset');
const reset = await page.evaluate(() => { const s = __umSelObs(); return { vol: s.vol, ghost: s.ghost, a: __umObjScale(2, s.c2[0]), rest: __umRestI() }; });
await target(['c2']);
await page.click('#volPlus');
const bar = await page.evaluate(() => ({ c2: window.__umVol.c2, f: document.getElementById('volScopeFactor').textContent, all: window.__umVol.all }));
await target(['all']);
fs.mkdirSync('/opt/cursor/artifacts', { recursive: true });
await page.screenshot({ path: '/opt/cursor/artifacts/volume-menu-sante.png' });
await browser.close();
server.close();
const report = { before, one, two, gItem1, gItem2, gMember, gMine1, gMine2, gSel1, gSel2, selChipShown, sized, reset, bar, errors };
console.log(JSON.stringify(report, null, 2));
const near = (a, b) => Math.abs(a - b) < 0.02;
const ok = !errors.length
  && before.bar && before.gone && before.selChipHidden
  && before.aggC2Rows === 0 && !before.loose
  && before.row.join(',') === before.vis2.join(',')
  && !before.strip
  && one.obs === one.row[0] && one.nest.length > 0 && one.nestVisible
  && two.strip && two.chips === 2 && selChipShown
  && gItem1.st === 'ghost' && gItem1.pressed === 'true' && gItem2.st === 'on' && gItem2.pressed === 'false'
  && gMine1.st === 'ghost' && gMine1.pressed === 'true' && gMine2.st === 'on' && gMine2.pressed === 'false'
  && gMember.present && gMember.on === 'ghost' && gMember.off === 'on'
  && gSel1.states.length === 2 && gSel1.states.every(x => x === 'ghost') && gSel1.pressed === 'true'
  && gSel2.states.every(x => x === 'on') && gSel2.pressed === 'false'
  && near(sized.vol, 1) && near(sized.a, 1) && near(sized.b, 1) && (sized.other == null || near(sized.other, 1)) && near(sized.rest, 0.64)
  && near(reset.vol, 1) && near(reset.ghost, 1) && near(reset.a, 1) && near(reset.rest, 1)
  && near(bar.c2, 1.25) && bar.f === '×1.25' && near(bar.all, 1);
if (!ok) process.exit(1);
console.log('volume menu checks passed');
