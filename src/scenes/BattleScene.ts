import Phaser from 'phaser';
import {
  GAME_W, GAME_H, CELL, FIELD_H, COLORS, FONT, FONT_STENCIL,
  HAND_SIZE, SUPPLY_REGEN, SUPPLY_MAX, BREAK_SECONDS,
} from '../config';
import { hazardStripes, cornerBrackets, stencilPanel, stencilButton, stamp, INK } from '../ui/theme';
import { CardDef, EnemyDef, TowerDef, DMG_MATRIX, DmgType } from '../types';
import { CARDS } from '../data/cards';
import { ENEMIES } from '../data/enemies';
import { LEVELS } from '../data/levels';
import { GameGrid, Cell } from '../systems/grid';
import { loadProfile, clearLevel } from '../state/save';
import { makeCard, CARD_W, CARD_H } from '../ui/CardView';
import { BROTHERS, INFANTRY_UNITS, AA_UNITS, ARTY_UNITS } from '../data/brothers';

interface TowerInst {
  card: CardDef;
  def: TowerDef;
  cell: Cell;
  x: number; y: number;
  hp: number; maxHp: number;
  dmgMul: number;
  rofMul: number;
  rangeMul: number;
  cooldown: number;
  trenched: boolean;
  sprite: Phaser.GameObjects.Image;
  hpBar: Phaser.GameObjects.Graphics;
  trenchRing?: Phaser.GameObjects.Graphics;
  auraRing?: Phaser.GameObjects.Graphics;
}

interface EnemyInst {
  def: EnemyDef;
  hp: number;
  x: number; y: number;
  path: { x: number; y: number }[];
  pathIdx: number;
  progress: number;
  cooldown: number;
  dead: boolean;
  sprite: Phaser.GameObjects.Image;
  hpBar: Phaser.GameObjects.Graphics;
}

interface SpawnEvent { at: number; enemy: string; spawn: number }

type Phase = 'prep' | 'wave' | 'break' | 'end';

export class BattleScene extends Phaser.Scene {
  private grid!: GameGrid;
  private level!: typeof LEVELS[number];
  private towers: TowerInst[] = [];
  private enemies: EnemyInst[] = [];
  private supply = 0;
  private hqHp = 100;
  private waveIdx = -1;
  private phase: Phase = 'prep';
  private waveClock = 0;
  private pendingSpawns: SpawnEvent[] = [];
  private speedMul = 1;
  private starlinkUntil = 0;
  private clock = 0;

  private drawPile: string[] = [];
  private discard: string[] = [];
  private hand: (string | null)[] = [];
  private handViews: (Phaser.GameObjects.Container | null)[] = [];

  // 兄弟技能与剧情选择产生的修正
  private alive = new Set<string>();
  private strikeDmgMul = 1;
  private globalDmgMul = 1;
  private waveSupplyBonus = 0;
  private skipDraftOnce = false;
  private bombClock = 0;

  private hud!: {
    hqBar: Phaser.GameObjects.Graphics;
    hqText: Phaser.GameObjects.Text;
    supplyText: Phaser.GameObjects.Text;
    waveText: Phaser.GameObjects.Text;
    speedText: Phaser.GameObjects.Text;
    msg: Phaser.GameObjects.Text;
  };
  private fieldFx!: Phaser.GameObjects.Graphics;
  private rangeFx!: Phaser.GameObjects.Graphics;
  private cellMarks!: Phaser.GameObjects.Graphics;
  private overlay?: Phaser.GameObjects.Container;

  constructor() { super('Battle'); }

  init(data: { levelId: string }): void {
    this.level = LEVELS.find((l) => l.id === data.levelId) ?? LEVELS[0];
    this.towers = [];
    this.enemies = [];
    this.waveIdx = -1;
    this.phase = 'prep';
    this.speedMul = 1;
    this.starlinkUntil = 0;
    this.clock = 0;
    this.overlay = undefined;
  }

