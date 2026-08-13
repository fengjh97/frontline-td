// Stress-run key campaign levels end-to-end with a debug mass-kill loop:
// exercises single/multi spawns, air waves, wagner/efpv, glide bombs, choices.
import { chromium } from 'playwright';

const url = process.argv[2] ?? 'http://localhost:4173/';
const LEVELS = process.argv[3] ? process.argv[3].split(',') : ['c03', 'c07', 'c11', 'c14', 'c15', 'c18', 'c19', 'c20'];

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(url);
await page.evaluate(() => {
  const all = ['rifle_squad','javelin','nlaw','stinger','mortar','gepard','ew_station','bradley','m777','leopard2','patriot','fpv_strike','switchblade','himars','tb2_strike','minefield','storm_shadow','f16','starlink','ammo_drop','medevac','dragon_teeth','trench','bridge_demo'];
  localStorage.setItem('frontline-td-profile-v2', JSON.stringify({
    cleared: ['c01','c02','c03','c04','c05','c06','c07','c08','c09','c10','c11','c12','c13','c14','c15','c16','c17','c18','c19'],
    unlocked: all,
    deck: ['javelin','gepard','patriot','m777','himars','f16','medevac','dragon_teeth'],
    brothersDead: ['mykola','lukas','davyd','pawel','taras','sashko','polkovnyk'],
    choices: { izyum: 'a', bakhmut: 'a', robotyne: 'b' },
    finished: false,
  }));
});
await page.reload();
await page.waitForTimeout(3500);

for (const id of LEVELS) {
  await page.evaluate((lid) => globalThis.__goto('Battle', { levelId: lid }), id);
  await page.waitForTimeout(1200);
  const waves = await page.evaluate(() => globalThis.__battle.scene.level.waves.length);
  let finished = false;
  for (let w = 0; w < waves + 1 && !finished; w++) {
    const advanced = await page.evaluate(() => {
      const s = globalThis.__battle.scene;
      if (!s.scene.isActive()) return false;
      if (s.phase === 'prep' || s.phase === 'break') { s.supply = 200; s.startBtn?.destroy(); s.startBtn = undefined; s.nextWave(); }
      return s.phase !== 'end';
    });
    if (!advanced) { finished = true; break; }
    for (let i = 0; i < 60; i++) {
      await page.waitForTimeout(400);
      const st = await page.evaluate(() => {
        const s = globalThis.__battle.scene;
        if (!s.scene.isActive()) return { phase: 'end' };
        for (const e of s.enemies) s.damageEnemy(e, 99999, 'he');
        return globalThis.__battle.state;
      });
      if (st.phase === 'end') { finished = true; break; }
      if (st.phase !== 'wave') break;
    }
    // dismiss draft overlay if present (skip link)
    await page.mouse.click(360, 780);
    await page.waitForTimeout(300);
  }
  const final = await page.evaluate(() => globalThis.__battle.state);
  console.log(id, `waves=${waves}`, 'final:', JSON.stringify(final));
}

console.log('pageerrors:', errors.length ? errors : 'none');
console.log(errors.length ? 'LVLCHECK FAIL' : 'LVLCHECK PASS');
await browser.close();
process.exit(errors.length ? 1 : 0);
