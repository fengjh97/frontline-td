import { chromium } from 'playwright';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto('http://localhost:4173/');
await page.waitForTimeout(3500);
await page.evaluate(() => globalThis.__goto('Story', { levelId: 'c06', mode: 'pre' }));
await page.waitForTimeout(1500);
await page.mouse.click(660, 34); // skip -> choice
await page.waitForTimeout(1000);
await page.screenshot({ path: 'assets_raw/shots/30_choice.png' });
await page.mouse.click(360, 560); // 选 A 死守
await page.waitForTimeout(1500);
const st = await page.evaluate(() => globalThis.__battle?.state ?? null);
const choice = await page.evaluate(() => JSON.parse(localStorage.getItem('frontline-td-profile-v2') ?? '{}').choices);
console.log('battle state:', st, 'choices:', choice, 'errors:', errors.length ? errors : 'none');
await browser.close();