  create(): void {
    this.grid = new GameGrid(this.level.mapKey);
    this.hqHp = this.level.hqHp;
    this.supply = this.level.startSupply;

    // ── 兄弟技能 + 剧情选择 ──
    const profile = loadProfile();
    this.alive = new Set(Object.keys(BROTHERS).filter((id) => !profile.brothersDead.includes(id)));
    this.strikeDmgMul = this.alive.has('davyd') ? 1.15 : 1;
    this.globalDmgMul = 1;
    this.waveSupplyBonus = this.alive.has('lukas') ? 6 : 0;
    this.skipDraftOnce = false;
    this.bombClock = 0;
    const ch = profile.choices;
    if (this.level.id === 'c06') {
      if (ch.izyum === 'a') this.supply += 40;
      if (ch.izyum === 'b') this.skipDraftOnce = true;
    }
    if (this.level.id === 'c07' && ch.izyum === 'a') this.hqHp -= 20;
    if (this.level.id === 'c15') {
      if (ch.bakhmut === 'a') { this.globalDmgMul = 1.25; this.supply -= 30; }
    }
    if (this.level.id === 'c16' && ch.robotyne === 'a') {
      this.level = { ...this.level, waves: this.level.waves.slice(0, -1) };
      this.supply -= 25;
    }

    const map = this.add.image(0, 0, `map_${this.level.mapKey}`).setOrigin(0, 0);
    map.setDisplaySize(GAME_W, FIELD_H);
    map.setDepth(0);

    this.cellMarks = this.add.graphics().setDepth(4);
    this.fieldFx = this.add.graphics().setDepth(900);
    this.rangeFx = this.add.graphics().setDepth(950);

    // spawn markers: red chevrons pointing along the invasion route (also masks
    // the red guide cells baked into generated maps)
    this.grid.spawns.forEach((s) => {
      const p = GameGrid.toPx(s.x, s.y);
      const path = this.grid.findPath(s);
      const nxt = path && path.length > 1 ? path[1] : { x: s.x, y: s.y + 1 };
      const ang = Math.atan2(nxt.y - s.y, nxt.x - s.x);
      const g = this.add.graphics({ x: p.px, y: p.py }).setDepth(6);
      g.fillStyle(0x2a1512, 0.55);
      g.fillRect(-CELL / 2, -CELL / 2, CELL, CELL);
      g.fillStyle(0xd64a3a, 0.95);
      for (let i = -1; i <= 1; i++) {
        g.fillTriangle(-26 + i * 4, -16 + i * 18, -26 + i * 4, 4 + i * 18, -6 + i * 4, -6 + i * 18);
      }
      g.setRotation(ang);
      this.tweens.add({ targets: g, alpha: { from: 1, to: 0.45 }, duration: 800, yoyo: true, repeat: -1 });
    });

    // HQ marker
    const { px, py } = GameGrid.toPx(this.grid.hq.x, this.grid.hq.y);
    const hqRing = this.add.graphics().setDepth(5);
    hqRing.lineStyle(4, COLORS.accent, 0.9);
    hqRing.strokeCircle(px, py, CELL * 0.45);
    this.add.text(px, py - CELL * 0.62, '指挥部', {
      fontFamily: FONT, fontSize: '17px', color: COLORS.text, stroke: '#10140c', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(5);

    this.buildHud();
    this.buildHand();
    this.buildBrotherChips();
    this.phase = 'prep';
    this.showStartButton();
    this.toast('部署阶段：布置防线，准备就绪后开战', 2600);

    // debug hook for automated tests
    (window as unknown as Record<string, unknown>).__battle = {
      scene: this,
      get state() {
        const s = (this as { scene: BattleScene }).scene;
        return {
          phase: s.phase, hqHp: s.hqHp, supply: s.supply,
          wave: s.waveIdx, enemies: s.enemies.length, towers: s.towers.length,
        };
      },
    };
  }

  // ────────────────────────────────── HUD ──
  private buildHud(): void {
    const bar = this.add.graphics().setDepth(1000);
    bar.fillStyle(0x10140c, 0.88);
    bar.fillRect(0, 0, GAME_W, 68);
    hazardStripes(bar, 0, 66, GAME_W, 7, 0.85);
    const hqBar = this.add.graphics().setDepth(1001);
    const hqText = this.add.text(22, 8, '', {
      fontFamily: FONT_STENCIL, fontSize: '26px', color: INK.stencil,
    }).setDepth(1002);
    this.add.text(22, 40, 'HQ 指挥部', {
      fontFamily: FONT_STENCIL, fontSize: '11px', color: INK.stencilDim,
    }).setDepth(1002).setLetterSpacing(2);
    const supplyText = this.add.text(300, 8, '', {
      fontFamily: FONT_STENCIL, fontSize: '26px', color: INK.amberTxt,
    }).setDepth(1002);
    this.add.text(300, 40, 'SUPPLY 补给', {
      fontFamily: FONT_STENCIL, fontSize: '11px', color: INK.stencilDim,
    }).setDepth(1002).setLetterSpacing(2);
    const waveText = this.add.text(478, 8, '', {
      fontFamily: FONT_STENCIL, fontSize: '26px', color: INK.stencil,
    }).setDepth(1002);
    this.add.text(478, 40, 'WAVE 波次', {
      fontFamily: FONT_STENCIL, fontSize: '11px', color: INK.stencilDim,
    }).setDepth(1002).setLetterSpacing(2);
    const speedZone = this.add.graphics().setDepth(1001);
    cornerBrackets(speedZone, GAME_W - 104, 10, 88, 44, 10, INK.amber, 2);
    const speedHit = this.add.rectangle(GAME_W - 60, 32, 96, 52, 0xffffff, 0.001)
      .setDepth(1003).setInteractive({ useHandCursor: true });
    const speedText = this.add.text(GAME_W - 60, 32, '1×', {
      fontFamily: FONT_STENCIL, fontSize: '24px', color: INK.stencil,
    }).setOrigin(0.5).setDepth(1002);
    speedHit.on('pointerdown', () => {
      this.speedMul = this.speedMul === 1 ? 2 : 1;
      speedText.setText(this.speedMul === 1 ? '1×' : '2×');
      speedText.setColor(this.speedMul === 1 ? INK.stencil : INK.amberTxt);
    });
    const msg = this.add.text(GAME_W / 2, 126, '', {
      fontFamily: FONT, fontSize: '26px', color: INK.stencil, fontStyle: 'bold',
      stroke: '#10140c', strokeThickness: 6, align: 'center',
    }).setOrigin(0.5).setDepth(1002);
    this.hud = { hqBar, hqText, supplyText, waveText, speedText, msg };
    this.refreshHud();
  }

  private refreshHud(): void {
    const { hqBar, hqText, supplyText, waveText } = this.hud;
    hqBar.clear();
    // segmented HQ integrity blocks (ammo-crate style)
    const ratio = Math.max(0, this.hqHp / this.level.hqHp);
    const segs = 9;
    for (let i = 0; i < segs; i++) {
      const on = ratio > i / segs;
      hqBar.fillStyle(on ? (ratio > 0.4 ? 0x7fb069 : 0xc0392b) : 0x2a2f20, 1);
      hqBar.fillRect(102 + i * 18, 12, 14, 22);
    }
    hqText.setText(`${Math.ceil(Math.max(0, this.hqHp))}`);
    supplyText.setText(`${Math.floor(this.supply)}`.padStart(3, '0'));
    waveText.setText(`${Math.max(0, this.waveIdx + 1)}/${this.level.waves.length}`);
  }

  private toast(text: string, ms = 1800): void {
    this.hud.msg.setText(text);
    this.hud.msg.setAlpha(1);
    this.tweens.add({ targets: this.hud.msg, alpha: 0, delay: ms, duration: 400 });
  }

  /** 班组头像条：显示在世兄弟，点按查看技能 */
  private buildBrotherChips(): void {
    const ids = Object.keys(BROTHERS).filter((id) => this.alive.has(id));
    ids.forEach((id, i) => {
      const x = 30 + i * 52; const y = 100;
      const b = BROTHERS[id];
      if (this.textures.exists(`p_${id}`)) {
        const img = this.add.image(x, y, `p_${id}`).setDisplaySize(44, 44).setDepth(1004);
        const g = this.add.graphics().setDepth(1005);
        g.lineStyle(2, 0x4a5238, 1);
        g.strokeRect(x - 22, y - 22, 44, 44);
        img.setInteractive();
        img.on('pointerdown', () => this.toast(`${b.name} · ${b.skillName}：${b.skillDesc}`, 2200));
      }
    });
  }

  // ────────────────────────────────── briefing / phases ──
  private showBrief(): void {
    const c = this.add.container(0, 0).setDepth(1200);
    const shade = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x050704, 0.72).setInteractive();
    c.add(shade);
    const panel = stencilPanel(this, 60, GAME_H / 2 - 300, GAME_W - 120, 500, { alpha: 0.97 });
    c.add(panel);
    const idx = LEVELS.indexOf(this.level) + 1;
    c.add(this.add.text(92, GAME_H / 2 - 268, `OPERATION 0${idx} // 作战简报`, {
      fontFamily: FONT_STENCIL, fontSize: '16px', color: INK.amberTxt,
    }).setLetterSpacing(2));
    c.add(this.add.text(92, GAME_H / 2 - 238, this.level.name.split(' · ')[1] ?? this.level.name, {
      fontFamily: FONT, fontSize: '42px', color: INK.stencil, fontStyle: 'bold',
    }));
    const rule = this.add.graphics();
    rule.lineStyle(1, INK.line, 1);
    rule.lineBetween(92, GAME_H / 2 - 176, GAME_W - 92, GAME_H / 2 - 176);
    c.add(rule);
    c.add(this.add.text(92, GAME_H / 2 - 150, this.level.brief, {
      fontFamily: FONT, fontSize: '23px', color: INK.stencil, align: 'left',
      wordWrap: { width: GAME_W - 184, useAdvancedWrap: true }, lineSpacing: 10,
    }));
    c.add(stamp(this, GAME_W - 170, GAME_H / 2 - 250, '机密', { angle: 12, fontSize: 26 }));
    const btn = stencilButton(this, GAME_W / 2, GAME_H / 2 + 140, 300, 72, '进入部署', () => {
      c.destroy();
      this.phase = 'prep';
      this.showStartButton();
      this.toast('部署阶段：布置防线，准备就绪后开战', 2600);
    }, { fontSize: 28 });
    c.add(btn);
    c.setAlpha(0);
    this.tweens.add({ targets: c, alpha: 1, duration: 280 });
  }

  private startBtn?: Phaser.GameObjects.Container;

  private showStartButton(): void {
    const c = this.add.container(0, 0).setDepth(1010);
    const btn = stencilButton(this, GAME_W - 110, FIELD_H - 52, 176, 64,
      this.waveIdx < 0 ? '开 战' : '下一波',
      () => { c.destroy(); this.startBtn = undefined; this.nextWave(); },
      { danger: true, fontSize: 28 });
    c.add(btn);
    this.tweens.add({ targets: c, scale: { from: 0.9, to: 1 }, duration: 300, ease: 'Back.Out' });
    this.tweens.add({ targets: btn, alpha: { from: 1, to: 0.7 }, duration: 700, yoyo: true, repeat: -1 });
    this.startBtn = c;
  }

  private nextWave(): void {
    this.waveIdx++;
    this.phase = 'wave';
    this.waveClock = 0;
    this.pendingSpawns = [];
    const wave = this.level.waves[this.waveIdx];
    for (const entry of wave) {
      const delay = entry.delay ?? 0;
      for (let i = 0; i < entry.count; i++) {
        this.pendingSpawns.push({
          at: delay + i * entry.gap,
          enemy: entry.enemy,
          spawn: Math.min(entry.spawn ?? 0, this.grid.spawns.length - 1),
        });
      }
    }
    this.pendingSpawns.sort((a, b) => a.at - b.at);
    if (this.waveSupplyBonus > 0) {
      this.supply = Math.min(SUPPLY_MAX, this.supply + this.waveSupplyBonus);
      this.floatText(GAME_W - 180, 130, `侦察 +${this.waveSupplyBonus}`, '#e8c161');
    }
    this.waveBanner(this.waveIdx + 1);
    this.refreshHud();
  }

  /** 波次横幅：红色危险条纹扫入 */
  private waveBanner(n: number): void {
    const c = this.add.container(-GAME_W, 200).setDepth(1150);
    const g = this.add.graphics();
    g.fillStyle(0x38160f, 0.92);
    g.fillRect(-260, -40, 520, 80);
    hazardStripes(g, -260, -46, 520, 6, 0.9);
    hazardStripes(g, -260, 40, 520, 6, 0.9);
    const t = this.add.text(0, 0, `第 ${n} 波 // WAVE ${n}/${this.level.waves.length}`, {
      fontFamily: FONT_STENCIL, fontSize: '30px', color: '#e8d8c0',
    }).setOrigin(0.5);
    c.add([g, t]);
    c.setX(-GAME_W / 2);
    this.tweens.chain({
      targets: c,
      tweens: [
        { x: GAME_W / 2, duration: 320, ease: 'Expo.Out' },
        { x: GAME_W / 2, duration: 900 },
        { x: GAME_W * 1.5, duration: 300, ease: 'Expo.In', onComplete: () => c.destroy() },
      ],
    });
  }

  private onWaveCleared(): void {
    if (this.waveIdx >= this.level.waves.length - 1) { this.victory(); return; }
    this.phase = 'break';
    this.supply = Math.min(SUPPLY_MAX, this.supply + 15);
    this.toast('波次肃清 · 补给 +15', 1500);
    if (this.skipDraftOnce) {
      this.skipDraftOnce = false;
      this.time.delayedCall(600, () => this.showStartButton());
      return;
    }
    this.time.delayedCall(600, () => this.showDraft());
  }

  // ────────────────────────────────── draft (3 pick 1) ──
  private showDraft(): void {
    const profile = loadProfile();
    const pool = profile.unlocked.filter((id) => CARDS[id]);
    const picks: string[] = [];
    const bag = [...pool];
    while (picks.length < 3 && bag.length) {
      const i = Math.floor(Math.random() * bag.length);
      picks.push(bag.splice(i, 1)[0]);
    }
    const c = this.add.container(0, 0).setDepth(1200);
    const shade = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x050704, 0.66).setInteractive();
    c.add(shade);
    const hg = this.add.graphics();
    hg.lineStyle(2, INK.amber, 0.9);
    hg.lineBetween(60, 262, GAME_W - 60, 262);
    hazardStripes(hg, 60, 336, GAME_W - 120, 6, 0.7);
    c.add(hg);
    const eyebrow = this.add.text(GAME_W / 2, 282, 'FIELD RESUPPLY // 战地补充', {
      fontFamily: FONT_STENCIL, fontSize: '18px', color: INK.amberTxt,
    }).setOrigin(0.5).setLetterSpacing(3);
    const title = this.add.text(GAME_W / 2, 316, '选一张加入本局牌库', {
      fontFamily: FONT, fontSize: '26px', color: INK.stencil, fontStyle: 'bold',
    }).setOrigin(0.5);
    c.add([eyebrow, title]);

    picks.forEach((id, i) => {
      const view = makeCard(this, CARDS[id], 1.1);
      view.setPosition(GAME_W / 2 + (i - 1) * 190, 520);
      c.add(view);
      const hit = this.add.rectangle(GAME_W / 2 + (i - 1) * 190, 520, CARD_W * 1.1, CARD_H * 1.1, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });
      c.add(hit);
      hit.on('pointerdown', () => {
        this.drawPile.push(id);
        Phaser.Utils.Array.Shuffle(this.drawPile);
        this.fillHand();
        c.destroy();
        this.toast(`【${CARDS[id].name}】已加入牌库`, 1400);
        this.showStartButton();
      });
      const info = this.add.text(GAME_W / 2 + (i - 1) * 190, 650, CARDS[id].desc, {
        fontFamily: FONT, fontSize: '15px', color: COLORS.textDim, align: 'center',
        wordWrap: { width: 180, useAdvancedWrap: true },
      }).setOrigin(0.5, 0);
      c.add(info);
    });

