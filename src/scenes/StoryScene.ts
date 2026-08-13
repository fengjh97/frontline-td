import Phaser from 'phaser';
import { GAME_W, GAME_H, FONT, FONT_STENCIL } from '../config';
import { STORY, MEMORIAL, StoryLine } from '../data/story';
import { LEVELS } from '../data/levels';
import { CARDS } from '../data/cards';
import { BROTHERS, NARRATOR, INSTRUCTOR } from '../data/brothers';
import { loadProfile, saveProfile, markDeath } from '../state/save';
import { makeCard } from '../ui/CardView';
import { addAtmosphere, stencilButton, stencilPanel, stamp, INK, cornerBrackets } from '../ui/theme';

interface StoryData {
  levelId: string;
  mode: 'pre' | 'post';
  newCards?: string[];
  hqLeft?: number;
}

const SPEAKER: Record<string, { name: string; portrait?: string }> = {
  misha: { name: '米沙', portrait: 'p_misha' },
  jones: { name: '琼斯教官', portrait: 'p_jones' },
  radio: { name: '无线电' },
  narr: { name: '' },
  ...Object.fromEntries(Object.values(BROTHERS).map((b) => [b.id, { name: b.name, portrait: `p_${b.id}` }])),
};

/** 剧情场景：sepia 日期字幕 → 对话（打字机）→ 选择；战后：对话 → 牺牲 → 结算/终章 */
export class StoryScene extends Phaser.Scene {
  private data_!: StoryData;
  private typing?: Phaser.Time.TimerEvent;

  constructor() { super('Story'); }

  init(data: StoryData): void { this.data_ = data; }

