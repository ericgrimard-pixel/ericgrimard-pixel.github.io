// Browser test for travel-route.js (Claude, 3 Dec 2026; v21.38: real DOT fares loaded before the fixture step). Usage: node route.test.cjs URL FARES_FIXTURE_JS SHOTDIR
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [url, fx, shots] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let ok = 0; const fail = m => { console.error('FAIL', m); process.exitCode = 1; }; const t = (c, m) => c ? ok++ : fail(m);
  for (const vp of [{ width: 1400, height: 900, n: 'desk' }, { width: 390, height: 844, n: 'phone' }]) {
    const p = await b.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url + '#/travel', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__umAggSys && window.__umAggSys() === 'travel-us', null, { timeout: 60000 });
    await p.waitForFunction(() => { const e = document.getElementById('um-travel-route'); return e && !e.hidden; }, null, { timeout: 10000 });
    t(true, 'bar visible on Voyage');
    // 1. No fares loaded: JFK -> LAX
    let r = await p.evaluate(() => window.UM_TRAVEL_ROUTE.apply('JFK', 'LAX'));
    t(r && r.refs.length === 2, 'two airports found');
    t(await p.evaluate(() => window.__umTravelRoute.refs.every(x => window.__umPicked(x))), 'both in evidence in the scene');
    let txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
    t(/Tarif par passager/.test(txt) && /Tarif au mille/.test(txt) && /2026 Q1/.test(txt), 'v21.38: DOT fares loaded (travel-fares.js)');
    t(/milles/.test(txt) && /sans escale, DOT/.test(txt) && /JFK ↔ LAX|LAX ↔ JFK/.test(txt), 'v21.38: DOT airport-pair market JFK–LAX (Table 1a)');
    t(/[-−]4,9 %/.test(txt) && !/26,23/.test(txt), 'v21.39: fare change in % by default (JFK -> LAX -4,9 %)');
    await p.evaluate(() => window.UM_FARE_CHANGE.set('usd'));
    txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
    t(/[-−]26,23 \$/.test(txt) && !/-4,9 %|−4,9 %/.test(txt), 'v21.39: fare change in $ on demand (JFK -> LAX -26,23 $), card re-drawn');
    await p.evaluate(() => window.UM_FARE_CHANGE.set('pct'));
    txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
    t(/-4,9 %|−4,9 %/.test(txt), 'v21.39: back to %');
    t(/2013/.test(txt) && /2023/.test(txt), 'NYC days rows shown');
    // other origin from the new file
    await p.evaluate(() => window.UM_TRAVEL_ROUTE.apply('SEA', 'LAX'));
    txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
    t(/2014/.test(txt) && /réel/.test(txt), 'SEA days 2014 with actual-time label');
    t(await p.evaluate(() => !window.__umPicked({ kind: 1, idx: window.__umAggregates().c1Items.find(x => x.name === 'JFK').idx })), 'previous pair released');
    // keep another pick: pick ATL by hand, change pair, ATL stays
    await p.evaluate(() => { const i = window.__umAggregates().c1Items.find(x => x.name === 'ATL').idx; window.__umSetPick({ kind: 1, idx: i }, true); window.UM_TRAVEL_ROUTE.apply('IAH', 'DEN'); });
    t(await p.evaluate(() => window.__umPicked({ kind: 1, idx: window.__umAggregates().c1Items.find(x => x.name === 'ATL').idx })), 'other picks kept');
    // 2. Test-only fares fixture injected
    await p.addScriptTag({ content: fs.readFileSync(fx, 'utf8') });
    await p.evaluate(() => window.UM_TRAVEL_ROUTE.apply('LAX', 'JFK'));
    txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
    t(/Tarif par passager/.test(txt) && /Tarif au mille/.test(txt), 'both measures shown');
    t(/2025 Q4/.test(txt) && /2026 Q1/.test(txt), 'T0 and T1 labels');
    t(/2[\s ]475 milles/.test(txt) && /sans escale, DOT/.test(txt), 'DOT distance used when present');
    t(/-8,6 %|−8,6 %/.test(txt) && !/30,00/.test(txt), 'change T0→T1 shown in % by default (350→320)');
    await p.evaluate(() => window.UM_FARE_CHANGE.set('usd'));
    txt = await p.evaluate(() => document.getElementById('tr-card').innerText);
    t(/-30,00 \$|−30,00 \$/.test(txt), 'change T0→T1 shown in $ on demand (350→320)');
    await p.screenshot({ path: `${shots}/route-usd-${vp.n}.png` });
    await p.evaluate(() => window.UM_FARE_CHANGE.set('pct'));
    await p.screenshot({ path: `${shots}/route-${vp.n}.png` });
    // 3. ✕ releases
    await p.click('#tr-x');
    t(await p.evaluate(() => !window.__umTravelRoute && document.getElementById('tr-card').hidden), '✕ releases');
    // 4. hidden elsewhere
    await p.evaluate(() => { location.hash = '#/sante'; });
    await p.waitForFunction(() => window.__umAggSys && window.__umAggSys() !== 'travel-us', null, { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(1200);
    t(await p.evaluate(() => document.getElementById('um-travel-route').hidden), 'hidden outside Voyage');
    t(errs.length === 0, 'no page error: ' + errs.join(' | '));
    await p.close();
  }
  await b.close(); console.log(ok + ' checks OK');
})();