    const skip = this.add.text(GAME_W / 2, 780, '[ 跳过 ]', {
      fontFamily: FONT_STENCIL, fontSize: '22px', color: INK.stencilDim,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    c.add(skip);
    skip.on('pointerdown', () => { c.destroy(); this.showStartButton(); });
  }

  // ────────────────────────────────── hand & cards ──
  private buildHand(): void {
    const profile = loadProfile();
    this.drawPile = Phaser.Utils.Array.Shuffle([...profile.deck]);
    this.discard = [];
    this.hand = new Array(HAND_SIZE).fill(null);
    this.handViews = new Array(HAND_SIZE).fill(null);
    const panel = this.add.graphics().setDepth(1050);
    panel.fillStyle(0x0e120a, 1);
    panel.fillRect(0, FIELD_H, GAME_W, GAME_H - FIELD_H);
    hazardStripes(panel, 0, FIELD_H, GAME_W, 7, 0.85);
    panel.lineStyle(1, 0x2a2f20, 1);
    panel.lineBetween(0, FIELD_H + 7, GAME_W, FIELD_H + 7);
    this.add.text(12, GAME_H - 22, 'HAND // 手牌 · 拖入战场部署', {
      fontFamily: FONT_STENCIL, fontSize: '11px', color: INK.stencilDim,
    }).setDepth(1051).setLetterSpacing(2);
    this.fillHand();
  }

  private handSlotX(i: number): number { return 105 + i * 172; }

  private fillHand(): void {
    for (let i = 0; i < HAND_SIZE; i++) {
      if (this.hand[i] !== null) continue;
      if (this.drawPile.length === 0) {
        if (this.discard.length === 0) break;
        this.drawPile = Phaser.Utils.Array.Shuffle([...this.discard]);
        this.discard = [];
      }
      const id = this.drawPile.pop()!;
      this.hand[i] = id;
      this.spawnHandView(i, id);
    }
  }

  private spawnHandView(slot: number, id: string): void {
    const card = CARDS[id];
    const x = this.handSlotX(slot);
    const y = GAME_H - (GAME_H - FIELD_H) / 2 + 10;
    const view = makeCard(this, card, 1.02);
    // 炉石式发牌：从右侧牌堆飞入，带旋转
    view.setPosition(GAME_W + 120, y - 40);
    view.setAngle(18);
    view.setDepth(1100 + slot);
    this.handViews[slot] = view;
    this.tweens.add({ targets: view, x, y, angle: 0, duration: 340, delay: slot * 60, ease: 'Cubic.Out' });

    // 拖拽辉光框（金色，平时隐藏）
    const glow = this.add.graphics();
    glow.lineStyle(5, 0xffd76a, 0.9);
    glow.strokeRect(-CARD_W / 2 - 5, -CARD_H / 2 - 5, CARD_W + 10, CARD_H + 10);
    glow.lineStyle(12, 0xffb830, 0.25);
    glow.strokeRect(-CARD_W / 2 - 9, -CARD_H / 2 - 9, CARD_W + 18, CARD_H + 18);
    glow.setAlpha(0);
    view.addAt(glow, 0);
    const glowTween = this.tweens.add({
      targets: glow, alpha: { from: 0.55, to: 1 }, duration: 420, yoyo: true, repeat: -1, paused: true,
    });

    const hit = this.add.rectangle(0, 0, CARD_W, CARD_H, 0xffffff, 0.001).setInteractive({ draggable: true, useHandCursor: true });
    view.add(hit);
    this.input.setDraggable(hit);

    hit.on('dragstart', () => {
      view.setDepth(1190);
      glow.setAlpha(0.7);
      glowTween.resume();
      this.tweens.add({ targets: view, scale: 0.85, duration: 120 });
    });
    hit.on('drag', (p: Phaser.Input.Pointer) => {
      view.setPosition(p.worldX, p.worldY);
      this.previewPlacement(card, p.worldX, p.worldY);
    });
    hit.on('dragend', (p: Phaser.Input.Pointer) => {
      this.cellMarks.clear();
      this.rangeFx.clear();
      const played = p.worldY < FIELD_H - 20 && this.tryPlay(card, p.worldX, p.worldY);
      if (played) {
        this.hand[slot] = null;
        this.handViews[slot] = null;
        this.playFx(card, p.worldX, p.worldY);
        this.tweens.add({
          targets: view, scale: 0.2, alpha: 0, duration: 180, ease: 'Cubic.In',
          onComplete: () => view.destroy(),
        });
        this.discard.push(id);
        this.fillHand();
      } else {
        glowTween.pause();
        glow.setAlpha(0);
        view.setDepth(1100 + slot);
        this.tweens.add({ targets: view, x: this.handSlotX(slot), y: GAME_H - (GAME_H - FIELD_H) / 2 + 10, scale: 1.02, duration: 200, ease: 'Cubic.Out' });
      }
    });
  }

  private previewPlacement(card: CardDef, wx: number, wy: number): void {
    this.cellMarks.clear();
    this.rangeFx.clear();
    if (wy >= FIELD_H) return;
    const { x, y } = GameGrid.toCell(wx, wy);
    const cell = this.grid.at(x, y);
    if (!cell) return;

    if (card.unit) {
      // highlight all buildable cells lightly
      for (let cy = 0; cy < this.grid.rows; cy++) {
        for (let cx = 0; cx < this.grid.cols; cx++) {
          const c = this.grid.cells[cy][cx];
          if (this.grid.buildable(c)) {
            this.cellMarks.fillStyle(0x7fb069, 0.16);
            this.cellMarks.fillRect(cx * CELL + 2, cy * CELL + 2, CELL - 4, CELL - 4);
          }
        }
      }
      const ok = this.grid.buildable(cell);
      this.cellMarks.fillStyle(ok ? 0x7fb069 : 0xc0392b, 0.45);
      this.cellMarks.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
      if (ok && card.unit.range > 0) {
        const { px, py } = GameGrid.toPx(x, y);
        this.rangeFx.lineStyle(2, 0xd6b74a, 0.8);
        this.rangeFx.strokeCircle(px, py, card.unit.range * CELL);
        if (card.unit.minRange) {
          this.rangeFx.lineStyle(2, 0xc0392b, 0.6);
          this.rangeFx.strokeCircle(px, py, card.unit.minRange * CELL);
        }
      }
      if (card.unit.jamAura) {
        const { px, py } = GameGrid.toPx(x, y);
        this.rangeFx.lineStyle(2, 0x3a5a7a, 0.9);
        this.rangeFx.strokeCircle(px, py, card.unit.jamAura.radius * CELL);
      }
    } else if (card.strike) {
      this.rangeFx.lineStyle(3, 0xc0392b, 0.9);
      this.rangeFx.strokeCircle(wx, wy, card.strike.radius * CELL);
      this.rangeFx.fillStyle(0xc0392b, 0.12);
      this.rangeFx.fillCircle(wx, wy, card.strike.radius * CELL);
    } else if (card.mines || card.eng === 'dragon_teeth') {
      const ok = this.grid.isRoad(cell) && cell.type !== 'spawn' && cell.type !== 'hq' && !cell.teeth;
      this.cellMarks.fillStyle(ok ? 0x7fb069 : 0xc0392b, 0.45);
      this.cellMarks.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
    } else if (card.eng === 'bridge_demo') {
      const ok = cell.type === 'bridge' && !cell.demolished;
      this.cellMarks.fillStyle(ok ? 0x7fb069 : 0xc0392b, 0.45);
      this.cellMarks.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
    } else if (card.eng === 'trench') {
      const t = this.towerAt(x, y);
      this.cellMarks.fillStyle(t && !t.trenched ? 0x7fb069 : 0xc0392b, 0.45);
      this.cellMarks.fillRect(x * CELL + 2, y * CELL + 2, CELL - 4, CELL - 4);
    }
  }

  private towerAt(x: number, y: number): TowerInst | undefined {
    return this.towers.find((t) => t.cell.x === x && t.cell.y === y);
  }

  /** 实际费用：塔拉斯在世时工事卡 8 折 */
  private effCost(card: CardDef): number {
    if (card.kind === 'engineering' && this.alive.has('taras')) return Math.round(card.cost * 0.8);
    return card.cost;
  }

  private tryPlay(card: CardDef, wx: number, wy: number): boolean {
    if (this.phase === 'end') return false;
    if (this.supply < this.effCost(card)) { this.toast('补给不足！'); return false; }
    const { x, y } = GameGrid.toCell(wx, wy);
    const cell = this.grid.at(x, y);
    if (!cell) return false;

    if (card.unit) {
      if (!this.grid.buildable(cell)) return false;
      this.placeTower(card, cell);
    } else if (card.strike) {
      this.fireStrike(card, wx, wy);
    } else if (card.mines) {
      if (!this.grid.isRoad(cell) || cell.type === 'spawn' || cell.type === 'hq' || cell.teeth) return false;
      cell.mines += card.mines.charges;
      cell.mineDmg = card.mines.dmg;
      this.drawCellDecor();
      this.toast('雷场已布设（步兵不会触发）', 1400);
    } else if (card.support === 'starlink') {
      this.starlinkUntil = this.clock + 12;
      this.toast('星链上行：全体射速 +35%（12秒）', 1600);
      this.flashAllTowers();
    } else if (card.support === 'ammo') {
      this.supply = Math.min(SUPPLY_MAX, this.supply + 40);
      this.toast('弹药送达：补给 +40', 1400);
    } else if (card.support === 'medevac') {
      for (const t of this.towers) {
        t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.5);
        this.drawTowerHp(t);
      }
      this.flashAllTowers();
      this.toast('后送与抢修完成：全体单位 +50% 生命', 1600);
    } else if (card.eng === 'dragon_teeth') {
      if (!this.grid.isRoad(cell) || cell.type === 'spawn' || cell.type === 'hq' || cell.teeth) return false;
      cell.teeth = true;
      this.drawCellDecor();
      this.repathEnemies();
      this.toast('龙齿封锁：敌军将绕行或减速硬闯', 1600);
    } else if (card.eng === 'trench') {
      const t = this.towerAt(x, y);
      if (!t || t.trenched) return false;
      t.trenched = true;
      t.maxHp = Math.round(t.maxHp * 1.5);
      t.hp = t.maxHp;
      t.dmgMul *= 1.15;
      const ring = this.add.graphics().setDepth(t.sprite.depth - 1);
      ring.lineStyle(5, 0x5a4a2e, 1);
      ring.strokeCircle(t.x, t.y, CELL * 0.44);
      t.trenchRing = ring;
      this.drawTowerHp(t);
      this.toast('工事加固完成', 1200);
    } else if (card.eng === 'bridge_demo') {
      if (cell.type !== 'bridge' || cell.demolished) return false;
      cell.demolished = true;
      if (!this.grid.allSpawnsConnected()) {
        cell.demolished = false;
        this.toast('不行——那是敌军唯一的渡河点，炸了他们就不来了', 2200);
        return false;
      }
      this.explosionFx(GameGrid.toPx(x, y).px, GameGrid.toPx(x, y).py, CELL * 1.1, 0x8a7a5a);
      this.drawCellDecor();
      this.repathEnemies();
      this.toast('桥梁已炸毁！', 1400);
    } else {
      return false;
    }

    this.supply -= this.effCost(card);
    this.refreshHud();
    return true;
  }

