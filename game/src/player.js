// player.js — the survivor: a hooded forager with an axe to earn.
// Moves with WASD/arrows, gathers with E, crafts with 1-4, attacks with
// Space, eats with F. Hunger drains; at zero, health drains instead.
import { PLAYER_SPEED, PLAYER_RADIUS, GATHER_RANGE, HUNGER_DRAIN_PER_SEC, HEALTH_DRAIN_AT_ZERO_HUNGER, CAMPFIRE_REGEN_PER_SEC, ATTACK_RANGE, ATTACK_ARC, AXE_DAMAGE, FIST_DAMAGE, WORLD_W, WORLD_H } from './config.js';
import { nearestNode } from './world.js';
import { updateGather } from './gather.js';
import { craft, campfireOf } from './craft.js';
import { eatSomething } from './inventory.js';

export function createPlayer(x, y) {
  return {
    x, y, hp: 100, hunger: 100, face: 1, faceX: 1, faceY: 0,
    axe: false, swing: 0, swingT: 0, hurtT: 0, moving: false,
    gatherT: 0, gatherTarget: null, gatherProgress: 0,
    walkPh: 0,
  };
}

function collideBuilds(G, nx, ny) {
  for (const b of G.builds) {
    if (b.kind === 'wall') {
      if (Math.abs(b.x - nx) < 34 && Math.abs(b.y - ny) < 34) return true;
    }
  }
  return false;
}

export function updatePlayer(G, dt) {
  const p = G.player;
  const k = G.keys;
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.swingT = Math.max(0, p.swingT - dt);
  if (p.swingT <= 0) p.swing = 0;

  let dx = (k['arrowright'] || k['d'] ? 1 : 0) - (k['arrowleft'] || k['a'] ? 1 : 0);
  let dy = (k['arrowdown'] || k['s'] ? 1 : 0) - (k['arrowup'] || k['w'] ? 1 : 0);
  const len = Math.hypot(dx, dy);
  p.moving = len > 0;
  if (len > 0) {
    dx /= len; dy /= len;
    p.faceX = dx; p.faceY = dy;
    p.face = dx !== 0 ? Math.sign(dx) : p.face;
    p.walkPh += dt * 11;
    const nx = p.x + dx * PLAYER_SPEED * dt;
    const ny = p.y + dy * PLAYER_SPEED * dt;
    if (!collideBuilds(G, nx, p.y)) p.x = Math.max(30, Math.min(WORLD_W - 30, nx));
    if (!collideBuilds(G, p.x, ny)) p.y = Math.max(30, Math.min(WORLD_H - 30, ny));
  }

  // Gathering: hold E near a node.
  const node = nearestNode(G.world, p.x, p.y, GATHER_RANGE);
  p.gatherTarget = node;
  if (k['e'] && node) {
    p.faceX = (node.x - p.x) / (Math.hypot(node.x - p.x, node.y - p.y) || 1);
    p.faceY = (node.y - p.y) / (Math.hypot(node.x - p.x, node.y - p.y) || 1);
    updateGather(G, dt);
  } else {
    p.gatherT = 0; p.gatherProgress = 0;
  }

  // Crafting on key press (edge-triggered in main via pressedKeys).
  for (const key of G.pressed) {
    if (key === '1') craft(G, 'campfire');
    if (key === '2') craft(G, 'wall');
    if (key === '3') craft(G, 'torch');
    if (key === '4') craft(G, 'axe');
    if (key === 'f') {
      const ate = eatSomething(G.inv);
      if (ate) {
        p.hunger = Math.min(100, p.hunger + ate.hunger);
        G.fx.float(p.x, p.y - 52, ate.key === 'food' ? '+26 HUNGER' : '+45 HUNGER', '#8aff9a');
        G.audio.eat();
      } else {
        G.fx.float(p.x, p.y - 52, 'NOTHING TO EAT', '#ff8a7a');
      }
    }
  }

  // Attack with Space: a swing in the facing direction.
  if (G.pressed.has(' ') && p.swingT <= 0) {
    p.swing = 1; p.swingT = 0.32;
    G.audio.swing();
    let hitAny = false;
    for (const w of G.wolves) {
      if (w.hp <= 0) continue;
      const d = Math.hypot(w.x - p.x, w.y - p.y);
      if (d > ATTACK_RANGE + 26) continue;
      const ang = Math.atan2(w.y - p.y, w.x - p.x);
      const faceAng = Math.atan2(p.faceY, p.faceX);
      let diff = Math.abs(ang - faceAng);
      if (diff > Math.PI) diff = Math.PI * 2 - diff;
      if (diff > ATTACK_ARC) continue;
      w.hp -= p.axe ? AXE_DAMAGE : FIST_DAMAGE;
      w.hurtT = 0.35;
      w.x += Math.cos(ang) * 26; w.y += Math.sin(ang) * 26;
      G.fx.burst(w.x, w.y - 14, 8, '#ff5a4a', 120);
      G.fx.float(w.x, w.y - 44, `-${p.axe ? AXE_DAMAGE : FIST_DAMAGE}`, '#ffb0a0');
      G.shake = Math.max(G.shake, 4);
      hitAny = true;
    }
    if (hitAny) G.audio.hit();
  }

  // Hunger and health.
  p.hunger = Math.max(0, p.hunger - HUNGER_DRAIN_PER_SEC * dt);
  if (p.hunger <= 0) {
    p.hp -= HEALTH_DRAIN_AT_ZERO_HUNGER * dt;
    if (Math.random() < dt * 0.5) G.fx.float(p.x, p.y - 52, 'STARVING…', '#ff8a7a');
    if (p.hp <= 0) { p.hp = 0; G.phase = 'over'; }
  }
  // A campfire's warmth slowly mends the survivor.
  const fire = campfireOf(G);
  if (fire && Math.hypot(fire.x - p.x, fire.y - p.y) < 190 && p.hp > 0 && p.hp < 100) {
    p.hp = Math.min(100, p.hp + CAMPFIRE_REGEN_PER_SEC * dt);
  }
}
