// Meta test: force c01 victory -> post story -> results -> unlocks persist,
// level 2 opens via story, deck builder works.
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
await page.waitForTimeout(4000);

// enter battle directly, then force victory
await page.evaluate(() => globalThis.__goto('Battle', { levelId: 'c01' }));
await page.waitForTimeout(1200);
await page.evaluate(() => globalThis.__battle.scene.victory());
await page.waitForTimeout(2500);
await page.screenshot({ path: shots + '10_post_story.png' });

// tap through post dialogue lines (each line: 1 tap to complete, 1 to advance)
for (let i = 0; i < 10; i++) {
  await page.mouse.click(360, 640);
  await page.waitForTimeout(450);
}
await page.screenshot({ path: shots + '11_results.png' });

const profile = await page.evaluate(() => JSON.parse(localStorage.getItem('frontline-td-profile-v2')));
console.log('cleared:', profile.cleared, 'unlocked:', profile.unlocked.length);

// back to menu
await page.mouse.click(360, 850);
await page.waitForTimeout(1500);
await page.screenshot({ path: shots + '12_menu_after.png' });

// level 2 should be clickable -> story scene
await page.mouse.click(360, 490);
await page.waitForTimeout(1500);
await page.screenshot({ path: shots + '13_l2_story.png' });
await page.mouse.click(660, 34); // skip
await page.waitForTimeout(1200);
const inBattle = await page.evaluate(() => !!globalThis.__battle && globalThis.__battle.state.phase === 'prep');
console.log('level2 enterable:', inBattle);

// deck builder
await page.goto(url);
await page.waitForTimeout(2500);
await page.mouse.click(360, 1162);
await page.waitForTimeout(900);
await page.screenshot({ path: shots + '14_deck.png' });
await page.mouse.click(152, 300);
await page.waitForTimeout(400);
const deckAfter = await page.evaluate(() => JSON.parse(localStorage.getItem('frontline-td-profile-v2')).deck.length);
console.log('deck after toggle:', deckAfter);

const ok = profile.cleared.includes('c01') && profile.unlocked.length === 9 && inBattle && deckAfter === 7;
console.log('errors:', errors.length ? errors : 'none');
console.log(ok ? 'META PASS' : 'META FAIL');
await browser.close();
process.exit(ok && errors.length === 0 ? 0 : 1);
