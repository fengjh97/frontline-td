import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT, FONT_STENCIL, DECK_SIZE } from '../config';
import { CARDS } from '../data/cards';
import { loadProfile, saveProfile } from '../state/save';
import { makeCard, CARD_W, CARD_H } from '../ui/CardView';
import { addAtmosphere, docHeader, stencilButton, stencilPanel, INK } from '../ui/theme';

export class DeckScene extends Phaser.Scene {
  constructor() { super('Deck'); }

  create(): void {
    const profile = loadProfile();
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x0e120a);

    const header = docHeader(this, 40, '部署卡组', 'ARSENAL // 军械库');
    header.setAlpha(0);
    this.tweens.add({ targets: header, alpha: 1, x: { from: -20, to: 0 }, duration: 400 });

    const counter = this.add.text(36, 128, '', {
      fontFamily: FONT_STENCIL, fontSize: '30px', color: INK.amberTxt,
    });
    this.add.text(36, 166, `DECK CAPACITY · 未满 ${DECK_SIZE} 张不能出击`, {
      fontFamily: FONT_STENCIL, fontSize: '13px', color: INK.stencilDim,
    }).setLetterSpacing(1);

    const detailPanel = stencilPanel(this, 36, GAME_H - 232, GAME_W - 72, 108, { alpha: 0.96, bracket: false });
    const detail = this.add.text(56, GAME_H - 214, '点选卡牌加入 / 移出卡组', {
      fontFamily: FONT, fontSize: '20px', color: INK.stencilDim,
      align: 'left', wordWrap: { width: GAME_W - 112, useAdvancedWrap: true }, lineSpacing: 5,
    });
    detailPanel.setAlpha(0.9);

    const refreshCounter = () => {
      counter.setText(`${String(profile.deck.length).padStart(2, '0')} / ${String(DECK_SIZE).padStart(2, '0')}`);
    };
    refreshCounter();

    const sc = 0.78;
    const perRow = 4;
    const startY = 300;
    const ids = profile.unlocked;
    const marks = new Map<string, Phaser.GameObjects.Container>();

    ids.forEach((id, i) => {
      const card = CARDS[id];
      const col = i % perRow;
      const row = Math.floor(i / perRow);
      const x = GAME_W / 2 + (col - (perRow - 1) / 2) * (CARD_W * sc + 22);
      const y = startY + row * (CARD_H * sc + 26);
      const view = makeCard(this, card, sc);
      view.setPosition(x, y);
      view.setAlpha(0);
      this.tweens.add({ targets: view, alpha: 1, y: { from: y + 18, to: y }, duration: 320, delay: 80 + i * 40, ease: 'Cubic.Out' });

      const mark = this.add.container(x, y);
      const ring = this.add.graphics();
      ring.lineStyle(3, 0xe8b33a, 1);
      ring.strokeRect(-CARD_W * sc / 2 - 4, -CARD_H * sc / 2 - 4, CARD_W * sc + 8, CARD_H * sc + 8);
      const badge = this.add.graphics();
      badge.fillStyle(0xe8b33a, 1);
      badge.fillRect(CARD_W * sc / 2 - 26, -CARD_H * sc / 2 - 4, 30, 22);
      const check = this.add.text(CARD_W * sc / 2 - 11, -CARD_H * sc / 2 + 7, '✓', {
        fontFamily: FONT_STENCIL, fontSize: '15px', color: '#1a1608',
      }).setOrigin(0.5);
      mark.add([ring, badge, check]);
      mark.setVisible(profile.deck.includes(id));
      marks.set(id, mark);

      const hit = this.add.rectangle(x, y, CARD_W * sc, CARD_H * sc, 0xffffff, 0.001)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        const idx = profile.deck.indexOf(id);
        if (idx >= 0) profile.deck.splice(idx, 1);
        else if (profile.deck.length < DECK_SIZE) profile.deck.push(id);
        else { this.cameras.main.shake(80, 0.004); return; }
        marks.get(id)!.setVisible(profile.deck.includes(id));
        saveProfile(profile);
        refreshCounter();
        detail.setText(`【${card.name} · ${card.nameEn}】补给 ${card.cost}\n${card.desc}`);
        detail.setColor(INK.stencil);
      });
    });

    stencilButton(this, GAME_W / 2, GAME_H - 66, 300, 74, '返 回', () => this.scene.start('Menu'), { fontSize: 28 });

    addAtmosphere(this, 2000, 0.35);
  }
}
