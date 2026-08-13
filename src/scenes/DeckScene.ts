import Phaser from 'phaser';
import { GAME_W, GAME_H, COLORS, FONT, DECK_SIZE } from '../config';
import { CARDS } from '../data/cards';
import { loadProfile, saveProfile } from '../state/save';
import { makeCard, CARD_W, CARD_H } from '../ui/CardView';

export class DeckScene extends Phaser.Scene {
  constructor() { super('Deck'); }

  create(): void {
    const profile = loadProfile();
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, COLORS.bg);
    this.add.text(GAME_W / 2, 56, '部署卡组', {
      fontFamily: FONT, fontSize: '42px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    const counter = this.add.text(GAME_W / 2, 106, '', {
      fontFamily: FONT, fontSize: '24px', color: COLORS.textDim,
    }).setOrigin(0.5);

    const detail = this.add.text(GAME_W / 2, GAME_H - 168, '点选卡牌加入/移出卡组，长按查看说明', {
      fontFamily: FONT, fontSize: '20px', color: COLORS.textDim,
      align: 'center', wordWrap: { width: 640 },
    }).setOrigin(0.5, 0);

    const refreshCounter = () => {
      counter.setText(`${profile.deck.length} / ${DECK_SIZE} 张 · 未满 ${DECK_SIZE} 张不能出击`);
    };
    refreshCounter();

    const sc = 0.78;
    const perRow = 4;
    const startY = 220;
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

      const mark = this.add.container(x, y);
      const ring = this.add.graphics();
      ring.lineStyle(4, 0xd6b74a, 1);
      ring.strokeRoundedRect(-CARD_W * sc / 2 - 3, -CARD_H * sc / 2 - 3, CARD_W * sc + 6, CARD_H * sc + 6, 10);
      const badge = this.add.circle(CARD_W * sc / 2 - 8, -CARD_H * sc / 2 + 8, 14, 0xd6b74a);
      const check = this.add.text(CARD_W * sc / 2 - 8, -CARD_H * sc / 2 + 8, '✓', {
        fontFamily: FONT, fontSize: '18px', color: '#1a1608', fontStyle: 'bold',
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
      });
    });

    const back = this.add.rectangle(GAME_W / 2, GAME_H - 64, 300, 76, 0x3a4a2e, 0.95)
      .setStrokeStyle(3, COLORS.accent).setInteractive({ useHandCursor: true });
    this.add.text(GAME_W / 2, GAME_H - 64, '返 回', {
      fontFamily: FONT, fontSize: '30px', color: COLORS.text, fontStyle: 'bold',
    }).setOrigin(0.5);
    back.on('pointerdown', () => this.scene.start('Menu'));
  }
}
