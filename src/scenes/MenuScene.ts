import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT, FONT_STENCIL } from '../config';
import { LEVELS } from '../data/levels';
import { BROTHERS } from '../data/brothers';
import { loadProfile } from '../state/save';
import { addAtmosphere, cornerBrackets, hazardStripes, stamp, stencilButton, INK } from '../ui/theme';

const YEAR_OF: Record<string, string> = {
  c01: '2022', c02: '2022', c03: '2022', c04: '2022', c05: '2022', c06: '2022', c07: '2022',
  c08: '2022', c09: '2022', c10: '2022', c11: '2022', c12: '2022', c13: '2022', c14: '2022-23 冬',
  c15: '2023', c16: '2023', c17: '2023', c18: '2024', c19: '2024', c20: '2025',
};

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create(): void {
    const bg = this.add.image(GAME_W / 2, GAME_H / 2, 'title');
    const sc = Math.max(GAME_W / bg.width, GAME_H / bg.height);
    bg.setScale(sc);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x0b0e0a, 0.42);

    // ── 页眉 ──
    const head = this.add.container(0, 0).setDepth(50);
    const hg = this.add.graphics();
    hg.fillStyle(0x0b0e0a, 0.72);
    hg.fillRect(0, 0, GAME_W, 236);
    hg.fillStyle(INK.amber, 1);
    hg.fillRect(40, 62, 6, 108);
    hazardStripes(hg, 0, 232, GAME_W, 6, 0.8);
    head.add(hg);
    head.add(this.add.text(64, 52, 'OPERATION FILE // 2022–2025', {
      fontFamily: FONT_STENCIL, fontSize: '17px', color: INK.amberTxt,
    }).setLetterSpacing(3));
    head.add(this.add.text(60, 78, '钢铁防线', {
      fontFamily: FONT, fontSize: '74px', color: INK.stencil, fontStyle: 'bold',
      stroke: '#0b0e0a', strokeThickness: 8,
    }).setLetterSpacing(10));
    head.add(this.add.text(64, 168, 'FRONTLINE · 一个班的战争 · 米沙的回忆录', {
      fontFamily: FONT, fontSize: '21px', color: INK.stencilDim,
      stroke: '#0b0e0a', strokeThickness: 5,
    }));
    this.tweens.add({ targets: head, alpha: { from: 0, to: 1 }, duration: 500 });

    const profile = loadProfile();
    const lost = profile.brothersDead.length;
    head.add(this.add.text(GAME_W - 36, 172, `班组 ${Object.keys(BROTHERS).length - lost}/${Object.keys(BROTHERS).length}`, {
      fontFamily: FONT_STENCIL, fontSize: '18px', color: lost ? '#b0685a' : INK.stencilDim,
    }).setOrigin(1, 0.5));

    // ── 可滚动的作战命令列表 ──
    const listTop = 252;
    const listBottom = GAME_H - 196;
    const rowH = 118;
    const list = this.add.container(0, 0).setDepth(10);
    let cursorY = listTop + 40;
    let lastYear = '';

    LEVELS.forEach((lv, i) => {
      const unlocked = i === 0 || profile.cleared.includes(LEVELS[i - 1].id);
      const cleared = profile.cleared.includes(lv.id);
      const year = YEAR_OF[lv.id] ?? '';
      if (year !== lastYear) {
        lastYear = year;
        const yt = this.add.text(44, cursorY - 14, `― ${year} ―`, {
          fontFamily: FONT_STENCIL, fontSize: '17px', color: INK.amberTxt,
        }).setLetterSpacing(3);
        list.add(yt);
        cursorY += 34;
      }
      const y = cursorY;
      cursorY += rowH;
      const c = this.add.container(0, y);
      list.add(c);

      const g = this.add.graphics();
      g.fillStyle(unlocked ? 0x20261a : 0x14170f, unlocked ? 0.93 : 0.82);
      g.fillRect(44, 0, GAME_W - 88, rowH - 16);
      g.lineStyle(1, 0x4a5238, 0.9);
      g.strokeRect(44.5, 0.5, GAME_W - 89, rowH - 17);
      g.fillStyle(unlocked ? 0x2a3120 : 0x191d13, 1);
      g.fillRect(44, 0, 96, rowH - 16);
      if (cleared) cornerBrackets(g, 40, -4, GAME_W - 80, rowH - 8, 12, INK.amber, 2);
      if (!unlocked) hazardStripes(g, 44, rowH - 26, GAME_W - 88, 10, 0.45);
      c.add(g);

      c.add(this.add.text(92, (rowH - 16) / 2 - 8, String(i + 1).padStart(2, '0'), {
        fontFamily: FONT_STENCIL, fontSize: '40px',
        color: unlocked ? INK.amberTxt : '#4a5040',
      }).setOrigin(0.5));
      c.add(this.add.text(92, rowH - 34, `OP-${lv.id.slice(1)}`, {
        fontFamily: FONT_STENCIL, fontSize: '11px',
        color: unlocked ? INK.stencilDim : '#3a4030',
      }).setOrigin(0.5));
      c.add(this.add.text(160, 26, lv.name.split(' · ')[1] ?? lv.name, {
        fontFamily: FONT, fontSize: '29px', fontStyle: 'bold',
        color: unlocked ? INK.stencil : '#565c48',
      }).setOrigin(0, 0.5));
      c.add(this.add.text(160, 62, unlocked ? lv.subtitle : '― 情报封锁 ―', {
        fontFamily: unlocked ? FONT_STENCIL : FONT, fontSize: '14px',
        color: unlocked ? INK.stencilDim : '#454b39',
      }).setOrigin(0, 0.5).setLetterSpacing(unlocked ? 1.5 : 0));
      if (cleared) c.add(stamp(this, GAME_W - 140, (rowH - 16) / 2, '已通关', { angle: -10, fontSize: 20 }));

      if (unlocked) {
        const hit = this.add.rectangle(GAME_W / 2, (rowH - 16) / 2, GAME_W - 80, rowH - 16, 0xffffff, 0.001)
          .setInteractive({ useHandCursor: true });
        c.add(hit);
        hit.on('pointerup', (p: Phaser.Input.Pointer) => {
          if (Math.abs(p.downY - p.upY) > 14) return; // 是滚动不是点击
          this.cameras.main.flash(120, 20, 24, 16);
          this.time.delayedCall(140, () => this.scene.start('Story', { levelId: lv.id, mode: 'pre' }));
        });
      }
    });

    const contentH = cursorY - listTop + 20;
    const viewH = listBottom - listTop;
    const maskShape = this.make.graphics({});
    maskShape.fillStyle(0xffffff);
    maskShape.fillRect(0, listTop, GAME_W, viewH);
    list.setMask(maskShape.createGeometryMask());

    // 拖拽滚动
    let minY = Math.min(0, viewH - contentH);
    let startY = 0; let startListY = 0; let dragging = false;
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (p.y < listTop || p.y > listBottom) return;
      dragging = true; startY = p.y; startListY = list.y;
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!dragging || !p.isDown) return;
      list.y = Phaser.Math.Clamp(startListY + (p.y - startY), minY, 0);
    });
    this.input.on('pointerup', () => { dragging = false; });
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => {
      list.y = Phaser.Math.Clamp(list.y - dy * 0.8, minY, 0);
    });

    // 自动滚到最新解锁的关卡
    const firstOpen = LEVELS.findIndex((lv, i) => (i === 0 || profile.cleared.includes(LEVELS[i - 1].id)) && !profile.cleared.includes(lv.id));
    if (firstOpen > 2) {
      list.y = Phaser.Math.Clamp(-(firstOpen - 1) * rowH, minY, 0);
    }

    // ── 底部 ──
    const foot = this.add.graphics().setDepth(50);
    foot.fillStyle(0x0b0e0a, 0.82);
    foot.fillRect(0, GAME_H - 188, GAME_W, 188);
    hazardStripes(foot, 0, GAME_H - 188, GAME_W, 6, 0.8);
    stencilButton(this, GAME_W / 2, GAME_H - 118, 380, 82,
      `部署卡组  ${profile.deck.length}/8`, () => this.scene.start('Deck'), { fontSize: 30 }).setDepth(60);
    this.add.text(GAME_W / 2, GAME_H - 40, `ARSENAL ${profile.unlocked.length}/24 · 装备随战局到货 · 上下滑动浏览战役`, {
      fontFamily: FONT_STENCIL, fontSize: '14px', color: INK.stencilDim,
    }).setOrigin(0.5).setDepth(60).setLetterSpacing(1);

    addAtmosphere(this, 2000, 0.4);
  }
}
