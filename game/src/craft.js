// craft.js — turning the day's gather into the night's defence.
// Campfire, log wall and torch are placed in front of the survivor; the
// stone axe is an instant upgrade. Wood buys safety, stone buys light.
import { RECIPES } from './config.js';
import { hasCost, payCost } from './inventory.js';

export function craftable(inv) {
  return Object.fromEntries(
    Object.entries(RECIPES).map(([k, r]) => [k, hasCost(inv, r.cost)]),
  );
}

// Place the build 64px in front of the player. Returns the build or null.
export function craft(G, kind) {
  const recipe = RECIPES[kind];
  if (!recipe) return null;
  if (!payCost(G.inv, recipe.cost)) {
    G.fx.float(G.player.x, G.player.y - 52, 'NOT ENOUGH ' + Object.keys(recipe.cost).join(' / ').toUpperCase(), '#ff8a7a');
    G.audio.deny();
    return null;
  }
  const p = G.player;
  if (kind === 'axe') {
    p.axe = true;
    G.fx.float(p.x, p.y - 56, 'STONE AXE CRAFTED', '#ffd97a');
    G.audio.craft();
    G.score.crafted += 1;
    return { kind: 'axe' };
  }
  const bx = p.x + p.faceX * 64;
  const by = p.y + p.faceY * 64;
  const build = { kind, x: bx, y: by, hp: kind === 'wall' ? 40 : 9999, maxHp: kind === 'wall' ? 40 : 9999, lit: true, flicker: Math.random() * 6 };
  G.builds.push(build);
  G.fx.burst(bx, by, 12, '#e8b25a', 110);
  G.fx.float(bx, by - 44, recipe.name.toUpperCase() + ' BUILT', '#ffd97a');
  G.audio.craft();
  G.score.crafted += 1;
  return build;
}

export function campfireOf(G) {
  return G.builds.find((b) => b.kind === 'campfire');
}

export function nearestLight(G, x, y) {
  let best = 0;
  for (const b of G.builds) {
    if (b.kind === 'campfire') best = Math.max(best, 210 - Math.hypot(b.x - x, b.y - y));
    if (b.kind === 'torch') best = Math.max(best, 130 - Math.hypot(b.x - x, b.y - y));
  }
  return best;
}
