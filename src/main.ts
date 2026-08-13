import Phaser from 'phaser';
import { GAME_W, GAME_H, COLORS } from './config';
import { BootScene } from './scenes/BootScene';
import { MenuScene } from './scenes/MenuScene';
import { DeckScene } from './scenes/DeckScene';
import { BattleScene } from './scenes/BattleScene';
import { StoryScene } from './scenes/StoryScene';

// load display fonts before boot so Phaser text measures correctly
const boot = () => {
  const game = new Phaser.Game({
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
    scene: [BootScene, MenuScene, DeckScene, StoryScene, BattleScene],
  });
  // 测试钩子：无头浏览器直接跳转场景
  (window as unknown as Record<string, unknown>).__goto = (scene: string, data?: object) => {
    for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
    game.scene.start(scene, data);
  };
  return game;
};

Promise.race([
  Promise.all([
    document.fonts.load('64px "Black Ops One"'),
    document.fonts.load('700 32px "Saira Condensed"'),
  ]),
  new Promise((r) => setTimeout(r, 2500)),
]).then(boot, boot);
