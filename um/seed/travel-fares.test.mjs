/* Node test (no browser): Voyage common denominators (v21.38) on the three floors — 501 airports, airports fares floor
   (DOT Table 1a), cities fares floor (DOT Table 1) — and the routes. */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const win = { LIB: [] };
const ctx = vm.createContext({ window: win, document: { head: null, createElement() { return {}; } } });
for (const f of ['engine/data/lib-travel-us-501.js', 'engine/data/lib-travel-us-fares-cities.js', 'engine/data/lib-travel-us-fares.js',
  'engine/data/travel-us-fares-routes.js', 'engine/data/travel-us-airline-names.js', 'engine/travel-fares.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}
const V = win.LIB.find(x => x.id === 'travel-us').data, AF = win.LIB.find(x => x.id === 'travel-us-fares').data, CF = win.LIB.find(x => x.id === 'travel-us-fares-cities').data;
const R = win.UM_TRAVEL_FARES, C = win.UM_TRAVEL_FARECARD;
const DEN = ['fare_pax', 'fare_mile', 'pax', 'rev', 'markets', 'miles', 'fare_low', 'fare_cheap', 'rich_share', 'rich_paid', 'd_fare_pax', 'd_fare_mile'];
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ' + name); };
const at = (D, t, k, x) => t.st[x] ? t.st[x][D.cols.indexOf(k)] : null;

ok('every denominator is an attribute on the three floors, two takes', () => {
  for (const D of [V, AF, CF]) { for (const k of DEN) assert.ok(D.cols.includes(k), k); assert.strictEqual(D.two, true); assert.ok(D.t.every(t => t.st.length === 2)); }
  assert.strictEqual(V.assign.slice(0, 3).join(), 'fare_pax,fare_mile,dep');
  assert.strictEqual(AF.t.length, 142);
  assert.strictEqual(V.t.filter(t => at(V, t, 'fare_pax', 0) != null || at(V, t, 'fare_pax', 1) != null).length, 142);
});
ok('airport level, one source: the 501 carry exactly the airports-floor values (no metro sharing)', () => {
  for (const s of ['ATL', 'JFK', 'LGA', 'EWR', 'PVD']) { const v = V.t.find(t => t.s === s), a = AF.t.find(t => t.s === s);
    for (const k of DEN) for (const x of [0, 1]) assert.strictEqual(at(V, v, k, x), at(AF, a, k, x), s + ' ' + k); }
  assert.notStrictEqual(at(V, V.t.find(t => t.s === 'JFK'), 'fare_pax', 1), at(V, V.t.find(t => t.s === 'LGA'), 'fare_pax', 1));
});
ok('ten airports recomputed by hand from the raw DOT lines (fare per passenger, fare per mile, passengers, T0 / T1)', () => {
  const hand = { ATL: [238.42, 0.2568, 44611, 248.85, 0.2691, 37190], ORD: [235.58, 0.2379, 81158, 246.39, 0.2392, 68385], DFW: [254.31, 0.2422, 65549, 275.59, 0.2665, 55342],
    DEN: [221.49, 0.2151, 76336, 233.0, 0.2245, 67118], LAX: [287.79, 0.1832, 83089, 305.73, 0.1989, 71502], JFK: [298.48, 0.1922, 51227, 313.91, 0.194, 40356],
    SEA: [244.59, 0.1724, 53844, 243.75, 0.1763, 45236], MIA: [247.79, 0.2014, 40420, 281.18, 0.225, 44870], BOS: [251.06, 0.1994, 65392, 260.47, 0.2003, 51382], PVD: [219.41, 0.1954, 8306, 230.5, 0.1987, 6621] };
  for (const [s, h] of Object.entries(hand)) { const t = AF.t.find(x => x.s === s);
    assert.deepEqual([0, 1].flatMap(x => ['fare_pax', 'fare_mile', 'pax'].map(k => at(AF, t, k, x))), h, s); }
});
ok('variation T0 → T1 is the % change, same at both takes', () => {
  const t = AF.t.find(x => x.s === 'DFW'), a = at(AF, t, 'fare_pax', 0), b = at(AF, t, 'fare_pax', 1);
  assert.strictEqual(at(AF, t, 'd_fare_pax', 0), Math.round(10000 * (b - a) / a) / 100); assert.strictEqual(at(AF, t, 'd_fare_pax', 1), at(AF, t, 'd_fare_pax', 0));
});
ok('Class 2 carry the weighted ratio (Σ paid ÷ Σ passengers) on both airport floors; sizes are Class 2', () => {
  const lg = AF.c2.find(c => c.id === 'size:large_airport'); assert.ok(lg && lg.agg && Math.abs(lg.agg.t1.fare_pax - lg.agg.t1.rev / lg.agg.t1.pax) < 0.01);
  const w = V.c2.find(c => c.id === 'region:West'), wa = AF.c2.find(c => c.id === 'region:West'); assert.strictEqual(JSON.stringify(w.agg), JSON.stringify(wa.agg));
  assert.ok(AF.c2.some(c => c.ty === 'cheap_to') && AF.c2.some(c => c.ty === 'rich_to') && AF.c2.some(c => c.ty === 'airline'));
});
ok('flights: airport pairs T0 / T1 for the route card', () => {
  const c = R.meta.cols, I = k => c.indexOf(k);
  const r = R.rows.find(r => (r[I('a1')] === 'JFK' && r[I('a2')] === 'LAX') || (r[I('a1')] === 'LAX' && r[I('a2')] === 'JFK'));
  assert.ok(r && r[I('fare_t0')] > 0 && r[I('fare_t1')] > 0 && r[I('miles')] > 2400);
});
ok('airport card: every denominator, flows, gaps named', () => {
  const h = C.card('JFK');
  assert.ok(h.includes('Dénominateurs communs') && h.includes('Average fare per passenger') && h.includes('Fare per mile') && h.includes('Change of fare per mile'));
  assert.ok(h.includes('Flux le moins cher') && h.includes('Flux le plus riche') && h.includes('marché(s) de l’aéroport'));
  assert.ok(C.card('ACK').includes('INCOMPLET : tarif'));
});
// v21.39 (Éric, voice, 4 Dec 2026, 14 h 35): the T0 -> T1 fare change, in % (default) or in $, same data
const FC = win.UM_FARE_CHANGE;
const snap = () => JSON.stringify([AF, CF, V].map(D => D.t.map(t => t.st)));
const dcols = D => ({ dp: D.cols.indexOf('d_fare_pax'), dm: D.cols.indexOf('d_fare_mile'), fp: D.cols.indexOf('fare_pax'), fm: D.cols.indexOf('fare_mile') });
ok('fare change: default is %, labels say %', () => {
  assert.ok(FC && FC.mode() === 'pct');
  for (const id of ['travel-us', 'travel-us-fares', 'travel-us-fares-cities']) {
    const L = win.LIB.find(x => x.id === id).data.lines;
    assert.ok(L.find(l => l.id === 'd_fare_pax').label.includes('(%,') && L.find(l => l.id === 'd_fare_mile').label.includes('(%,'));
    assert.ok(!L.some(l => l.label.includes('PROPOSITION')));
  }
});
ok('fare change: $ = T1 fare - T0 fare on the three floors, % restored exactly', () => {
  const before = snap();
  FC.set('usd'); assert.strictEqual(FC.mode(), 'usd');
  let checked = 0;
  for (const D of [AF, CF, V]) {
    const c = dcols(D);
    for (const t of D.t) { const a = t.st[0], b = t.st[1]; if (!a || !b) continue;
      if (a[c.fp] != null && b[c.fp] != null) { assert.ok(Math.abs(a[c.dp] - (b[c.fp] - a[c.fp])) < 0.0051 && a[c.dp] === b[c.dp]); checked++; }
      if (a[c.fm] != null && b[c.fm] != null) assert.ok(Math.abs(a[c.dm] - (b[c.fm] - a[c.fm])) < 0.00051);
    }
  }
  assert.ok(checked > 300);
  const j = AF.t.find(t => t.s === 'JFK'), c = dcols(AF);
  assert.strictEqual(j.st[0][c.dp], Math.round(100 * (j.st[1][c.fp] - j.st[0][c.fp])) / 100);
  assert.ok(win.LIB.find(x => x.id === 'travel-us-fares').data.lines.find(l => l.id === 'd_fare_pax').label.includes('USD'));
  FC.set('pct'); assert.strictEqual(FC.mode(), 'pct');
  assert.strictEqual(snap(), before);
});
ok('fare change: airport card follows the mode (fare rows and change attributes)', () => {
  const p = C.card('JFK');
  assert.ok(/class="uf-d up">\+5,2 %<\/span>/.test(p) && !p.includes('+15,43 $'));
  FC.set('usd'); const u = C.card('JFK'); FC.set('pct');
  assert.ok(u.includes('<span class="uf-d up">+15,43 $</span>') && u.includes('<td class="n">15,43 $</td>'));
});
console.log(n + ' tests ok');
