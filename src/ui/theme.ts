import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT, FONT_STENCIL } from '../config';

/** 野战指挥所文件美学：钢印/模板字/危险条纹/盖章。全部程序化绘制。 */

export const INK = {
  paper: 0x181c13,        // 弹药箱底色
  panel: 0x20261a,
  line: 0x4a5238,
  stencil: '#d8d2b8',     // 模板漆白
  stencilDim: '#8d9070',
  amber: 0xe8b33a,        // 弹药黄
  amberTxt: '#e8b33a',
  red: 0xc03a2b,
  redTxt: '#e05a48',
  green: 0x7fb069,
} as const;

/** one-time generated textures (noise grain) */
export function ensureUiTextures(scene: Phaser.Scene): void {
  if (scene.textures.exists('ui_noise')) return;
  const size = 160;
  const cv = scene.textures.createCanvas('ui_noise', size, size)!;
  const ctx = cv.getContext();
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 90 + Math.floor(Math.random() * 130);
    img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v;
    img.data[i + 3] = Math.random() < 0.5 ? 14 : 0;
  }
  ctx.putImageData(img, 0, 0);
  cv.refresh();
}

/** 全屏胶片颗粒 + 暗角，用于菜单/覆盖层 */
export function addAtmosphere(scene: Phaser.Scene, depth = 2000, grainAlpha = 0.5): void {
  ensureUiTextures(scene);
  const grain = scene.add.tileSprite(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 'ui_noise')
    .setDepth(depth).setAlpha(grainAlpha);
  scene.tweens.add({
    targets: grain, tilePositionX: 160, tilePositionY: 160,
    duration: 900, repeat: -1,
    onRepeat: () => grain.setTilePosition(Math.random() * 160, Math.random() * 160),
  });
  const vg = scene.add.graphics().setDepth(depth - 1);
  vg.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.55, 0.55, 0, 0);
  vg.fillRect(0, 0, GAME_W, 220);
  vg.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, 0.65, 0.65);
  vg.fillRect(0, GAME_H - 260, GAME_W, 260);
}

/** 黄黑危险条纹带 */
export function hazardStripes(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, alpha = 1): void {
  g.fillStyle(0x141710, alpha);
  g.fillRect(x, y, w, h);
  g.fillStyle(INK.amber, alpha);
  const step = h * 2.2;
  for (let sx = -h * 2; sx < w + h; sx += step) {
    g.beginPath();
    g.moveTo(x + sx, y + h);
    g.lineTo(x + sx + h, y);
    g.lineTo(x + sx + h + step / 2, y);
    g.lineTo(x + sx + step / 2, y + h);
    g.closePath();
    g.fillPath();
  }
}

/** 四角取景括号 */
export function cornerBrackets(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, len = 16, color: number = INK.amber, width = 3): void {
  g.lineStyle(width, color, 1);
  const pts: [number, number, number, number][] = [
    [x, y + len, x, y], [x, y, x + len, y],
    [x + w - len, y, x + w, y], [x + w, y, x + w, y + len],
    [x, y + h - len, x, y + h], [x, y + h, x + len, y + h],
    [x + w - len, y + h, x + w, y + h], [x + w, y + h, x + w, y + h - len],
  ];
  for (const [x1, y1, x2, y2] of pts) g.lineBetween(x1, y1, x2, y2);
}

/** 钢印面板：深色底 + 细描边 + 四角括号 */
export function stencilPanel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, opts?: { fill?: number; alpha?: number; bracket?: boolean; bracketColor?: number }): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(opts?.fill ?? INK.panel, opts?.alpha ?? 0.94);
  g.fillRect(x, y, w, h);
  g.lineStyle(1, INK.line, 0.9);
  g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (opts?.bracket !== false) cornerBrackets(g, x - 3, y - 3, w + 6, h + 6, 14, opts?.bracketColor ?? INK.amber, 3);
  return g;
}

/** 军用按钮：括号框 + 模板字，按压反馈 */
export function stencilButton(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number,
  label: string, onTap: () => void,
  opts?: { color?: number; textColor?: string; fontSize?: number; danger?: boolean },
): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const fill = opts?.danger ? 0x38160f : 0x232a18;
  g.fillStyle(fill, 0.96);
  g.fillRect(-w / 2, -h / 2, w, h);
  g.lineStyle(1, opts?.danger ? 0x7a3428 : INK.line, 1);
  g.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
  cornerBrackets(g, -w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 13, opts?.color ?? (opts?.danger ? INK.red : INK.amber), 3);
  const t = scene.add.text(0, 0, label, {
    fontFamily: FONT_STENCIL, fontSize: `${opts?.fontSize ?? 26}px`,
    color: opts?.textColor ?? (opts?.danger ? INK.redTxt : INK.stencil),
  }).setOrigin(0.5);
  c.add([g, t]);
  c.setSize(w + 8, h + 8);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => {
    scene.tweens.add({ targets: c, scale: 0.94, duration: 70, yoyo: true, onComplete: onTap });
  });
  return c;
}

/** 红章：斜盖的检印，带砸下动效 */
export function stamp(scene: Phaser.Scene, x: number, y: number, text: string, opts?: { color?: string; angle?: number; slam?: boolean; fontSize?: number }): Phaser.GameObjects.Container {
  const color = opts?.color ?? INK.redTxt;
  const c = scene.add.container(x, y);
  const t = scene.add.text(0, 0, text, {
    fontFamily: FONT_STENCIL, fontSize: `${opts?.fontSize ?? 30}px`, color,
  }).setOrigin(0.5);
  const pad = 10;
  const g = scene.add.graphics();
  g.lineStyle(3, Phaser.Display.Color.HexStringToColor(color).color, 0.95);
  g.strokeRect(-t.width / 2 - pad, -t.height / 2 - pad + 2, t.width + pad * 2, t.height + pad * 2 - 4);
  g.lineStyle(1, Phaser.Display.Color.HexStringToColor(color).color, 0.6);
  g.strokeRect(-t.width / 2 - pad + 4, -t.height / 2 - pad + 6, t.width + pad * 2 - 8, t.height + pad * 2 - 12);
  c.add([g, t]);
  c.setAngle(opts?.angle ?? -8);
  c.setAlpha(0.92);
  if (opts?.slam) {
    c.setScale(2.6).setAlpha(0);
    scene.tweens.add({
      targets: c, scale: 1, alpha: 0.92, duration: 260, ease: 'Expo.In',
      onComplete: () => scene.cameras.main.shake(120, 0.006),
    });
  }
  return c;
}

/** 文件页眉：细线 + 模板字标题 + 右侧编号 */
export function docHeader(scene: Phaser.Scene, y: number, title: string, code: string): Phaser.GameObjects.Container {
  const c = scene.add.container(0, y);
  const g = scene.add.graphics();
  g.lineStyle(2, INK.amber, 0.9);
  g.lineBetween(36, 34, GAME_W - 36, 34);
  g.lineStyle(1, INK.line, 1);
  g.lineBetween(36, 40, GAME_W - 36, 40);
  const t = scene.add.text(36, 0, title, {
    fontFamily: FONT, fontSize: '34px', color: INK.stencil, fontStyle: 'bold',
  }).setOrigin(0, 0);
  const k = scene.add.text(GAME_W - 36, 6, code, {
    fontFamily: FONT_STENCIL, fontSize: '18px', color: INK.amberTxt,
  }).setOrigin(1, 0);
  c.add([g, t, k]);
  return c;
}
