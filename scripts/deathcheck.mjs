import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://localhost:4173/');
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(3500);
await page.evaluate(() => globalThis.__goto('Battle', { levelId: 'c03' }));
await page.waitForTimeout(1000);
await page.evaluate(() => globalThis.__battle.scene.victory());
await page.waitForTimeout(2500);
// tap through post (1 line) then death fade
for (let i = 0; i < 4; i++) { await page.mouse.click(360, 640); await page.waitForTimeout(600); }
await page.waitForTimeout(1500);
await page.mouse.click(360, 640);
await page.waitForTimeout(800);
await page.screenshot({ path: 'assets_raw/shots/31_death.png' });
for (let i = 0; i < 10; i++) { await page.mouse.click(360, 640); await page.waitForTimeout(400); }
const dead = await page.evaluate(() => JSON.parse(localStorage.getItem('frontline-td-profile-v2')).brothersDead);
console.log('brothersDead:', dead, 'errors:', errors.length ? errors : 'none');
await browser.close();
