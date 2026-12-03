/* Node test (no browser): the Voyage airport fiche with flight days Mon–Sun (v21.34).
   Data: engine/data/travel-us-nyc-days.js (Claude, BTS via nycflights13 / nycflights23, CC0). */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const win = { LIB: [] };
const ctx = vm.createContext({ window: win });
for (const f of ['engine/data/lib-travel-us-501.js', 'engine/data/travel-us-nyc-days.js', 'engine/travel-days.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
}
const D = JSON.parse(JSON.stringify(win.UM_TRAVEL_NYC_DAYS)), T = win.UM_TRAVEL_DAYS;
const tk = win.LIB.find(x => x.id === 'travel-us').data.t.map(t => t.s);
let n = 0; const ok = (name, fn) => { fn(); n++; console.log('ok  ' + name); };

ok('data: 1031 rows, CSV SHA-256 8a7507b8…584e, two takes', () => {
  assert.strictEqual(D.rows.length, 1031);
  assert.ok(D.meta.csv_sha256.startsWith('8a7507b8') && D.meta.csv_sha256.endsWith('584e'));
  assert.deepStrictEqual(D.meta.years, [2013, 2023]);
  assert.deepStrictEqual(D.meta.origins, ['EWR', 'JFK', 'LGA']);
  assert.strictEqual(D.rows.filter(r => r[0] === 2013).length, 439);
  assert.strictEqual(D.rows.filter(r => r[0] === 2023).length, 592);
});
ok('501 airports in the lib; EWR, JFK, LGA among them', () => {
  assert.strictEqual(tk.length, 501);
  ['EWR', 'JFK', 'LGA'].forEach(a => assert.ok(tk.includes(a), a));
});
ok('NYC cards: every route of the airport, both years, days and departure times', () => {
  const counts = { EWR: [137, 193], JFK: [147, 173], LGA: [155, 226] };
  for (const a of ['EWR', 'JFK', 'LGA']) {
    const h = T.card(a);
    assert.ok(h.includes('data-year="2013"') && h.includes('data-year="2023"'), a);
    assert.strictEqual((h.match(/<tr data-days=/g) || []).length, counts[a][0] + counts[a][1], a);
    assert.ok(/\d\d:\d\d · \d\d:\d\d · \d\d:\d\d/.test(h), a + ' departure times');
    assert.ok(h.includes('PBI') && h.includes('MVY'), a + ' PBI / MVY gap note');
    assert.ok(h.includes('À VÉRIFIER'), a);
    assert.ok(h.includes('BTS') && h.includes('CC0'), a + ' source');
    assert.ok(!h.includes('INCOMPLET : jours de vol'), a + ' has its days');
  }
});
ok('JFK card: a route that flies Monday to Sunday (MTWTFSS) is shown as such', () => {
  assert.ok(T.card('JFK').includes('data-days="MTWTFSS"'));
});
ok('every other airport carries the visible gap flag [INCOMPLET : jours de vol]', () => {
  const others = tk.filter(a => !['EWR', 'JFK', 'LGA'].includes(a));
  assert.strictEqual(others.length, 498);
  others.forEach(a => assert.ok(T.card(a).includes('INCOMPLET : jours de vol'), a));
});
ok('ABQ (served from NYC): flag + arrivals from NYC; days equal the two-takes file', () => {
  const h = T.card('ABQ');
  assert.strictEqual((h.match(/<tr data-days=/g) || []).length, 3);
  const sum = (y) => [0, 1, 2, 3, 4, 5, 6].map(i => D.rows.filter(r => r[0] === y && r[2] === 'ABQ').reduce((s, r) => s + r[7 + i], 0));
  assert.deepStrictEqual(sum(2013), [37, 37, 36, 36, 36, 36, 36]);
  assert.deepStrictEqual(sum(2023), [33, 32, 32, 33, 33, 32, 33]);
});
ok('an airport with no NYC service still shows the flag and says so', () => {
  const served = new Set(D.rows.map(r => r[2]));
  const none = tk.find(a => !served.has(a) && !['EWR', 'JFK', 'LGA'].includes(a));
  assert.ok(none);
  const h = T.card(none);
  assert.ok(h.includes('INCOMPLET : jours de vol') && h.includes('Aucun vol depuis New York'), none);
});
ok('116 destinations of the 501 are served from NYC; 6 outside the 501 (BQN MVY PBI PSE SJU STT)', () => {
  const d = new Set(D.rows.filter(r => r[3]).map(r => r[2]));
  assert.strictEqual(d.size, 116);
  assert.deepStrictEqual(D.meta.outside501, ['BQN', 'MVY', 'PBI', 'PSE', 'SJU', 'STT']);
  d.forEach(a => assert.ok(tk.includes(a), a));
});
console.log('travel days fiche checks passed (' + n + ')');
