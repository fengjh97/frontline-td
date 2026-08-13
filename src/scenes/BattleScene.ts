import Phaser from 'phaser';
import {
  GAME_W, GAME_H, CELL, FIELD_H, COLORS, FONT,
  HAND_SIZE, SUPPLY_REGEN, SUPPLY_MAX, BREAK_SECONDS,
} from '../config';
import { CardDef, EnemyDef, TowerDef, DMG_MATRIX, DmgType } from '../types';
import { CARDS } from '../data/cards';
import { ENEMIES } from '../data/enemies';
import { LEVELS } from '../data/levels';
import { GameGrid, Cell } from '../systems/grid';
import { loadProfile, clearLevel } from '../state/save';
import { makeCard, CARD_W, CARD_H } from '../ui/CardView';

interface TowerInst {
  card: CardDef;
  def: TowerDef;
  cell: Cell;
  x: number; y: number;
  hp: number; maxHp: number;
  dmgMul: number;
  rofMul: number;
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
    this.showBrief();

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
    const bar = this.add.rectangle(GAME_W / 2, 34, GAME_W, 68, 0x10140c, 0.82).setDepth(1000);
    bar.setStrokeStyle(1, 0x2a2f20);
    const hqBar = this.add.graphics().setDepth(1001);
    const hqText = this.add.text(24, 20, '', { fontFamily: FONT, fontSize: '20px', color: COLORS.text }).setDepth(1002);
    const supplyText = this.add.text(280, 20, '', { fontFamily: FONT, fontSize: '22px', color: '#e8c161', fontStyle: 'bold' }).setDepth(1002);
    const waveText = this.add.text(450, 20, '', { fontFamily: FONT, fontSize: '20px', color: COLORS.text }).setDepth(1002);
    const speedBtn = this.add.rectangle(GAME_W - 60, 34, 92, 48, 0x2a331f, 1).setDepth(1001)
      .setStrokeStyle(2, 0x55603f).setInteractive({ useHandCursor: true });
    const speedText = this.add.text(GAME_W - 60, 34, '▶ 1×', {
      fontFamily: FONT, fontSize: '22px', color: COLORS.text,
    }).setOrigin(0.5).setDepth(1002);
    speedBtn.on('pointerdown', () => {
      this.speedMul = this.speedMul === 1 ? 2 : 1;
      speedText.setText(this.speedMul === 1 ? '▶ 1×' : '▶▶ 2×');
    });
    const msg = this.add.text(GAME_W / 2, 120, '', {
      fontFamily: FONT, fontSize: '26px', color: COLORS.text, stroke: '#10140c', strokeThickness: 6, align: 'center',
    }).setOrigin(0.5).setDepth(1002);
    this.hud = { hqBar, hqText, supplyText, waveText, speedText, msg };
    this.refreshHud();
  }

  private refreshHud(): void {
    const { hqBar, hqText, supplyText, waveText } = this.hud;
    hqBar.clear();
    hqBar.fillStyle(0x333a28, 1);
    hqBar.fillRoundedRect(96, 40, 160, 14, 6);
    const ratio = Math.max(0, this.hqHp / this.level.hqHp);
    hqBar.fillStyle(ratio > 0.4 ? 0x7fb069 : 0xc0392b, 1);
    if (ratio > 0) hqBar.fillRoundedRect(96, 40, 160 * ratio, 14, 6);
    hqText.setText(`指挥部 ${Math.ceil(Math.max(0, this.hqHp))}`);
    supplyText.setText(`补给 ${Math.floor(this.supply)}`);
    waveText.setText(`波次 ${Math.max(0, this.waveIdx + 1)}/${this.level.waves.length}`);
  }

  private toast(text: string, ms = 1800): void {
    this.hud.msg.setText(text);
    this.hud.msg.setAlpha(1);
    this.tweens.add({ targets: this.hud.msg, alpha: 0, delay: ms, duration: 400 });
  }

  // ────────────────────────────────── briefing / phases ──
  private showBrief(): void {
    const c = this.add.container(0, 0).setDepth(1200);
    const shade = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.6).setInteractive();
    const panel = this.add.rectangle(GAME_W / 2, GAME_H / 2 - 60, 600, 460, 0x151a12, 0.97).setStrokeStyle(3, COLORS.accent);
    const t1 = this.add.text(GAME_W / 2, GAME_H / 2 - 240, this.level.name, {
      fontFamily: FONT, fontSize: '36px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    const t2 = this.add.text(GAME_W / 2, GAME_H / 2 - 130, '【战场简报】', {
      fontFamily: FONT, fontSize: '22px', color: '#d6b74a',
    }).setOrigin(0.5);
    const t3 = this.add.text(GAME_W / 2, GAME_H / 2 - 40, this.level.brief, {
      fontFamily: FONT, fontSize: '22px', color: COLORS.text, align: 'left',
      wordWrap: { width: 540 }, lineSpacing: 8,
    }).setOrigin(0.5, 0.5);
    const btn = this.add.rectangle(GAME_W / 2, GAME_H / 2 + 130, 280, 70, 0x3a4a2e, 1)
      .setStrokeStyle(3, COLORS.accent).setInteractive({ useHandCursor: true });
    const bt = this.add.text(GAME_W / 2, GAME_H / 2 + 130, '部署阶段', {
      fontFamily: FONT, fontSize: '28px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    c.add([shade, panel, t1, t2, t3, btn, bt]);
    btn.on('pointerdown', () => {
      c.destroy();
      this.phase = 'prep';
      this.showStartButton();
      this.toast('部署阶段：布置防线，准备就绪后开战', 2600);
    });
  }

  private startBtn?: Phaser.GameObjects.Container;

  private showStartButton(): void {
    const c = this.add.container(0, 0).setDepth(1010);
    const btn = this.add.rectangle(GAME_W - 110, FIELD_H - 50, 180, 64, 0x6e2f26, 0.95)
      .setStrokeStyle(3, 0xd6b74a).setInteractive({ useHandCursor: true });
    const bt = this.add.text(GAME_W - 110, FIELD_H - 50, this.waveIdx < 0 ? '开 战' : '下一波', {
      fontFamily: FONT, fontSize: '28px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    c.add([btn, bt]);
    this.tweens.add({ targets: c, scale: { from: 0.9, to: 1 }, duration: 300, ease: 'Back.Out' });
    btn.on('pointerdown', () => { c.destroy(); this.startBtn = undefined; this.nextWave(); });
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
    this.toast(`第 ${this.waveIdx + 1} 波来袭！`);
    this.refreshHud();
  }

  private onWaveCleared(): void {
    if (this.waveIdx >= this.level.waves.length - 1) { this.victory(); return; }
    this.phase = 'break';
    this.supply = Math.min(SUPPLY_MAX, this.supply + 15);
    this.toast('波次肃清 · 补给 +15', 1500);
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
    const shade = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.55).setInteractive();
    const title = this.add.text(GAME_W / 2, 300, '战地补充 · 选一张加入本局牌库', {
      fontFamily: FONT, fontSize: '30px', color: COLORS.text, fontStyle: 'bold',
      stroke: '#10140c', strokeThickness: 6,
    }).setOrigin(0.5);
    c.add([shade, title]);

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
        wordWrap: { width: 180 },
      }).setOrigin(0.5, 0);
      c.add(info);
    });

    const skip = this.add.text(GAME_W / 2, 780, '跳过 →', {
      fontFamily: FONT, fontSize: '24px', color: COLORS.textDim,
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
    this.add.rectangle(GAME_W / 2, GAME_H - (GAME_H - FIELD_H) / 2, GAME_W, GAME_H - FIELD_H, 0x10140c, 1)
      .setDepth(1050).setStrokeStyle(1, 0x2a2f20);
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
    view.setPosition(x, y + 260);
    view.setDepth(1100 + slot);
    this.handViews[slot] = view;
    this.tweens.add({ targets: view, y, duration: 260, ease: 'Back.Out' });

    const hit = this.add.rectangle(0, 0, CARD_W, CARD_H, 0xffffff, 0.001).setInteractive({ draggable: true, useHandCursor: true });
    view.add(hit);
    this.input.setDraggable(hit);

    hit.on('dragstart', () => {
      view.setDepth(1190);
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
        view.destroy();
        this.discard.push(id);
        this.fillHand();
      } else {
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

  private tryPlay(card: CardDef, wx: number, wy: number): boolean {
    if (this.phase === 'end') return false;
    if (this.supply < card.cost) { this.toast('补给不足！'); return false; }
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

    this.supply -= card.cost;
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
      hp: def.hp, maxHp: def.hp, dmgMul: 1, rofMul: 1,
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
    const s = card.strike!;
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

    this.updateEnemies(dt);
    this.updateTowers(dt);

    this.enemies = this.enemies.filter((e) => !e.dead);
    if (this.phase === 'wave' && this.pendingSpawns.length === 0 && this.enemies.length === 0) {
      this.onWaveCleared();
    }
  }

  private updateEnemies(dt: number): void {
    for (const e of this.enemies) {
      if (e.dead) continue;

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
        if (d > t.def.range * CELL) continue;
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
    const c = this.add.container(0, 0).setDepth(1300);
    const shade = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.7).setInteractive();
    const t1 = this.add.text(GAME_W / 2, 340, '防 线 守 住 了', {
      fontFamily: FONT, fontSize: '58px', color: '#d6b74a', fontStyle: 'bold', stroke: '#10140c', strokeThickness: 10,
    }).setOrigin(0.5);
    const t2 = this.add.text(GAME_W / 2, 420, `${this.level.name} · 指挥部残余 ${Math.ceil(this.hqHp)}/${this.level.hqHp}`, {
      fontFamily: FONT, fontSize: '24px', color: COLORS.text,
    }).setOrigin(0.5);
    c.add([shade, t1, t2]);
    if (newCards.length) {
      const t3 = this.add.text(GAME_W / 2, 490, '新装备解锁', {
        fontFamily: FONT, fontSize: '26px', color: COLORS.textDim,
      }).setOrigin(0.5);
      c.add(t3);
      newCards.forEach((id, i) => {
        const v = makeCard(this, CARDS[id], 0.9);
        v.setPosition(GAME_W / 2 + (i - (newCards.length - 1) / 2) * 160, 640);
        c.add(v);
        this.tweens.add({ targets: v, scale: { from: 0, to: 0.9 }, duration: 350, delay: 200 + i * 150, ease: 'Back.Out' });
      });
    }
    const btn = this.add.rectangle(GAME_W / 2, 820, 320, 80, 0x3a4a2e, 1).setStrokeStyle(3, COLORS.accent).setInteractive({ useHandCursor: true });
    const bt = this.add.text(GAME_W / 2, 820, '返回战役地图', {
      fontFamily: FONT, fontSize: '30px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    c.add([btn, bt]);
    btn.on('pointerdown', () => this.scene.start('Menu'));
  }

  private defeat(): void {
    this.phase = 'end';
    const c = this.add.container(0, 0).setDepth(1300);
    const shade = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x1a0808, 0.78).setInteractive();
    const t1 = this.add.text(GAME_W / 2, 420, '防 线 失 守', {
      fontFamily: FONT, fontSize: '58px', color: '#ff6b5a', fontStyle: 'bold', stroke: '#10140c', strokeThickness: 10,
    }).setOrigin(0.5);
    const t2 = this.add.text(GAME_W / 2, 500, '调整卡组与部署，再试一次。', {
      fontFamily: FONT, fontSize: '24px', color: COLORS.text,
    }).setOrigin(0.5);
    const retry = this.add.rectangle(GAME_W / 2, 640, 320, 80, 0x6e2f26, 1).setStrokeStyle(3, 0xd6b74a).setInteractive({ useHandCursor: true });
    const rt = this.add.text(GAME_W / 2, 640, '重新出击', {
      fontFamily: FONT, fontSize: '30px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    const back = this.add.text(GAME_W / 2, 730, '← 返回战役地图', {
      fontFamily: FONT, fontSize: '24px', color: COLORS.textDim,
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    c.add([shade, t1, t2, retry, rt, back]);
    retry.on('pointerdown', () => this.scene.restart({ levelId: this.level.id }));
    back.on('pointerdown', () => this.scene.start('Menu'));
  }
}
