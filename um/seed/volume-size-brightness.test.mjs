/* v22.22 (Claude, 31 déc. 2026) — Éric, voix, 31 déc. 2026, 12 h 06 – 12 h 08 : « one button for size, one button for brightness, one button
   for one, and one button for two, one button for three, one button for four, one button for ghost, one button for selection » ;
   « we want to be able to tweak it … independently ». Static and logic checks, no browser: the top-bar markup, then the volume block of
   engine.js run in a sandbox with a stub scene (every target and property holds its own value; neither property = today's default). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const um = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(um, 'index.html'), 'utf8');
const js = fs.readFileSync(path.join(um, 'engine/engine.js'), 'utf8');
let fails = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fails++; console.log('FAIL ' + m); } else console.log('ok   ' + m); };
const near = (a, b) => Math.abs(a - b) < 1e-6;

/* 1. markup */
const vol = /<span class="vol"[^>]*>([\s\S]*?)<\/span>\s*\n/.exec(html);
const prop = [...html.matchAll(/data-vp="(\w+)"/g)].map(m => m[1]);
const vt = (/<span id="volSel"[\s\S]*?<\/span>/.exec(html) || [''])[0];
const tg = [...vt.matchAll(/data-vt="(\w+)"[^>]*>([^<]*)</g)].map(m => [m[1], m[2]]);
ok(vol && /id="volProp"/.test(vol[0]) && /id="volSel"/.test(vol[0]), 'Taille · Luminosité and the targets sit in the one volume of the top bar');
ok(prop.join(',') === 'size,lum', 'two property buttons, size then brightness: ' + prop.join(','));
ok(tg.map(t => t[0]).join(',') === 'c1,c2,c3,c4,ghost,sel,all', 'targets 1 2 3 4 Fantôme Sélection Tout: ' + tg.map(t => t[0]).join(','));
ok(tg.slice(0, 4).map(t => t[1]).join('') === '1234', 'class buttons are the digits 1 2 3 4');
ok((html.match(/id="volMinus"/g) || []).length === 1 && (html.match(/id="vol"/g) || []).length === 1, 'still one volume (one − / slider / +)');
ok(/<meta name="um-build" content="v22\.22">/.test(html), 'um-build v22.22');

/* 2. the volume block, run in a sandbox */
const a = js.indexOf('const VOL_LIM=v=>'), b = js.indexOf('function paintScope(){paintVol()}');
const l0 = js.indexOf('function lumOf(kind,idx){'), l1 = js.indexOf('\n}', js.indexOf('function lumApply(o,L,face,edge){')) + 2;
ok(a > 0 && b > a && l0 > 0 && l1 > l0, 'volume block and brightness functions found');
const block = js.slice(l0, l1) + '\n' + js.slice(a, b);
const buttons = {};
function btn(sel, key, val) { const o = { dataset: { [key]: val }, attrs: {}, hidden: false, listeners: [], setAttribute(k, v) { this.attrs[k] = v; }, getAttribute(k) { return this.attrs[k]; }, addEventListener(e, f) { this.listeners.push(f); }, click() { this.listeners.forEach(f => f()); } }; (buttons[sel] = buttons[sel] || []).push(o); return o; }
['c1', 'c2', 'c3', 'c4', 'ghost', 'sel', 'all'].forEach(k => btn('#volSel [data-vt]', 'vt', k));
['size', 'lum'].forEach(k => btn('#volProp [data-vp]', 'vp', k));
const els = {}; ['vol', 'volNum', 'volMinus', 'volPlus', 'volScopeFactor'].forEach(id => { els[id] = { value: '', textContent: '', title: '', listeners: {}, addEventListener(e, f) { (this.listeners[e] = this.listeners[e] || []).push(f); }, click() { (this.listeners.click || []).forEach(f => f()); } }; });
const S = { volAll: 1, volC1: 1, volC2: 1, volC3: 1, volC4: 1, gSize: 1, lumAll: 1, lumC1: 1, lumC2: 1, lumC3: 1, lumC4: 1, selLum: 1, gAll: 1, selVol: 1, selGhost: 1, pickSet: null };
const calls = { mesh: 0, ghost: 0 };
const ctx = {
  S, Math, console, Array, window: {}, localStorage: { setItem() {} }, TWO: true, dirty: false,
  $: id => els[id], document: { querySelectorAll: q => buttons[q] || [] },
  applyMeshVol: () => calls.mesh++, buildShortGhost: () => calls.ghost++, buildReplicas: () => {},
  inSelVol: (k, i) => !!(S.pickSet && S.pickSet.has(k + ':' + i)), O1: [], O2: [], C3O: [], C3: [], C4O: { orient: { scale: { x: 1 } } }
};
vm.createContext(ctx);
vm.runInContext(block + '\nthis.API={scaleTargets,vtPairs,vpActive,vtActive,lumOf,lumApply,VT,VP};', ctx);
const A = ctx.API, W = ctx.window;
const plus = () => els.volPlus.click(), minus = () => els.volMinus.click();
const reset = () => Object.assign(S, { volAll: 1, volC1: 1, volC2: 1, volC3: 1, volC4: 1, gSize: 1, lumAll: 1, lumC1: 1, lumC2: 1, lumC3: 1, lumC4: 1, selLum: 1, gAll: 1, selVol: 1, selGhost: 1, pickSet: null });
const others = keep => Object.keys(S).filter(k => k !== 'pickSet' && k !== 'exp' && keep.indexOf(k) < 0).every(k => near(S[k], 1));