  create(): void {
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x0a0c08);
    const story = STORY[this.data_.levelId];
    if (!story) { this.launchBattle(); return; }
    if (this.data_.mode === 'pre') this.showCaption(story.date, story.caption, story.art, () => this.runDialogue(story.pre, () => this.maybeChoice()));
    else this.runPost();
  }

  // ── sepia 回忆字幕 ──
  private showCaption(date: string, caption: string, art: string | undefined, then: () => void): void {
    const c = this.add.container(0, 0);
    if (art && this.textures.exists(art)) {
      const img = this.add.image(GAME_W / 2, 380, art);
      img.setDisplaySize(GAME_W, GAME_W * 9 / 16);
      img.setAlpha(0);
      img.setTint(0xd8c8a8); // sepia-ish
      c.add(img);
      this.tweens.add({ targets: img, alpha: 0.85, duration: 1200 });
    }
    const dateT = this.add.text(GAME_W / 2, art ? 700 : 480, date, {
      fontFamily: FONT_STENCIL, fontSize: '26px', color: INK.amberTxt,
    }).setOrigin(0.5).setLetterSpacing(4).setAlpha(0);
    const capT = this.add.text(GAME_W / 2, art ? 780 : 560, caption, {
      fontFamily: FONT, fontSize: '24px', color: '#cfc8ae', align: 'center',
      wordWrap: { width: 600, useAdvancedWrap: true }, lineSpacing: 12, fontStyle: 'italic',
    }).setOrigin(0.5, 0).setAlpha(0);
    c.add([dateT, capT]);
    this.tweens.add({ targets: dateT, alpha: 1, duration: 900, delay: 300 });
    this.tweens.add({ targets: capT, alpha: 1, duration: 900, delay: 1100 });
    const hint = this.add.text(GAME_W / 2, GAME_H - 90, '▸ 点击继续', {
      fontFamily: FONT, fontSize: '20px', color: INK.stencilDim,
    }).setOrigin(0.5).setAlpha(0);
    c.add(hint);
    this.tweens.add({ targets: hint, alpha: 0.9, duration: 600, delay: 1800, yoyo: true, repeat: -1 });
    this.addSkip();
    addAtmosphere(this, 2000, 0.4);
    const zone = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xffffff, 0.001).setInteractive();
    zone.once('pointerdown', () => { c.destroy(); zone.destroy(); then(); });
  }

  // ── 对话引擎 ──
  private runDialogue(lines: StoryLine[], then: () => void, dark = false): void {
    let i = 0;
    const c = this.add.container(0, 0);
    if (dark) c.add(this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 0.92));

    const panelG = stencilPanel(this, 28, GAME_H - 360, GAME_W - 56, 260, { alpha: 0.97 });
    c.add(panelG);
    const portrait = this.add.image(108, GAME_H - 280, '__DEFAULT').setVisible(false);
    const pFrame = this.add.graphics();
    c.add(portrait); c.add(pFrame);
    const nameT = this.add.text(196, GAME_H - 344, '', {
      fontFamily: FONT, fontSize: '24px', color: INK.amberTxt, fontStyle: 'bold',
    });
    const textT = this.add.text(196, GAME_H - 306, '', {
      fontFamily: FONT, fontSize: '22px', color: '#e6e0c8',
      wordWrap: { width: GAME_W - 250, useAdvancedWrap: true }, lineSpacing: 8,
    });
    const narrT = this.add.text(GAME_W / 2, GAME_H / 2 - 60, '', {
      fontFamily: FONT, fontSize: '25px', color: '#cfc8ae', align: 'center',
      wordWrap: { width: 600, useAdvancedWrap: true }, lineSpacing: 14, fontStyle: 'italic',
    }).setOrigin(0.5);
    c.add([nameT, textT, narrT]);

    let full = '';
    let shown = 0;
    const showLine = () => {
      const line = lines[i];
      const sp = SPEAKER[line.who] ?? { name: line.who };
      const isNarr = line.who === 'narr';
      panelG.setVisible(!isNarr);
      nameT.setVisible(!isNarr); textT.setVisible(!isNarr);
      narrT.setVisible(isNarr);
      pFrame.clear();
      if (!isNarr && sp.portrait && this.textures.exists(sp.portrait)) {
        portrait.setTexture(sp.portrait).setVisible(true).setDisplaySize(128, 128).setPosition(108, GAME_H - 250);
        pFrame.lineStyle(2, 0x4a5238, 1);
        pFrame.strokeRect(44, GAME_H - 314, 128, 128);
        cornerBrackets(pFrame, 40, GAME_H - 318, 136, 136, 10, 0xe8b33a, 2);
      } else {
        portrait.setVisible(false);
      }
      nameT.setText(sp.name ? `${sp.name}` : '');
      full = line.text;
      shown = 0;
      (isNarr ? narrT : textT).setText('');
      this.typing?.remove();
      this.typing = this.time.addEvent({
        delay: 26, loop: true, callback: () => {
          shown = Math.min(full.length, shown + 1);
          (isNarr ? narrT : textT).setText(full.slice(0, shown));
          if (shown >= full.length) this.typing?.remove();
        },
      });
    };
    showLine();

    const zone = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xffffff, 0.001).setInteractive();
    zone.on('pointerdown', () => {
      if (shown < full.length) {
        shown = full.length;
        this.typing?.remove();
        const line = lines[i];
        (line.who === 'narr' ? narrT : textT).setText(full);
        return;
      }
      i++;
      if (i >= lines.length) { zone.destroy(); c.destroy(); then(); return; }
      showLine();
    });
  }

  // ── 战前选择 ──
  private maybeChoice(): void {
    const story = STORY[this.data_.levelId];
    const choice = story.choice;
    if (!choice) { this.launchBattle(); return; }
    const profile = loadProfile();
    const c = this.add.container(0, 0);
    c.add(this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x050704, 0.8).setInteractive());
    c.add(stencilPanel(this, 50, 320, GAME_W - 100, 560, { alpha: 0.97 }));
    c.add(this.add.text(GAME_W / 2, 370, 'DECISION // 战场抉择', {
      fontFamily: FONT_STENCIL, fontSize: '17px', color: INK.amberTxt,
    }).setOrigin(0.5).setLetterSpacing(3));
    c.add(this.add.text(GAME_W / 2, 430, choice.prompt, {
      fontFamily: FONT, fontSize: '27px', color: INK.stencil, fontStyle: 'bold', align: 'center',
      wordWrap: { width: 540, useAdvancedWrap: true },
    }).setOrigin(0.5));
    const mk = (key: 'a' | 'b', y: number) => {
      const opt = choice[key];
      const panel = this.add.rectangle(GAME_W / 2, y, GAME_W - 160, 130, 0x232a18, 0.96)
        .setStrokeStyle(2, 0x4a5238).setInteractive({ useHandCursor: true });
      const label = this.add.text(GAME_W / 2, y - 32, `${key === 'a' ? 'Ⅰ' : 'Ⅱ'} · ${opt.label}`, {
        fontFamily: FONT, fontSize: '26px', color: INK.amberTxt, fontStyle: 'bold',
      }).setOrigin(0.5);
      const desc = this.add.text(GAME_W / 2, y + 14, opt.desc, {
        fontFamily: FONT, fontSize: '19px', color: INK.stencilDim, align: 'center',
        wordWrap: { width: GAME_W - 220, useAdvancedWrap: true },
      }).setOrigin(0.5, 0);
      c.add(panel); c.add(label); c.add(desc);
      panel.on('pointerover', () => panel.setStrokeStyle(2, 0xe8b33a));
      panel.on('pointerout', () => panel.setStrokeStyle(2, 0x4a5238));
      panel.on('pointerdown', () => {
        profile.choices[choice.id] = key;
        saveProfile(profile);
        this.cameras.main.flash(140, 20, 24, 16);
        c.destroy();
        this.launchBattle();
      });
    };
    mk('a', 560);
    mk('b', 740);
  }

  private launchBattle(): void {
    this.scene.start('Battle', { levelId: this.data_.levelId });
  }

  // ── 战后：对话 → 牺牲 → 结算 ──
  private runPost(): void {
    const story = STORY[this.data_.levelId];
    const post = story.post ?? [];
    const doDeath = () => {
      const death = story.death;
      const profile = loadProfile();
      if (death && !profile.brothersDead.includes(death.id)) {
        this.cameras.main.fadeOut(700, 0, 0, 0);
        this.time.delayedCall(750, () => {
          this.cameras.main.fadeIn(500, 0, 0, 0);
          markDeath(loadProfile(), death.id);
          this.runDialogue(death.scene, () => {
            if (this.data_.levelId === 'c20') this.showMemorial();
            else this.showResults();
          }, true);
        });
      } else if (this.data_.levelId === 'c20') {
        this.showMemorial();
      } else {
        this.showResults();
      }
    };
    if (post.length) this.runDialogue(post, doDeath);
    else doDeath();
  }

  private showResults(): void {
    const c = this.add.container(0, 0);
    c.add(this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x050704, 0.85).setInteractive());
    const lv = LEVELS.find((l) => l.id === this.data_.levelId)!;
    c.add(this.add.text(GAME_W / 2, 268, `${lv.subtitle} // HQ ${Math.ceil(this.data_.hqLeft ?? 0)}/${lv.hqHp}`, {
      fontFamily: FONT_STENCIL, fontSize: '17px', color: INK.stencilDim,
    }).setOrigin(0.5).setLetterSpacing(2));
    c.add(stamp(this, GAME_W / 2, 380, '防线守住', { color: INK.redTxt, angle: -7, slam: true, fontSize: 72 }));
    const newCards = this.data_.newCards ?? [];
    if (newCards.length) {
      c.add(this.add.text(GAME_W / 2, 500, '― 新装备到货 ―', {
        fontFamily: FONT, fontSize: '24px', color: INK.amberTxt, fontStyle: 'bold',
      }).setOrigin(0.5));
      newCards.forEach((id, i) => {
        const v = makeCard(this, CARDS[id], 0.9);
        v.setPosition(GAME_W / 2 + (i - (newCards.length - 1) / 2) * 160, 650);
        c.add(v);
        this.tweens.add({ targets: v, scale: { from: 0, to: 0.9 }, duration: 350, delay: 450 + i * 150, ease: 'Back.Out' });
      });
    }
    c.add(stencilButton(this, GAME_W / 2, 850, 340, 80, '返回战役地图', () => this.scene.start('Menu'), { fontSize: 28 }));
    addAtmosphere(this, 2000, 0.35);
  }

  /** 终章：滚动名单 */
  private showMemorial(): void {
    const profile = loadProfile();
    profile.finished = true;
    saveProfile(profile);
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x000000, 1);
    if (this.textures.exists('st_wheat')) {
      const bg = this.add.image(GAME_W / 2, 320, 'st_wheat');
      bg.setDisplaySize(GAME_W, GAME_W * 9 / 16).setAlpha(0);
      this.tweens.add({ targets: bg, alpha: 0.55, duration: 2000 });
    }
    const c = this.add.container(0, GAME_H);
    c.add(this.add.text(GAME_W / 2, 0, '他们没有别的地方可去', {
      fontFamily: FONT, fontSize: '34px', color: '#cfc8ae', fontStyle: 'bold',
    }).setOrigin(0.5));
    MEMORIAL.forEach((m, i) => {
      c.add(this.add.text(GAME_W / 2, 110 + i * 130, m.name, {
        fontFamily: FONT, fontSize: '28px', color: INK.stencil, fontStyle: 'bold',
      }).setOrigin(0.5));
      c.add(this.add.text(GAME_W / 2, 148 + i * 130, m.line, {
        fontFamily: FONT, fontSize: '19px', color: INK.stencilDim,
      }).setOrigin(0.5));
    });
    const endY = 110 + MEMORIAL.length * 130 + 120;
    c.add(this.add.text(GAME_W / 2, endY, '钢 铁 防 线', {
      fontFamily: FONT, fontSize: '52px', color: INK.amberTxt, fontStyle: 'bold',
    }).setOrigin(0.5).setLetterSpacing(10));
    c.add(this.add.text(GAME_W / 2, endY + 70, 'FRONTLINE · 2022 – 2025', {
      fontFamily: FONT_STENCIL, fontSize: '18px', color: INK.stencilDim,
    }).setOrigin(0.5).setLetterSpacing(3));
    this.tweens.add({
      targets: c, y: GAME_H - endY - 260, duration: 26000, ease: 'Linear',
      onComplete: () => {
        const btn = stencilButton(this, GAME_W / 2, GAME_H - 110, 320, 76, '回到最初', () => this.scene.start('Menu'), { fontSize: 26 });
        btn.setAlpha(0);
        this.tweens.add({ targets: btn, alpha: 1, duration: 800 });
      },
    });
    // allow skip roll by holding tap
    const zone = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xffffff, 0.001).setInteractive();
    zone.on('pointerdown', () => this.tweens.getTweensOf(c).forEach((t) => t.timeScale = 6));
    zone.on('pointerup', () => this.tweens.getTweensOf(c).forEach((t) => t.timeScale = 1));
    addAtmosphere(this, 2000, 0.4);
  }

  private addSkip(): void {
    const skip = this.add.text(GAME_W - 30, 34, '跳过 ▸▸', {
      fontFamily: FONT_STENCIL, fontSize: '18px', color: INK.stencilDim,
    }).setOrigin(1, 0.5).setInteractive({ useHandCursor: true }).setDepth(3000);
    skip.on('pointerdown', () => {
      this.typing?.remove();
      if (this.data_.mode === 'pre') this.maybeChoiceDirect();
    });
  }

  /** 跳过剧情但保留选择环节 */
  private maybeChoiceDirect(): void {
    [...this.children.list].forEach((o) => {
      const d = (o as unknown as { depth?: number }).depth ?? 0;
      if (d < 3000) o.destroy();
    });
    this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0x0a0c08);
    this.maybeChoice();
  }
}