  private drawCellDecor(): void {
    this.cellMarksStatic ??= this.add.graphics().setDepth(3);
    const g = this.cellMarksStatic;
    g.clear();
    for (let y = 0; y < this.grid.rows; y++) {
      for (let x = 0; x < this.grid.cols; x++) {
        const c = this.grid.cells[y][x];
        const { px, py } = GameGrid.toPx(x, y);
        if (c.teeth) {
          g.fillStyle(0xb0a898, 1);
          for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 2; j++) {
              const tx = px - 22 + i * 22; const ty = py - 12 + j * 24;
              g.fillTriangle(tx - 8, ty + 8, tx + 8, ty + 8, tx, ty - 8);
            }
          }
        }
        if (c.mines > 0) {
          g.fillStyle(0x4a4438, 0.9);
          for (let i = 0; i < c.mines; i++) {
            g.fillCircle(px - 18 + i * 18, py + 18, 7);
          }
          g.lineStyle(2, 0xc0392b, 0.7);
          g.strokeCircle(px, py, 26);
        }
        if (c.demolished) {
          g.fillStyle(0x24303a, 0.85);
          g.fillRect(x * CELL + 4, y * CELL + 4, CELL - 8, CELL - 8);
          g.lineStyle(3, 0x111111, 0.6);
          g.lineBetween(x * CELL + 8, y * CELL + 12, x * CELL + CELL - 8, y * CELL + CELL - 16);
        }
      }
    }
  }
  private cellMarksStatic?: Phaser.GameObjects.Graphics;

  // ────────────────────────────────── towers ──
  private placeTower(card: CardDef, cell: Cell): void {
    const def = card.unit!;
    const { px, py } = GameGrid.toPx(cell.x, cell.y);
    const sprite = this.add.image(px, py, `u_${card.id}`);
    const s = (CELL * 1.06) / Math.max(sprite.width, sprite.height);
    sprite.setScale(s);
    sprite.setDepth(10 + cell.y);
    const hpBar = this.add.graphics().setDepth(800);
    const t: TowerInst = {
      card, def, cell, x: px, y: py,
      hp: def.hp, maxHp: def.hp,
      dmgMul: this.globalDmgMul * (this.alive.has('sashko') && INFANTRY_UNITS.includes(card.id) ? 1.15 : 1),
      rofMul: this.alive.has('polkovnyk') && ARTY_UNITS.includes(card.id) ? 1.12 : 1,
      rangeMul: this.alive.has('pawel') && AA_UNITS.includes(card.id) ? 1.15 : 1,
      cooldown: 0.3, trenched: false, sprite, hpBar,
    };
    cell.tower = true;
    this.towers.push(t);
    this.drawTowerHp(t);
    this.tweens.add({ targets: sprite, scale: { from: s * 1.3, to: s }, duration: 220, ease: 'Back.Out' });

    if (def.jamAura) {
      const aura = this.add.graphics().setDepth(6);
      aura.lineStyle(2, 0x6a9ac0, 0.5);
      aura.strokeCircle(px, py, def.jamAura.radius * CELL);
      t.auraRing = aura;
    }

    // tap a placed unit to inspect its range
    sprite.setInteractive();
    sprite.on('pointerdown', () => {
      this.rangeFx.clear();
      if (def.range > 0) {
        this.rangeFx.lineStyle(2, 0xd6b74a, 0.8);
        this.rangeFx.strokeCircle(t.x, t.y, def.range * CELL);
        if (def.minRange) {
          this.rangeFx.lineStyle(2, 0xc0392b, 0.6);
          this.rangeFx.strokeCircle(t.x, t.y, def.minRange * CELL);
        }
      }
      this.toast(`${card.name} · ${Math.ceil(t.hp)}/${t.maxHp}`, 1200);
      this.time.delayedCall(1500, () => this.rangeFx.clear());
    });
  }

  private drawTowerHp(t: TowerInst): void {
    t.hpBar.clear();
    if (t.hp >= t.maxHp) return;
    const w = CELL * 0.7;
    t.hpBar.fillStyle(0x10140c, 0.8);
    t.hpBar.fillRect(t.x - w / 2, t.y - CELL * 0.55, w, 6);
    t.hpBar.fillStyle(0x7fb069, 1);
    t.hpBar.fillRect(t.x - w / 2, t.y - CELL * 0.55, w * Math.max(0, t.hp / t.maxHp), 6);
  }

  private destroyTower(t: TowerInst): void {
    t.cell.tower = false;
    this.explosionFx(t.x, t.y, CELL * 0.6, 0xc0392b);
    t.sprite.destroy(); t.hpBar.destroy(); t.trenchRing?.destroy(); t.auraRing?.destroy();
    this.towers = this.towers.filter((o) => o !== t);
    this.toast('我方单位被摧毁！', 1200);
  }

  private flashAllTowers(): void {
    for (const t of this.towers) {
      this.tweens.add({ targets: t.sprite, alpha: { from: 0.4, to: 1 }, duration: 300, repeat: 1 });
    }
  }

  // ────────────────────────────────── strikes ──
  private fireStrike(card: CardDef, wx: number, wy: number): void {
    const s = { ...card.strike!, dmg: card.strike!.dmg * this.strikeDmgMul * this.globalDmgMul };
    for (let i = 0; i < s.hits; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = s.hits === 1 ? 0 : Math.random() * s.radius * CELL * 0.8;
      const ix = wx + Math.cos(ang) * r;
      const iy = wy + Math.sin(ang) * r;
      this.time.delayedCall(300 + i * 260, () => {
        this.explosionFx(ix, iy, Math.max(30, s.radius * CELL * (s.hits === 1 ? 1 : 0.45)), 0xe8a161);
        const rad = s.hits === 1 ? s.radius * CELL + 26 : s.radius * CELL * 0.55;
        for (const e of this.enemies) {
          if (e.dead) continue;
          const d = Phaser.Math.Distance.Between(ix, iy, e.x, e.y);
          if (d <= rad) this.damageEnemy(e, s.dmg, s.dmgType);
        }
      });
    }
  }

  // ────────────────────────────────── enemies ──
  private spawnEnemy(id: string, spawnIdx: number): void {
    const def = ENEMIES[id];
    const spawn = this.grid.spawns[spawnIdx] ?? this.grid.spawns[0];
    const { px, py } = GameGrid.toPx(spawn.x, spawn.y);
    let path: { x: number; y: number }[];
    if (def.flying) {
      path = [{ x: spawn.x, y: spawn.y }, { x: this.grid.hq.x, y: this.grid.hq.y }];
    } else {
      path = this.grid.findPath(spawn) ?? [{ x: spawn.x, y: spawn.y }];
    }
    const sprite = this.add.image(px, py - (def.flying ? 20 : 0), `e_${id}`);
    const s = (CELL * def.scale) / Math.max(sprite.width, sprite.height);
    sprite.setScale(s);
    sprite.setDepth(def.flying ? 600 + spawn.y : 10 + spawn.y);
    const hpBar = this.add.graphics().setDepth(801);
    const e: EnemyInst = {
      def, hp: def.hp, x: px, y: py, path, pathIdx: 0,
      progress: 0, cooldown: 1, dead: false, sprite, hpBar,
    };
    this.enemies.push(e);
  }

  private repathEnemies(): void {
    for (const e of this.enemies) {
      if (e.dead || e.def.flying) continue;
      const cur = GameGrid.toCell(e.x, e.y);
      const cell = this.grid.at(cur.x, cur.y);
      if (!cell) continue;
      const p = this.grid.findPath(cur);
      if (p) { e.path = p; e.pathIdx = 0; }
    }
  }

  private damageEnemy(e: EnemyInst, dmg: number, type: DmgType): void {
    if (e.dead) return;
    const mult = DMG_MATRIX[type][e.def.armor];
    e.hp -= dmg * mult;
    if (e.hp <= 0) {
      e.dead = true;
      this.supply = Math.min(SUPPLY_MAX, this.supply + e.def.bounty);
      this.floatText(e.x, e.y, `+${e.def.bounty}`, '#e8c161');
      this.explosionFx(e.x, e.y, CELL * 0.42 * e.def.scale, 0xe07b39);
      e.sprite.destroy(); e.hpBar.destroy();
      this.refreshHud();
    } else {
      this.drawEnemyHp(e);
      e.sprite.setTintFill(0xffffff);
      this.time.delayedCall(60, () => { if (e.sprite.active) e.sprite.clearTint(); });
    }
  }

  private drawEnemyHp(e: EnemyInst): void {
    e.hpBar.clear();
    if (e.dead || e.hp >= e.def.hp) return;
    const w = CELL * 0.6 * e.def.scale;
    e.hpBar.fillStyle(0x10140c, 0.8);
    e.hpBar.fillRect(e.x - w / 2, e.y - CELL * 0.5 * e.def.scale - 8, w, 5);
    e.hpBar.fillStyle(0xc0392b, 1);
    e.hpBar.fillRect(e.x - w / 2, e.y - CELL * 0.5 * e.def.scale - 8, w * Math.max(0, e.hp / e.def.hp), 5);
  }

  private leakEnemy(e: EnemyInst): void {
    e.dead = true;
    e.sprite.destroy(); e.hpBar.destroy();
    this.hqHp -= e.def.hqDmg;
    this.cameras.main.shake(160, 0.008);
    this.floatText(GameGrid.toPx(this.grid.hq.x, this.grid.hq.y).px, GameGrid.toPx(this.grid.hq.x, this.grid.hq.y).py, `-${e.def.hqDmg}`, '#ff6b5a');
    this.refreshHud();
    if (this.hqHp <= 0 && this.phase !== 'end') this.defeat();
  }

  // ────────────────────────────────── combat update ──
  update(_time: number, deltaMs: number): void {
    if (this.phase === 'end') return;
    const dt = (deltaMs / 1000) * this.speedMul;
    this.clock += dt;

    if (this.phase === 'wave' || this.phase === 'prep' || this.phase === 'break') {
      this.supply = Math.min(SUPPLY_MAX, this.supply + SUPPLY_REGEN * dt);
      if (Math.floor(this.clock * 2) !== Math.floor((this.clock - dt) * 2)) {
        this.refreshHud();
        // grey out unaffordable cards
        for (let i = 0; i < HAND_SIZE; i++) {
          const id = this.hand[i]; const v = this.handViews[i];
          if (id && v) v.setAlpha(CARDS[id].cost <= this.supply ? 1 : 0.5);
        }
      }
    }

    if (this.phase === 'wave') {
      this.waveClock += dt;
      while (this.pendingSpawns.length && this.pendingSpawns[0].at <= this.waveClock) {
        const s = this.pendingSpawns.shift()!;
        this.spawnEnemy(s.enemy, s.spawn);
      }
    }

    // 米科拉：战地包扎（单位缓慢自修）
    if (this.alive.has('mykola')) {
      for (const t of this.towers) {
        if (t.hp < t.maxHp) {
          t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.015 * dt);
          this.drawTowerHp(t);
        }
      }
    }

    // 滑翔炸弹事件
    const bombs = this.level.bombs;
    if (bombs && this.phase === 'wave' && this.waveIdx >= bombs.fromWave) {
      this.bombClock += dt;
      if (this.bombClock >= bombs.interval) {
        this.bombClock = 0;
        this.glideBomb(bombs.dmg);
      }
    }

    this.updateEnemies(dt);
    this.updateTowers(dt);

    this.enemies = this.enemies.filter((e) => !e.dead);
    if (this.phase === 'wave' && this.pendingSpawns.length === 0 && this.enemies.length === 0) {
      this.onWaveCleared();
    }
  }

  /** KAB 滑翔炸弹：预警圈 2.5 秒后爆炸，殃及我方单位 */
  private glideBomb(dmg: number): void {
    const target = this.towers.length
      ? this.towers[Math.floor(Math.random() * this.towers.length)]
      : null;
    const tx = target ? target.x + (Math.random() - 0.5) * CELL : Math.random() * GAME_W;
    const ty = target ? target.y + (Math.random() - 0.5) * CELL : Math.random() * FIELD_H;
    const warn = this.add.graphics().setDepth(905);
    warn.lineStyle(3, 0xc03a2b, 0.9);
    warn.strokeCircle(tx, ty, CELL * 0.8);
    warn.lineStyle(1, 0xc03a2b, 0.6);
    warn.strokeCircle(tx, ty, CELL * 0.4);
    this.toast('⚠ 滑翔炸弹来袭！', 1200);
    this.tweens.add({ targets: warn, alpha: 0.25, duration: 300, yoyo: true, repeat: 3 });
    this.time.delayedCall(2500, () => {
      warn.destroy();
      if (this.phase === 'end') return;
      this.explosionFx(tx, ty, CELL * 1.1, 0xe07b39);
      this.cameras.main.shake(220, 0.01);
      for (const t of [...this.towers]) {
        if (Phaser.Math.Distance.Between(t.x, t.y, tx, ty) <= CELL * 0.9) {
          t.hp -= dmg;
          this.drawTowerHp(t);
          if (t.hp <= 0) this.destroyTower(t);
        }
      }
    });
  }

  private updateEnemies(dt: number): void {
    for (const e of this.enemies) {
      if (e.dead) continue;

      // 敌方 FPV：直扑最近的我方单位并自爆
      if (e.def.huntsTowers) {
        let speed = e.def.speed * CELL;
        for (const t of this.towers) {
          if (t.def.jamAura && Phaser.Math.Distance.Between(t.x, t.y, e.x, e.y) <= t.def.jamAura.radius * CELL) {
            speed *= t.def.jamAura.slowFactor;
            break;
          }
        }
        let best: TowerInst | null = null; let bd = Infinity;
        for (const t of this.towers) {
          const d = Phaser.Math.Distance.Between(t.x, t.y, e.x, e.y);
          if (d < bd) { bd = d; best = t; }
        }
        const hq = GameGrid.toPx(this.grid.hq.x, this.grid.hq.y);
        const gx = best ? best.x : hq.px;
        const gy = best ? best.y - 10 : hq.py;
        const d = Phaser.Math.Distance.Between(e.x, e.y, gx, gy);
        if (d < 18) {
          if (best) {
            best.hp -= 110;
            this.drawTowerHp(best);
            this.explosionFx(e.x, e.y, CELL * 0.4, 0xe07b39);
            if (best.hp <= 0) this.destroyTower(best);
            e.dead = true; e.sprite.destroy(); e.hpBar.destroy();
          } else {
            this.leakEnemy(e);
          }
          continue;
        }
        e.x += ((gx - e.x) / d) * speed * dt;
        e.y += ((gy - e.y) / d) * speed * dt;
        e.sprite.setPosition(e.x, e.y).setDepth(600 + e.y / CELL);
        e.sprite.setFlipX(gx > e.x);
        e.progress += speed * dt;
        this.drawEnemyHp(e);
        continue;
      }

      // movement
      let speed = e.def.speed * CELL;
      const curCell = GameGrid.toCell(e.x, e.y);
      const cell = this.grid.at(curCell.x, curCell.y);
      if (!e.def.flying && cell?.teeth) speed *= 0.35;
      if (e.def.drone) {
        for (const t of this.towers) {
          if (t.def.jamAura) {
            const d = Phaser.Math.Distance.Between(t.x, t.y, e.x, e.y);
            if (d <= t.def.jamAura.radius * CELL) { speed *= t.def.jamAura.slowFactor; break; }
          }
        }
      }

      const targetWp = e.path[Math.min(e.pathIdx + 1, e.path.length - 1)];
      const { px, py } = GameGrid.toPx(targetWp.x, targetWp.y);
      const ty = py - (e.def.flying ? 20 : 0);
      const d = Phaser.Math.Distance.Between(e.x, e.y, px, ty);
      if (d < speed * dt + 2) {
        e.x = px; e.y = ty;
        if (e.pathIdx + 1 >= e.path.length - 1) {
          const hqd = Phaser.Math.Distance.Between(e.x, e.y, GameGrid.toPx(this.grid.hq.x, this.grid.hq.y).px, GameGrid.toPx(this.grid.hq.x, this.grid.hq.y).py);
          if (hqd < CELL * 0.6) { this.leakEnemy(e); continue; }
        }
        e.pathIdx = Math.min(e.pathIdx + 1, e.path.length - 2);
      } else {
        const vx = (px - e.x) / d; const vy = (ty - e.y) / d;
        e.x += vx * speed * dt; e.y += vy * speed * dt;
        e.sprite.setFlipX(vx > 0.3);
      }
      e.progress += speed * dt;
      e.sprite.setPosition(e.x, e.y);
      e.sprite.setDepth((e.def.flying ? 600 : 10) + e.y / CELL);
      this.drawEnemyHp(e);

      // mines (pressure fuses: vehicles only)
      if (!e.def.flying && (e.def.armor === 'light' || e.def.armor === 'heavy')) {
        const c = this.grid.at(curCell.x, curCell.y);
        if (c && c.mines > 0) {
          c.mines--;
          this.explosionFx(e.x, e.y, CELL * 0.5, 0xe07b39);
          this.damageEnemy(e, c.mineDmg, 'at');
          this.drawCellDecor();
        }
      }

      // attack towers
      if (e.def.attack && !e.dead) {
        e.cooldown -= dt;
        if (e.cooldown <= 0) {
          let best: TowerInst | undefined; let bestD = Infinity;
          for (const t of this.towers) {
            const td = Phaser.Math.Distance.Between(t.x, t.y, e.x, e.y);
            if (td <= e.def.attack.range * CELL && td < bestD) { best = t; bestD = td; }
          }
          if (best) {
            e.cooldown = 1 / e.def.attack.rof;
            this.tracerFx(e.x, e.y, best.x, best.y, 0xff8a5a);
            best.hp -= e.def.attack.dmg;
            this.drawTowerHp(best);
            if (best.hp <= 0) this.destroyTower(best);
          } else {
            e.cooldown = 0.2;
          }
        }
      }
    }
  }

  private updateTowers(dt: number): void {
    const starlink = this.clock < this.starlinkUntil ? 1.35 : 1;
    for (const t of this.towers) {
      if (t.def.rof <= 0) continue;
      t.cooldown -= dt * t.rofMul * starlink;
      if (t.cooldown > 0) continue;

      let best: EnemyInst | undefined; let bestProg = -1;
      for (const e of this.enemies) {
        if (e.dead) continue;
        if (t.def.targets === 'ground' && e.def.flying) continue;
        if (t.def.targets === 'air' && !e.def.flying) continue;
        const d = Phaser.Math.Distance.Between(t.x, t.y, e.x, e.y);
        if (d > t.def.range * t.rangeMul * CELL) continue;
        if (t.def.minRange && d < t.def.minRange * CELL) continue;
        if (e.progress > bestProg) { bestProg = e.progress; best = e; }
      }
      if (!best) { t.cooldown = 0.1; continue; }
      t.cooldown = 1 / t.def.rof;
      this.fireAt(t, best);
    }
  }

  private fireAt(t: TowerInst, e: EnemyInst): void {
    const dmg = t.def.dmg * t.dmgMul;
    const type = t.def.dmgType;
    t.sprite.setFlipX(e.x > t.x);

    if (type === 'bullet' || type === 'autocannon') {
      this.tracerFx(t.x, t.y - 14, e.x, e.y, 0xffe08a);
      this.damageEnemy(e, dmg, type);
    } else if (type === 'he') {
      const ix = e.x; const iy = e.y;
      this.shellFx(t.x, t.y, ix, iy, () => {
        this.explosionFx(ix, iy, (t.def.aoe ?? 0.5) * CELL, 0xe8a161);
        for (const o of this.enemies) {
          if (o.dead || o.def.flying) continue;
          const d = Phaser.Math.Distance.Between(ix, iy, o.x, o.y);
          if (d <= (t.def.aoe ?? 0.5) * CELL + 18) this.damageEnemy(o, dmg, type);
        }
      });
    } else {
      // at / aa missile
      this.missileFx(t.x, t.y - 10, e, () => {
        this.explosionFx(e.x, e.y, CELL * 0.35, 0xffd27a);
        this.damageEnemy(e, dmg, type);
      });
    }
  }

  // ────────────────────────────────── fx ──
  /** 炉石式出牌特效：金色粒子爆发；高费卡附加全屏金光横幅 */
  private playFx(card: CardDef, x: number, y: number): void {
    const p = this.add.particles(x, Math.min(y, FIELD_H), 'fx_spark', {
      speed: { min: 90, max: 300 },
      scale: { start: 0.9, end: 0 },
      lifespan: 550,
      quantity: 20,
      tint: [0xffd76a, 0xffa030, 0xfff3cc],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
    }).setDepth(1180);
    p.explode(20);
    this.time.delayedCall(800, () => p.destroy());

    if (card.cost >= 120) {
      // 传说级：白闪 + 金色横幅扫过
      this.cameras.main.flash(160, 255, 224, 150);
      const banner = this.add.container(-GAME_W, 480).setDepth(1185);
      const g = this.add.graphics();
      g.fillGradientStyle(0x2a1e06, 0xb8892a, 0xb8892a, 0x2a1e06, 0.95, 0.95, 0.95, 0.95);
      g.fillRect(-GAME_W / 2, -52, GAME_W, 104);
      const t = this.add.text(0, 0, `${card.name} · ${card.nameEn}`, {
        fontFamily: FONT, fontSize: '38px', color: '#fff6dc', fontStyle: 'bold',
        stroke: '#4a3608', strokeThickness: 6,
      }).setOrigin(0.5);
      banner.add([g, t]);
      banner.setX(-GAME_W / 2);
      this.tweens.chain({
        targets: banner,
        tweens: [
          { x: GAME_W / 2, duration: 260, ease: 'Expo.Out' },
          { x: GAME_W / 2, duration: 620 },
          { x: GAME_W * 1.5, duration: 260, ease: 'Expo.In', onComplete: () => banner.destroy() },
        ],
      });
      const burst = this.add.particles(x, Math.min(y, FIELD_H), 'fx_spark', {
        speed: { min: 200, max: 520 },
        scale: { start: 1.3, end: 0 },
        lifespan: 800,
        quantity: 44,
        tint: [0xffd76a, 0xffffff],
        blendMode: Phaser.BlendModes.ADD,
        emitting: false,
      }).setDepth(1186);
      burst.explode(44);
      this.time.delayedCall(1000, () => burst.destroy());
    }
  }

  private tracerFx(x1: number, y1: number, x2: number, y2: number, color: number): void {
    const g = this.add.graphics().setDepth(901);
    g.lineStyle(2.5, color, 0.9);
    g.lineBetween(x1, y1, x2, y2);
    this.tweens.add({ targets: g, alpha: 0, duration: 110, onComplete: () => g.destroy() });
  }

  private missileFx(x: number, y: number, target: EnemyInst, onHit: () => void): void {
    const dot = this.add.circle(x, y, 5, 0xfff0c0).setDepth(902);
    const trail = this.add.graphics().setDepth(901);
    const dur = Phaser.Math.Distance.Between(x, y, target.x, target.y) / 900 * 1000;
    this.tweens.add({
      targets: dot,
      x: () => target.x, y: () => target.y,
      duration: Math.max(120, dur),
      onUpdate: () => {
        trail.fillStyle(0xcccccc, 0.25);
        trail.fillCircle(dot.x, dot.y, 3);
      },
      onComplete: () => {
        dot.destroy();
        this.tweens.add({ targets: trail, alpha: 0, duration: 300, onComplete: () => trail.destroy() });
        onHit();
      },
    });
  }

  private shellFx(x1: number, y1: number, x2: number, y2: number, onLand: () => void): void {
    const dot = this.add.circle(x1, y1, 4, 0x333333).setDepth(902);
    this.tweens.add({
      targets: dot, x: x2, y: y2, duration: 700,
      onUpdate: (tw) => { dot.setScale(1 + Math.sin(tw.progress * Math.PI) * 1.6); },
      onComplete: () => { dot.destroy(); onLand(); },
    });
  }

  private explosionFx(x: number, y: number, r: number, color: number): void {
    const g = this.add.graphics().setDepth(903);
    g.fillStyle(0xffffff, 0.9);
    g.fillCircle(x, y, r * 0.4);
    g.fillStyle(color, 0.55);
    g.fillCircle(x, y, r);
    this.tweens.add({
      targets: g, alpha: 0, scale: 1.35, duration: 260,
      onComplete: () => g.destroy(),
    });
    const smoke = this.add.circle(x, y - 6, r * 0.5, 0x555045, 0.5).setDepth(899);
    this.tweens.add({ targets: smoke, y: y - 40, alpha: 0, scale: 2, duration: 900, onComplete: () => smoke.destroy() });
  }

  private floatText(x: number, y: number, text: string, color: string): void {
    const t = this.add.text(x, y, text, {
      fontFamily: FONT, fontSize: '20px', color, fontStyle: 'bold', stroke: '#10140c', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(1005);
    this.tweens.add({ targets: t, y: y - 46, alpha: 0, duration: 1000, onComplete: () => t.destroy() });
  }

  // ────────────────────────────────── end states ──
  private victory(): void {
    this.phase = 'end';
    const profile = loadProfile();
    const newCards = clearLevel(profile, this.level.id, this.level.unlocksOnClear);
    // 战后剧情（含牺牲与终章）交给 StoryScene
    this.time.delayedCall(700, () => {
      this.scene.start('Story', {
        levelId: this.level.id, mode: 'post', newCards, hqLeft: this.hqHp,
      });
    });
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x050704, 0.001)
      .setDepth(1299).setInteractive();
    this.cameras.main.fadeOut(650, 5, 7, 4);
  }

  private defeat(): void {
    this.phase = 'end';
    const c = this.add.container(0, 0).setDepth(1300);
    const shade = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x120606, 0.82).setInteractive();
    c.add(shade);
    c.add(this.add.text(GAME_W / 2, 320, 'OPERATION FAILED', {
      fontFamily: FONT_STENCIL, fontSize: '18px', color: INK.stencilDim,
    }).setOrigin(0.5).setLetterSpacing(4));
    const st = stamp(this, GAME_W / 2, 430, '防线失守', { color: '#8a8578', angle: 6, slam: true, fontSize: 72 });
    c.add(st);
    c.add(this.add.text(GAME_W / 2, 540, '调整卡组与部署，再试一次。', {
      fontFamily: FONT, fontSize: '24px', color: INK.stencil,
    }).setOrigin(0.5));
    const retry = stencilButton(this, GAME_W / 2, 668, 320, 80, '重新出击', () => this.scene.restart({ levelId: this.level.id }), { danger: true, fontSize: 30 });
    c.add(retry);
    const back = this.add.text(GAME_W / 2, 760, '[ 返回战役地图 ]', {
      fontFamily: FONT_STENCIL, fontSize: '20px', color: INK.stencilDim,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    c.add(back);
    back.on('pointerdown', () => this.scene.start('Menu'));
  }
}
