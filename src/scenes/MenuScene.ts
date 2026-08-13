import Phaser from 'phaser';
import { GAME_W, GAME_H, COLORS, FONT } from '../config';
import { LEVELS } from '../data/levels';
import { loadProfile } from '../state/save';

export class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create(): void {
    const bg = this.add.image(GAME_W / 2, GAME_H / 2, 'title');
    const sc = Math.max(GAME_W / bg.width, GAME_H / bg.height);
    bg.setScale(sc);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.25);

    this.add.text(GAME_W / 2, 150, '钢 铁 防 线', {
      fontFamily: FONT, fontSize: '76px', color: COLORS.text, fontStyle: 'bold',
      stroke: '#10140c', strokeThickness: 10,
    }).setOrigin(0.5);
    this.add.text(GAME_W / 2, 222, 'FRONTLINE — 卡牌塔防', {
      fontFamily: FONT, fontSize: '26px', color: COLORS.textDim,
      stroke: '#10140c', strokeThickness: 6,
    }).setOrigin(0.5);

    const profile = loadProfile();

    LEVELS.forEach((lv, i) => {
      const y = 400 + i * 150;
      const unlocked = i === 0 || profile.cleared.includes(LEVELS[i - 1].id);
      const cleared = profile.cleared.includes(lv.id);

      const panel = this.add.rectangle(GAME_W / 2, y, 560, 120, unlocked ? COLORS.panelLight : 0x14170f, 0.92)
        .setStrokeStyle(3, cleared ? COLORS.accent : (unlocked ? 0x55603f : 0x2a2f20));
      const title = this.add.text(GAME_W / 2 - 250, y - 32, lv.name, {
        fontFamily: FONT, fontSize: '30px', fontStyle: 'bold',
        color: unlocked ? COLORS.text : '#5a604c',
      }).setOrigin(0, 0.5);
      this.add.text(GAME_W / 2 - 250, y + 8, unlocked ? lv.subtitle : '—— 通关上一关解锁 ——', {
        fontFamily: FONT, fontSize: '19px', color: unlocked ? COLORS.textDim : '#4a5040',
      }).setOrigin(0, 0.5);
      if (cleared) {
        this.add.text(GAME_W / 2 + 250, y, '★ 已通关', {
          fontFamily: FONT, fontSize: '22px', color: '#d6b74a',
        }).setOrigin(1, 0.5);
      }
      if (unlocked) {
        panel.setInteractive({ useHandCursor: true });
        panel.on('pointerdown', () => {
          this.scene.start('Battle', { levelId: lv.id });
        });
        this.tweens.add({ targets: [panel, title], alpha: { from: 0, to: 1 }, duration: 300, delay: i * 90 });
      }
    });

    const deckBtn = this.add.rectangle(GAME_W / 2, GAME_H - 130, 340, 84, 0x3a4a2e, 0.95)
      .setStrokeStyle(3, COLORS.accent).setInteractive({ useHandCursor: true });
    this.add.text(GAME_W / 2, GAME_H - 130, `部署卡组（${profile.deck.length}/8）`, {
      fontFamily: FONT, fontSize: '30px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    deckBtn.on('pointerdown', () => this.scene.start('Deck'));

    this.add.text(GAME_W / 2, GAME_H - 42, `已解锁卡牌 ${profile.unlocked.length}/20 · 数值考证见军械库`, {
      fontFamily: FONT, fontSize: '18px', color: COLORS.textDim,
    }).setOrigin(0.5);
  }
}
