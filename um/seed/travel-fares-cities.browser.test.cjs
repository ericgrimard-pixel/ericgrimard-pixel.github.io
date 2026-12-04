// Browser test, Voyage · fares (cities) floor — Claude, 4 Dec 2026. Usage: node fares-city.test.cjs URL SHOTDIR
const { chromium } = require('playwright');
(async () => {
  const [url, shots] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  let ok = 0; const t = (c, m) => { if (c) ok++; else { console.error('FAIL', m); process.exitCode = 1; } };
  for (const vp of [{ width: 1400, height: 900, n: 'desk' }, { width: 390, height: 844, n: 'phone' }]) {
    const p = await b.newPage({ viewport: { width: vp.width, height: vp.height } });
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto(url + '#/travel', { waitUntil: 'load' });
    await p.waitForFunction(() => window.__umAggSys && window.__umAggSys() === 'travel-us', null, { timeout: 60000 });
    t(await p.evaluate(() => window.UM_FLOOR_BY && window.UM_FLOOR_BY['travel-us'].children.includes('travel-us-fares-cities')), 'fares floor under Voyage');
    await p.evaluate(() => { location.hash = '#travel-us-fares-cities'; });
    await p.waitForFunction(() => window.__umAggSys && window.__umAggSys() === 'travel-us-fares-cities', null, { timeout: 60000 });
    await p.waitForTimeout(2500);
    const a = await p.evaluate(() => window.__umAggregates());
    t(a.c1 === 127, 'Class 1 = 127 city markets: ' + a.c1);
    t(a.c2.some(c => c.ty === 'airline') && a.c2.some(c => c.ty === 'rich_to') && a.c2.some(c => c.ty === 'state'), 'Class 2 airlines, states, richest flows');
    t(await p.evaluate(() => document.querySelector('#um-universes [data-universe="travel"]') !== null), 'Voyage button still there');
    await p.screenshot({ path: `${shots}/fares-cities-${vp.n}.png` });
    t(errs.length === 0, 'no page error: ' + errs.join(' | '));
    await p.close();
  }
  await b.close(); console.log(ok + ' checks OK');
})();
