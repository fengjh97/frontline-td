import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT, FONT_STENCIL } from '../config';
import { LEVELS } from '../data/levels';
import { loadProfile } from '../state/save';
import { addAtmosphere, cornerBrackets, hazardStripes, stamp, stencilButton, INK } from '../ui/theme';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create(): void {
    const bg = this.add.image(GAME_W / 2, GAME_H / 2, 'title');
    const sc = Math.max(GAME_W / bg.width, GAME_H / bg.height);
    bg.setScale(sc);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x0b0e0a, 0.3);

    // ── 页眉：档案抬头（左对齐，非对称） ──
    const head = this.add.container(0, 0);
    const hg = this.add.graphics();
    hg.fillStyle(INK.amber, 1);
    hg.fillRect(40, 78, 6, 108);
    head.add(hg);
    head.add(this.add.text(64, 66, 'OPERATION FILE // 2022–', {
      fontFamily: FONT_STENCIL, fontSize: '17px', color: INK.amberTxt,
    }).setLetterSpacing(3));
    head.add(this.add.text(60, 92, '钢铁防线', {
      fontFamily: FONT, fontSize: '82px', color: INK.stencil, fontStyle: 'bold',
      stroke: '#0b0e0a', strokeThickness: 8,
    }).setLetterSpacing(10));
    head.add(this.add.text(64, 188, 'FRONTLINE · 卡牌塔防 · 乌克兰防守战役', {
      fontFamily: FONT, fontSize: '22px', color: INK.stencilDim,
      stroke: '#0b0e0a', strokeThickness: 5,
    }));
    head.setAlpha(0);
    this.tweens.add({ targets: head, alpha: 1, x: { from: -30, to: 0 }, duration: 500, ease: 'Cubic.Out' });

    const profile = loadProfile();

    // ── 作战命令列表 ──
    LEVELS.forEach((lv, i) => {
      const y = 320 + i * 158;
      const unlocked = i === 0 || profile.cleared.includes(LEVELS[i - 1].id);
      const cleared = profile.cleared.includes(lv.id);
      const c = this.add.container(0, y);

      const g = this.add.graphics();
      g.fillStyle(unlocked ? INK.panel : 0x14170f, unlocked ? 0.92 : 0.85);
      g.fillRect(44, -62, GAME_W - 88, 124);
      g.lineStyle(1, INK.line, 0.9);
      g.strokeRect(44.5, -61.5, GAME_W - 89, 123);
      // 左侧编号块
      g.fillStyle(unlocked ? 0x2a3120 : 0x191d13, 1);
      g.fillRect(44, -62, 118, 124);
      if (unlocked) cornerBrackets(g, 40, -66, GAME_W - 80, 132, 14, cleared ? INK.amber : INK.line, 2);
      if (!unlocked) hazardStripes(g, 44, 46, GAME_W - 88, 12, 0.5);
      c.add(g);

      c.add(this.add.text(103, -10, `0${i + 1}`, {
        fontFamily: FONT_STENCIL, fontSize: '52px',
        color: unlocked ? INK.amberTxt : '#4a5040',
      }).setOrigin(0.5));
      c.add(this.add.text(103, 34, `OP-${lv.id.toUpperCase()}`, {
        fontFamily: FONT_STENCIL, fontSize: '13px',
        color: unlocked ? INK.stencilDim : '#3a4030',
      }).setOrigin(0.5));

      c.add(this.add.text(186, -30, lv.name.split(' · ')[1] ?? lv.name, {
        fontFamily: FONT, fontSize: '34px', fontStyle: 'bold',
        color: unlocked ? INK.stencil : '#565c48',
      }).setOrigin(0, 0.5));
      c.add(this.add.text(186, 12, unlocked ? lv.subtitle.toUpperCase() : '― 情报封锁 · 通关上一关解锁 ―', {
        fontFamily: unlocked ? FONT_STENCIL : FONT, fontSize: '16px',
        color: unlocked ? INK.stencilDim : '#454b39',
      }).setOrigin(0, 0.5).setLetterSpacing(unlocked ? 2 : 0));

      if (cleared) {
        const st = stamp(this, GAME_W - 150, 2, '已通关', { angle: -10, fontSize: 24 });
        c.add(st);
      }
      if (unlocked) {
        const hit = this.add.rectangle(GAME_W / 2, 0, GAME_W - 80, 130, 0xffffff, 0.001)
          .setInteractive({ useHandCursor: true });
        c.add(hit);
        hit.on('pointerdown', () => {
          this.cameras.main.flash(120, 20, 24, 16);
          this.time.delayedCall(140, () => this.scene.start('Battle', { levelId: lv.id }));
        });
      }
      c.setAlpha(0);
      this.tweens.add({
        targets: c, alpha: unlocked ? 1 : 0.8, x: { from: 40, to: 0 },
        duration: 420, delay: 160 + i * 110, ease: 'Cubic.Out',
      });
    });

    // ── 卡组按钮 ──
    const deckBtn = stencilButton(this, GAME_W / 2, GAME_H - 138, 380, 84,
      `部署卡组  ${profile.deck.length}/8`, () => this.scene.start('Deck'), { fontSize: 30 });
    deckBtn.setAlpha(0);
    this.tweens.add({ targets: deckBtn, alpha: 1, duration: 400, delay: 700 });

    this.add.text(GAME_W / 2, GAME_H - 44, `ARSENAL ${profile.unlocked.length}/20 · 数值考证：docs/BALANCE.md`, {
      fontFamily: FONT_STENCIL, fontSize: '15px', color: INK.stencilDim,
    }).setOrigin(0.5).setLetterSpacing(1);

    addAtmosphere(this);
  }
}
