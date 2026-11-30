// EMBERFALL tuning: every number the survival loop runs on lives here.
// One full day-night cycle is DAY_SECONDS long; the clock runs 0..1 across it.
export const VIEW_W = 1280;
export const VIEW_H = 800;
export const WORLD_W = 2600;
export const WORLD_H = 1700;

export const DAY_SECONDS = 150;
// Clock fractions: day, dusk, night, dawn.
export const PHASES = { day: [0.0, 0.5], dusk: [0.5, 0.62], night: [0.62, 0.95], dawn: [0.95, 1.0] };

export const PLAYER_SPEED = 215;
export const PLAYER_RADIUS = 20;
export const GATHER_RANGE = 78;

export const HUNGER_DRAIN_PER_SEC = 0.34;
export const HEALTH_DRAIN_AT_ZERO_HUNGER = 2.2;
export const CAMPFIRE_REGEN_PER_SEC = 1.6;
export const BERRY_HUNGER = 26;
export const MEAT_HUNGER = 45;

export const AXE_CHOP_TIME = 0.55;
export const HAND_CHOP_TIME = 1.05;
export const ROCK_MINE_TIME = 1.15;
export const BUSH_PICK_TIME = 0.6;

export const WOLF_SPEED = 178;
export const WOLF_HP = 30;
export const WOLF_BITE = 8;
export const WOLF_BITE_COOLDOWN = 1.1;
export const AXE_DAMAGE = 15;
export const FIST_DAMAGE = 5;
export const ATTACK_RANGE = 62;
export const ATTACK_ARC = 1.9;

export const CAMPFIRE_LIGHT = 210;
export const TORCH_LIGHT = 130;
export const PLAYER_LIGHT = 55;

export const RECIPES = {
  campfire: { name: 'Campfire', key: '1', cost: { wood: 5, stone: 3 }, blurb: 'light + warmth: wolves keep their distance' },
  wall: { name: 'Log Wall', key: '2', cost: { wood: 4 }, blurb: 'blocks wolves; they chew through it slowly' },
  torch: { name: 'Torch', key: '3', cost: { wood: 2, stone: 1 }, blurb: 'a small pool of light wherever you plant it' },
  axe: { name: 'Stone Axe', key: '4', cost: { wood: 3, stone: 2 }, blurb: 'chop twice as fast, fight back properly' },
};

export const PALETTE = {
  grassDay: '#4d7a3a',
  grassDusk: '#5d6b3f',
  grassNight: '#1d2f22',
  grassDawn: '#6b7a44',
  pineDark: '#1e4d2a',
  pineMid: '#2c6b35',
  pineLight: '#3f8a44',
  trunk: '#5a3d24',
  rock: '#8a8d94',
  rockDark: '#5f6268',
  berry: '#c0392b',
  ember: '#ff9a2a',
  flame: '#ffc23d',
  hudWood: '#8a5a2b',
  hudPanel: 'rgba(20, 26, 18, 0.82)',
  hudBorder: '#c9a86a',
  hudText: '#f2e8cf',
  hudDanger: '#ff5a4a',
};
