import Phaser from 'phaser';
import { CardDef } from '../types';
import { FONT, FONT_STENCIL } from '../config';
import { INK } from './theme';

export const CARD_W = 150;
export const CARD_H = 200;

const KIND_LABEL: Record<string, string> = {
  unit: '单位', tactic: '战术', support: '支援', engineering: '工事',
};
const KIND_COLOR: Record<string, number> = {
  unit: 0x5a7a45, tactic: 0xb0503a, support: 0x4a7a9a, engineering: 0xb8923a,
};
const SERIAL: Record<string, string> = {};
let serialSeq = 0;

function hexPath(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number): void {
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = Math.PI / 6 + (i * Math.PI) / 3;
    const px = x + r * Math.cos(a); const py = y + r * Math.sin(a);
    if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
  }
  g.closePath();
}

/** 卡牌 = 弹药箱标签：左侧类别色条 + 模板字编号 + 六角补给徽章 */
export function makeCard(scene: Phaser.Scene, card: CardDef, scale = 1): Phaser.GameObjects.Container {
  SERIAL[card.id] ??= `FL-${String(++serialSeq).padStart(2, '0')}`;
  const kindCol = KIND_COLOR[card.kind];
  const c = scene.add.container(0, 0);
  const g = scene.add.graphics();

  // body
  g.fillStyle(0x14180f, 1);
  g.fillRect(-CARD_W / 2, -CARD_H / 2, CARD_W, CARD_H);
  g.lineStyle(1, INK.line, 1);
  g.strokeRect(-CARD_W / 2 + 0.5, -CARD_H / 2 + 0.5, CARD_W - 1, CARD_H - 1);
  // kind stripe (left edge)
  g.fillStyle(kindCol, 1);
  g.fillRect(-CARD_W / 2, -CARD_H / 2, 5, CARD_H);
  // top rule under art
  g.lineStyle(1, kindCol, 0.65);
  g.lineBetween(-CARD_W / 2 + 10, 18, CARD_W / 2 - 10, 18);
  c.add(g);

  const art = scene.add.image(2, -CARD_H / 2 + 60, `art_${card.id}`);
  art.setDisplaySize(CARD_W - 15, 102);
  c.add(art);

  // serial + kind tag row
  c.add(scene.add.text(-CARD_W / 2 + 12, CARD_H / 2 - 26, KIND_LABEL[card.kind], {
    fontFamily: FONT, fontSize: '15px', color: INK.stencilDim, fontStyle: 'bold',
  }).setOrigin(0, 0.5));
  c.add(scene.add.text(CARD_W / 2 - 8, CARD_H / 2 - 26, SERIAL[card.id], {
    fontFamily: FONT_STENCIL, fontSize: '12px', color: INK.stencilDim,
  }).setOrigin(1, 0.5).setAlpha(0.85));

  const name = scene.add.text(2, 26, card.name, {
    fontFamily: FONT, fontSize: '19px', color: INK.stencil, fontStyle: 'bold',
    align: 'center', wordWrap: { width: CARD_W - 16, useAdvancedWrap: true },
  }).setOrigin(0.5, 0);
  c.add(name);

  // hex supply badge
  const chip = scene.add.graphics();
  hexPath(chip, -CARD_W / 2 + 22, -CARD_H / 2 + 22, 19);
  chip.fillStyle(0x141710, 0.95); chip.fillPath();
  hexPath(chip, -CARD_W / 2 + 22, -CARD_H / 2 + 22, 19);
  chip.lineStyle(2.5, INK.amber, 1); chip.strokePath();
  c.add(chip);
  c.add(scene.add.text(-CARD_W / 2 + 22, -CARD_H / 2 + 21, `${card.cost}`, {
    fontFamily: FONT_STENCIL, fontSize: '17px', color: INK.amberTxt,
  }).setOrigin(0.5));

  c.setSize(CARD_W, CARD_H);
  c.setScale(scale);
  return c;
}
