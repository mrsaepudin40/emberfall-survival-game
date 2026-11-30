// render.js — draws the whole pine forest: ground, trees, rocks, builds,
// the survivor, the wolves, then the night itself as a darkness layer
// with holes punched out around every fire.
import { VIEW_W, VIEW_H, PALETTE } from './config.js';
import { skyAt, darknessAt } from './daynight.js';

let lightCanvas = null;
let lightCtx = null;

function getLightLayer() {
  if (!lightCanvas) {
    lightCanvas = document.createElement('canvas');
    lightCanvas.width = VIEW_W;
    lightCanvas.height = VIEW_H;
    lightCtx = lightCanvas.getContext('2d');
  }
  return { c: lightCanvas, x: lightCtx };
}

function drawPine(ctx, x, y, size, sway, shake, t) {
  const wob = Math.sin(t * 1.3 + sway) * 2 + (shake > 0 ? (Math.random() - 0.5) * shake * 8 : 0);
  const h = 92 * size;
  const w = 46 * size;
  ctx.fillStyle = PALETTE.trunk;
  ctx.fillRect(x - 5 * size + wob * 0.3, y - 14 * size, 10 * size, 16 * size);
  const layers = [
    [0.34, PALETTE.pineDark], [0.62, PALETTE.pineMid], [1.0, PALETTE.pineLight],
  ];
  layers.forEach(([u, col], i) => {
    const ly = y - h * u;
    const lw = w * (1.15 - u * 0.55);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + wob - lw, ly + h * 0.34);
    ctx.lineTo(x + wob, ly);
    ctx.lineTo(x + wob + lw, ly + h * 0.34);
    ctx.closePath();
    ctx.fill();
  });
  // Snow-free pine: a few dark needles at the base.
  ctx.fillStyle = 'rgba(10,30,14,0.5)';
  ctx.beginPath();
  ctx.ellipse(x + wob, y + 2, w * 0.7, 5 * size, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawRock(ctx, x, y, size, shake) {
  const jx = shake > 0 ? (Math.random() - 0.5) * shake * 6 : 0;
  ctx.fillStyle = PALETTE.rockDark;
  ctx.beginPath();
  ctx.ellipse(x + jx, y + 4, 26 * size, 10 * size, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(x + jx - 24 * size, y);
  ctx.lineTo(x + jx - 10 * size, y - 22 * size);
  ctx.lineTo(x + jx + 8 * size, y - 26 * size);
  ctx.lineTo(x + jx + 24 * size, y - 6 * size);
  ctx.lineTo(x + jx + 18 * size, y + 4);
  ctx.lineTo(x + jx - 18 * size, y + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(x + jx - 10 * size, y - 22 * size);
  ctx.lineTo(x + jx + 8 * size, y - 26 * size);
  ctx.lineTo(x + jx + 2 * size, y - 12 * size);
  ctx.closePath();
  ctx.fill();
}

function drawBush(ctx, x, y, size, shake, hasBerries) {
  const jx = shake > 0 ? (Math.random() - 0.5) * shake * 6 : 0;
  ctx.fillStyle = '#2c5a2e';
  ctx.beginPath();
  ctx.arc(x + jx - 12 * size, y - 6 * size, 14 * size, 0, Math.PI * 2);
  ctx.arc(x + jx + 12 * size, y - 6 * size, 14 * size, 0, Math.PI * 2);
  ctx.arc(x + jx, y - 14 * size, 16 * size, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f7a3a';
  ctx.beginPath();
  ctx.arc(x + jx, y - 12 * size, 11 * size, 0, Math.PI * 2);
  ctx.fill();
  if (hasBerries) {
    ctx.fillStyle = PALETTE.berry;
    for (const [ox, oy] of [[-8, -10], [6, -16], [12, -6], [-2, -4]]) {
      ctx.beginPath();
      ctx.arc(x + jx + ox * size, y + oy * size, 3.4 * size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCampfire(ctx, x, y, t, flicker) {
  // Stone ring.
  ctx.fillStyle = '#6f6f76';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 24, y + Math.sin(a) * 10, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Log teepee.
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 4); ctx.lineTo(x + 8, y - 12);
  ctx.moveTo(x + 12, y + 4); ctx.lineTo(x - 8, y - 12);
  ctx.stroke();
  // Flames: three flickering tongues.
  const f = 1 + Math.sin(t * 9 + flicker) * 0.12 + Math.sin(t * 23 + flicker * 2) * 0.07;
  const flame = (w, h, col) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - w, y - 4);
    ctx.quadraticCurveTo(x - w * 0.4, y - h * 0.7, x, y - h * f);
    ctx.quadraticCurveTo(x + w * 0.4, y - h * 0.7, x + w, y - 4);
    ctx.closePath();
    ctx.fill();
  };
  flame(15, 34, '#ff7a1a');
  flame(10, 26, '#ffb03d');
  flame(5, 16, '#ffe98a');
}

function drawWall(ctx, x, y, hp, maxHp) {
  ctx.fillStyle = 'rgba(10,20,10,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Two stacked logs with pointed tops.
  for (const [dy, h] of [[-14, 26], [2, 26]]) {
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.roundRect(x - 32, y + dy - h / 2, 64, h * 0.62, 6);
    ctx.fill();
    ctx.fillStyle = '#8a5f36';
    ctx.fillRect(x - 32, y + dy - h * 0.31, 64, 4);
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.arc(x - 30, y + dy, 3.4, 0, Math.PI * 2);
    ctx.arc(x + 30, y + dy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hp < maxHp) {
    ctx.fillStyle = 'rgba(8,12,8,0.85)';
    ctx.fillRect(x - 26, y - 34, 52, 6);
    ctx.fillStyle = '#ff5a4a';
    ctx.fillRect(x - 26, y - 34, 52 * (hp / maxHp), 6);
  }
}

function drawTorch(ctx, x, y, t, flicker) {
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + 6);
  ctx.lineTo(x, y - 18);
  ctx.stroke();
  const f = 1 + Math.sin(t * 11 + flicker) * 0.15;
  ctx.fillStyle = '#ff7a1a';
  ctx.beginPath();
  ctx.ellipse(x, y - 24, 6 * f, 11 * f, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe98a';
  ctx.beginPath();
  ctx.ellipse(x, y - 22, 3, 6 * f, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayer(ctx, p, t) {
  const bob = p.moving ? Math.sin(p.walkPh) * 3 : Math.sin(t * 2) * 1.2;
  const x = p.x, y = p.y + bob * 0.3;
  // Shadow.
  ctx.fillStyle = 'rgba(8,14,8,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, p.y + 16, 20, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const hurt = p.hurtT > 0;
  // Cloak body.
  ctx.fillStyle = hurt ? '#c94a3a' : '#3d5a3a';
  ctx.beginPath();
  ctx.moveTo(x - 15, y + 16);
  ctx.quadraticCurveTo(x - 17, y - 12, x, y - 18);
  ctx.quadraticCurveTo(x + 17, y - 12, x + 15, y + 16);
  ctx.closePath();
  ctx.fill();
  // Belt + satchel.
  ctx.fillStyle = '#6b4a26';
  ctx.fillRect(x - 14, y + 2, 28, 5);
  ctx.fillStyle = '#8a5f36';
  ctx.fillRect(x + 6, y + 4, 10, 12);
  // Hood + face.
  ctx.fillStyle = hurt ? '#c94a3a' : '#2c4a2c';
  ctx.beginPath();
  ctx.arc(x, y - 24, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c9a0';
  ctx.beginPath();
  ctx.arc(x + p.face * 3, y - 24, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(x + p.face * 5 - 2, y - 25, 1.6, 0, Math.PI * 2);
  ctx.arc(x + p.face * 5 + 3, y - 25, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Axe in hand (or a wooden club before the axe is crafted).
  const swingA = p.swingT > 0 ? Math.sin((1 - p.swingT / 0.32) * Math.PI) * -1.6 : -0.4;
  const ax = x + p.face * 16;
  const ay = y - 4;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(p.face * swingA);
  ctx.strokeStyle = '#6b4a26';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(p.face * 4, -20);
  ctx.stroke();
  if (p.axe) {
    ctx.fillStyle = '#c8ccd2';
    ctx.beginPath();
    ctx.moveTo(p.face * 4, -20);
    ctx.lineTo(p.face * 16, -26);
    ctx.lineTo(p.face * 16, -14);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.arc(p.face * 4, -20, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Gather reach: a soft ring while working a node.
  if (p.gatherTarget) {
    ctx.strokeStyle = 'rgba(255,217,122,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawWolf(ctx, w, t) {
  const x = w.x, y = w.y;
  const lunge = w.state === 'lunge';
  const bob = lunge ? Math.sin(t * 30) * 2 : Math.sin(t * 3 + w.x) * 1.5;
  ctx.fillStyle = 'rgba(8,14,8,0.45)';
  ctx.beginPath();
  ctx.ellipse(x, y + 12, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  const flash = w.hurtT > 0;
  ctx.fillStyle = flash ? '#c9b8b0' : '#6f7378';
  // Body.
  ctx.beginPath();
  ctx.ellipse(x, y + bob * 0.3, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Head + snout, facing w.dir.
  const hx = x + w.dir * 24;
  ctx.beginPath();
  ctx.arc(hx, y - 6 + bob * 0.3, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(hx + w.dir * 10, y - 3 + bob * 0.3, 8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.moveTo(hx - 6, y - 14 + bob * 0.3);
  ctx.lineTo(hx - 3, y - 24 + bob * 0.3);
  ctx.lineTo(hx + 1, y - 14 + bob * 0.3);
  ctx.closePath();
  ctx.moveTo(hx + 4, y - 14 + bob * 0.3);
  ctx.lineTo(hx + 8, y - 24 + bob * 0.3);
  ctx.lineTo(hx + 11, y - 13 + bob * 0.3);
  ctx.closePath();
  ctx.fill();
  // Tail.
  ctx.strokeStyle = flash ? '#c9b8b0' : '#5f6268';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - w.dir * 24, y - 2);
  ctx.quadraticCurveTo(x - w.dir * 36, y - 12, x - w.dir * 32, y - 20);
  ctx.stroke();
  // Eyes: red when lunging, amber otherwise.
  ctx.fillStyle = lunge ? '#ff3b2a' : '#ffb347';
  ctx.beginPath();
  ctx.arc(hx + w.dir * 4, y - 8 + bob * 0.3, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Health bar when hurt.
  if (w.hp < w.maxHp) {
    ctx.fillStyle = 'rgba(8,12,8,0.85)';
    ctx.fillRect(x - 22, y - 34, 44, 5);
    ctx.fillStyle = '#ff5a4a';
    ctx.fillRect(x - 22, y - 34, 44 * (w.hp / w.maxHp), 5);
  }
  // Warning mark while stalking close.
  if (w.state === 'stalk') {
    ctx.fillStyle = '#ff5a4a';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y - 40);
  }
}

export function render(ctx, G, t) {
  const cam = G.camera;
  const dark = darknessAt(G.time);
  const sky = skyAt(G.time);

  // Sky-tinted backdrop for the whole view.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, sky[0]);
  bg.addColorStop(1, sky[1]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.save();
  const shx = (Math.random() - 0.5) * G.shake;
  const shy = (Math.random() - 0.5) * G.shake;
  ctx.translate(-cam.x + shx, -cam.y + shy);

  // Ground: grass tinted by the hour, with soft patches.
  const ground = ctx.createLinearGradient(cam.x, cam.y, cam.x, cam.y + VIEW_H);
  const grass = dark < 0.4 ? PALETTE.grassDay : dark < 0.8 ? PALETTE.grassDusk : PALETTE.grassNight;
  ground.addColorStop(0, grass);
  ground.addColorStop(1, shade(grass, -18));
  ctx.fillStyle = ground;
  ctx.fillRect(cam.x - 20, cam.y - 20, VIEW_W + 40, VIEW_H + 40);
  ctx.fillStyle = 'rgba(0,0,0,0.08)';
  for (let i = 0; i < 24; i++) {
    const px = ((i * 397) % 2600);
    const py = ((i * 211) % 1700);
    ctx.beginPath();
    ctx.ellipse(px, py, 90 + (i % 5) * 22, 46 + (i % 3) * 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grass tufts + flowers.
  for (const tu of G.world.tufts) {
    if (tu.x < cam.x - 20 || tu.x > cam.x + VIEW_W + 20 || tu.y < cam.y - 20 || tu.y > cam.y + VIEW_H + 20) continue;
    ctx.strokeStyle = 'rgba(30,70,30,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tu.x, tu.y);
    ctx.lineTo(tu.x - 4 * tu.s, tu.y - 9 * tu.s);
    ctx.moveTo(tu.x, tu.y);
    ctx.lineTo(tu.x + 4 * tu.s, tu.y - 10 * tu.s);
    ctx.moveTo(tu.x, tu.y);
    ctx.lineTo(tu.x, tu.y - 11 * tu.s);
    ctx.stroke();
  }

  // Stumps of felled trees.
  for (const s of G.world.stumps) {
    ctx.fillStyle = '#6b4a26';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9a86a';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y - 2, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Everything standing, painter-sorted by y so nearer things overlap.
  const drawables = [];
  for (const tr of G.world.trees) if (tr.hp > 0) drawables.push({ y: tr.y, f: () => drawPine(ctx, tr.x, tr.y, tr.size, tr.sway, tr.shake, t) });
  for (const r of G.world.rocks) if (r.hp > 0) drawables.push({ y: r.y, f: () => drawRock(ctx, r.x, r.y, r.size, r.shake) });
  for (const b of G.world.bushes) if (b.hp > 0) drawables.push({ y: b.y, f: () => drawBush(ctx, b.x, b.y, b.size, b.shake, true) });
  for (const b of G.builds) {
    if (b.kind === 'campfire') drawables.push({ y: b.y, f: () => drawCampfire(ctx, b.x, b.y, t, b.flicker) });
    if (b.kind === 'wall') drawables.push({ y: b.y, f: () => drawWall(ctx, b.x, b.y, b.hp, b.maxHp) });
    if (b.kind === 'torch') drawables.push({ y: b.y, f: () => drawTorch(ctx, b.x, b.y, t, b.flicker) });
  }
  for (const w of G.wolves) if (w.hp > 0) drawables.push({ y: w.y, f: () => drawWolf(ctx, w, t) });
  drawables.push({ y: G.player.y, f: () => drawPlayer(ctx, G.player, t) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.f();

  G.fx.draw(ctx);
  ctx.restore();

  // Night darkness, with warm holes around every fire.
  if (dark > 0.02) {
    const { c, x: lx } = getLightLayer();
    lx.clearRect(0, 0, VIEW_W, VIEW_H);
    lx.fillStyle = `rgba(6, 10, 26, ${dark * 0.82})`;
    lx.fillRect(0, 0, VIEW_W, VIEW_H);
    lx.globalCompositeOperation = 'destination-out';
    const hole = (wx, wy, r) => {
      const sx = wx - cam.x + shx, sy = wy - cam.y + shy;
      const g = lx.createRadialGradient(sx, sy, 8, sx, sy, r);
      g.addColorStop(0, 'rgba(0,0,0,0.98)');
      g.addColorStop(0.65, 'rgba(0,0,0,0.75)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      lx.fillStyle = g;
      lx.beginPath();
      lx.arc(sx, sy, r, 0, Math.PI * 2);
      lx.fill();
    };
    for (const b of G.builds) {
      if (b.kind === 'campfire') hole(b.x, b.y, 210 + Math.sin(t * 9 + b.flicker) * 14);
      if (b.kind === 'torch') hole(b.x, b.y, 130 + Math.sin(t * 11 + b.flicker) * 8);
    }
    hole(G.player.x, G.player.y, 55);
    lx.globalCompositeOperation = 'source-over';
    ctx.drawImage(c, 0, 0);
  }

  // Cold vignette at the edges, warm glow near the fire.
  const vg = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.85);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, `rgba(4,8,20,${0.18 + dark * 0.3})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}
