import Phaser from 'phaser';
import { GAME_W, GAME_H, COLORS } from './config';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { DeckScene } from './scenes/DeckScene';
import { BattleScene } from './scenes/BattleScene';

// load display fonts before boot so Phaser text measures correctly
const boot = () => new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: GAME_W,
  height: GAME_H,
  backgroundColor: COLORS.bg,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  render: { antialias: true, roundPixels: false },
  scene: [BootScene, MenuScene, DeckScene, BattleScene],
});

Promise.race([
  Promise.all([
    document.fonts.load('64px "Black Ops One"'),
    document.fonts.load('700 32px "Saira Condensed"'),
  ]),
  new Promise((r) => setTimeout(r, 2500)),
]).then(boot, boot);
