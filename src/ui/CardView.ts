import Phaser from 'phaser';
import { CardDef } from '../types';
import { COLORS, FONT } from '../config';

export const CARD_W = 150;
export const CARD_H = 200;

const KIND_LABEL: Record<string, string> = {
  unit: '单位', tactic: '战术', support: '支援', engineering: '工事',
};
const KIND_COLOR: Record<string, number> = {
  unit: 0x4a6741, tactic: 0x8a4a3a, support: 0x3a5a7a, engineering: 0x6e5a2e,
};

/** A card as a Phaser container: frame + art + cost + name + kind ribbon. */
export function makeCard(scene: Phaser.Scene, card: CardDef, scale = 1): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();

  g.fillStyle(0x10140c, 1);
  g.fillRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 10);
  g.lineStyle(3, KIND_COLOR[card.kind], 1);
  g.strokeRoundedRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H, 10);
  c.add(g);

  const art = scene.add.image(0, -CARD_H / 2 + 62, `art_${card.id}`);
  art.setDisplaySize(CARD_W - 12, 104);
  c.add(art);

  const name = scene.add.text(0, 22, card.name, {
    fontFamily: FONT, fontSize: '19px', color: COLORS.text, fontStyle: 'bold',
    align: 'center', wordWrap: { width: CARD_W - 10 },
  }).setOrigin(0.5, 0);
  c.add(name);

  const kind = scene.add.text(0, CARD_H / 2 - 26, KIND_LABEL[card.kind], {
    fontFamily: FONT, fontSize: '14px', color: COLORS.textDim,
  }).setOrigin(0.5, 0);
  c.add(kind);

  // cost chip
  const chip = scene.add.graphics();
  chip.fillStyle(COLORS.supply, 1);
  chip.fillCircle(-CARD_W / 2 + 20, -CARD_H / 2 + 20, 17);
  chip.lineStyle(2, 0x10140c, 1);
  chip.strokeCircle(-CARD_W / 2 + 20, -CARD_H / 2 + 20, 17);
  c.add(chip);
  const cost = scene.add.text(-CARD_W / 2 + 20, -CARD_H / 2 + 20, `${card.cost}`, {
    fontFamily: FONT, fontSize: '18px', color: '#1a1608', fontStyle: 'bold',
  }).setOrigin(0.5);
  c.add(cost);

  c.setSize(CARD_W, CARD_H);
  c.setScale(scale);
  return c;
}
