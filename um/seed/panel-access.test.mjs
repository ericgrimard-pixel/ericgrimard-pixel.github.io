/* Headless Chrome: the blank menu stays, and a universe can open attributes and the full right panel.
   v22.18c (Claude, 29 déc. 2026) : réécrit par les chemins d'aujourd'hui, même but ; chaque écart à l'ancienne version porte l'ordre daté d'Éric qui le fixe. */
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
const shotDir = process.env.UM_SHOT_DIR || '';
async function shot(name) {
  if (!shotDir) return;
  fs.mkdirSync(shotDir, { recursive: true });
  await page.screenshot({ path: path.join(shotDir, name) });
}
function shown(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  const box = el.closest('details, section, button, label') || el;
  let n = box;
  while (n) {
    if (n.tagName === 'DETAILS') n.open = true;
    n = n.parentElement;
  }
  const s = getComputedStyle(box);
  const r = box.getBoundingClientRect();
  return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
}

await page.setViewport({ width: 1280, height: 800 });
await page.goto(base + '/um/#/', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForFunction(() => document.body.classList.contains('um-menu'), { timeout: 15000 });
const menu = await page.evaluate(() => {
  const labels = [...document.querySelectorAll('#um-universes [data-universe]')].map(b => b.textContent.trim());
  const tg = document.getElementById('tgL');
  const tgBox = tg ? tg.getBoundingClientRect() : { width: 0, height: 0 };
  return { labels, tgW: tgBox.width };
});

await page.goto(base + '/um/#/sante', { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForSelector('#tgL', { timeout: 30000 });
await page.waitForFunction(() => document.getElementById('layers') && document.getElementById('fiche'), { timeout: 20000 });
await page.waitForSelector('#um-varbar input[data-agg="1"]', { timeout: 15000 });
await page.waitForSelector('#um-mine-new', { timeout: 15000 });
/* v21.30 (Éric, voice, 2 Dec 2026 01:01): the right panel is only a pick-and-choose tool for deeper levels. « Classe 2 · objets » is first;
   everything else (model, reading, doors, legend, source, invitation, « Plus de texte ») sits in the tools drawer opened from the top bar;
   Class 1 / 2 / 4, « toute la Classe 2 » and the ghost toggles are on the top bar; there is no per-class or per-row volume anywhere. */
await page.waitForSelector('#um-u-c2 [data-c2], #um-u-c2 .um-u-empty', { timeout: 15000 });
const order = await page.evaluate(() => {
  const pin = document.getElementById('um-c2-pin');
  const c2 = document.getElementById('um-u-c2');
  const agg = document.getElementById('um-agg');
  const bar = document.getElementById('um-varbar');
  const drawer = document.getElementById('um-drawer');
  const inDrawer = ['modele', 'um-rg-fiche', 'um-rg-sante', 'um-more-all', 'um-rg-foot', 'um-invite-first'].every(id => { const e = document.getElementById(id); return !!e && drawer.contains(e); });
  const btn = c2 ? c2.querySelector('button') : null;
  return {
    c2First: !!pin && pin.firstElementChild === c2,
    /* v22.19 (Éric, voix, 29 déc. 2026, 22 h 10) : les quatre cases du bout (Fantôme · Classe 1, 2, 4 et Classe 4) sont retirées ; restent Classe 1, Classe 2 et « Activer toute la Classe 2 » */
    barHasVariations: !!bar && ['1', '2'].every(k => !!bar.querySelector('input[data-agg="' + k + '"]')) && !bar.querySelector('input[data-agg="4"]') && !!bar.querySelector('#um-act-c2b') && !bar.querySelector('#um-ghost-c2') && !bar.querySelector('#um-hide-c2') && /* v21.41: doubles of the Classe 2 switch, gone */ [1, 2, 4].every(k => !document.getElementById('um-g' + k)),
    panelNoVariations: !document.querySelector('#right input[data-agg="1"], #right input[data-agg="2"], #right input[data-agg="4"], #right #um-act-c2b, #right #um-ghost-c2, #right #um-hide-c2'),
    /* v21.66 (Éric, voix, 12 déc. 2026, 18 h 37 – 18 h 41): ONE volume slider at the top of the right column (#um-ix-v) is ordered; no other */
    noRanges: !document.querySelector('#right input[type=range]:not(#um-ix-v), #um-varbar input[type=range], #um-agg input[type=range], #gvol, #volC1Minus, #volC2Minus, #gvolMinus, #right #selVolMinus'),
    singleVolume: !!document.getElementById('vol') && !!document.getElementById('volMinus') && !!document.getElementById('volPlus') && document.querySelectorAll('#volSel [data-vt]').length === 7 && document.querySelectorAll('#volProp [data-vp]').length === 2, /* v22.22 (Éric, voix, 31 déc. 2026, 12 h 08) : 1 2 3 4 Fantôme Sélection Tout, Taille · Luminosité */
    inDrawer,
    drawerClosed: drawer.hidden && getComputedStyle(drawer).display === 'none',
    /* v21.82 (Éric, voix, 15 déc. 2026, 19 h 10 – 20 h 28) : « those windows are the entry door » — la liste de Classe 2 n'existe que dépliée depuis le Contexte ; fermée à l'ouverture */
    c2Closed: !!c2 && c2.classList.contains('um-v70-closed') && getComputedStyle(c2).display === 'none'
  };
});
/* v21.82 : une fente du Contexte déplie, juste dessous, les Classes 2 de ce champ */
const slot = await page.$('#um-v70-ctx .um-v70-s.um-door[data-slot]:not([data-slot="ana"])');
if (slot) await page.evaluate(el => el.click(), slot);
await page.waitForFunction(() => { const c2 = document.getElementById('um-u-c2'); return c2 && getComputedStyle(c2).display !== 'none'; }, { timeout: 5000 }).catch(() => {});
Object.assign(order, await page.evaluate(() => {
  const c2 = document.getElementById('um-u-c2');
  const btn = c2 ? [...c2.querySelectorAll(':scope > .um-pick > button[data-c2]')].find(b => b.getBoundingClientRect().width > 0) : null;
  return {
    slotOpens: !!btn,
    leftLocked: !!btn && btn.getBoundingClientRect().left - c2.getBoundingClientRect().left < 24,
    /* v21.82 : plus de boutons latéraux ▸ ○ ◌ dans la liste */
    noSideButtons: !!c2 && !c2.querySelector('.um-unroll, .um-sel, .um-gh')
  };
}));
await page.evaluate(() => {
});
/* v21.87 (Éric, voix, 16 déc. 2026, 20 h 49 ; 21 h 02), point (4) : « Aucun texte ni document affiché » — l'outil « Lecture » sort ; le tiroir s'ouvre par « Modèle » */
const lectureGone = await page.evaluate(() => { const b = document.querySelector('#um-tools [data-pane=lecture]'); return !b || getComputedStyle(b).display === 'none'; });
await page.click('#um-tools [data-pane=modele]');
const drawerOpens = lectureGone && await page.evaluate(() => { const d = document.getElementById('um-drawer'); return !d.hidden && getComputedStyle(d).display !== 'none' && !document.getElementById('um-pane-modele').hidden && document.getElementById('um-pane-lecture').hidden; });
const reach = await page.evaluate(() => {
  /* v21.87 (4) : « Portes » ne garde que des boutons vers les systèmes — #um-rg-foot et #um-invite-first restent dans le dépôt, masqués (vérifiés plus bas) */
  const ids = ['tgL', 'tgR', 'left', 'rack', 'fiche', 'modele', 'legend', 'layers', 'srcText', 'um-rg-sante', 'um-gaps', 'um-rg-couches', 'um-more-all', 'um-u-c2', 'um-u-sys', 'hub-nav', 'copyState'];
  const display = {};
  ids.forEach(id => {
    const el = document.getElementById(id);
    display[id] = !!(el && getComputedStyle(el).display !== 'none');
  });
  const sections = [...document.querySelectorAll('#right section')];
  /* une section du panneau est montrée, sauf : vide par état ([hidden], ex. #um-stack-strip) ; Art seulement (#um-art-right, v21.85) ; légende et source retirées par v21.87 (4) ;
     dans une rubrique pliée (Couches pliée à l'ouverture, v21.70 – v21.76 ; « make it foldable », v21.87) */
  const excused = el => el.hidden || el.id === 'um-art-right' || el.classList.contains('src') || !!el.querySelector('#legend') || !!(el.parentElement && el.parentElement.closest('details:not([open])'));
  const noneHidden = sections.every(el => excused(el) || getComputedStyle(el).display !== 'none');
  const folds = [...document.querySelectorAll('#right details.um-fold')];
  const collapsed = folds.length > 0 && folds.every(d => !d.classList.contains('um-open'));
  const modeleOpen = !!document.querySelector('#modele') && getComputedStyle(document.getElementById('modele')).display !== 'none';
  /* v21.84 (Éric, voix, 16 déc. 2026, 1 h 15 – 1 h 26) : la ligne du haut #seed-badge est retirée ; son X reste (#um-sel-x) */
  const seedBadgeGone = !document.getElementById('seed-badge');
  const hidden = id => {
    const el = document.getElementById(id);
    return !el || getComputedStyle(el).display === 'none';
  };
  return {
    display, noneHidden, folds: folds.map(d => d.id), collapsed, modeleOpen, seedBadgeGone,
    /* v21.87 (4) : #um-rg-foot (avec #um-rg-door) et #um-invite-first sont masqués dans « Portes » */
    orderedOut: !hidden('mFourier') && !hidden('mFree') && !document.getElementById('session') && !!document.getElementById('km') && hidden('um-rg-foot') && hidden('um-invite-first') && !document.getElementById('tgV'),
    agg: (function () {
      const box = document.getElementById('um-varbar');
      const text = box ? box.innerText : '';
      const mine = document.getElementById('um-mine-new');
      const mineShown = !!(mine && getComputedStyle(mine).display !== 'none');
      return { has: !!box, c1: text.indexOf('Classe 1') >= 0, c2: text.indexOf('Classe 2') >= 0, c4: text.indexOf('Classe 4') >= 0, c3: /Classe 3/.test(text), mine: mineShown, layersC3: !!document.getElementById('ly-c3') };
    })()
  };
});
/* v21.87 (4) : la prose (Santé · lacunes) se replie dans l'outil Lecture, qui sort de l'interface : elle reste pliée et hors de vue */
const oneOpen = await page.evaluate(() => { const d = document.getElementById('um-rg-sante'); return !!d && !d.classList.contains('um-open') && document.getElementById('um-pane-lecture').hidden; });
const voice = await page.evaluate(async () => {
  const btn = document.getElementById('bridget-open');
  const box = btn ? btn.getBoundingClientRect() : { width: 0 };
  const line = window.BridgetDemo && window.BridgetDemo.voiceModel ? await window.BridgetDemo.voiceModel('bonjour') : '';
  const panel = document.getElementById('bridget-panel');
  /* v22.06 (Éric, voix, 25 déc. 2026, ~21 h 35), règle 1 : un seul bouton #bridget-open, partout ; v22.14 (27 déc. 2026) : muette à l'ouverture, rien ne s'ouvre seul */
  return { w: box.width, line, said: (document.getElementById('bridget-caption') || {}).textContent || '', panelHidden: !panel || panel.hidden, oneButton: document.querySelectorAll('#bridget-open').length === 1 && !window.BridgetDemo };
});
const hook = await page.evaluate(() => {
  const text = window.__umMoreText('fiche');
  /* v21.92 : la fiche est logée dans Diagnostic · Fiche (#um-diag-dock), gardée en observation ; v22.13 : Contexte en tête, Diagnostic · Fiche dans le corps du panneau */
  const d = document.getElementById('um-diag-dock'), f = document.getElementById('fiche');
  const open = !!d && !!f && d.contains(f) && getComputedStyle(d).display !== 'none' && getComputedStyle(f).display !== 'none';
  return { open, len: (text || '').length };
});
await page.click('#tgL');
const leftHidden = await page.evaluate(() => document.querySelector('.app').classList.contains('noL'));
await page.keyboard.press('[');
const leftBack = await page.evaluate(() => !document.querySelector('.app').classList.contains('noL') && document.getElementById('tgL').getAttribute('aria-pressed') === 'true');
await page.evaluate(() => {
  window.__umMoreText('all');
  const p = document.getElementById('bridget-panel'); if (p) p.hidden = true;
});
await shot('panel-1280.png');
await page.setViewport({ width: 390, height: 844 });
await page.evaluate(() => document.getElementById('right').scrollIntoView({ block: 'start' }));
await shot('panel-390.png');

await browser.close();
server.close();
const panelOk = order.c2First && order.barHasVariations && order.panelNoVariations && order.noRanges && order.singleVolume && order.inDrawer && order.drawerClosed && order.c2Closed && order.slotOpens && order.leftLocked && order.noSideButtons && drawerOpens;
const report = { order, drawerOpens, menu, reach, oneOpen, hook, leftHidden, leftBack, voice, errors };
console.log(JSON.stringify(report, null, 2));
const menuOk = menu.labels.join('|') === 'Finance|Art|Santé|Sport|Voyage|Noosphère' && menu.tgW === 0; /* v22.21 (Éric, voix, 30 déc. 2026, 21 h 08) : porte Noosphère */
const idsShown = reach.display && Object.values(reach.display).every(Boolean);
/* v21.28 (1 Dec 2026) « on the shelf » remplacé par v22.06 (25 déc. 2026) : un bouton, visible, et aucun panneau ouvert à l'ouverture */
const voiceOk = voice.oneButton && voice.w > 0 && voice.panelHidden;
/* v22.19 (Éric, 29 déc. 2026, 22 h 10) : la case Classe 4 quitte la barre des variations */
const aggOk = reach.agg && reach.agg.has && reach.agg.c1 && reach.agg.c2 && !reach.agg.c4 && !reach.agg.c3 && reach.agg.mine && reach.agg.layersC3;
if (errors.length || !menuOk || !idsShown || !reach.orderedOut || !aggOk || !reach.noneHidden || !reach.collapsed || !reach.modeleOpen || !reach.seedBadgeGone || !oneOpen || !hook.open || !leftHidden || !leftBack || !voiceOk || !panelOk) process.exit(1);
console.log('panel access checks passed');
