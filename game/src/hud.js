// hud.js — health, hunger, the day clock, the inventory row and the
// craft menu, all carved in the same wood-and-ember art as the world.
import { VIEW_W, VIEW_H, RECIPES } from './config.js';
import { SLOT_DEFS } from './inventory.js';
import { clockLabel, orbAt } from './daynight.js';
import { craftable } from './craft.js';

function bar(ctx, x, y, w, h, frac, fill, label, text) {
  ctx.fillStyle = 'rgba(8,12,8,0.85)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#2a2118';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#f2e8cf';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y - 6);
  ctx.textAlign = 'right';
  ctx.fillText(text, x + w, y + h - 4);
}

export function drawHud(ctx, G) {
  const p = G.player;
  // Top-left: health + hunger.
  bar(ctx, 18, 34, 230, 16, p.hp / 100, p.hp > 30 ? '#5ec95e' : '#ff5a4a', '❤ HEALTH', `${Math.ceil(p.hp)}`);
  bar(ctx, 18, 74, 230, 16, p.hunger / 100, p.hunger > 25 ? '#ffb347' : '#ff5a4a', '🍖 HUNGER', `${Math.ceil(p.hunger)}`);

  // Top-center: the day clock — sun/moon on an arc + day label.
  const clock = clockLabel(G.time, G.day);
  const orb = orbAt(G.time);
  ctx.fillStyle = 'rgba(20,26,18,0.82)';
  ctx.beginPath();
  ctx.roundRect(VIEW_W / 2 - 150, 8, 300, 72, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9a86a';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f2e8cf';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(clock.label, VIEW_W / 2, 26);
  ctx.strokeStyle = '#8a6f3f';
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 54, 15, Math.PI, 0);
  ctx.stroke();
  const ox = VIEW_W / 2 - 15 + orb.u * 30;
  const oy = 54 - Math.sin(orb.u * Math.PI) * 15;
  ctx.fillStyle = orb.kind === 'sun' ? '#ffd94d' : '#dfe8ff';
  ctx.beginPath();
  ctx.arc(ox, oy, 7, 0, Math.PI * 2);
  ctx.fill();
  if (orb.kind === 'moon') {
    ctx.fillStyle = '#8a94b8';
    ctx.beginPath(); ctx.arc(ox - 2, oy - 1, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ox + 2, oy + 2, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#c9a86a';
  ctx.fillText(`${clock.hour}  ·  NIGHTS SURVIVED: ${G.nightsSurvived}`, VIEW_W / 2, 74);

  // Top-right: wolves + score.
  ctx.textAlign = 'right';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#f2e8cf';
  const wolves = G.wolves.filter((w) => w.hp > 0).length;
  ctx.fillText(wolves > 0 ? `🐺 WOLVES NEAR: ${wolves}` : '🐺 NO WOLVES NEAR', VIEW_W - 18, 30);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#c9a86a';
  ctx.fillText(`🪵 ${G.score.chopped}  🪨 ${G.score.mined}  🫐 ${G.score.picked}  🔨 ${G.score.crafted}`, VIEW_W - 18, 50);

  // Bottom: inventory row + craft menu.
  const can = craftable(G.inv);
  const slotW = 86, slotH = 52, gap = 8;
  const totalW = SLOT_DEFS.length * slotW + (SLOT_DEFS.length - 1) * gap;
  let sx = (VIEW_W - totalW) / 2;
  const sy = VIEW_H - slotH - 14;
  SLOT_DEFS.forEach((def) => {
    ctx.fillStyle = 'rgba(20,26,18,0.82)';
    ctx.beginPath();
    ctx.roundRect(sx, sy, slotW, slotH, 8);
    ctx.fill();
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '20px system-ui, sans-serif';
    ctx.fillText(def.icon, sx + slotW / 2, sy + 26);
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = '#f2e8cf';
    ctx.fillText(String(G.inv[def.key] || 0), sx + slotW / 2, sy + 46);
    ctx.font = '10px system-ui, sans-serif';
    ctx.fillStyle = '#c9a86a';
    ctx.fillText(def.name.toUpperCase(), sx + slotW / 2, sy + 12);
    sx += slotW + gap;
  });

  // Craft menu, bottom-left: one clean line per recipe.
  let cy = VIEW_H - 14;
  const entries = Object.entries(RECIPES);
  for (let i = entries.length - 1; i >= 0; i--) {
    const [kind, r] = entries[i];
    const cost = Object.entries(r.cost).map(([k, v]) => `${v} ${k}`).join(' + ');
    cy -= 22;
    ctx.textAlign = 'left';
    ctx.font = `bold 13px system-ui, sans-serif`;
    ctx.fillStyle = can[kind] ? '#ffd97a' : '#7a6f5a';
    ctx.fillText(`[${r.key}] ${r.name} — ${cost}`, 18, cy);
  }
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillStyle = '#f2e8cf';
  ctx.fillText('CRAFT:', 18, cy - 20);

  // Controls hint, bottom-right.
  ctx.textAlign = 'right';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#d8cba8';
  ctx.fillText('WASD move · E gather · SPACE attack · F eat · 1-4 craft · P pause · M mute', VIEW_W - 18, VIEW_H - 76);

  // Banner (e.g. SURVIVED NIGHT 3).
  if (G.banner && G.banner.t > 0) {
    ctx.globalAlpha = Math.min(1, G.banner.t);
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.lineWidth = 8;
    ctx.strokeStyle = 'rgba(10,14,10,0.9)';
    ctx.strokeText(G.banner.text, VIEW_W / 2, 220);
    ctx.fillStyle = '#ffd97a';
    ctx.fillText(G.banner.text, VIEW_W / 2, 220);
    if (G.banner.sub) {
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.strokeText(G.banner.sub, VIEW_W / 2, 252);
      ctx.fillStyle = '#f2e8cf';
      ctx.fillText(G.banner.sub, VIEW_W / 2, 252);
    }
    ctx.globalAlpha = 1;
  }

  // Gather progress ring over the node being worked.
  const p2 = G.player;
  if (p2.gatherTarget && p2.gatherProgress > 0) {
    const n = p2.gatherTarget;
    const sx2 = n.x - G.camera.x, sy2 = n.y - G.camera.y;
    ctx.strokeStyle = 'rgba(10,14,10,0.8)';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(sx2, sy2 - 52, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd97a';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(sx2, sy2 - 52, 14, -Math.PI / 2, -Math.PI / 2 + p2.gatherProgress * Math.PI * 2); ctx.stroke();
  }
}

export function drawTitle(ctx, G) {
  ctx.fillStyle = 'rgba(6,10,8,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(10,14,10,0.95)';
  ctx.strokeText('EMBERFALL', VIEW_W / 2, 250);
  const grad = ctx.createLinearGradient(0, 180, 0, 260);
  grad.addColorStop(0, '#ffd97a');
  grad.addColorStop(1, '#ff7a2a');
  ctx.fillStyle = grad;
  ctx.fillText('EMBERFALL', VIEW_W / 2, 250);
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#f2e8cf';
  ctx.fillText('Gather by day. Build by dusk. Survive the wolves by night.', VIEW_W / 2, 296);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#d8cba8';
  const lines = [
    'WASD / arrows — move      E (hold) — chop, mine, pick',
    '1 Campfire · 2 Log Wall · 3 Torch · 4 Stone Axe      SPACE — attack      F — eat',
    'Hunger drains health at zero. Firelight keeps wolves at bay. Walls hold them back.',
    'How many nights can you survive?',
  ];
  lines.forEach((l, i) => ctx.fillText(l, VIEW_W / 2, 350 + i * 30));
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText('— press ENTER to survive —', VIEW_W / 2, 520);
}

export function drawGameOver(ctx, G) {
  ctx.fillStyle = 'rgba(10,4,4,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(10,14,10,0.95)';
  ctx.strokeText('THE FOREST CLAIMS YOU', VIEW_W / 2, 300);
  ctx.fillStyle = '#ff8a7a';
  ctx.fillText('THE FOREST CLAIMS YOU', VIEW_W / 2, 300);
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillStyle = '#f2e8cf';
  ctx.fillText(`You survived ${G.nightsSurvived} night${G.nightsSurvived === 1 ? '' : 's'} · gathered ${G.score.chopped + G.score.mined + G.score.picked} resources · slew ${G.score.wolvesSlain} wolves`, VIEW_W / 2, 350);
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillStyle = '#ffd97a';
  ctx.fillText('— press R to try again —', VIEW_W / 2, 420);
}
