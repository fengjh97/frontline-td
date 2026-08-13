import { CardDef } from '../types';

/** 数值锚定见 docs/BALANCE.md：造价≈真实造价比开平方压缩，克制关系来自弹药物理。 */
export const CARDS: Record<string, CardDef> = {
  // ── 单位/塔卡 ──────────────────────────────────────────────
  rifle_squad: {
    id: 'rifle_squad', name: '步兵火力组', nameEn: 'PKM Fire Team', kind: 'unit', cost: 40,
    desc: 'PKM机枪工事。对步兵优秀，对装甲几乎无效。',
    unit: { hp: 220, dmg: 12, rof: 5, range: 2.6, dmgType: 'bullet', targets: 'ground' },
  },
  nlaw: {
    id: 'nlaw', name: 'NLAW 小组', nameEn: 'NLAW Team', kind: 'unit', cost: 55,
    desc: '便携反坦克。射程短、造价低，顶攻穿甲可靠。',
    unit: { hp: 160, dmg: 170, rof: 0.25, range: 2.5, dmgType: 'at', targets: 'ground' },
  },
  javelin: {
    id: 'javelin', name: '标枪反坦克组', nameEn: 'Javelin ATGM', kind: 'unit', cost: 90,
    desc: 'FGM-148 顶攻导弹，2.5km 射程。重甲杀手，装填慢。',
    unit: { hp: 180, dmg: 260, rof: 0.22, range: 4, dmgType: 'at', targets: 'ground' },
  },
  stinger: {
    id: 'stinger', name: '毒刺防空组', nameEn: 'Stinger MANPADS', kind: 'unit', cost: 60,
    desc: '便携红外防空。只能对空，对直升机交换比极佳。',
    unit: { hp: 170, dmg: 130, rof: 0.5, range: 4.5, dmgType: 'aa', targets: 'air' },
  },
  mortar: {
    id: 'mortar', name: '120mm 迫击炮', nameEn: '120mm Mortar', kind: 'unit', cost: 80,
    desc: '曲射面杀伤，有射击死区。步兵集群克星。',
    unit: { hp: 200, dmg: 70, rof: 0.33, range: 5, minRange: 1.6, dmgType: 'he', targets: 'ground', aoe: 1.2 },
  },
  gepard: {
    id: 'gepard', name: '猎豹防空炮', nameEn: 'Gepard SPAAG', kind: 'unit', cost: 110,
    desc: '双35mm 高射速。无人机克星，也能扫射轻装甲。',
    unit: { hp: 400, dmg: 9, rof: 10, range: 4, dmgType: 'autocannon', targets: 'both' },
  },
  ew_station: {
    id: 'ew_station', name: '电子战站', nameEn: 'EW Jammer', kind: 'unit', cost: 70,
    desc: '不造成伤害。干扰范围内无人机导航，使其大幅减速。',
    unit: { hp: 200, dmg: 0, rof: 0, range: 0, dmgType: 'bullet', targets: 'ground', jamAura: { radius: 2.8, slowFactor: 0.35 } },
  },
  bradley: {
    id: 'bradley', name: '布拉德利步战车', nameEn: 'M2 Bradley', kind: 'unit', cost: 120,
    desc: '25mm 链炮压制轻甲与步兵，皮实耐打。',
    unit: { hp: 550, dmg: 14, rof: 6, range: 3.5, dmgType: 'autocannon', targets: 'both' },
  },
  m777: {
    id: 'm777', name: 'M777 榴弹炮', nameEn: 'M777 Howitzer', kind: 'unit', cost: 150,
    desc: '155mm 超远程面杀伤，近处打不着。',
    unit: { hp: 220, dmg: 160, rof: 0.2, range: 7.5, minRange: 2.2, dmgType: 'he', targets: 'ground', aoe: 1.6 },
  },
  leopard2: {
    id: 'leopard2', name: '豹2坦克掩体', nameEn: 'Leopard 2A6', kind: 'unit', cost: 180,
    desc: '120mm 滑膛炮车体掩蔽射击位。单发穿甲极强。',
    unit: { hp: 900, dmg: 320, rof: 0.4, range: 4, dmgType: 'at', targets: 'ground' },
  },

  // ── 战术打击卡 ────────────────────────────────────────────
  fpv_strike: {
    id: 'fpv_strike', name: 'FPV 无人机', nameEn: 'FPV Strike', kind: 'tactic', cost: 35,
    desc: '自杀式穿越机点名一个目标。廉价的装甲开罐器。',
    strike: { dmg: 200, radius: 0.4, dmgType: 'at', hits: 1 },
  },
  switchblade: {
    id: 'switchblade', name: '弹簧刀-600', nameEn: 'Switchblade 600', kind: 'tactic', cost: 70,
    desc: '巡飞弹俯冲攻顶，标枪同源战斗部。',
    strike: { dmg: 320, radius: 0.4, dmgType: 'at', hits: 1 },
  },
  himars: {
    id: 'himars', name: '海马斯齐射', nameEn: 'HIMARS Salvo', kind: 'tactic', cost: 130,
    desc: '6 发 GMLRS 覆盖目标区。攒够补给，抹掉一支纵队。',
    strike: { dmg: 220, radius: 2.2, dmgType: 'he', hits: 6 },
  },
  tb2_strike: {
    id: 'tb2_strike', name: 'TB2 空袭', nameEn: 'TB2 Airstrike', kind: 'tactic', cost: 100,
    desc: '旗手无人机投放 4 枚 MAM-L 精确弹药。',
    strike: { dmg: 180, radius: 1.3, dmgType: 'at', hits: 4 },
  },
  minefield: {
    id: 'minefield', name: '雷场布设', nameEn: 'AT Minefield', kind: 'tactic', cost: 50,
    desc: 'TM-62 反坦克雷×3。压发引信只对车辆起爆，步兵不触发。',
    mines: { charges: 3, dmg: 220 },
  },
  storm_shadow: {
    id: 'storm_shadow', name: '风暴阴影', nameEn: 'Storm Shadow', kind: 'tactic', cost: 120,
    desc: '掠地巡航导弹，钻地战斗部。点名带走一个最硬的目标。',
    strike: { dmg: 650, radius: 0.5, dmgType: 'at', hits: 1 },
  },
  f16: {
    id: 'f16', name: 'F-16 空袭', nameEn: 'F-16 Strike', kind: 'tactic', cost: 140,
    desc: '等了两年半的翅膀。JDAM 覆盖一大片战场。',
    strike: { dmg: 260, radius: 2.4, dmgType: 'he', hits: 4 },
  },

  patriot: {
    id: 'patriot', name: '爱国者防空连', nameEn: 'Patriot Battery', kind: 'unit', cost: 200,
    desc: '2023年到货的镇国重器。超远程对空，Ka-52 与巡飞弹的末日。',
    unit: { hp: 300, dmg: 400, rof: 0.35, range: 9, dmgType: 'aa', targets: 'air' },
  },

  // ── 支援卡 ────────────────────────────────────────────────
  starlink: {
    id: 'starlink', name: '星链上行', nameEn: 'Starlink Uplink', kind: 'support', cost: 60,
    desc: '目标指示全面提速：全体单位射速 +35%，持续 12 秒。',
    support: 'starlink',
  },
  ammo_drop: {
    id: 'ammo_drop', name: '弹药补给', nameEn: 'Ammo Drop', kind: 'support', cost: 0,
    desc: '皮卡冒死送弹：立即获得 40 补给。',
    support: 'ammo',
  },
  medevac: {
    id: 'medevac', name: '战地后送', nameEn: 'MEDEVAC', kind: 'support', cost: 55,
    desc: '把伤员抢回来，把阵地修起来：全体单位立即回复 50% 生命。',
    support: 'medevac',
  },

  // ── 工事/地形卡 ───────────────────────────────────────────
  dragon_teeth: {
    id: 'dragon_teeth', name: '龙齿拒马', nameEn: "Dragon's Teeth", kind: 'engineering', cost: 45,
    desc: '混凝土锥体封锁路段：敌军绕行，硬闯则大幅减速。',
    eng: 'dragon_teeth',
  },
  trench: {
    id: 'trench', name: '战壕加固', nameEn: 'Entrench', kind: 'engineering', cost: 50,
    desc: '为一个单位挖掘工事：生命上限 +50% 并回满，伤害 +15%。',
    eng: 'trench',
  },
  bridge_demo: {
    id: 'bridge_demo', name: '炸桥', nameEn: 'Bridge Demolition', kind: 'engineering', cost: 60,
    desc: '起爆预设炸药拆掉一座桥，逼迫敌军绕远路。须留一条通路。',
    eng: 'bridge_demo',
  },
};

/** 2022 年 2 月开战时手里有的东西：西方援助的便携反坦克 + 苏系火炮 + TB2 */
export const STARTER_DECK = [
  'rifle_squad', 'javelin', 'nlaw', 'stinger', 'mortar', 'tb2_strike', 'ammo_drop', 'dragon_teeth',
];

export const STARTER_UNLOCKED = [...STARTER_DECK];
