// threat.js — the wolves. They spawn at the forest edge after dusk,
// stalk the survivor, and keep their distance from firelight. A wall in
// their path gets chewed; at dawn they slink back into the dark.
import { WOLF_SPEED, WOLF_HP, WOLF_BITE, WOLF_BITE_COOLDOWN, CAMPFIRE_LIGHT } from './config.js';
import { nearestLight } from './craft.js';

export function spawnWolves(G, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 700 + Math.random() * 260;
    const x = G.player.x + Math.cos(a) * r;
    const y = G.player.y + Math.sin(a) * r * 0.8;
    G.wolves.push({
      x: Math.max(60, Math.min(2540, x)), y: Math.max(60, Math.min(1640, y)),
      hp: WOLF_HP, maxHp: WOLF_HP, state: 'stalk', attackCd: 0, hurtT: 0,
      dir: 1, lungeT: 0, howlT: 0,
    });
  }
}

function wallBetween(G, x, y, tx, ty) {
  for (const b of G.builds) {
    if (b.kind !== 'wall') continue;
    const d = Math.hypot(b.x - x, b.y - y);
    if (d < 70 && Math.hypot(b.x - tx, b.y - ty) < Math.hypot(x - tx, y - ty)) return b;
  }
  return null;
}

export function updateWolves(G, dt) {
  const p = G.player;
  for (const w of G.wolves) {
    w.attackCd = Math.max(0, w.attackCd - dt);
    w.hurtT = Math.max(0, w.hurtT - dt);
    w.lungeT = Math.max(0, w.lungeT - dt);
    if (w.hp <= 0) continue;

    const distP = Math.hypot(p.x - w.x, p.y - w.y);
    const lightHere = nearestLight(G, w.x, w.y);
    const inFire = lightHere > 0;

    // Dawn breaks the hunt: wolves retreat off-screen.
    if (G.phase === 'dawn' || G.phase === 'day') {
      w.state = 'flee';
      const dx = w.x - p.x, dy = w.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      w.x += (dx / d) * WOLF_SPEED * 1.25 * dt;
      w.y += (dy / d) * WOLF_SPEED * 1.25 * dt;
      w.dir = dx >= 0 ? 1 : -1;
      continue;
    }

    if (w.state === 'stalk') {
      // Circle just outside the firelight, looking for an opening.
      if (inFire) {
        const dx = w.x - p.x, dy = w.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        w.x += (dx / d) * WOLF_SPEED * 0.7 * dt;
        w.y += (dy / d) * WOLF_SPEED * 0.7 * dt;
        w.dir = dx >= 0 ? 1 : -1;
      } else if (distP > 240) {
        const dx = p.x - w.x, dy = p.y - w.y;
        const d = Math.hypot(dx, dy) || 1;
        w.x += (dx / d) * WOLF_SPEED * dt;
        w.y += (dy / d) * WOLF_SPEED * dt;
        w.dir = dx >= 0 ? 1 : -1;
      } else if (distP < 130 && !inFire) {
        w.state = 'lunge';
        w.lungeT = 0.55;
        G.audio.growl();
      } else {
        // Pace sideways around the camp, waiting.
        const a = Math.atan2(w.y - p.y, w.x - p.x) + dt * 0.5;
        const r = Math.max(150, distP);
        w.x = p.x + Math.cos(a) * r;
        w.y = p.y + Math.sin(a) * r;
        w.dir = Math.cos(a) >= 0 ? 1 : -1;
      }
      continue;
    }

    if (w.state === 'lunge') {
      const dx = p.x - w.x, dy = p.y - w.y;
      const d = Math.hypot(dx, dy) || 1;
      w.x += (dx / d) * WOLF_SPEED * 2.1 * dt;
      w.y += (dy / d) * WOLF_SPEED * 2.1 * dt;
      w.dir = dx >= 0 ? 1 : -1;
      const wall = wallBetween(G, w.x, w.y, p.x, p.y);
      if (wall && Math.hypot(wall.x - w.x, wall.y - w.y) < 52) {
        wall.hp -= WOLF_BITE * dt * 2;
        G.fx.burst(wall.x, wall.y - 10, 3, '#c9a86a', 60);
        if (wall.hp <= 0) {
          G.builds = G.builds.filter((b) => b !== wall);
          G.fx.float(wall.x, wall.y - 40, 'WALL BROKEN!', '#ff8a7a');
        }
        w.state = 'stalk';
        continue;
      }
      if (distP < 46 && w.attackCd <= 0) {
        w.attackCd = WOLF_BITE_COOLDOWN;
        p.hp -= WOLF_BITE;
        p.hurtT = 0.5;
        G.fx.burst(p.x, p.y - 20, 10, '#ff5a4a', 130);
        G.fx.float(p.x, p.y - 52, `-${WOLF_BITE} HP`, '#ff8a7a');
        G.shake = Math.max(G.shake, 7);
        G.audio.hurt();
        w.state = 'stalk';
        if (p.hp <= 0) { p.hp = 0; G.phase = 'over'; }
      } else if (distP > 320 || w.lungeT <= 0) {
        w.state = 'stalk';
      }
    }
  }
  // Drop the dead; a slain wolf leaves meat behind.
  G.wolves = G.wolves.filter((w) => {
    if (w.hp > 0) return true;
    G.inv.meat += 1;
    G.fx.float(w.x, w.y - 40, '+1 MEAT', '#d97b4f');
    G.fx.burst(w.x, w.y, 14, '#8a8d94', 120);
    G.score.wolvesSlain += 1;
    return false;
  });
}

export function wolvesAlive(G) {
  return G.wolves.filter((w) => w.hp > 0).length;
}
