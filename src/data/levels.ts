import { LevelDef } from '../types';

export const LEVELS: LevelDef[] = [
  {
    id: 'l1', name: '第一关 · 边境哨所', subtitle: 'Border Outpost', mapKey: 'l1',
    hqHp: 100, startSupply: 75,
    brief: '敌军侦察分队沿乡间土路探进。守住哨所，熟悉你的火力配系。注意第四波有巡飞弹——留一组毒刺。',
    unlocksOnClear: ['gepard', 'himars', 'trench'],
    waves: [
      [ { enemy: 'infantry', count: 6, gap: 2.2 } ],
      [ { enemy: 'infantry', count: 8, gap: 1.8 }, { enemy: 'assault', count: 3, gap: 3, delay: 8 } ],
      [ { enemy: 'btr82', count: 2, gap: 9 }, { enemy: 'infantry', count: 8, gap: 1.6, delay: 4 } ],
      [ { enemy: 'assault', count: 6, gap: 2 }, { enemy: 'shahed', count: 1, delay: 10, gap: 1 }, { enemy: 'btr82', count: 2, gap: 8, delay: 6 } ],
      [ { enemy: 't72', count: 1, gap: 1 }, { enemy: 'infantry', count: 10, gap: 1.5, delay: 3 }, { enemy: 'btr82', count: 2, gap: 7, delay: 12 } ],
    ],
  },
  {
    id: 'l2', name: '第二关 · 村庄十字路', subtitle: 'Village Crossroads', mapKey: 'l2',
    hqHp: 100, startSupply: 85,
    brief: '两条进攻轴线在村口汇合。兵力要照顾两路，汇合点是天然的火力口袋。天上会来更多天竺葵。',
    unlocksOnClear: ['bradley', 'starlink', 'bridge_demo'],
    waves: [
      [ { enemy: 'infantry', count: 5, gap: 2, spawn: 0 }, { enemy: 'infantry', count: 5, gap: 2, spawn: 1 } ],
      [ { enemy: 'assault', count: 4, gap: 2, spawn: 0 }, { enemy: 'btr82', count: 2, gap: 8, spawn: 1, delay: 5 } ],
      [ { enemy: 'bmp3', count: 2, gap: 9, spawn: 0 }, { enemy: 'infantry', count: 8, gap: 1.6, spawn: 1, delay: 3 } ],
      [ { enemy: 'shahed', count: 3, gap: 6 }, { enemy: 'assault', count: 6, gap: 2, spawn: 1, delay: 4 } ],
      [ { enemy: 't72', count: 1, spawn: 0, gap: 1 }, { enemy: 'bmp3', count: 2, gap: 8, spawn: 1, delay: 6 }, { enemy: 'infantry', count: 6, gap: 1.8, spawn: 0, delay: 10 } ],
      [ { enemy: 't72', count: 2, gap: 14, spawn: 1 }, { enemy: 'btr82', count: 3, gap: 6, spawn: 0, delay: 5 }, { enemy: 'shahed', count: 2, gap: 8, delay: 12 }, { enemy: 'infantry', count: 8, gap: 1.5, spawn: 1, delay: 18 } ],
    ],
  },
  {
    id: 'l3', name: '第三关 · 河岸桥头堡', subtitle: 'River Bridgehead', mapKey: 'l3',
    hqHp: 100, startSupply: 95,
    brief: '敌军必须夺桥渡河。两座桥都埋了炸药——炸掉一座能逼他们挤上另一座，但至少留一条路，否则渡不了河的敌人会原地耍赖。武装直升机首次登场。',
    unlocksOnClear: ['m777', 'switchblade', 'ew_station'],
    waves: [
      [ { enemy: 'infantry', count: 8, gap: 1.8 } ],
      [ { enemy: 'btr82', count: 3, gap: 7 }, { enemy: 'assault', count: 4, gap: 2, delay: 6 } ],
      [ { enemy: 'shahed', count: 3, gap: 5 }, { enemy: 'bmp3', count: 2, gap: 9, delay: 4 } ],
      [ { enemy: 'ka52', count: 1, gap: 1 }, { enemy: 'infantry', count: 8, gap: 1.6, delay: 5 } ],
      [ { enemy: 't72', count: 2, gap: 12 }, { enemy: 'btr82', count: 2, gap: 7, delay: 6 } ],
      [ { enemy: 'shahed', count: 4, gap: 4.5 }, { enemy: 'bmp3', count: 3, gap: 8, delay: 8 } ],
      [ { enemy: 't72', count: 2, gap: 12 }, { enemy: 'ka52', count: 1, delay: 10, gap: 1 }, { enemy: 'assault', count: 8, gap: 1.6, delay: 5 }, { enemy: 'shahed', count: 2, gap: 6, delay: 20 } ],
    ],
  },
  {
    id: 'l4', name: '第四关 · 工业区决战', subtitle: 'Industrial District', mapKey: 'l4',
    hqHp: 100, startSupply: 105,
    brief: '敌军主力装甲集群压向工业区，T-90M 首次出现。环形公路给了他们机动空间——用龙齿和雷场把钢铁洪流赶进你的杀伤区。',
    unlocksOnClear: ['leopard2', 'tb2_strike', 'minefield'],
    waves: [
      [ { enemy: 'assault', count: 6, gap: 1.8, spawn: 0 }, { enemy: 'infantry', count: 6, gap: 1.8, spawn: 1, delay: 3 } ],
      [ { enemy: 'btr82', count: 4, gap: 6, spawn: 1 }, { enemy: 'shahed', count: 2, gap: 6, delay: 5 } ],
      [ { enemy: 'bmp3', count: 3, gap: 7, spawn: 0 }, { enemy: 'assault', count: 6, gap: 1.8, spawn: 1, delay: 6 } ],
      [ { enemy: 't72', count: 2, gap: 12, spawn: 1 }, { enemy: 'ka52', count: 1, delay: 8, gap: 1 } ],
      [ { enemy: 'shahed', count: 5, gap: 4 }, { enemy: 'btr82', count: 3, gap: 6, spawn: 0, delay: 6 } ],
      [ { enemy: 't90', count: 1, gap: 1, spawn: 0 }, { enemy: 'bmp3', count: 2, gap: 8, spawn: 1, delay: 5 }, { enemy: 'infantry', count: 10, gap: 1.4, spawn: 1, delay: 10 } ],
      [ { enemy: 't72', count: 2, gap: 10, spawn: 0 }, { enemy: 'ka52', count: 1, delay: 6, gap: 1 }, { enemy: 'shahed', count: 3, gap: 5, delay: 12 } ],
      [ { enemy: 't90', count: 2, gap: 16, spawn: 1 }, { enemy: 't72', count: 2, gap: 12, spawn: 0, delay: 8 }, { enemy: 'ka52', count: 1, delay: 20, gap: 1 }, { enemy: 'assault', count: 10, gap: 1.4, spawn: 1, delay: 10 } ],
    ],
  },
];

/** 关卡通关后解锁的卡（用于图鉴/结算展示） */
export const UNLOCK_MAP: Record<string, string[]> = Object.fromEntries(
  LEVELS.map((l) => [l.id, l.unlocksOnClear]),
);
