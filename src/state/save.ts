import { STARTER_DECK, STARTER_UNLOCKED, CARDS } from '../data/cards';
import { DECK_SIZE } from '../config';

export interface Profile {
  cleared: string[];      // level ids
  unlocked: string[];     // card ids
  deck: string[];         // card ids, up to DECK_SIZE
}

const KEY = 'frontline-td-profile-v1';

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Profile;
      p.unlocked = p.unlocked.filter((id) => CARDS[id]);
      p.deck = p.deck.filter((id) => p.unlocked.includes(id)).slice(0, DECK_SIZE);
      if (p.deck.length === 0) p.deck = [...STARTER_DECK];
      return p;
    }
  } catch { /* corrupted save -> reset */ }
  return { cleared: [], unlocked: [...STARTER_UNLOCKED], deck: [...STARTER_DECK] };
}

export function saveProfile(p: Profile): void {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function clearLevel(p: Profile, levelId: string, unlocks: string[]): string[] {
  const newlyUnlocked: string[] = [];
  if (!p.cleared.includes(levelId)) p.cleared.push(levelId);
  for (const id of unlocks) {
    if (!p.unlocked.includes(id)) {
      p.unlocked.push(id);
      newlyUnlocked.push(id);
    }
  }
  saveProfile(p);
  return newlyUnlocked;
}