/* default = today: Tout pressed, no property → size of everything */
ok(A.vtPairs().map(x => x.join(':')).join() === 'size:all', 'opening: Tout, no property = size of everything (today)');
plus(); ok(near(S.volAll, 1.25) && others(['volAll']), 'Tout default: + gives ×1.25 on the volume of everything only');
reset();
W.__umVolTarget(['c2'], []); plus(); ok(near(S.volC2, 1.25) && others(['volC2']), 'Classe 2 default: size only (today)');
reset();
W.__umVolTarget(['ghost'], []); plus(); ok(near(S.gAll, 1.25) && near(S.gSize, 1) && others(['gAll']), 'Fantôme default: light only (today)');
reset();
/* each class, each property, alone */
for (const [k, kk] of [['c1', 'C1'], ['c2', 'C2'], ['c3', 'C3'], ['c4', 'C4']]) {
  W.__umVolTarget([k], ['size']); plus(); ok(near(S['vol' + kk], 1.25) && others(['vol' + kk]), 'Classe ' + kk[1] + ' › Taille alone');
  reset();
  W.__umVolTarget([k], ['lum']); plus(); ok(near(S['lum' + kk], 1.25) && others(['lum' + kk]), 'Classe ' + kk[1] + ' › Luminosité alone');
  reset();
}
W.__umVolTarget(['ghost'], ['size']); plus(); ok(near(S.gSize, 1.25) && others(['gSize']), 'Fantôme › Taille: ghost size alone, light kept');
reset();
W.__umVolTarget(['ghost'], ['lum']); plus(); ok(near(S.gAll, 1.25) && others(['gAll']), 'Fantôme › Luminosité: ghost light alone');
reset();
W.__umVolTarget(['all'], ['lum']); plus(); ok(near(S.lumAll, 1.25) && others(['lumAll']), 'Tout › Luminosité: brightness of everything, size kept');
reset();
W.__umVolTarget(['c3'], ['size', 'lum']); plus(); ok(near(S.volC3, 1.25) && near(S.lumC3, 1.25) && others(['volC3', 'lumC3']), 'Classe 3 › Taille + Luminosité together');
reset();
W.__umVolTarget(['c1', 'c4', 'ghost'], ['lum']); plus(); plus(); ok(near(S.lumC1, 1.5625) && near(S.lumC4, 1.5625) && near(S.gAll, 1.5625) && others(['lumC1', 'lumC4', 'gAll']), 'several targets, one property: 1 + 4 + Fantôme lit together');
/* independence: a later size move leaves the brightness held */
W.__umVolTarget(['c1'], ['size']); minus(); ok(near(S.volC1, 0.8) && near(S.lumC1, 1.5625), 'size and brightness hold their own values (Classe 1 size 0.8, light 1.5625)');
reset();
/* the slider: setExp sets the shown value of the first pair, the others move by the same ratio */
W.__umVolTarget(['c2'], ['lum']); els.volNum.value = '3'; els.volNum.listeners.change.forEach(f => f({ target: els.volNum })); ok(near(S.lumC2, 3) && near(S.volC2, 1), 'number box sets Classe 2 brightness to ×3');
reset();
/* selection: needs a pick */
S.pickSet = new Set(['2:4']);
W.__umVolTarget(['sel'], []); plus(); ok(near(S.selVol, 1.25) && near(S.selGhost, 1.25) && near(S.selLum, 1), 'Sélection default: size with its ghosts (v22.19, one value)');
reset(); S.pickSet = new Set(['2:4']);
W.__umVolTarget(['sel'], ['size']); plus(); ok(near(S.selVol, 1.25) && near(S.selGhost, 1) && near(S.selLum, 1), 'Sélection › Taille: size only');
reset(); S.pickSet = new Set(['2:4']);
W.__umVolTarget(['sel'], ['lum']); plus(); ok(near(S.selLum, 1.25) && near(S.selGhost, 1.25) && near(S.selVol, 1), 'Sélection › Luminosité: the selection and its ghosts lit, size kept');
ok(near(A.lumOf(2, 4), 1.25) && near(A.lumOf(2, 5), 1), 'selection brightness lights only what is selected');
reset();
W.__umVolTarget(['sel'], ['lum']); ok(A.vtActive().join() === 'all', 'no selection: Sélection falls back to Tout');
/* the property buttons themselves */
W.__umVolTarget(['c1'], []); const [bs, bl] = buttons['#volProp [data-vp]'];
bs.click(); ok(A.vpActive().join() === 'size' && bs.attrs['aria-pressed'] === 'true', 'Taille button presses');
bl.click(); ok(A.vpActive().join() === 'size,lum', 'Luminosité with it');
bs.click(); bl.click(); ok(A.vpActive().length === 0 && bs.attrs['aria-pressed'] === 'false', 'both released = the default');
/* brightness law, on a stub object */
const col = () => ({ r: .4, g: .2, b: .1, multiplyScalar(k) { this.r *= k; this.g *= k; this.b *= k; } });
const o = { faceMat: { color: col(), opacity: .5 }, edgeMat: { color: col(), opacity: .9 } };
A.lumApply(o, 1.5); ok(near(o.faceMat.color.r, .6) && near(o.faceMat.opacity, .75) && near(o.edgeMat.opacity, 1), 'brightness ×1.5: colour ×1.5, opacity ×1.5 capped at 1');
const q = { faceMat: { color: col(), opacity: .5 }, edgeMat: { color: col(), opacity: .9 } };
A.lumApply(q, .5); ok(near(q.faceMat.color.r, .4) && near(q.faceMat.opacity, .25) && near(q.edgeMat.opacity, .45), 'brightness ×0.5: colour kept, opacity halved (the ghost law)');
const c3 = { faceMat: { color: col(), opacity: .9 }, edgeMat: { color: col(), opacity: .9 } };
A.lumApply(c3, 1, .14, .85); ok(near(c3.faceMat.opacity, .14) && near(c3.edgeMat.opacity, .85), '×1 on a container = the canon opacities');

