// world.js — the pine-forest clearing: terrain, trees, rocks, berry bushes.
// Everything is placed by a seeded RNG so a ?seed= URL replays the same forest.
import { WORLD_W, WORLD_H } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const world = { trees: [], rocks: [], bushes: [], tufts: [], flowers: [], stumps: [] };
  const cx = WORLD_W / 2, cy = WORLD_H / 2;

  const farFromCenter = (x, y, r) => Math.hypot(x - cx, y - cy) > r;

  // A ring of dense pines hems the clearing in; scattered pines inside it.
  for (let i = 0; i < 150; i++) {
    const edge = rng();
    let x, y;
    if (edge < 0.55) {
      const a = rng() * Math.PI * 2;
      const r = 640 + rng() * 420;
      x = cx + Math.cos(a) * r * 1.15;
      y = cy + Math.sin(a) * r * 0.85;
    } else {
      x = 80 + rng() * (WORLD_W - 160);
      y = 80 + rng() * (WORLD_H - 160);
    }
    if (!farFromCenter(x, y, 190) && edge >= 0.55) continue;
    x = Math.max(40, Math.min(WORLD_W - 40, x));
    y = Math.max(40, Math.min(WORLD_H - 40, y));
    world.trees.push({
      x, y, hp: 3, maxHp: 3, size: 0.8 + rng() * 0.55,
      sway: rng() * Math.PI * 2, shake: 0, kind: 'pine',
    });
  }
  for (let i = 0; i < 26; i++) {
    const x = 90 + rng() * (WORLD_W - 180);
    const y = 90 + rng() * (WORLD_H - 180);
    if (!farFromCenter(x, y, 230)) continue;
    world.rocks.push({ x, y, hp: 3, maxHp: 3, size: 0.7 + rng() * 0.6, shake: 0, kind: 'rock' });
  }
  for (let i = 0; i < 22; i++) {
    const x = 90 + rng() * (WORLD_W - 180);
    const y = 90 + rng() * (WORLD_H - 180);
    if (!farFromCenter(x, y, 210)) continue;
    world.bushes.push({ x, y, hp: 2, maxHp: 2, size: 0.8 + rng() * 0.4, shake: 0, kind: 'bush', regrow: 0 });
  }
  for (let i = 0; i < 260; i++) {
    world.tufts.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, s: 0.6 + rng() * 0.9, ph: rng() * 6.28 });
  }
  for (let i = 0; i < 60; i++) {
    world.flowers.push({ x: rng() * WORLD_W, y: rng() * WORLD_H, c: rng() < 0.5 ? '#e8c85a' : '#d97b9e' });
  }
  return world;
}

// Nearest harvestable node of any kind within range of (x, y).
export function nearestNode(world, x, y, range) {
  let best = null; let bestD = range;
  const consider = (n) => {
    if (n.hp <= 0) return;
    const d = Math.hypot(n.x - x, n.y - y);
    if (d < bestD) { bestD = d; best = n; }
  };
  world.trees.forEach(consider);
  world.rocks.forEach(consider);
  world.bushes.forEach(consider);
  return best;
}

// Berry bushes grow their berries back at dawn.
export function regrowBushes(world) {
  for (const b of world.bushes) {
    if (b.hp <= 0) { b.hp = b.maxHp; b.regrow = 0; }
  }
}
