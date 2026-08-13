export const GAME_W = 720;
export const GAME_H = 1280;
export const CELL = 80;
export const COLS = 9;
export const ROWS = 12;
export const FIELD_H = ROWS * CELL; // 960, hand area below

export const HAND_SIZE = 4;
export const DECK_SIZE = 8;
export const SUPPLY_REGEN = 2.6; // per second
export const SUPPLY_MAX = 200;
export const PREP_SECONDS = 20;
export const BREAK_SECONDS = 18;

export const COLORS = {
  bg: 0x0b0e0a,
  panel: 0x151a12,
  panelLight: 0x232b1d,
  accent: 0xd6b74a,
  accentDim: 0x8a7a37,
  danger: 0xc0392b,
  ok: 0x7fb069,
  text: '#e8e4d0',
  textDim: '#9aa08a',
  supply: 0xe8c161,
};

export const FONT = '"Saira Condensed", system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
/** 军用模板字：拉丁/数字走 Black Ops One，中文回落到系统黑体 */
export const FONT_STENCIL = '"Black Ops One", "PingFang SC", "Microsoft YaHei", sans-serif';