/* 3. wiring in engine.js */
ok(/C3\.forEach\(g=>g\.scale\.setScalar\(a\*\(S\.volC3\|\|1\)\)\)/.test(js), 'Classe 3 size on the containers');
ok(/C4O\.orient\.scale\.setScalar\(S\.volC4\|\|1\)/.test(js), 'Classe 4 size on the central object');
ok((js.match(/uSize\.value=gUSize\(\)/g) || []).length === 4 && /const gs=gUSize\(\)/.test(js), 'every ghost size goes through gUSize (volume × Fantôme › Taille)');
ok(/lumApply\(o,LUM,\.14,\.85\)/.test(js) && /lumApply\(o,LUM,\.5,\.95\)/.test(js) && /if\(LUM!==1\)\{lumApply\(o,LUM\)/.test(js), 'brightness applied to Classes 1–2, 3 and 4');
ok(/const v=\(S\.gAll\|\|1\)\*\(S\.lumAll\|\|1\)/.test(js), 'Tout › Luminosité lights the ghosts too');
ok(/VTK\.forEach\(x=>VT\[x\]=false\);VT\.sel=true/.test(js), 'a selection takes the one volume, Classes 3 and 4 released too');


/* 4. the same selector on the 8 standalone door pages and manifestation-engine (Éric's standing rule, 8 Dec 2026: every modification
   applies everywhere). Their Tout › Taille keeps each page's own volume (door pages: END GAME F3, the environment dilates). */
const pages = fs.readdirSync(path.join(um, 'door/systems')).map(d => 'door/systems/' + d + '/index.html').filter(f => fs.existsSync(path.join(um, f))).concat(['engine/manifestation-engine.html']);
ok(pages.length === 9, 'nine pages: ' + pages.length);
for (const f of pages) {
  const h = fs.readFileSync(path.join(um, f), 'utf8');
  const door = f.startsWith('door/');
  const vsel = (/<span id="volSel"[\s\S]*?<\/span>/.exec(h) || [''])[0];
  const t = [...vsel.matchAll(/data-vt="(\w+)"/g)].map(m => m[1]).join(',');
  const pp = [...h.matchAll(/data-vp="(\w+)"/g)].map(m => m[1]).join(',');
  const one = (h.match(/id="volMinus"/g) || []).length === 1 && (h.match(/id="vol"/g) || []).length === 1;
  const hooks = /o\.root\.scale\.setScalar\(\(/.test(h) && /lumApply\(o,lumOf\(3,z\),\.14,\.85\)/.test(h) && /lumApply\(o,lumOf\(4,0\),\.5,\.95\);o\.orient\.scale\.setScalar\(S\.volC4\|\|1\)/.test(h) && /gLumV\(\)/.test(h) && /id="um-v2222-vol"/.test(h);
  const noDead = !/id="vol-scope-all"|id="gvolMinus"/.test(h);
  ok(t === 'c1,c2,c3,c4,ghost,sel,all' && pp === 'size,lum' && one && hooks && noDead, f + ': selector, one volume, size and light hooks');
  /* run its volume block */
  const blk = /\/\* v22\.22 \(Éric, voix, 31 déc\. 2026, 12 h 06 – 12 h 08\) — the Hub's volume selector, here too[\s\S]*?\npaintVol\(\);/.exec(h);
  if (!blk) { ok(false, f + ': volume block found'); continue; }
  const B = {}; const mk = (q, key, v) => { const o = { dataset: { [key]: v }, attrs: {}, hidden: false, ls: [], setAttribute(k, x) { this.attrs[k] = x; }, addEventListener(e, fn) { this.ls.push(fn); }, click() { this.ls.forEach(fn => fn()); } }; (B[q] = B[q] || []).push(o); return o; };
  ['c1', 'c2', 'c3', 'c4', 'ghost', 'sel', 'all'].forEach(k => mk('#volSel [data-vt]', 'vt', k)); ['size', 'lum'].forEach(k => mk('#volProp [data-vp]', 'vp', k));
  const E = {}; ['vol', 'volNum', 'volMinus', 'volPlus'].forEach(id => { E[id] = { value: '', ls: {}, addEventListener(e, fn) { (this.ls[e] = this.ls[e] || []).push(fn); }, click() { (this.ls.click || []).forEach(fn => fn()); } }; });
  const SS = { exp: 1, volAll: 1, volC2: 1, gAll: 1, sel: null, volScope: 'all' };
  const c = { S: SS, Math, Object, Array, window: {}, dirty: false, CARDS: [{ mset: new Set([3]) }], $: id => E[id], document: { querySelectorAll: q => B[q] || [] },
    setExp: v => { if (door) SS.exp = v; else { SS.volAll = v; SS.exp = v; } } };
  vm.createContext(c); vm.runInContext(blk[0], c);
  const W2 = c.window;
  E.volPlus.click(); const allK = door ? 'exp' : 'volAll';
  const st0 = W2.__umVolState();
  W2.__umVolTarget(['c2'], ['lum']); E.volPlus.click(); const st1 = W2.__umVolState();
  W2.__umVolTarget(['ghost'], ['size']); E.volPlus.click(); const st2 = W2.__umVolState();
  W2.__umVolTarget(['c4', 'c3'], ['size', 'lum']); E.volMinus.click(); const st3 = W2.__umVolState();
  SS.sel = { kind: 2, idx: 0 }; c.volSelTick(); const took = W2.__umVolTarget().targets.join();
  E.volPlus.click(); const st4 = W2.__umVolState(); const sz = [c.volSz(2, 0), c.volSz(1, 3), c.volSz(1, 4)];
  SS.sel = null; c.volSelTick(); const back = W2.__umVolTarget().targets.join(); const st5 = W2.__umVolState();
  ok(near(SS[allK], 1.25) && near(st0.all, 1.25)
    && near(st1.lumC2, 1.25) && near(st1.volC2, 1)
    && near(st2.gSize, 1.25) && near(st2.gAll, 1)
    && near(st3.volC3, .8) && near(st3.lumC3, .8) && near(st3.volC4, .8) && near(st3.lumC4, .8)
    && took === 'sel' && near(st4.selVol, 1.25) && near(sz[0], 1.25) && near(sz[1], 1.25) && near(sz[2], 1)
    && back === 'c3,c4' && near(st5.selVol, 1), f + ': Tout keeps the page volume; 2 light, Fantôme size, 3 + 4 both, selection takes the volume');
}

console.log(n - fails + '/' + n);
if (fails) process.exit(1);
console.log('volume size and brightness checks passed');
