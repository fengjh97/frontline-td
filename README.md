# 钢铁防线 Frontline TD

俄乌战争题材的卡牌驱动塔防网页游戏。手机竖屏优先，Phaser 3 + TypeScript + Vite，可直接部署 GitHub Pages。

## 玩法

- **手牌打卡**：波内实时从手牌打出卡牌——部署单位、呼叫战术打击、上支援增益、修工事改道。资源是随时间增长的**补给点**，击毁敌人返还补给。
- **波次间构筑**：每波肃清后三选一，把新卡加入本局牌库（局内 Roguelike 层）。
- **关卡战役**：4 关乌克兰防守战役，通关解锁新装备卡（20 张），局前自组 8 张卡组。
- **数值考证**：装备伤害/射程/造价的相对关系基于真实公开资料，见 `docs/BALANCE.md`。

## 开发

```bash
npm install
npm run dev        # 本地开发
npm run build      # 构建到 dist/（含类型检查）
node scripts/smoke.mjs  # 无头浏览器冒烟测试（需先 vite preview）
```

## 素材管线（nano-banana / Gemini 3 Pro Image）

全部美术由 nano-banana-pro 生成，写实军事插画风：

1. `scripts/make_guides.py` — 从 `src/data/maps.json` 渲染布局参考图 + 校验道路连通性；
2. `scripts/gen_assets.py` — 批量生成（幂等）：单位精灵（品红底→自动抠图）、卡面、地图（按布局参考图绘制）、标题图；
3. `scripts/process_sprite.py` — 色键抠图/裁边/缩放。

## 呈现底线

不出现真实政治人物，不做血腥特写；聚焦装备与战术。装备参数考证仅使用公开资料。

## 文档

- `docs/REQUIREMENTS.md` — 需求审理结论
- `docs/BALANCE.md` — 装备数值考证（含来源）
