import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://localhost:4173/');
await page.evaluate(() => localStorage.setItem('frontline-td-profile-v1', JSON.stringify({
  cleared: ['l1','l2','l3'],
  unlocked: ['rifle_squad','javelin','nlaw','stinger','mortar','fpv_strike','ammo_drop','dragon_teeth','gepard','himars','trench','bradley','starlink','bridge_demo','m777','switchblade','ew_station'],
  deck: ['rifle_squad','javelin','nlaw','stinger','mortar','gepard','bradley','ew_station'],
})));
await page.reload();
for (const [name, y] of [['l3', 700], ['l4', 850]]) {
  await page.waitForTimeout(2000);
  await page.mouse.click(360, y);
  await page.waitForTimeout(1000);
  await page.mouse.click(360, 770);           // 部署阶段
  await page.waitForTimeout(500);
  // fast-forward through every wave: spawn everything, then mass-kill via debug hook
  const waves = await page.evaluate(() => globalThis.__battle.scene.level.waves.length);
  for (let w = 0; w < waves; w++) {
    await page.evaluate(() => { const s = globalThis.__battle.scene; s.supply = 200; s.nextWave(); });
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(500);
      const st = await page.evaluate(() => {
        const s = globalThis.__battle.scene;
        for (const e of s.enemies) s.damageEnemy(e, 99999, 'he');
        return globalThis.__battle.state;
      });
      if (st.phase !== 'wave') break;
    }
    const phase = await page.evaluate(() => globalThis.__battle.state.phase);
    if (phase === 'break') await page.evaluate(() => { globalThis.__battle.scene.showStartButton; });
    if (phase === 'end') break;
    // dismiss draft if shown
    await page.mouse.click(360, 780); // skip link area
    await page.waitForTimeout(400);
  }
  const final = await page.evaluate(() => globalThis.__battle.state);
  console.log(name, 'final:', JSON.stringify(final));
  await page.screenshot({ path: `/Users/nianian/Documents/08_GitHub/frontline-td/assets_raw/shots/20_${name}.png` });
  await page.goto('http://localhost:4173/');
}
console.log('pageerrors:', errors.length ? errors : 'none');
await browser.close();
process.exit(errors.length ? 1 : 0);
