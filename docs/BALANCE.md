# BALANCE.md — 装备真实参数考证与数值锚定

> 用途：俄乌战争题材塔防游戏的数值考证基准。所有数据来自公开资料（Wikipedia、CSIS Missile Threat、Army Recognition、Oryx、RUSI、Forbes、Kyiv Post 等），只涉及装备技术参数。
> 说明：造价类数据在公开来源中差异很大（采购年份、是否含系统/训练/备件），凡无精确值处均给出量级区间并注明"估计"。
> 编制日期：2026-08。

---

## 第一部分：乌方（玩家塔 / 卡牌）

### 1. FGM-148 Javelin 标枪反坦克导弹

| 参数 | 数值 | 备注 |
|---|---|---|
| 有效射程 | 2.5 km（基本型），FGM-148F 后可达 4 km | 便携发射 |
| 穿深 | 600–800 mm RHA（串联 HEAT，先导药破 ERA） | 顶攻模式绕开主装甲 |
| 攻击模式 | 顶攻（默认）/ 直射，发射后不管 | 顶攻打坦克炮塔顶（20–40 mm 装甲） |
| 单发造价 | 全备弹约 $198k（美军 FY2023），CLU 发射具另计约 $250k | 早年 $168k（FY2020） |

来源：[Wikipedia: FGM-148 Javelin](https://en.wikipedia.org/wiki/FGM-148_Javelin)、[CSIS Missile Threat](https://missilethreat.csis.org/missile/fgm-148-javelin/)

**游戏化映射建议**：射程 2.5 km → 中远射程塔（约 4 格）；顶攻+串联战斗部 → 无视重甲/ERA 减伤、对坦克单发重创；但弹药造价极高 → 射速极慢（长冷却）+ 每发消耗高额资源，打步兵严重亏本。

### 2. NLAW 次世代轻型反坦克武器

| 参数 | 数值 | 备注 |
|---|---|---|
| 有效射程 | 20–800 m（对动目标最佳 400–600 m） | 一次性、软发射可室内用 |
| 穿深 | >500 mm RHA（掠飞顶攻 OTA 模式，向下聚能射流） | 也有直射模式打工事/软目标 |
| 单发造价 | 约 £20k–£30k / $30–40k | 战争初期占俄坦克损失 30–40%（乌方军官说法） |

来源：[Wikipedia: NLAW](https://en.wikipedia.org/wiki/NLAW)、[GlobalSecurity](https://www.globalsecurity.org/military/world/ukraine/ua-nlaw.htm)

**游戏化映射建议**：Javelin 的廉价短程版——射程约 1–2 格、同样克重甲（顶攻），造价约为 Javelin 的 1/5，适合做"前线一次性反甲卡"或步兵携带的消耗品技能。

### 3. FIM-92 Stinger 毒刺便携防空导弹

| 参数 | 数值 | 备注 |
|---|---|---|
| 射程 | 约 0.2–8 km，射高至约 3.8 km | 红外/紫外双色导引头 |
| 目标类型 | 低空直升机、固定翼、巡航导弹、大型无人机 | 对小型 FPV 无效（红外特征太弱） |
| 单发造价 | 约 $119k（FY2020 口径）；新产替换单价公开估计更高（$400k 量级） | 便携发射 |

来源：[Wikipedia: FIM-92 Stinger](https://en.wikipedia.org/wiki/FIM-92_Stinger)、[Missile Defense Advocacy](https://www.missiledefenseadvocacy.org/defense-systems/fim-92-stinger/)

**游戏化映射建议**：专职防空塔——只能攻击空中单位（直升机/Shahed/TB2 级），对地面与小型 FPV 无效；单发高伤（可一发打掉直升机）但弹贵→低射速。

### 4. Gepard 猎豹自行防空炮

| 参数 | 数值 | 备注 |
|---|---|---|
| 武器 | 双联 35 mm Oerlikon KDA | 每管 550 发/分，合计 1,100 发/分 |
| 有效射程 | 对空约 4–5.5 km；搜索雷达探测 15 km | 弹道计算机自动解算前置量 |
| 反无人机战绩 | 乌军反 Shahed 主力之一：2–3 发点射即可击落一架；单车曾连续击落 10 架；有炮手个人 28 架 Shahed + 4 枚导弹的公开记录 | 弹药成本远低于防空导弹 |

来源：[Army Recognition 分析](https://www.armyrecognition.com/focus-analysis-conflicts/army/analysis-defense-and-security-industry/analysis-gepard-self-propelled-anti-aircraft-gun-is-a-key-asset-for-ukraines-defense)、[Defense Express（乌）操作员访谈](https://en.defence-ua.com/news/how_gepard_spaag_takes_down_shahed_drones_and_why_its_so_effective_in_doing_so_ukrainian_operators_explain-8093.html)、[TWZ](https://www.twz.com/gepards-35mm-cannons-blast-russian-drones-out-of-the-sky-in-first-person-video)

**游戏化映射建议**：高射速、低单发伤害的对空速射塔——对 Shahed/慢速无人机命中率极高、弹药便宜（持续输出无消耗惩罚），对快速目标（导弹）效率下降；建塔成本中高但运营成本低，是"防空导弹塔"的经济互补。

### 5. M777 155 mm 牵引榴弹炮

| 参数 | 数值 | 备注 |
|---|---|---|
| 射程 | 24.7 km（常规 HE），30 km（火箭增程），40 km（Excalibur 制导弹） | |
| 射速 | 最大 4–5 发/分（短促），持续 2 发/分 | |
| 杀伤半径 | 155 mm HE（M795，装药 10.8 kg）对暴露人员杀伤半径公开常引约 50 m 量级 | 对装甲需近失/直击 |

来源：[Army Technology: M777](https://www.army-technology.com/projects/ufh/)、[Wikipedia: M795](https://en.wikipedia.org/wiki/M795_projectile)、[GlobalSecurity: LW155](https://www.globalsecurity.org/military/systems/ground/lw155.htm)

**游戏化映射建议**：全图射程的 AOE 炮塔——大范围溅射（对步兵群毁灭性、对重甲低效）、低射速、有弹道飞行延迟；Excalibur 可做"精确点射"升级件。

### 6. 120 mm 迫击炮（2S12/M120 类）

| 参数 | 数值 | 备注 |
|---|---|---|
| 射程 | 约 0.5–7.1 km | 最小射程存在死区 |
| 射速 | 爆发 10–15 发/分，持续约 4 发/分 | |
| 弹丸 | 约 16 kg HE，对人员杀伤半径公开常引约 25–30 m 量级（估计） | 高抛弹道可打反斜面/战壕 |

来源：[Wikipedia: 2S12 Sani](https://en.wikipedia.org/wiki/2S12_Sani)、[Wikipedia: M120 mortar](https://en.wikipedia.org/wiki/M120_mortar)

**游戏化映射建议**：廉价版火炮塔——射程约为 M777 的 1/3、射速快 3 倍、AOE 更小；有最小射程死区（贴脸目标打不到），定位为中场反步兵。

### 7. M142 HIMARS + GMLRS 火箭弹

| 参数 | 数值 | 备注 |
|---|---|---|
| 射程 | GMLRS 70–80 km；ER-GMLRS 150 km | 远超身管火炮 |
| 精度 | CEP 5–10 m（GPS/INS 复合制导） | "打点不打面" |
| 齐射数量 | 每车 1 个弹舱 = 6 发 GMLRS | 打完整舱快速转移（打了就跑） |
| 造价 | 单发 GMLRS 约 $160–168k；发射车约 $5M 量级 | |

来源：[Wikipedia: M142 HIMARS](https://en.wikipedia.org/wiki/M142_HIMARS)、[Lockheed Martin: GMLRS](https://www.lockheedmartin.com/en-us/products/guided-mlrs-unitary-rocket.html)

**游戏化映射建议**：全图精确打击的"技能型"超级塔——6 连发点名高价值目标（指挥所/补给点/敌方炮兵事件），几乎不溅射误差；冷却极长+每轮齐射消耗大量资源，建造成本全游戏最高档。

### 8. FPV 自杀式无人机

| 参数 | 数值 | 备注 |
|---|---|---|
| 造价 | 约 $400–1,000/架（乌产大宗采购常引 ~$500） | 全战场最便宜的精确弹药 |
| 速度 | 巡航 60–100 km/h，冲刺可 120+ km/h | |
| 载荷 | 0.5–3 kg（RPG 战斗部/破片弹），重型可 8 kg | 打坦克顶部/发动机舱 |
| 命中率 | 公开估计 20–50%，熟练飞手 ~50%，新手可低至 10%；受电子战压制显著 | 无统一权威数 |
| 航程 | 典型 5–20 km，光纤/中继型更远 | |

来源：[Kyiv Post：指挥官称 FPV 命中率 20–40%](https://www.kyivpost.com/post/44059)、[drone-warfare.com FPV 研究](https://drone-warfare.com/research/fpv-drone-warfare/)、[Euromaidan Press: $500 Vyriy](https://euromaidanpress.com/2026/07/11/110-km-fpv/)

**游戏化映射建议**：超廉价消耗性攻击卡——成本≈步兵级、单发对任何地面载具（含坦克顶部）可观伤害，但带命中率判定（30–50%，被敌 EW 光环覆盖时减半），体现"便宜但不可靠"。

### 9. Switchblade 300 / 600 弹簧刀巡飞弹

| 参数 | SB 300 | SB 600 |
|---|---|---|
| 航程/续航 | 10 km / 15–20 min | 40 km+ / 40 min+ |
| 载荷 | 40 mm 榴弹级战斗部（反人员） | Javelin 同源串联反甲战斗部 |
| 造价 | 公开估计 $50–80k/套 | 公开引用 $70k 至 $200k 不等（估计） |
| 重量 | 2.5 kg | 15 kg |

来源：[Wikipedia: AeroVironment Switchblade](https://en.wikipedia.org/wiki/AeroVironment_Switchblade)、[Army Recognition: Switchblade 300](https://www.armyrecognition.com/military-products/army/unmanned-systems/unmanned-aerial-vehicles/switchblade-300)

**游戏化映射建议**：FPV 的"高可靠版"——SB300 = 反步兵巡飞（可中途取消/待机盘旋），SB600 = 远程反坦克巡飞；命中率远高于 FPV（90%+）但造价高两个数量级，作为 FPV 的稀有卡升级线。

### 10. Bayraktar TB2 察打一体无人机

| 参数 | 数值 | 备注 |
|---|---|---|
| 载弹 | 4 × MAM-L/MAM-C 激光制导弹（总载荷 150 kg，MAM-L 单枚 22 kg，投放后可打 8–14 km 外目标） | |
| 航程/续航 | 通信半径约 150–300 km，续航可达 24 h | 巡航 ~130 km/h |
| 造价 | 单机公开估计 $2–5M（整套含地面站更高） | 战争初期战果显赫，俄防空成型后转为侦察 |

来源：[Army Recognition: Bayraktar TB2](https://www.armyrecognition.com/military-products/army/unmanned-systems/unmanned-aerial-vehicles/bayraktar-tb2)、[GlobalSecurity](https://www.globalsecurity.org/military/world/europe/bayraktar-tb.htm)

**游戏化映射建议**：昂贵的空中多次攻击单位——全图机动、4 次精确对地攻击+长续航侦察光环（提升周围塔射程/视野）；但会被敌方防空事件（若设计）击落，体现"前期神器、后期脆弱"。

### 11. M2 Bradley 步兵战车

| 参数 | 数值 | 备注 |
|---|---|---|
| 主炮 | 25 mm M242 Bushmaster，200 发/分（可调 500），有效射程 3,000 m，可穿俄坦克侧后装甲 | 实战曾打瘫 T-90M |
| 导弹 | 双联 TOW-2，射程 3,750 m，可正面击毁 T-72 级 | |
| 防护 | 附加反应装甲（BRAT/BUSK）后可抗 30 mm 机炮与 RPG-7 级 HEAT | 乘员生存性在乌军口碑极佳 |
| 造价 | 翻新约 $2M，新造 $4M 量级（估计） | |

来源：[Army Technology: Bradley](https://www.army-technology.com/projects/bradley-m2-m3/)、[Army Recognition 实战报道](https://www.armyrecognition.com/focus-analysis-conflicts/army/conflicts-in-the-world/russia-ukraine-war-2022/ukrainian-bradley-s-bushmaster-25mm-chain-gun-neutralize-russian-bmp-2-ifvs-and-t-90m-tanks)

**游戏化映射建议**：多用途中坚塔/召唤单位——高射速机炮（对轻甲/步兵极强、对重甲正面低效）+ 副武器 TOW（长冷却反坦克）；耐久高于所有轻甲，被摧毁时"乘员逃生"可返还部分成本。

### 12. 电子战反无人机干扰

| 参数 | 数值 | 备注 |
|---|---|---|
| 战壕级全向干扰器 | 保护半径约 200–300 m | 背包/固定式 |
| 定向干扰枪/阵列 | 300–1,000 m（窄波束可更远） | |
| 大型系统（如 Bukovel-AD） | 探测 100 km，干扰链路 20 km | 营连级以上资产 |
| 局限 | 对光纤 FPV 无效；频段对抗持续升级 | |

来源：[Ukrainska Pravda：FPV 与乌军电子战](https://www.pravda.com.ua/eng/articles/2025/08/08/7525279/)、[Euromaidan Press：EW 背包](https://euromaidanpress.com/2024/05/17/the-ew-backpack-revolution-how-ukrainian-portable-tech-jams-russian-drones/)、[Wikipedia: Bukovel](https://en.wikipedia.org/wiki/Bukovel_(counter_unmanned_aircraft_system))

**游戏化映射建议**：不造成伤害的光环塔——半径约 1–2 格内敌方无人机（Shahed/敌 FPV 事件）减速/概率坠毁/命中率减半；便宜、无攻击，纯辅助，可被"光纤无人机"词缀敌人免疫。

### 13. Starlink 星链（定性）

- 作用：为乌军提供抗毁伤的宽带卫星通信骨干——前线无人机视频回传、炮兵校射数据链、Delta/Kropyva 战场态势系统接入、指挥通信在地面网络被毁后的兜底。终端在乌数量为数万台量级。
- 特点：终端便宜（数百美元级）、部署快、难以被传统电子战整体瘫痪；但依赖服务方政策，覆盖策略曾影响个别行动。

来源：[Wikipedia: Starlink in the Russian-Ukrainian War](https://en.wikipedia.org/wiki/Starlink_in_the_Russian-Ukrainian_War)

**游戏化映射建议**：全局科技/支援卡而非塔——激活后全体塔+X% 视野与攻速（指挥效率）、无人机类卡命中率+10–15%；被"敌方电子战事件"临时削弱可作为关卡机制。

### 14. 龙齿拒马 / 雷场（TM-62 反坦克雷）

| 参数 | 数值 | 备注 |
|---|---|---|
| 龙齿 | 约 1–1.2 m 高混凝土锥体，多排布设 | 不能击毁，只迟滞/引导装甲进入火力口袋 |
| TM-62 | 全重约 9–10 kg，装药约 7.5 kg TNT；压发引信（约 150–500 kg 压力触发） | 炸断履带（机动性击杀）为主，车底薄弱时可致殉爆 |
| 实战 | 双方均大量使用；也被改装为无人机投掷弹药、爆破工事 | 俄"苏罗维金防线"即龙齿+雷场+战壕组合 |

来源：[Wikipedia: TM-62 series](https://en.wikipedia.org/wiki/TM-62_series_of_mines)、[Forbes：TM-62 万用化](https://www.forbes.com/sites/vikrammittal/2026/01/07/soviet-era-tm-62-landmine-has-become-an-all-purpose-weapon-in-ukraine/)、[Wikipedia: Dragon's teeth](https://en.wikipedia.org/wiki/Dragon%27s_teeth_(fortification))

**游戏化映射建议**：路面放置物——龙齿=不可攻击的减速/改道障碍（仅对履带/轮式生效，步兵绕行）；TM-62 雷=一次性触发陷阱，对首个碾过的载具高额伤害+定身（断履带），对步兵不触发（压发阈值）。

---

## 第二部分：俄方（敌人单位）

### 15. 动员步兵 / 突击步兵（Storm-Z 类，定性）

- 编成：轻步兵，仅小口径轻武器+RPG，几乎无重装备与体系支援。
- 训练：动员/惩戒人员训练周期极短（数周量级），战术以小群多波次"消耗式冲击"（RUSI 称 meat assault）为主。
- 定性战斗力：单兵战斗力与生存性低，但数量大、补充快、成本极低；在炮火掩护下反复冲击可耗尽守方弹药。

来源：[RUSI: Meatgrinder — Russian Tactics in the Second Year](https://www.rusi.org/explore-our-research/publications/special-resources/meatgrinder-russian-tactics-second-year-its-invasion-ukraine)、[Wikipedia: Storm-Z](https://en.wikipedia.org/wiki/Storm-Z)

**游戏化映射建议**：基础刷怪单位=数值基准 1——低血量、低速、纯数量压制；波次密度是难度参数，天然被机枪/迫击炮/AOE 克制，用反坦克弹药打它=玩家亏损。

### 16. BTR-82A 轮式装甲输送车

| 参数 | 数值 | 备注 |
|---|---|---|
| 装甲 | 轻装甲：全向防 7.62 mm，正面防 12.7 mm 量级；无防雷底甲 | 30 mm 机炮/任何反坦克武器均可击穿 |
| 速度 | 公路 80–100 km/h（8×8 轮式，全场最快地面单位之一），两栖 | |
| 武器 | 遥控 30 mm 2A72 机炮（约 330 发/分）+ 7.62 mm 并列 | |
| 造价 | 公开估计 $500k–1M 量级 | |

来源：[Army Recognition: BTR-82A](https://www.armyrecognition.com/military-products/army/wheeled-armoured/armoured-personnel-carriers/btr-82a)、[Wikipedia: BTR-82](https://en.wikipedia.org/wiki/BTR-82)

**游戏化映射建议**：快速轻甲运兵单位——移速全敌方最高、血量低（约步兵×8）、死亡时释放搭载步兵；克制它要靠机炮/自动武器，逼玩家不能只堆反坦克塔。

### 17. BMP-3 步兵战车

| 参数 | 数值 | 备注 |
|---|---|---|
| 装甲 | 铝合金+钢，正面抗 30 mm 机炮，侧面仅防轻武器 | 明显弱于坦克 |
| 速度 | 公路 70 km/h，两栖 | |
| 武器 | 100 mm 2A70 低压炮（HE/炮射导弹 9M117，射程 4 km 级）+ 30 mm 2A72 + 7.62 mm | 火力为步战车中最强档 |
| 造价 | 出口报价 $3M 量级（国内成本更低，估计） | |

来源：[Army Recognition: BMP-3](https://www.armyrecognition.com/military-products/army/tracked-armoured/infantry-fighting-vehicles/bmp-3)、[Wikipedia: BMP-3](https://en.wikipedia.org/wiki/BMP-3)

**游戏化映射建议**：中甲多功能敌人——血量约步兵×12、携带远程攻击（可在射程外点掉玩家脆皮塔），是"必须优先集火"的中价值目标；轻武器塔对其低效但机炮/NLAW 可破。

### 18. T-72B3 主战坦克

| 参数 | 数值 | 备注 |
|---|---|---|
| 正面防护 | 炮塔/首上复合装甲+Kontakt-5 ERA：K-5 额外提供约 200–250 mm（抗穿甲弹）/约 600 mm（抗 HEAT）等效 | 正面综合等效对 HEAT 可达 ~800+ mm |
| 侧面/顶部 | 侧裙+ERA 覆盖不全，侧面远弱于正面；炮塔顶仅 20–40 mm → 顶攻武器（Javelin/NLAW/FPV）几乎必穿 | 战争中后期加"顶棚"（cope cage）缓解 FPV |
| 速度 | 公路 60 km/h，重约 46 t | 125 mm 2A46M5 主炮 |
| 造价 | 旧车升级为 B3 约 $200k–500k/辆；整车重置价值公开估计 $1–3M | 俄军装甲主力，Oryx 记录损失数以百计 |

来源：[Wikipedia: Kontakt-5](https://en.wikipedia.org/wiki/Kontakt-5)、[GlobalSecurity: T-72B3](https://www.globalsecurity.org/military/world/russia/t-72b4.htm)、[Oryx 俄军装备损失统计](https://www.oryxspioenkop.com/2022/02/attack-on-europe-documenting-equipment.html)

**游戏化映射建议**：主力重甲敌人——对"直射正面"的伤害减免高（普通反甲塔正面打折），但对顶攻类（Javelin/NLAW/FPV/地雷）无减免；血量约步兵×30、速度慢，是反甲塔的核心考卷。

### 19. T-90M 主战坦克

| 参数 | 数值 | 备注 |
|---|---|---|
| 防护提升点 | 新焊接炮塔+Relikt 第三代 ERA（对串联 HEAT 与穿甲弹均优于 Kontakt-5）、炮塔顶附加防护、Kalina 数字火控、（部分车）Arena-M 主动防护 | 实战证明比 T-72B3 更耐打，但仍被 FPV 打顶部/发动机舱击毁 |
| 造价 | 公开估计 $2.5–4.5M/辆 | 俄现役最先进量产坦克 |

来源：[Army Recognition: T-90M](https://www.armyrecognition.com/military-products/army/main-battle-tanks/main-battle-tanks/t-90m-model-2017-mbt-main-battle-tank-technical-data-sheet)、[Military Machine: T-90M](https://militarymachine.com/t-90m-russia-frontline-battle-tank)

**游戏化映射建议**：精英/Boss 级坦克——在 T-72B3 基础上：全向伤害减免提高、对顶攻也有部分减免（Relikt+顶棚）、可附带"主动防护"词缀（概率完全格挡一次导弹）；血量约步兵×40，出场稀少。

### 20. Shahed-136 / Geran-2 巡飞弹

| 参数 | 数值 | 备注 |
|---|---|---|
| 速度 | 约 185 km/h（新批次喷气/增强型更快） | 慢速螺旋桨目标 |
| 航程 | 约 1,000–2,500 km | 打后方目标为主 |
| 战斗部 | 约 50 kg（俄改进批次 90 kg） | |
| 造价 | 公开估计 $20k–50k/架（伊朗出口报价曾达 $193k；俄本土量产成本更低） | 靠数量饱和防空 |

来源：[Wikipedia: HESA Shahed 136](https://en.wikipedia.org/wiki/HESA_Shahed_136)、[CSIS Missile Threat: Shahed-131/136](https://missilethreat.csis.org/missile/shahed-131-and-136/)

**游戏化映射建议**：空中慢速炸弹敌人——无视地面塔的路径、直奔玩家基地/高价值塔，命中造成大额建筑伤害；血量低但只有防空塔能拦截，成群出现（5–10 架/波）考验防空火力密度与弹药经济（用 Stinger 拦=亏、用 Gepard 拦=赚）。

### 21. Ka-52 武装直升机

| 参数 | 数值 | 备注 |
|---|---|---|
| 武器 | 9K121 Vikhr 激光驾束 ATGM（射程 8–10 km）、30 mm 2A42 机炮、80 mm 火箭巢 | 可在多数玩家防空射程外发射导弹 |
| 被便携防空击落记录 | Oryx 已核实损失 60+ 架（俄直升机损失中占比最高），多起为 Stinger/Igla 类 MANPADS 击落，甚至有被 FPV 击落的公开报道 | 低空作战剖面易受便携防空伏击 |
| 造价 | 公开常引约 $16M/架 | |

来源：[Oryx 损失统计](https://www.oryxspioenkop.com/2022/02/attack-on-europe-documenting-equipment.html)、[Kyiv Post：$16M Ka-52](https://www.kyivpost.com/post/63095)、[Newsweek：MANPADS 击落 Ka-52](https://www.newsweek.com/ukraine-alligator-avdiivka-manpads-1868138)

**游戏化映射建议**：空中精英敌人——悬停在场边远程点射玩家塔（射程长于多数塔），必须用 Stinger 塔驱离/击落；血量中等（约步兵×25）但价值极高，击落奖励丰厚，再现"$120k 导弹换 $16M 直升机"的交换比。

### 22. 152 mm 火炮 / 龙卷风火箭炮（敌方炮击事件参考）

| 系统 | 射程 | 备注 |
|---|---|---|
| 2S19 Msta-S / 2A65（152 mm） | 24.7 km（常规），28.9 km（火箭增程） | 俄军身管炮兵主力，持续压制 |
| BM-27 Uragan（220 mm） | 约 35 km | 面杀伤 |
| BM-30 Smerch / Tornado-S（300 mm） | 70–90 km（Tornado-S 制导弹药至 120 km） | 一次齐射覆盖大面积 |

来源：[Wikipedia: 2S19 Msta](https://en.wikipedia.org/wiki/2S19_Msta)、[Wikipedia: BM-30 Smerch](https://en.wikipedia.org/wiki/BM-30_Smerch)、[Army Recognition: Tornado-S](https://www.armyrecognition.com/military-products/army/artillery-vehicles-and-systems/multiple-launch-rocket-systems/tornado-s)

**游戏化映射建议**：不作为可见单位，做成"敌方炮击事件"——周期性对玩家一片区域预警后落弹（152 mm=小范围多发，龙卷风=大范围一次覆盖），摧毁/瘫痪区域内塔；HIMARS 塔可通过"反炮兵"技能消除该事件源，形成远程对抗玩法。

---

## 第三部分：相对数值锚定表

以"动员步兵 = 1"为基准。**真实比**来自上文公开数据（造价按美元量级中值，估计值），**建议游戏比**做了压缩（大致按真实比的平方根量级取整），否则跨 4 个数量级的真实比在塔防中不可玩。锚定原则：**相对大小关系（谁比谁贵/硬/疼）必须与真实一致，绝对倍数可压缩。**

### 敌方单位：造价（=击杀奖励参考）与耐久

| 单位 | 真实造价比（步兵装备成本≈$1k 量级为 1） | 建议游戏耐久（HP） | 建议击杀奖励 |
|---|---|---|---|
| 动员步兵 | 1 | 1 | 1 |
| BTR-82A | ~500–1,000 | 8 | 6 |
| BMP-3 | ~2,000–3,000 | 12 | 10 |
| T-72B3 | ~1,000–3,000（重置价值） | 30（正面直射减伤 50%） | 20 |
| T-90M | ~3,000–4,500 | 40（全向减伤 30%，顶攻减伤 15%） | 35 |
| Shahed-136 | ~30–50 | 3（仅防空可打） | 3 |
| Ka-52 | ~16,000 | 25（仅防空可打，场外远程输出） | 50 |

### 玩家侧：造价与单发效能

| 塔/卡 | 真实弹药单价比（步兵=1，$1k 量级） | 建议建造成本比 | 建议单发伤害/效果 | 关键约束 |
|---|---|---|---|---|
| 步兵/机枪位 | ~1 | 1 | 0.2–0.5/发，高射速 | 只伤步兵/轻甲 |
| TM-62 雷 | ~0.1–0.5 | 0.5/枚 | 15–20（对首辆载具，+定身） | 一次性，步兵不触发 |
| FPV 无人机 | ~0.5 | 1/架 | 10–15（命中率 30–50%） | 受敌 EW 影响 |
| NLAW | ~35 | 4 | 25（顶攻无视重甲减伤） | 短射程（1–2 格）、一次性 |
| Javelin | ~200 | 10 | 35（顶攻无视重甲减伤） | 射速极慢、弹药费高 |
| Switchblade 600 | ~100–200 | 8 | 30（命中率 90%+，远程） | 稀有卡 |
| Stinger | ~120 | 8 | 25（仅对空） | 打 Shahed 亏本 |
| Gepard | 弹药≈0（整车约 $10M 级翻新赠乌，弹药每发数百美元） | 12（建造贵） | 1–2/发×超高射速（仅对空） | 打 Shahed 血赚 |
| 120 迫击炮 | ~1/发 | 5 | 3（小 AOE） | 有死区 |
| M777 | ~1–3/发（HE 弹药） | 10 | 8（大 AOE，对重甲 20% 效果） | 低射速、落弹延迟 |
| HIMARS | ~160/发 | 25（最贵） | 40 精确点杀×6 连发 | 超长冷却，反炮击专用 |
| Bradley | ~2,000–4,000（整车） | 15 | 机炮 1/发高射速 + TOW 25/长冷却 | 高耐久多面手 |
| TB2 | ~2,000–5,000（整机） | 20 | 4×20 精确对地 + 侦察光环 | 可被防空事件击落 |
| EW 干扰塔 | ~10–100（系统） | 4 | 无伤害；光环内敌无人机命中率减半/概率坠毁 | 对光纤词缀无效 |
| Starlink（全局卡） | — | 6（一次性科技） | 全体塔攻速/视野+10–15% | 可被事件临时禁用 |

### 三条硬校验（数值改动后必须仍成立）

1. **交换比方向正确**：Javelin（成本 ~200）击毁 T-72B3（价值 ~1,000–3,000）是赚的；Stinger（~120）打 Shahed（~30–50）是亏的、打 Ka-52（~16,000）是暴赚的；Gepard 炮弹打 Shahed 永远是赚的。游戏内奖励/成本必须保持同样的盈亏方向。
2. **克制关系源于物理**：顶攻（Javelin/NLAW/FPV/地雷）无视正面重甲；机炮克轻甲不克重甲；防空与对地互不通用；EW 只影响无人机。
3. **数量 vs 质量**：俄方靠步兵波次+炮击事件消耗玩家弹药经济，玩家高端塔单发很贵——"用对武器打对目标"就是本作的经济核心循环，这正是真实战场的弹药经济学。

---

*注：本文档所有造价均为公开来源的采购/估计口径，不同财年与合同差异很大，游戏数值只需保持相对关系。装甲等效（RHA）数值为公开文献常引估计值，非官方数据。*
