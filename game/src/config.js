// Ember Clash — shared tuning: arena size, round rules, fighter stats and move data.
// Every number the combat and render code uses lives here, so a balance tweak is one edit.
export const ARENA = {
  width: 1280,
  height: 720,
  floorY: 612,
  leftWall: 70,
  rightWall: 1210,
};

export const ROUND_TIME = 60; // seconds on the round clock
export const MAX_HEALTH = 100;
export const ROUNDS_TO_WIN = 2; // first to 2 round wins takes the match
export const GRAVITY = 0.9;
export const WALK_SPEED = 5.2;

// One move entry: damage, reach in pixels, and its frame timings at 60 fps.
// Light is fast and short, heavy is slow and long, special is the signature move.
export const FIGHTERS = {
  kira: {
    id: 'kira',
    name: 'KIRA',
    title: 'the Ember Blade',
    color: '#ff5a2a', // bright ember orange
    dark: '#8f1d00',
    accent: '#ffc23d',
    width: 66,
    height: 190,
    speed: 5.4,
    jumpPower: 16,
    weight: 1.0,
    moves: {
      light: { label: 'Ember Jab', damage: 5, reach: 82, startup: 5, active: 4, recovery: 9, hitstop: 4, push: 5 },
      heavy: { label: 'Flame Arc', damage: 11, reach: 122, startup: 13, active: 5, recovery: 19, hitstop: 7, push: 10 },
      special: { label: 'Ember Dash Slash', damage: 15, reach: 168, startup: 15, active: 6, recovery: 25, hitstop: 9, push: 13, lunge: 10 },
    },
  },
  boru: {
    id: 'boru',
    name: 'BORU',
    title: 'the Stone Fist',
    color: '#3f8cff', // cold steel blue
    dark: '#123a75',
    accent: '#9fd0ff',
    width: 94,
    height: 206,
    speed: 4.1,
    jumpPower: 14,
    weight: 1.35,
    moves: {
      light: { label: 'Stone Jab', damage: 6, reach: 88, startup: 7, active: 4, recovery: 11, hitstop: 4, push: 4 },
      heavy: { label: 'Boulder Swing', damage: 13, reach: 128, startup: 17, active: 6, recovery: 24, hitstop: 8, push: 11 },
      special: { label: 'Quake Slam', damage: 16, reach: 150, startup: 20, active: 7, recovery: 30, hitstop: 10, push: 14, slam: true },
    },
  },
};

// Keyboard layout shown on the title screen and in the pause help.
export const CONTROLS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG', special: 'KeyH' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'Comma', heavy: 'Period', special: 'Slash' },
};
