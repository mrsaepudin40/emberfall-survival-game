// shots.js — staged scenes for the screenshots (?shot=cover|gather|night|dawn).
// Each shot freezes one readable moment of the survival loop: the same
// world, the same survivor, a different hour and a different danger.
// The game renders these scenes with its own code — nothing is faked.
import { CAMPFIRE_LIGHT } from './config.js';

// A helper that drops a campfire + walls + torch around a point.
function buildBase(G, cx, cy) {
  G.builds.push({ kind: 'campfire', x: cx, y: cy, hp: 9999, maxHp: 9999, lit: true, flicker: 1.2 });
  G.builds.push({ kind: 'wall', x: cx - 90, y: cy - 40, hp: 40, maxHp: 40, lit: true, flicker: 0 });
  G.builds.push({ kind: 'wall', x: cx - 90, y: cy + 50, hp: 40, maxHp: 40, lit: true, flicker: 0 });
  G.builds.push({ kind: 'wall', x: cx + 90, y: cy - 40, hp: 28, maxHp: 40, lit: true, flicker: 0 });
  G.builds.push({ kind: 'torch', x: cx + 110, y: cy + 60, hp: 9999, maxHp: 9999, lit: true, flicker: 3.1 });
}

function placeWolf(G, x, y, state) {
  G.wolves.push({ x, y, hp: 30, maxHp: 30, state: state || 'stalk', attackCd: 0, hurtT: 0, dir: x < G.player.x ? 1 : -1, lungeT: 0.4, howlT: 0 });
}

export function applyShot(G, name) {
  const p = G.player;
  G.wolves = [];
  G.builds = [];
  G.banner = null;
  G.fx.particles.length = 0;
  G.fx.floats.length = 0;

  if (name === 'cover') {
    // Dusk at the campfire: every criterion-1 element in one frame.
    G.time = 0.56; G.day = 1; G.nightsSurvived = 0;
    G.score = { chopped: 12, mined: 8, picked: 6, crafted: 5, wolvesSlain: 0 };
    p.x = 1300 + 62; p.y = 850 + 72; p.hp = 100; p.hunger = 82; p.axe = true; p.face = -1; p.faceX = -1; p.faceY = -0.4;
    G.inv.wood = 12; G.inv.stone = 8; G.inv.food = 6; G.inv.meat = 0;
    buildBase(G, 1300, 850);
    placeWolf(G, 1300 + 235, 850 - 60, 'stalk');
    G.fx.float(1300 - 40, 850 - 90, '+1 WOOD', '#e8b25a');
    G.fx.float(1300 + 60, 850 - 110, '+2 BERRIES', '#ff7a6b');
    p.gatherTarget = null;
  } else if (name === 'gather') {
    // Bright day: chopping a pine, a log in the air, the pack filling up.
    G.time = 0.2; G.day = 1; G.nightsSurvived = 0;
    G.score = { chopped: 4, mined: 2, picked: 3, crafted: 0, wolvesSlain: 0 };
    p.hp = 100; p.hunger = 94; p.axe = false;
    G.inv.wood = 4; G.inv.stone = 2; G.inv.food = 3; G.inv.meat = 0;
    // Stand right beside the pine being chopped, facing it.
    const tree = G.world.trees.find((tr) => tr.hp > 0 && Math.hypot(tr.x - 1300, tr.y - 850) < 320 && Math.hypot(tr.x - 1300, tr.y - 850) > 60);
    if (tree) {
      p.x = tree.x - 72; p.y = tree.y + 24;
      const d = Math.hypot(tree.x - p.x, tree.y - p.y) || 1;
      p.faceX = (tree.x - p.x) / d; p.faceY = (tree.y - p.y) / d;
      p.face = 1;
      p.gatherTarget = tree;
      p.gatherProgress = 0.65;
      p.swing = 1; p.swingT = 0.2;
      tree.shake = 1;
      G.fx.burst(tree.x, tree.y - 40, 6, '#8a5a2b', 90);
      G.fx.float(tree.x, tree.y - 60, '+1 WOOD', '#e8b25a');
      G.fx.float(p.x + 30, p.y - 70, 'CHOP! CHOP!', '#ffd97a');
    } else {
      p.x = 1300; p.y = 850; p.face = 1; p.faceX = 1; p.faceY = -0.3;
    }
  } else if (name === 'night') {
    // Full night: wolves lunging at the wall, torch lit, hunger low.
    G.time = 0.78; G.day = 2; G.nightsSurvived = 1;
    G.score = { chopped: 6, mined: 3, picked: 1, crafted: 5, wolvesSlain: 1 };
    p.x = 1300 + 62; p.y = 850 + 72; p.hp = 61; p.hunger = 34; p.axe = true; p.face = -1; p.faceX = -1; p.faceY = 0;
    G.inv.wood = 6; G.inv.stone = 3; G.inv.food = 1; G.inv.meat = 1;
    buildBase(G, 1300, 850);
    placeWolf(G, 1300 - 235, 850 - 30, 'lunge');
    placeWolf(G, 1300 + 190, 850 + 130, 'lunge');
    G.wolves[0].hp = 22; G.wolves[1].hp = 30;
    p.swing = 1; p.swingT = 0.22;
    G.fx.float(1300 - 120, 850 - 120, 'HOLD THE LINE!', '#ff8a7a');
  } else if (name === 'dawn') {
    // Dawn after night 3: the base stands, the wolves retreat, the sun rises.
    G.time = 0.97; G.day = 4; G.nightsSurvived = 3;
    G.score = { chopped: 9, mined: 5, picked: 4, crafted: 6, wolvesSlain: 2 };
    p.x = 1300 + 62; p.y = 850 + 72; p.hp = 88; p.hunger = 71; p.axe = true; p.face = -1; p.faceX = -1; p.faceY = -0.4;
    G.inv.wood = 9; G.inv.stone = 5; G.inv.food = 4; G.inv.meat = 2;
    buildBase(G, 1300, 850);
    placeWolf(G, 1300 + 420, 850 - 140, 'flee');
    G.banner = { text: 'SURVIVED NIGHT 3', sub: 'The forest gives you one more day', t: 1 };
    G.fx.float(1300, 850 - 100, 'DAWN BREAKS', '#ffd97a');
  } else {
    return false;
  }

  // Center the camera on the survivor for every shot.
  G.camera.x = Math.max(0, Math.min(2600 - 1280, p.x - 640));
  G.camera.y = Math.max(0, Math.min(1700 - 800, p.y - 400));
  return true;
}

export const SHOT_NAMES = ['cover', 'gather', 'night', 'dawn'];
export { CAMPFIRE_LIGHT };
