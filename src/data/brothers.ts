export interface BrotherDef {
  id: string;
  name: string;
  nameEn: string;
  origin: string;        // 出身一行
  skillName: string;
  skillDesc: string;
  /** 阵亡关卡 id（在该关战后剧情中牺牲）；无则活到最后 */
  diesAt?: string;
}

/** 班组兄弟。技能在其存活时全局生效，随人一起消失。 */
export const BROTHERS: Record<string, BrotherDef> = {
  mykola: {
    id: 'mykola', name: '米科拉', nameEn: 'Mykola',
    origin: '主角发小 · 医疗兵 · 想当兽医',
    skillName: '战地包扎', skillDesc: '我方单位缓慢自动修复（1.5%/秒）',
    diesAt: 'c03',
  },
  lukas: {
    id: 'lukas', name: '卢卡斯', nameEn: 'Lukas',
    origin: '立陶宛志愿者 · 狙击手 · 沉默寡言',
    skillName: '前沿观察', skillDesc: '每波开始时 +6 补给',
    diesAt: 'c07',
  },
  davyd: {
    id: 'davyd', name: '达维德', nameEn: 'Davyd',
    origin: '格鲁吉亚志愿者 · 2008年就打过他们',
    skillName: '血仇', skillDesc: '战术打击卡伤害 +15%',
    diesAt: 'c12',
  },
  pawel: {
    id: 'pawel', name: '帕维尔', nameEn: 'Pawel',
    origin: '波兰志愿者 · 前特种兵 · 满嘴俏皮话',
    skillName: '猎鹰之眼', skillDesc: '防空单位射程 +15%',
    diesAt: 'c14',
  },
  taras: {
    id: 'taras', name: '塔拉斯', nameEn: 'Taras',
    origin: '利沃夫大学生 · 全班最年轻',
    skillName: '土木课代表', skillDesc: '工事卡费用 −20%',
    diesAt: 'c15',
  },
  sashko: {
    id: 'sashko', name: '萨什科', nameEn: 'Sashko',
    origin: '顿巴斯矿工 · 2014年老兵 · 说俄语',
    skillName: '矿井里的沉稳', skillDesc: '步兵类单位伤害 +15%',
    diesAt: 'c17',
  },
  polkovnyk: {
    id: 'polkovnyk', name: '上校', nameEn: 'Polkovnyk',
    origin: '苏联时代炮兵军官 · 打过阿富汗',
    skillName: '老派诸元', skillDesc: '炮兵射速 +12%',
    diesAt: 'c19',
  },
};

/** 叙述者（主角）与教官：不占技能位 */
export const NARRATOR = { id: 'misha', name: '米沙', nameEn: 'Misha' };
export const INSTRUCTOR = { id: 'jones', name: '琼斯教官', nameEn: 'Sgt. Jones' };

/** 技能标签用的单位分组 */
export const INFANTRY_UNITS = ['rifle_squad', 'nlaw', 'javelin', 'stinger', 'mortar'];
export const AA_UNITS = ['stinger', 'gepard', 'patriot'];
export const ARTY_UNITS = ['mortar', 'm777'];
