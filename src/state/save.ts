import { STARTER_DECK, STARTER_UNLOCKED, CARDS } from '../data/cards';
import { DECK_SIZE } from '../config';

export interface Profile {
  cleared: string[];              // level ids (c01..c20)
  unlocked: string[];             // card ids
  deck: string[];                 // card ids, up to DECK_SIZE
  brothersDead: string[];         // brother ids lost so far
  choices: Record<string, string>; // choiceId -> 'a' | 'b'
  finished: boolean;              // 看过终章
}

const KEY = 'frontline-td-profile-v2';

export function loadProfile(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Profile>;
      const p: Profile = {
        cleared: parsed.cleared ?? [],
        unlocked: parsed.unlocked ?? [...STARTER_UNLOCKED],
        deck: parsed.deck ?? [...STARTER_DECK],
        brothersDead: parsed.brothersDead ?? [],
        choices: parsed.choices ?? {},
        finished: parsed.finished ?? false,
      };
      p.unlocked = p.unlocked.filter((id) => CARDS[id]);
      p.deck = p.deck.filter((id) => p.unlocked.includes(id)).slice(0, DECK_SIZE);
      if (p.deck.length === 0) p.deck = [...STARTER_DECK];
      return p;
    }
  } catch { /* corrupted save -> reset */ }
  return {
    cleared: [], unlocked: [...STARTER_UNLOCKED], deck: [...STARTER_DECK],
    brothersDead: [], choices: {}, finished: false,
  };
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

export function markDeath(p: Profile, brotherId: string): void {
  if (!p.brothersDead.includes(brotherId)) p.brothersDead.push(brotherId);
  saveProfile(p);
}
