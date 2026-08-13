import Phaser from 'phaser';
import mapsJson from '../data/maps.json';
import { CARDS } from '../data/cards';
import { ENEMIES } from '../data/enemies';
import { CELL, COLORS, FONT, GAME_W, GAME_H } from '../config';

/** Loads every generated asset; builds procedural fallbacks for anything missing
 *  so the game is playable even mid-pipeline. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload(): void {
    const barBg = this.add.rectangle(GAME_W / 2, GAME_H / 2, 420, 10, 0x222a1c);
    const bar = this.add.rectangle(GAME_W / 2 - 210, GAME_H / 2, 0, 10, COLORS.accent).setOrigin(0, 0.5);
    this.add.text(GAME_W / 2, GAME_H / 2 - 40, '钢铁防线', {
      fontFamily: FONT, fontSize: '40px', color: COLORS.text,
    }).setOrigin(0.5);
    this.load.on('progress', (v: number) => { bar.width = 420 * v; });
    this.load.on('complete', () => { bar.destroy(); barBg.destroy(); });
    // swallow 404s — fallbacks are generated in create()
    this.load.on('loaderror', () => { /* missing asset -> fallback */ });

    const base = 'assets/';
    for (const key of Object.keys(mapsJson)) this.load.image(`map_${key}`, `${base}map_${key}.jpg`);
    this.load.image('title', `${base}title.jpg`);
    for (const id of Object.keys(CARDS)) {
      if (CARDS[id].unit) this.load.image(`u_${id}`, `${base}u_${id}.png`);
      this.load.image(`art_${id}`, `${base}art_${id}.jpg`);
    }
    for (const id of Object.keys(ENEMIES)) this.load.image(`e_${id}`, `${base}e_${id}.png`);
    for (const id of ['misha', 'taras', 'sashko', 'davyd', 'lukas', 'pawel', 'polkovnyk', 'mykola', 'jones']) {
      this.load.image(`p_${id}`, `${base}p_${id}.jpg`);
    }
    for (const id of ['st_farewell', 'st_night', 'st_wheat']) this.load.image(id, `${base}${id}.jpg`);
  }

  create(): void {
    this.makeFallbacks();
    this.scene.start('Menu');
  }

  private makeFallbacks(): void {
    const g = this.add.graphics();

    const CELL_COLORS: Record<string, number> = {
      '.': 0x77855e, '#': 0x3a4a35, r: 0x8a6b45, S: 0x8a6b45, H: 0x6b6248, B: 0x787064, w: 0x4a7a9a,
    };
    for (const [key, data] of Object.entries(mapsJson as Record<string, { rows: string[] }>)) {
      const tex = `map_${key}`;
      if (this.textures.exists(tex)) continue;
      g.clear();
      data.rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          g.fillStyle(CELL_COLORS[ch] ?? 0x77855e, 1);
          g.fillRect(x * CELL, y * CELL, CELL, CELL);
        });
      });
      g.generateTexture(tex, 9 * CELL, 12 * CELL);
    }

    if (!this.textures.exists('title')) {
      g.clear();
      g.fillGradientStyle(0x2c3524, 0x2c3524, 0x0b0e0a, 0x0b0e0a, 1);
      g.fillRect(0, 0, GAME_W, GAME_H);
      g.generateTexture('title', GAME_W, GAME_H);
    }

    const spriteFallback = (tex: string, color: number, r: number) => {
      if (this.textures.exists(tex)) return;
      g.clear();
      g.fillStyle(color, 1);
      g.fillCircle(r, r, r * 0.82);
      g.lineStyle(4, 0x111111, 0.9);
      g.strokeCircle(r, r, r * 0.82);
      g.generateTexture(tex, r * 2, r * 2);
    };
    for (const id of Object.keys(CARDS)) if (CARDS[id].unit) spriteFallback(`u_${id}`, 0x4a6741, 40);
    for (const id of Object.keys(ENEMIES)) spriteFallback(`e_${id}`, ENEMIES[id].flying ? 0x8a4a4a : 0x6e3b32, 36);

    for (const id of Object.keys(CARDS)) {
      const tex = `art_${id}`;
      if (this.textures.exists(tex)) continue;
      g.clear();
      g.fillGradientStyle(0x39442e, 0x39442e, 0x1c2216, 0x1c2216, 1);
      g.fillRect(0, 0, 256, 192);
      g.generateTexture(tex, 256, 192);
    }
    // particle spark for card-play FX
    if (!this.textures.exists('fx_spark')) {
      g.clear();
      g.fillStyle(0xffffff, 1);
      g.fillCircle(5, 5, 4);
      g.generateTexture('fx_spark', 10, 10);
    }
    g.destroy();
  }
}
