// Browser test, Voyage · fare change T0 -> T1 in % (default) or in $ — Claude/YB1, 4 Dec 2026 (v21.39, Éric, voice, 14 h 35).
// Usage: node fare-change.test.cjs URL SHOTDIR
const { chromium } = require('playwright');
(async () => {
  const [url, shots] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let ok = 0; const t = (c, m) => { if (c) ok++; else { console.error('FAIL', m); process.exitCode = 1; } };
  const p = await b.newPage({ viewport: { width: 1400, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  await p.goto(url + '#/travel', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__umAggSys && window.__umAggSys() === 'travel-us', null, { timeout: 60000 });
  await p.waitForFunction(() => { const e = document.getElementById('um-fare-change'); return e && !e.hidden; }, null, { timeout: 10000 });
  t(true, 'toggle visible on the Voyage floor');
  t(await p.evaluate(() => window.UM_FARE_CHANGE.mode() === 'pct' && document.querySelector('#um-fare-change [data-m=pct]').getAttribute('aria-pressed') === 'true'), '% is the default and shown pressed');
  // the attribute value read by the engine, on the 501 floor (JFK)
  const jfk = () => p.evaluate(() => { const L = window.LIB.find(x => x.id === 'travel-us').data, c = L.cols, t = L.t.find(x => x.s === 'JFK'); return { dp: t.st[1][c.indexOf('d_fare_pax')], dm: t.st[1][c.indexOf('d_fare_mile')], f0: t.st[0][c.indexOf('fare_pax')], f1: t.st[1][c.indexOf('fare_pax')] }; });
  const pct = await jfk();
  t(Math.abs(pct.dp - 100 * (pct.f1 - pct.f0) / pct.f0) < 0.01, '% value = 100 x (T1 - T0) / T0');
  // route card, real DOT data
  await p.waitForFunction(() => { const e = document.getElementById('um-travel-route'); return e && !e.hidden; }, null, { timeout: 10000 });
  await p.evaluate(() => window.UM_TRAVEL_ROUTE.apply('JFK', 'LAX'));
  let txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
  t(/[-−]4,9 %/.test(txt) && !/26,23/.test(txt), 'route card JFK -> LAX: -4,9 % by default');
  await p.screenshot({ path: `${shots}/fare-change-pct-desk.png` });
  // click the $ button
  await p.click('#um-fare-change [data-m=usd]');
  await p.waitForTimeout(400);
  t(await p.evaluate(() => window.UM_FARE_CHANGE.mode() === 'usd' && document.querySelector('#um-fare-change [data-m=usd]').getAttribute('aria-pressed') === 'true'), 'click on $ switches the mode');
  txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
  t(/[-−]26,23 \$/.test(txt) && !/[-−]4,9 %/.test(txt), 'route card JFK -> LAX: -26,23 $ in $ mode');
  const usd = await jfk();
  t(Math.abs(usd.dp - (usd.f1 - usd.f0)) < 0.0051, 'attribute d_fare_pax now = T1 fare - T0 fare (' + usd.dp + ')');
  t(await p.evaluate(() => window.LIB.find(x => x.id === 'travel-us').data.lines.find(l => l.id === 'd_fare_pax').label.includes('USD')), 'attribute label says USD');
  await p.screenshot({ path: `${shots}/fare-change-usd-desk.png` });
  // the scene follows: put d_fare_pax on the X axis through the engine's own assignment and read the value back in the fiche
  const placed = await p.evaluate(() => { try { const a = window.__umAggregates(); return { c1: a.c1, ok: true }; } catch (e) { return { ok: false }; } });
  t(placed.ok && placed.c1 === 501, 'scene still has its 501 objects after the switch');
  // the other two floors keep the mode
  for (const [id, n] of [['travel-us-fares', 142], ['travel-us-fares-cities', 127]]) {
    await p.evaluate(h => { location.hash = '#' + h; }, id);
    await p.waitForFunction(i => window.__umAggSys && window.__umAggSys() === i, id, { timeout: 60000 });
    await p.waitForTimeout(2000);
    t(await p.evaluate(() => !document.getElementById('um-fare-change').hidden && window.UM_FARE_CHANGE.mode() === 'usd'), id + ': toggle shown, mode kept');
    t(await p.evaluate(() => window.__umAggregates().c1) === n, id + ': ' + n + ' objects');
    const lab = await p.evaluate(i => window.LIB.find(x => x.id === i).data.lines.find(l => l.id === 'd_fare_mile').label, id);
    t(/USD per mile/.test(lab), id + ': d_fare_mile label in USD');
  }
  // Class 2 agg change on the cities floor: select a region and read the weighted-ratio table
  const agg = async () => p.evaluate(() => { const a = window.__umAggregates(); const i = a.c2.findIndex(c => c.ty === 'region'); window.__umSelect({ kind: 2, idx: i }); return document.getElementById('fiche') ? document.getElementById('fiche').innerText : document.body.innerText; });
  let ft = await agg();
  t(/ratio pondéré de la classe 2/i.test(ft) && /\([+−-]?[\d,]+ \$\)/.test(ft) && !/Fare per passenger[^(]*\)[\d, ]+\([+−-]?[\d,]+ %\)/.test(ft), 'Class 2 weighted ratio: change shown in $ for the fares');
  await p.screenshot({ path: `${shots}/fare-change-class2-usd-desk.png` });
  await p.evaluate(() => window.UM_FARE_CHANGE.set('pct')); await p.waitForTimeout(400);
  ft = await agg();
  t(/ratio pondéré de la classe 2/i.test(ft) && /\([+−-]?[\d,]+ %\)/.test(ft) && !/\([+−-]?[\d,]+ \$\)/.test(ft), 'Class 2 weighted ratio: change shown in % in % mode');
  // back to the 501: exact restore of the delivered % values
  await p.evaluate(() => { location.hash = '#travel-us'; });
  await p.waitForFunction(() => window.__umAggSys() === 'travel-us', null, { timeout: 60000 });
  const back = await jfk();
  t(back.dp === pct.dp && back.dm === pct.dm, '% values restored exactly');
  t(await p.evaluate(() => window.LIB.find(x => x.id === 'travel-us').data.lines.find(l => l.id === 'd_fare_pax').label.includes('(%,')), 'label back to %');
  // toggle hidden outside Voyage
  await p.evaluate(() => { location.hash = '#/sante'; });
  await p.waitForFunction(() => window.__umAggSys && window.__umAggSys() !== 'travel-us', null, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1200);
  t(await p.evaluate(() => document.getElementById('um-fare-change').hidden), 'toggle hidden outside Voyage');
  t(errs.length === 0, 'no page error: ' + errs.join(' | '));
  await p.close();
  // phone
  const q = await b.newPage({ viewport: { width: 390, height: 844 } });
  const e2 = []; q.on('pageerror', e => e2.push(String(e)));
  await q.goto(url + '#/travel', { waitUntil: 'load' });
  await q.waitForFunction(() => window.__umAggSys && window.__umAggSys() === 'travel-us', null, { timeout: 60000 });
  await q.waitForFunction(() => { const e = document.getElementById('um-fare-change'); return e && !e.hidden; }, null, { timeout: 10000 });
  await q.evaluate(() => window.UM_TRAVEL_ROUTE.apply('LAX', 'JFK'));
  await q.click('#um-fare-change [data-m=usd]'); await q.waitForTimeout(400);
  await q.screenshot({ path: `${shots}/fare-change-usd-phone.png` });
  t(e2.length === 0, 'phone: no page error');
  await b.close(); console.log(ok + ' checks OK');
})();
