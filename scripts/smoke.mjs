// Smoke test: Menu -> Story (skip) -> Battle -> place towers -> clear wave 1.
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
  if (t.includes('404') || t.includes('Failed to process file')) return;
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
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(4200);
await page.screenshot({ path: shots + '01_menu.png' });

await page.mouse.click(360, 370);          // 第1关 霍斯托梅尔
await page.waitForTimeout(1500);
await page.screenshot({ path: shots + '02_story.png' });
await page.mouse.click(660, 34);           // 跳过剧情
await page.waitForTimeout(1200);

// place hand cards on buildable cells (hostomel: open cells beside the roads)
const slots = [105, 277, 449, 621];
const cells = [[280, 280], [520, 280], [280, 520], [520, 680], [200, 440], [360, 760], [200, 760], [520, 440]];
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

await page.mouse.click(610, 908);          // 开战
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
