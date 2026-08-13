import { EnemyDef } from '../types';

/** 耐久锚定（docs/BALANCE.md）：步兵=55 为基准 1，BTR×8，BMP×12，T-72×30，T-90×40，Ka-52×25。 */
export const ENEMIES: Record<string, EnemyDef> = {
  infantry: {
    id: 'infantry', name: '动员步兵', nameEn: 'Mobilized Infantry',
    hp: 55, speed: 0.55, armor: 'none', bounty: 6, hqDmg: 4, scale: 0.72,
  },
  assault: {
    id: 'assault', name: '突击步兵', nameEn: 'Assault Infantry',
    hp: 95, speed: 0.85, armor: 'none', bounty: 9, hqDmg: 5, scale: 0.72,
  },
  btr82: {
    id: 'btr82', name: 'BTR-82A 装甲车', nameEn: 'BTR-82A',
    hp: 440, speed: 1.3, armor: 'light', bounty: 20, hqDmg: 8, scale: 0.95,
  },
  bmp3: {
    id: 'bmp3', name: 'BMP-3 步战车', nameEn: 'BMP-3',
    hp: 660, speed: 1.0, armor: 'light', bounty: 28, hqDmg: 10, scale: 0.95,
    attack: { dmg: 15, rof: 1, range: 2 },
  },
  t72: {
    id: 't72', name: 'T-72B3 坦克', nameEn: 'T-72B3',
    hp: 1650, speed: 0.7, armor: 'heavy', bounty: 55, hqDmg: 15, scale: 1.05,
    attack: { dmg: 60, rof: 0.25, range: 2.5 },
  },
  t90: {
    id: 't90', name: 'T-90M 坦克', nameEn: 'T-90M',
    hp: 2200, speed: 0.65, armor: 'heavy', bounty: 70, hqDmg: 18, scale: 1.05,
    attack: { dmg: 70, rof: 0.3, range: 2.5 },
  },
  shahed: {
    id: 'shahed', name: '天竺葵巡飞弹', nameEn: 'Shahed-136',
    hp: 120, speed: 1.7, armor: 'air', bounty: 12, hqDmg: 10, scale: 0.85,
    flying: true, drone: true,
  },
  ka52: {
    id: 'ka52', name: '卡-52 武装直升机', nameEn: 'Ka-52 Alligator',
    hp: 1375, speed: 0.9, armor: 'air', bounty: 50, hqDmg: 15, scale: 1.1,
    flying: true,
    attack: { dmg: 25, rof: 1, range: 3 },
  },
  wagner: {
    id: 'wagner', name: '雇佣兵突击组', nameEn: 'Assault Mercenaries',
    hp: 130, speed: 1.0, armor: 'none', bounty: 11, hqDmg: 6, scale: 0.75,
    attack: { dmg: 20, rof: 1.2, range: 1.2 },
  },
  efpv: {
    id: 'efpv', name: '敌方 FPV', nameEn: 'Hostile FPV',
    hp: 45, speed: 2.2, armor: 'air', bounty: 5, hqDmg: 4, scale: 0.55,
    flying: true, drone: true, huntsTowers: true,
  },
};
