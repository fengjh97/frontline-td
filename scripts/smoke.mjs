// Smoke test: boots the built game in headless Chrome, walks Menu -> Battle,
// places towers, clears wave 1, and asserts engine state via window.__battle.
// Usage: node scripts/smoke.mjs [url]
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const url = process.argv[2] ?? 'http://localhost:4173/';
const shots = new URL('../assets_raw/shots/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
const errors = [];
page.on('console', (m) => {
  if (m.type() !== 'error') return;
  const t = m.text();
  if (t.includes('404') || t.includes('Failed to process file')) return; // assets mid-pipeline
  errors.push(t);
});
page.on('pageerror', (e) => errors.push(String(e)));

const state = () => page.evaluate(() => globalThis.__battle?.state ?? null);
const drag = async (x1, y1, x2, y2) => {
  await page.mouse.move(x1, y1);
  await page.mouse.down();
  await page.mouse.move((x1 + x2) / 2, (y1 + y2) / 2, { steps: 8 });
  await page.mouse.move(x2, y2, { steps: 8 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await page.waitForTimeout(350);
};

await page.goto(url);
await page.waitForTimeout(2500);
await page.screenshot({ path: shots + '01_menu.png' });

await page.mouse.click(360, 400);          // level 1
await page.waitForTimeout(1000);
await page.mouse.click(360, 770);          // 部署阶段
await page.waitForTimeout(600);

// try to place every hand slot on buildable cells (twice, supply regrows)
const slots = [105, 277, 449, 621];
const cells = [[200, 200], [360, 360], [120, 760], [280, 840], [440, 440], [200, 360], [440, 760], [360, 200]];
let ci = 0;
for (let round = 0; round < 2; round++) {
  for (const sx of slots) {
    const [cx, cy] = cells[ci++ % cells.length];
    await drag(sx, 1120, cx, cy);
    await page.waitForTimeout(2200);
  }
}
const prep = await state();
console.log('after placement:', prep);
await page.screenshot({ path: shots + '05_placed.png' });

await page.mouse.click(610, 910);          // 开战
let last = null;
for (let i = 0; i < 24; i++) {
  await page.waitForTimeout(5000);
  last = await state();
  console.log(`t+${(i + 1) * 5}s`, last);
  if (i === 2) await page.screenshot({ path: shots + '06_wave.png' });
  if (last && last.phase !== 'wave') break;
}
await page.screenshot({ path: shots + '07_end.png' });

const ok = prep && prep.towers >= 1 && last && last.phase !== 'wave' && last.hqHp > 0;
console.log('console errors:', errors.length ? errors : 'none');
console.log(ok ? 'SMOKE PASS' : 'SMOKE FAIL');
await browser.close();
process.exit(ok && errors.length === 0 ? 0 : 1);
