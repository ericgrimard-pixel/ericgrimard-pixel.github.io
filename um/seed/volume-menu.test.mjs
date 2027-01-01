/* Headless, v22.18c (Claude, 29 déc. 2026) : réécrit par les chemins d'aujourd'hui, même but — chaque écart porte l'ordre daté d'Éric.
   v21.82 : la liste de Classe 2 s'ouvre par une fente du Contexte, sans boutons latéraux ▸ ○ ◌ ; v21.84 : un clic sur un nom = le clic de la scène ;
   v21.81 : « Mes créations » ne montre que les créations du champ affiché. Was v21.41: as v21.30, but the selection's volume (−/+) is on the Variations bar, not the top selector. Was v21.30: ONE volume + selector (Classe 1, Classe 2, Fantôme, Sélection, Tout) on the top bar; was v21.27: three volumes (Classe 1, Classe 2, Fantôme), the selection strip with its own volume and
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
await page.evaluateOnNewDocument(() => { try { if (!localStorage.getItem('um.myClass2.v1')) localStorage.setItem('um.myClass2.v1', JSON.stringify([{ id: 't1', name: 'Ma création', home: 'health', parts: [{ kind: 2, idx: 0, sys: 'health' }] }])); /* v21.81 (Éric, voix, 15 déc. 2026, 20 h 02) : une création n'apparaît que dans son champ — elle porte donc le sien */ } catch (e) {} });
await page.goto(base + '/um/#/sante', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('#um-varbar', { timeout: 20000 });
await page.waitForFunction(() => window.__umProbe && document.querySelector('#um-u-c2 [data-c2]') && document.querySelector('#um-v70-ctx .um-v70-s.um-door'), { timeout: 20000 });

function census() {
  const p = __umProbe();
  const c2 = document.getElementById('um-u-c2');
  const vis2 = p.visible.filter(v => v.kind === 2).map(v => v.idx);
  const row = [...c2.querySelectorAll(':scope > .um-pick:not(.um-ctx-hide) > button[data-c2]')].map(b => +b.dataset.c2);
  const bar = ['volMinus', 'volPlus', 'vol', 'volNum'].every(id => !!document.getElementById(id)) && [...document.querySelectorAll('#volSel [data-vt]')].map(b => b.dataset.vt).join(',') === 'c1,c2,c3,c4,ghost,sel,all' && [...document.querySelectorAll('#volProp [data-vp]')].map(b => b.dataset.vp).join(',') === 'size,lum'; /* v22.22 (Éric, voix, 31 déc. 2026, 12 h 08) */
  const gone = ['volC1Minus', 'volC2Minus', 'gvolMinus', 'gvol', 'selGhMinus'].every(id => !document.getElementById(id)) && !document.querySelector('#um-agg .um-gset, #um-agg input[type=range], #um-varbar input[type=range]');
  const selBtn = document.querySelector('#volSel [data-vt=sel]');
  return {
    vis2, row, bar, gone,
    closed: row.length === 0, /* no Class 2 of the data in view */
    sideButtons: [...c2.querySelectorAll(':scope > .um-pick')].filter(e => e.querySelector(':scope > button[data-c2]')).reduce((n, e) => n + e.querySelectorAll('.um-unroll, .um-sel, .um-gh').length, 0), /* v21.82 : no side buttons ▸ ○ ◌ on the Class 2 list */
    /* reported, not judged: a user creation manifested in the same window keeps its ○ ◌ (v21.31) — whether v21.82 covers it is Éric's call */
    mineInList: [...c2.querySelectorAll(':scope > .um-pick')].filter(e => !e.querySelector(':scope > button[data-c2]') && e.querySelector('[data-gh^="mine:"]')).length,
    selChipHidden: !!selBtn && selBtn.hidden,
    selChipShown: !!selBtn && !selBtn.hidden && getComputedStyle(selBtn).display !== 'none',
    aggC2Rows: document.querySelectorAll('#um-agg [data-agg^="2:"]').length,
    loose: !!document.querySelector('#um-agg .um-loose'),
    strip: !!document.getElementById('selStrip'), /* v21.72: the strip is deleted */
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
/* a DOM click (detail 1) on the element itself: the list reorders under the hover mark, a click by coordinates can land on a neighbour */
const clickEl = sel => page.evaluate(q => { const e = document.querySelector(q); if (!e) return false; e.click(); return true; }, sel);
const before = await page.evaluate(census);
/* v21.82 (Éric, voix, 15 déc. 2026, 19 h 10 – 20 h 28) : « those windows are the entry door to what is underneath » — a Contexte slot unrolls,
   just below, every Class 2 of its field; its count is written on the slot */
const slotKey = await page.$eval('#um-v70-ctx .um-v70-s.um-door[data-slot]:not([data-slot="ana"])', s => s.dataset.slot);
const slotSel = '#um-v70-ctx .um-v70-s[data-slot="' + slotKey + '"]';
await clickEl(slotSel);
await page.waitForFunction(() => { const c2 = document.getElementById('um-u-c2'); return getComputedStyle(c2).display !== 'none'; }, { timeout: 5000 });
const opened = await page.evaluate(census);
const slotN = await page.$eval(slotSel, s => +(s.dataset.n || 0));
/* v21.84 (Éric, voix, 16 déc. 2026, 1 h 15 – 1 h 26) RÈGLE ARCHIPOTENTE : one click on a Class 2 in the window = the click in the scene (light it, multi-select) */
const firstIdx = opened.row[0], secondIdx = opened.row[1];
await clickEl('#um-u-c2 > .um-pick > button[data-c2="' + firstIdx + '"]');
await page.waitForFunction(i => window.__umSelObs && __umSelObs().c2.indexOf(i) >= 0, { timeout: 5000 }, firstIdx);
const one = await page.evaluate(census);
await clickEl('#um-u-c2 > .um-pick > button[data-c2="' + secondIdx + '"]');
await page.waitForFunction(() => window.__umSelObs && __umSelObs().c2.length === 2, { timeout: 5000 }); /* v21.72: no strip */
const two = await page.evaluate(census);
/* v21.82 : another click on the slot folds it; v21.89 : what is being dealt with stays in view */
await clickEl(slotSel);
await new Promise(r => setTimeout(r, 400));
const folded = await page.evaluate(census);
await clickEl(slotSel); /* reopen for the rest */
/* v21.31 ghost on « Mes créations » : its ◌ stays (v21.82 removed the side buttons of the Class 2 list only) */
const mineState = async () => page.evaluate(() => { const g = document.querySelector('#um-u-mine .gh'); return { st: __umAggState.get('mine:t1'), pressed: g ? g.getAttribute('aria-pressed') : null }; });
const mineShown = await page.evaluate(() => !!document.querySelector('#um-u-mine [data-id="t1"]'));
if (mineShown) await clickEl('#um-u-mine .gh');
const gMine1 = await mineState();
if (mineShown) await clickEl('#um-u-mine .gh');
const gMine2 = await mineState();
/* v21.72 (Éric, voix, 14 déc. 2026): « Fantôme de la sélection » went with the strip */
const gSel1 = { gone: await page.evaluate(() => !document.getElementById('selGhostBtn')) };
const selChipShown = two.selChipShown && !two.strip;
/* v21.53 (Éric, voice, 8 Dec 2026, 22 h 08 – 22 h 12): the selection's volume no longer sizes (erases) the selection; − lowers the
   intensity of everything not selected. */
for (let k = 0; k < 2; k++) await page.evaluate(() => window.__umRestI(1 / 1.25)); /* v21.72: the strip's − is gone; the engine hook stays */
const sized = await page.evaluate(() => {
  const s = __umSelObs(), p = __umProbe();
  const other = p.visible.filter(v => v.kind === 2).map(v => v.idx).find(i => s.c2.indexOf(i) < 0);
  return { vol: s.vol, a: __umObjScale(2, s.c2[0]), b: __umObjScale(2, s.c2[1]), other: other == null ? null : __umObjScale(2, other), rest: __umRestI() };
});
await page.evaluate(() => window.__umRestI(1 / window.__umRestI())); /* v21.72: Réinitialiser went with the strip */
const reset = await page.evaluate(() => { const s = __umSelObs(); return { vol: s.vol, ghost: s.ghost, a: __umObjScale(2, s.c2[0]), rest: __umRestI() }; });
await target(['c2']);
await page.click('#volPlus');
const bar = await page.evaluate(() => ({ c2: window.__umVol.c2, f: document.getElementById('volScopeFactor').textContent, all: window.__umVol.all }));
await target(['all']);
const ART = process.env.UM_ARTIFACTS || '/tmp/um-artifacts'; /* v21.72: /opt/cursor/artifacts is not writable on every box (EACCES) */
fs.mkdirSync(ART, { recursive: true });
await page.screenshot({ path: path.join(ART, 'volume-menu-sante.png') });
await browser.close();
server.close();
const report = { before, opened, slotN, one, two, folded, mineShown, gMine1, gMine2, gSel1, selChipShown, sized, reset, bar, errors };
console.log(JSON.stringify(report, null, 2));
const near = (a, b) => Math.abs(a - b) < 0.02;
const ok = !errors.length
  && before.bar && before.gone && before.selChipHidden
  && before.aggC2Rows === 0 && !before.loose && !before.strip
  && before.closed && before.row.length === 0 /* v21.82 : closed until a slot opens it */
  && !opened.closed && opened.sideButtons === 0 && opened.row.length === slotN && slotN > 1
  && opened.row.every(i => opened.vis2.indexOf(i) >= 0) /* the list names only what the scene shows */
  && one.sel.c2.length === 1 && one.sel.c2[0] === firstIdx && one.obs === firstIdx && one.selChipShown
  && !two.strip && two.chips === 0 && selChipShown && two.sel.c2.indexOf(secondIdx) >= 0
  && folded.row.length === 2 && [firstIdx, secondIdx].every(i => folded.row.indexOf(i) >= 0) /* v21.89 */
  && mineShown && gMine1.st === 'ghost' && gMine1.pressed === 'true' && gMine2.st === 'on' && gMine2.pressed === 'false'
  && gSel1.gone
  && near(sized.vol, 1) && near(sized.a, 1) && near(sized.b, 1) && (sized.other == null || near(sized.other, 1)) && near(sized.rest, 0.64)
  && near(reset.a, 1) && near(reset.rest, 1)
  && near(bar.c2, 1.25) && bar.f === '×1.25' && near(bar.all, 1);
if (!ok) process.exit(1);
console.log('volume menu checks passed');
