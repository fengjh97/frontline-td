export type DmgType = 'bullet' | 'autocannon' | 'at' | 'he' | 'aa';
export type Armor = 'none' | 'light' | 'heavy' | 'air';
export type CardKind = 'unit' | 'tactic' | 'support' | 'engineering';

/** damage multiplier: attacker dmgType vs target armor */
export const DMG_MATRIX: Record<DmgType, Record<Armor, number>> = {
  bullet:     { none: 1.0, light: 0.4,  heavy: 0.1,  air: 0.5 },
  autocannon: { none: 1.1, light: 0.9,  heavy: 0.25, air: 0.9 },
  at:         { none: 0.6, light: 1.3,  heavy: 1.5,  air: 0.3 },
  he:         { none: 1.4, light: 0.8,  heavy: 0.45, air: 0.4 },
  aa:         { none: 0.2, light: 0.1,  heavy: 0.05, air: 1.5 },
};

export interface TowerDef {
  hp: number;
  dmg: number;          // per shot
  rof: number;          // shots per second
  range: number;        // cells
  minRange?: number;    // cells (artillery)
  dmgType: DmgType;
  targets: 'ground' | 'air' | 'both';
  aoe?: number;         // splash radius in cells
  burst?: number;       // shots per trigger (e.g. autocannon burst)
  jamAura?: { radius: number; slowFactor: number }; // EW: slows air/drones, no damage
}

export interface StrikeDef {
  dmg: number;
  radius: number;       // cells
  dmgType: DmgType;
  hits: number;         // number of impacts spread in radius
  airOnly?: boolean;
}

export interface CardDef {
  id: string;
  name: string;
  nameEn: string;
  kind: CardKind;
  cost: number;
  desc: string;
  unit?: TowerDef;
  strike?: StrikeDef;
  mines?: { charges: number; dmg: number };
  support?: 'starlink' | 'ammo' | 'medevac';
  eng?: 'dragon_teeth' | 'trench' | 'bridge_demo';
}

export interface EnemyDef {
  id: string;
  name: string;
  nameEn: string;
  hp: number;
  speed: number;        // cells per second
  armor: Armor;
  bounty: number;       // supply on kill
  hqDmg: number;        // HQ damage on leak
  flying?: boolean;
  drone?: boolean;      // affected by EW jam
  huntsTowers?: boolean; // kamikaze: dives at nearest tower instead of HQ
  attack?: { dmg: number; rof: number; range: number }; // fires at towers
  scale: number;        // sprite display scale relative to cell
}

export interface WaveEntry {
  enemy: string;
  count: number;
  gap: number;          // seconds between spawns
  delay?: number;       // seconds after wave start
  spawn?: number;       // spawn index
}

export interface LevelDef {
  id: string;
  name: string;
  subtitle: string;
  mapKey: string;
  hqHp: number;
  startSupply: number;
  waves: WaveEntry[][];
  unlocksOnClear: string[];
  brief: string;
  /** 滑翔炸弹事件：从第 fromWave 波(0-based)起每 interval 秒随机轰炸我方一格 */
  bombs?: { fromWave: number; interval: number; dmg: number };
}
