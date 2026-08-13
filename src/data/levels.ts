import { LevelDef, WaveEntry } from '../types';

const E = (enemy: string, count: number, gap: number, opts: { delay?: number; spawn?: number } = {}): WaveEntry =>
  ({ enemy, count, gap, ...opts });

/** 20 关乌克兰线。装备解锁跟随真实军援时间线（见 docs/CAMPAIGN.md）。 */
export const LEVELS: LevelDef[] = [
  {
    id: 'c01', name: '第1关 · 霍斯托梅尔机场', subtitle: 'HOSTOMEL · 2022.2.24', mapKey: 'hostomel',
    hqHp: 100, startSupply: 80, unlocksOnClear: ['trench'],
    brief: '空降兵正在机降，守住跑道。', waves: [
      [E('infantry', 5, 2.4)],
      [E('assault', 5, 2.2), E('infantry', 5, 2, { spawn: 1, delay: 5 })],
      [E('btr82', 2, 8), E('assault', 4, 2, { spawn: 1, delay: 4 })],
      [E('ka52', 1, 1), E('assault', 6, 2, { delay: 6, spawn: 1 })],
    ],
  },
  {
    id: 'c02', name: '第2关 · 伊尔平', subtitle: 'IRPIN · 2022.3', mapKey: 'l2',
    hqHp: 100, startSupply: 80, unlocksOnClear: ['ew_station'],
    brief: '两条进攻轴线在村口汇合。', waves: [
      [E('infantry', 6, 2, { spawn: 0 }), E('infantry', 6, 2, { spawn: 1, delay: 3 })],
      [E('btr82', 2, 8, { spawn: 0 }), E('assault', 5, 2, { spawn: 1, delay: 4 })],
      [E('bmp3', 2, 9, { spawn: 1 }), E('infantry', 8, 1.7, { spawn: 0, delay: 3 })],
      [E('btr82', 3, 6, { spawn: 0 }), E('bmp3', 1, 1, { spawn: 1, delay: 8 }), E('assault', 6, 1.8, { spawn: 1, delay: 12 })],
      [E('t72', 1, 1, { spawn: 0 }), E('infantry', 10, 1.5, { spawn: 1, delay: 4 })],
    ],
  },
  {
    id: 'c03', name: '第3关 · 切尔尼戈夫', subtitle: 'CHERNIHIV · 2022.3', mapKey: 'chernihiv',
    hqHp: 100, startSupply: 85, unlocksOnClear: [],
    brief: '顶住，直到最后一辆大巴过桥。', waves: [
      [E('infantry', 8, 1.8)],
      [E('btr82', 2, 8), E('infantry', 6, 1.8, { delay: 5 })],
      [E('bmp3', 2, 9), E('assault', 6, 2, { delay: 4 })],
      [E('t72', 1, 1), E('btr82', 2, 7, { delay: 6 }), E('infantry', 8, 1.6, { delay: 10 })],
      [E('t72', 2, 14), E('assault', 8, 1.7, { delay: 5 })],
    ],
  },
  {
    id: 'c04', name: '第4关 · 哈尔科夫', subtitle: 'KHARKIV · 2022.3', mapKey: 'kharkiv',
    hqHp: 100, startSupply: 85, unlocksOnClear: ['m777'],
    brief: 'BTR 集群从环城公路压来。', waves: [
      [E('btr82', 3, 6, { spawn: 0 }), E('infantry', 6, 1.8, { spawn: 1, delay: 4 })],
      [E('btr82', 4, 5, { spawn: 1 }), E('assault', 5, 2, { spawn: 0, delay: 5 })],
      [E('bmp3', 3, 7, { spawn: 0 }), E('btr82', 2, 6, { spawn: 1, delay: 6 })],
      [E('t72', 2, 12, { spawn: 1 }), E('infantry', 10, 1.5, { spawn: 0, delay: 4 })],
      [E('t72', 2, 10, { spawn: 0 }), E('bmp3', 2, 8, { spawn: 1, delay: 6 }), E('assault', 8, 1.6, { spawn: 1, delay: 12 })],
    ],
  },
  {
    id: 'c05', name: '第5关 · 苏梅公路', subtitle: 'SUMY · 2022.3-4', mapKey: 'l1',
    hqHp: 100, startSupply: 90, unlocksOnClear: ['minefield'],
    brief: '补给纵队每天准点经过。伏击。', waves: [
      [E('btr82', 3, 5)],
      [E('bmp3', 2, 7), E('btr82', 2, 5, { delay: 8 })],
      [E('t72', 1, 1), E('btr82', 3, 5, { delay: 5 })],
      [E('t72', 2, 12), E('bmp3', 2, 7, { delay: 6 }), E('infantry', 6, 1.8, { delay: 12 })],
      [E('t72', 2, 10), E('btr82', 4, 4.5, { delay: 5 })],
    ],
  },
  {
    id: 'c06', name: '第6关 · 伊久姆轴线', subtitle: 'IZYUM · 2022.4-5', mapKey: 'izyum',
    hqHp: 100, startSupply: 90, unlocksOnClear: ['bridge_demo'],
    brief: '他们把整条战线的炮弹都倾泻过来。', waves: [
      [E('infantry', 10, 1.5)],
      [E('bmp3', 3, 7), E('assault', 6, 1.8, { delay: 5 })],
      [E('t72', 2, 12), E('infantry', 8, 1.6, { delay: 4 })],
      [E('t72', 2, 10), E('bmp3', 3, 7, { delay: 8 })],
      [E('t72', 3, 10), E('assault', 10, 1.5, { delay: 6 })],
      [E('t90', 1, 1), E('bmp3', 2, 8, { delay: 8 }), E('infantry', 10, 1.4, { delay: 12 })],
    ],
  },
  {
    id: 'c07', name: '第7关 · 北顿涅茨河', subtitle: 'SIVERSKYI DONETS · 2022.5', mapKey: 'l3',
    hqHp: 100, startSupply: 95, unlocksOnClear: [],
    brief: '整个营级战术群挤在河湾里。别放一辆过河。', waves: [
      [E('btr82', 3, 5), E('infantry', 6, 1.8, { delay: 6 })],
      [E('bmp3', 3, 6), E('assault', 5, 2, { delay: 5 })],
      [E('t72', 2, 11), E('btr82', 3, 5, { delay: 6 })],
      [E('t72', 2, 10), E('bmp3', 3, 6, { delay: 7 })],
      [E('t90', 1, 1), E('t72', 2, 12, { delay: 6 }), E('bmp3', 2, 7, { delay: 14 })],
      [E('t72', 3, 9), E('btr82', 4, 4.5, { delay: 8 }), E('assault', 8, 1.6, { delay: 14 })],
    ],
  },
  {
    id: 'c08', name: '第8关 · 北顿涅茨克', subtitle: 'SIEVERODONETSK · 2022.6', mapKey: 'sievero',
    hqHp: 100, startSupply: 95, unlocksOnClear: ['himars'],
    brief: '一栋楼一栋楼地打。步兵的战争。', waves: [
      [E('infantry', 10, 1.4, { spawn: 0 }), E('infantry', 8, 1.5, { spawn: 1, delay: 4 })],
      [E('assault', 8, 1.5, { spawn: 1 }), E('infantry', 8, 1.5, { spawn: 0, delay: 4 })],
      [E('bmp3', 2, 8, { spawn: 0 }), E('assault', 8, 1.5, { spawn: 1, delay: 4 })],
      [E('assault', 10, 1.3, { spawn: 0 }), E('infantry', 10, 1.3, { spawn: 1, delay: 3 })],
      [E('t72', 1, 1, { spawn: 1 }), E('assault', 12, 1.2, { spawn: 0, delay: 4 })],
      [E('bmp3', 3, 6, { spawn: 1 }), E('assault', 12, 1.2, { spawn: 0, delay: 5 }), E('infantry', 8, 1.4, { spawn: 1, delay: 12 })],
    ],
  },
  {
    id: 'c09', name: '第9关 · 海马斯之夏', subtitle: 'HIMARS SUMMER · 2022.7', mapKey: 'himars_night',
    hqHp: 100, startSupply: 100, unlocksOnClear: ['switchblade'],
    brief: '守住发射阵地，等齐射窗口。', waves: [
      [E('btr82', 3, 5, { spawn: 0 }), E('assault', 5, 2, { spawn: 1, delay: 4 })],
      [E('bmp3', 3, 6, { spawn: 1 }), E('btr82', 2, 6, { spawn: 0, delay: 6 })],
      [E('ka52', 1, 1), E('assault', 8, 1.6, { spawn: 0, delay: 5 })],
      [E('t72', 2, 10, { spawn: 1 }), E('bmp3', 2, 7, { spawn: 0, delay: 7 })],
      [E('t72', 2, 9, { spawn: 0 }), E('ka52', 1, 1, { delay: 10 }), E('assault', 8, 1.5, { spawn: 1, delay: 6 })],
      [E('t90', 1, 1, { spawn: 1 }), E('t72', 2, 10, { spawn: 0, delay: 8 }), E('btr82', 4, 4.5, { spawn: 1, delay: 12 })],
    ],
  },
  {
    id: 'c10', name: '第10关 · 安东诺夫斯基桥', subtitle: 'KHERSON BRIDGE · 2022.8', mapKey: 'kherson_br',
    hqHp: 100, startSupply: 100, unlocksOnClear: ['gepard'],
    brief: '掐住赫尔松集团的输血管。', waves: [
      [E('btr82', 4, 4.5)],
      [E('ka52', 1, 1), E('bmp3', 2, 7, { delay: 6 })],
      [E('t72', 2, 10), E('btr82', 3, 5, { delay: 6 })],
      [E('ka52', 1, 1), E('t72', 2, 10, { delay: 6 }), E('assault', 6, 1.7, { delay: 12 })],
      [E('t90', 1, 1), E('bmp3', 3, 6, { delay: 7 })],
      [E('ka52', 2, 14), E('t72', 2, 10, { delay: 8 }), E('btr82', 4, 4.5, { delay: 14 })],
    ],
  },
  {
    id: 'c11', name: '第11关 · 巴拉克列亚', subtitle: 'BALAKLIIA · 2022.9', mapKey: 'balakliia',
    hqHp: 100, startSupply: 105, unlocksOnClear: ['starlink'],
    brief: '拦住撤退纵队。追击战。', waves: [
      [E('btr82', 4, 4, { spawn: 0 }), E('btr82', 3, 4, { spawn: 2, delay: 3 })],
      [E('bmp3', 3, 5, { spawn: 1 }), E('btr82', 3, 4, { spawn: 0, delay: 5 })],
      [E('shahed', 2, 6), E('bmp3', 3, 5, { spawn: 2, delay: 4 })],
      [E('t72', 2, 9, { spawn: 1 }), E('btr82', 4, 4, { spawn: 0, delay: 6 })],
      [E('t72', 2, 8, { spawn: 2 }), E('shahed', 2, 6, { delay: 8 }), E('bmp3', 3, 5, { spawn: 1, delay: 10 })],
      [E('t90', 1, 1, { spawn: 1 }), E('t72', 2, 9, { spawn: 0, delay: 8 }), E('btr82', 5, 3.5, { spawn: 2, delay: 10 })],
    ],
  },
  {
    id: 'c12', name: '第12关 · 红利曼', subtitle: 'LYMAN · 2022.10', mapKey: 'lyman',
    hqHp: 100, startSupply: 105, unlocksOnClear: [],
    brief: '收口袋。', waves: [
      [E('infantry', 8, 1.6, { spawn: 0 }), E('infantry', 8, 1.6, { spawn: 1, delay: 3 })],
      [E('bmp3', 3, 6, { spawn: 1 }), E('assault', 6, 1.7, { spawn: 0, delay: 5 })],
      [E('t72', 2, 10, { spawn: 0 }), E('shahed', 2, 7, { delay: 8 })],
      [E('ka52', 1, 1), E('bmp3', 3, 6, { spawn: 1, delay: 6 })],
      [E('t72', 2, 9, { spawn: 1 }), E('assault', 8, 1.5, { spawn: 0, delay: 6 })],
      [E('t90', 1, 1, { spawn: 0 }), E('t72', 2, 10, { spawn: 1, delay: 8 }), E('shahed', 3, 5, { delay: 14 })],
      [E('t72', 3, 8, { spawn: 1 }), E('bmp3', 3, 6, { spawn: 0, delay: 8 }), E('assault', 10, 1.4, { spawn: 1, delay: 12 })],
    ],
  },
  {
    id: 'c13', name: '第13关 · 赫尔松', subtitle: 'KHERSON · 2022.11', mapKey: 'kherson_city',
    hqHp: 100, startSupply: 100, unlocksOnClear: ['patriot'],
    brief: '入城。残敌与诡雷。', waves: [
      [E('assault', 6, 1.8)],
      [E('infantry', 8, 1.6), E('btr82', 2, 7, { delay: 6 })],
      [E('shahed', 3, 5), E('assault', 6, 1.7, { delay: 6 })],
      [E('bmp3', 2, 8), E('shahed', 2, 6, { delay: 8 })],
      [E('t72', 1, 1), E('assault', 8, 1.5, { delay: 5 }), E('shahed', 2, 6, { delay: 12 })],
    ],
  },
  {
    id: 'c14', name: '第14关 · 基辅上空', subtitle: 'KYIV SKIES · 2022-23 冬', mapKey: 'kyiv_winter',
    hqHp: 100, startSupply: 110, unlocksOnClear: ['bradley'],
    brief: '纯防空战。一个都不能过去。', waves: [
      [E('shahed', 4, 4)],
      [E('shahed', 5, 3.5), E('assault', 4, 2, { spawn: 0, delay: 8 })],
      [E('shahed', 6, 3), E('ka52', 1, 1, { delay: 12 })],
      [E('shahed', 6, 2.8), E('assault', 5, 2, { spawn: 1, delay: 6 })],
      [E('ka52', 2, 12), E('shahed', 6, 2.8, { delay: 6 })],
      [E('shahed', 10, 2.2), E('ka52', 1, 1, { delay: 16 })],
    ],
  },
  {
    id: 'c15', name: '第15关 · 巴赫穆特', subtitle: 'BAKHMUT · 2023.1-5', mapKey: 'bakhmut',
    hqHp: 100, startSupply: 105, unlocksOnClear: ['leopard2', 'fpv_strike'],
    brief: '人浪。不计伤亡的人浪。', waves: [
      [E('wagner', 8, 1.4, { spawn: 0 }), E('wagner', 6, 1.5, { spawn: 2, delay: 4 })],
      [E('wagner', 10, 1.2, { spawn: 1 }), E('infantry', 8, 1.5, { spawn: 0, delay: 4 })],
      [E('wagner', 10, 1.2, { spawn: 2 }), E('bmp3', 2, 8, { spawn: 0, delay: 6 })],
      [E('t72', 2, 10, { spawn: 1 }), E('wagner', 12, 1.1, { spawn: 0, delay: 4 })],
      [E('wagner', 12, 1, { spawn: 2 }), E('wagner', 8, 1.3, { spawn: 1, delay: 6 }), E('shahed', 2, 7, { delay: 10 })],
      [E('t72', 2, 9, { spawn: 0 }), E('wagner', 14, 1, { spawn: 1, delay: 5 })],
      [E('t90', 1, 1, { spawn: 1 }), E('wagner', 16, 0.9, { spawn: 2, delay: 4 }), E('bmp3', 2, 8, { spawn: 0, delay: 12 })],
    ],
  },
  {
    id: 'c16', name: '第16关 · 罗博季涅', subtitle: 'ROBOTYNE · 2023.6', mapKey: 'robotyne',
    hqHp: 100, startSupply: 110, unlocksOnClear: ['storm_shadow'],
    brief: '突破之后，顶住反冲击。', waves: [
      [E('bmp3', 3, 6, { spawn: 0 }), E('assault', 6, 1.7, { spawn: 1, delay: 5 })],
      [E('t72', 2, 10, { spawn: 1 }), E('shahed', 3, 5, { delay: 6 })],
      [E('t90', 1, 1, { spawn: 0 }), E('bmp3', 3, 6, { spawn: 1, delay: 6 })],
      [E('ka52', 2, 13), E('assault', 8, 1.5, { spawn: 0, delay: 6 })],
      [E('t90', 2, 14, { spawn: 1 }), E('t72', 2, 10, { spawn: 0, delay: 8 })],
      [E('t90', 1, 1, { spawn: 0 }), E('shahed', 4, 4, { delay: 6 }), E('bmp3', 3, 6, { spawn: 1, delay: 10 })],
      [E('t90', 2, 12, { spawn: 1 }), E('t72', 3, 8, { spawn: 0, delay: 8 }), E('assault', 10, 1.3, { spawn: 1, delay: 14 })],
    ],
  },
  {
    id: 'c17', name: '第17关 · 阿夫迪伊夫卡', subtitle: 'AVDIIVKA · 2023.10', mapKey: 'l4',
    hqHp: 100, startSupply: 110, unlocksOnClear: [],
    brief: '焦化厂。四个月的绞杀。', waves: [
      [E('wagner', 10, 1.2, { spawn: 0 }), E('infantry', 8, 1.5, { spawn: 1, delay: 4 })],
      [E('t72', 2, 10, { spawn: 1 }), E('wagner', 10, 1.2, { spawn: 0, delay: 5 })],
      [E('shahed', 4, 4), E('bmp3', 3, 6, { spawn: 1, delay: 6 })],
      [E('t90', 1, 1, { spawn: 0 }), E('wagner', 12, 1.1, { spawn: 1, delay: 4 })],
      [E('ka52', 1, 1), E('t72', 2, 9, { spawn: 1, delay: 6 }), E('wagner', 10, 1.2, { spawn: 0, delay: 10 })],
      [E('t90', 2, 13, { spawn: 1 }), E('shahed', 3, 5, { delay: 8 }), E('wagner', 12, 1, { spawn: 0, delay: 12 })],
      [E('t90', 2, 12, { spawn: 0 }), E('t72', 2, 9, { spawn: 1, delay: 8 }), E('wagner', 14, 0.9, { spawn: 1, delay: 12 })],
    ],
  },
  {
    id: 'c18', name: '第18关 · 沃夫昌斯克', subtitle: 'VOVCHANSK · 2024.5', mapKey: 'vovchansk',
    hqHp: 100, startSupply: 115, unlocksOnClear: ['f16'],
    brief: '滑翔炸弹时代。注意天上。', bombs: { fromWave: 1, interval: 22, dmg: 120 }, waves: [
      [E('assault', 8, 1.5, { spawn: 0 }), E('btr82', 3, 5, { spawn: 1, delay: 5 })],
      [E('t72', 2, 10, { spawn: 1 }), E('efpv', 3, 4, { delay: 6 })],
      [E('t90', 1, 1, { spawn: 0 }), E('shahed', 3, 5, { delay: 6 })],
      [E('ka52', 1, 1), E('t72', 2, 9, { spawn: 0, delay: 8 }), E('assault', 8, 1.4, { spawn: 1, delay: 10 })],
      [E('t90', 2, 13, { spawn: 1 }), E('efpv', 4, 3.5, { delay: 8 })],
      [E('t90', 1, 1, { spawn: 0 }), E('t72', 3, 8, { spawn: 1, delay: 6 }), E('shahed', 4, 4, { delay: 14 })],
    ],
  },
  {
    id: 'c19', name: '第19关 · 库尔斯克方向', subtitle: 'KURSK · 2024.8', mapKey: 'kursk',
    hqHp: 100, startSupply: 115, unlocksOnClear: ['medevac'],
    brief: 'FPV 的天下。守住桥头堡。', waves: [
      [E('efpv', 4, 3.5), E('assault', 6, 1.6, { spawn: 0, delay: 4 })],
      [E('wagner', 8, 1.3, { spawn: 1 }), E('efpv', 4, 3.5, { delay: 6 })],
      [E('btr82', 4, 4.5, { spawn: 0 }), E('efpv', 5, 3, { delay: 5 })],
      [E('t72', 2, 10, { spawn: 1 }), E('efpv', 5, 3, { delay: 6 }), E('wagner', 8, 1.3, { spawn: 0, delay: 10 })],
      [E('shahed', 4, 4), E('efpv', 6, 2.6, { delay: 8 })],
      [E('t90', 1, 1, { spawn: 0 }), E('efpv', 6, 2.6, { delay: 6 }), E('wagner', 10, 1.2, { spawn: 1, delay: 10 })],
      [E('t90', 2, 12, { spawn: 1 }), E('ka52', 1, 1, { delay: 10 }), E('efpv', 8, 2.2, { delay: 14 })],
    ],
  },
  {
    id: 'c20', name: '第20关 · 波克罗夫斯克', subtitle: 'POKROVSK · 2025', mapKey: 'pokrovsk',
    hqHp: 100, startSupply: 120, unlocksOnClear: [],
    brief: '无尽的麦田。九个波次。没有增援。', bombs: { fromWave: 5, interval: 26, dmg: 120 }, waves: [
      [E('infantry', 10, 1.4, { spawn: 0 }), E('wagner', 8, 1.3, { spawn: 2, delay: 4 })],
      [E('btr82', 4, 4.5, { spawn: 1 }), E('efpv', 4, 3.5, { delay: 6 })],
      [E('t72', 2, 10, { spawn: 0 }), E('wagner', 10, 1.2, { spawn: 2, delay: 5 })],
      [E('shahed', 5, 3.5), E('bmp3', 3, 6, { spawn: 1, delay: 6 })],
      [E('t90', 1, 1, { spawn: 2 }), E('efpv', 5, 3, { delay: 6 }), E('wagner', 10, 1.2, { spawn: 0, delay: 10 })],
      [E('ka52', 2, 13), E('t72', 2, 9, { spawn: 1, delay: 8 })],
      [E('t90', 2, 13, { spawn: 0 }), E('shahed', 4, 4, { delay: 8 }), E('wagner', 12, 1, { spawn: 2, delay: 12 })],
      [E('t90', 2, 12, { spawn: 1 }), E('t72', 3, 8, { spawn: 0, delay: 8 }), E('efpv', 6, 2.4, { delay: 14 })],
      [E('t90', 3, 11, { spawn: 2 }), E('ka52', 1, 1, { delay: 12 }), E('wagner', 16, 0.9, { spawn: 0, delay: 8 }), E('shahed', 4, 4, { delay: 20 })],
    ],
  },
];

export const UNLOCK_MAP: Record<string, string[]> = Object.fromEntries(
  LEVELS.map((l) => [l.id, l.unlocksOnClear]),
);
