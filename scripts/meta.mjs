// Meta-progression test: force a level-1 victory, then verify unlocks persist,
// level 2 opens on the menu, and the deck builder works.
import { chromium } from 'playwright';
import { mkdirSync } from 'fs';

const url = process.argv[2] ?? 'http://localhost:4173/';
const shots = new URL('../assets_raw/shots/', import.meta.url).pathname;
mkdirSync(shots, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 720, height: 1280 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(url);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(3500);
await page.mouse.click(360, 320);   // level 1
await page.waitForTimeout(1000);
await page.mouse.click(360, 770);   // 部署阶段
await page.waitForTimeout(600);
await page.evaluate(() => globalThis.__battle.scene.victory());
await page.waitForTimeout(1200);
await page.screenshot({ path: shots + '10_victory.png' });

const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('frontline-td-profile-v1')));
console.log('profile:', profile.cleared, 'unlocked:', profile.unlocked.length);

await page.mouse.click(360, 820);   // 返回战役地图
await page.waitForTimeout(1200);
await page.screenshot({ path: shots + '11_menu_after.png' });

// level 2 should now be clickable
await page.mouse.click(360, 478);
await page.waitForTimeout(1200);
const inBattle = await page.evaluate(() => !!globalThis.__battle);
console.log('level2 enterable:', inBattle);
await page.screenshot({ path: shots + '12_l2_brief.png' });

// back out via reload, open deck builder
await page.goto(url);
await page.waitForTimeout(2000);
await page.mouse.click(360, 1142);  // 部署卡组
await page.waitForTimeout(900);
await page.screenshot({ path: shots + '13_deck.png' });
// toggle first card off then on
await page.mouse.click(152, 300);
await page.waitForTimeout(300);
const deckAfter = await page.evaluate(() => JSON.parse(localStorage.getItem('frontline-td-profile-v1')).deck.length);
console.log('deck after toggle:', deckAfter);

const ok = profile.cleared.includes('l1') && profile.unlocked.length === 11 && inBattle && deckAfter === 7;
console.log('errors:', errors.length ? errors : 'none');
console.log(ok ? 'META PASS' : 'META FAIL');
await browser.close();
process.exit(ok && errors.length === 0 ? 0 : 1);
