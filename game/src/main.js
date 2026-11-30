// main.js — EMBERFALL: gather by day, build by dusk, survive the night.
// Wires every system together: input, world, clock, player, wolves,
// particles, audio, rendering and the HUD. ?shot=cover|gather|night|dawn
// stages a screenshot scene; ?seed= replays the same forest.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, DAY_SECONDS } from './config.js';
import { createWorld, regrowBushes } from './world.js';
import { phaseAt } from './daynight.js';
import { createInput } from './input.js';
import { createPlayer, updatePlayer } from './player.js';
import { createInventory } from './inventory.js';
import { updateWolves } from './threat.js';
import { spawnWolves } from './threat.js';
import { makeFx } from './fx.js';
import { createAudio } from './audio.js';
import { render } from './render.js';
import { drawHud, drawTitle, drawGameOver } from './hud.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = VIEW_W * dpr;
  canvas.height = VIEW_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shotName = params.get('shot');

const G = {
  time: 0.08,
  day: 1,
  nightsSurvived: 0,
  phase: 'title',
  player: createPlayer(WORLD_W / 2, WORLD_H / 2),
  inv: createInventory(),
  world: createWorld(seed),
  builds: [],
  wolves: [],
  fx: makeFx(),
  audio: createAudio(),
  camera: { x: WORLD_W / 2 - VIEW_W / 2, y: WORLD_H / 2 - VIEW_H / 2 },
  shake: 0,
  banner: null,
  score: { chopped: 0, mined: 0, picked: 0, crafted: 0, wolvesSlain: 0 },
  keys: {},
  pressed: new Set(),
  paused: false,
  shot: shotName,
  elapsed: 0,
  lastPhase: 'day',
  spawnedNight: 0,
};

const input = createInput(canvas);
G.keys = input.keys;
G.pressed = input.pressed;
G.mouse = input.mouse;

if (shotName) {
  G.phase = 'play';
  G.time = 0.08;
  applyShot(G, shotName);
  G.audio = createAudio();
}

function announce(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function startGame() {
  G.phase = 'play';
  G.audio.unlock();
  G.audio.startDrone();
  announce('EMBERFALL: gather wood, stone and food before nightfall.');
}

function resetGame() {
  G.time = 0.08;
  G.day = 1;
  G.nightsSurvived = 0;
  G.player = createPlayer(WORLD_W / 2, WORLD_H / 2);
  G.inv = createInventory();
  G.world = createWorld(seed);
  G.builds = [];
  G.wolves = [];
  G.banner = null;
  G.score = { chopped: 0, mined: 0, picked: 0, crafted: 0, wolvesSlain: 0 };
  G.spawnedNight = 0;
  G.lastPhase = 'day';
  G.phase = 'play';
}

function update(dt) {
  G.elapsed += dt;
  G.shake = Math.max(0, G.shake - dt * 22);
  if (G.banner) G.banner.t = Math.max(0, G.banner.t - dt * 0.25);

  // Title / game-over screens only listen for their keys.
  if (G.phase === 'title') {
    if (G.pressed.has('enter')) startGame();
    return;
  }
  if (G.phase === 'over') {
    if (G.pressed.has('r')) resetGame();
    return;
  }
  if (G.pressed.has('p')) G.paused = !G.paused;
  if (G.pressed.has('m')) G.audio.toggle();
  if (G.paused) return;

  // The clock turns; phases flip the world.
  const prevPhase = phaseAt(G.time);
  G.time += dt / DAY_SECONDS;
  if (G.time >= 1) {
    G.time -= 1;
    G.day += 1;
    regrowBushes(G.world);
  }
  const phase = phaseAt(G.time);
  if (phase !== prevPhase) {
    if (phase === 'dusk') {
      G.banner = { text: 'DUSK — BUILD NOW', sub: 'Night is coming. Light a fire.', t: 1 };
      G.audio.nightfall();
    }
    if (phase === 'night') {
      const count = Math.min(2 + G.nightsSurvived, 5);
      spawnWolves(G, count);
      G.spawnedNight = count;
      G.banner = { text: 'NIGHT FALLS', sub: `${count} wolves stalk the dark…`, t: 1 };
      announce(`Night falls. ${count} wolves approach.`);
    }
    if (phase === 'dawn') {
      G.nightsSurvived += 1;
      G.banner = { text: `SURVIVED NIGHT ${G.nightsSurvived}`, sub: 'The forest gives you one more day', t: 1 };
      G.audio.dawn();
      announce(`Dawn breaks. You survived night ${G.nightsSurvived}.`);
    }
    if (phase === 'day' && prevPhase === 'dawn') {
      G.banner = null;
    }
  }
  G.lastPhase = phase;

  updatePlayer(G, dt);
  updateWolves(G, dt);
  G.fx.update(dt);

  // Fireflies at night, embers above every fire.
  if (phase === 'night' && Math.random() < dt * 6) {
    G.fx.firefly(G.camera.x + Math.random() * VIEW_W, G.camera.y + Math.random() * VIEW_H);
  }
  for (const b of G.builds) {
    if ((b.kind === 'campfire' || b.kind === 'torch') && Math.random() < dt * 14) {
      G.fx.ember(b.x, b.y - 12);
    }
  }
  for (const tr of G.world.trees) tr.shake = Math.max(0, tr.shake - dt * 3);
  for (const r of G.world.rocks) r.shake = Math.max(0, r.shake - dt * 3);
  for (const b of G.world.bushes) b.shake = Math.max(0, b.shake - dt * 3);

  // Camera follows the survivor, clamped to the forest.
  const p = G.player;
  const tx = Math.max(0, Math.min(WORLD_W - VIEW_W, p.x - VIEW_W / 2));
  const ty = Math.max(0, Math.min(WORLD_H - VIEW_H, p.y - VIEW_H / 2));
  G.camera.x += (tx - G.camera.x) * Math.min(1, dt * 5);
  G.camera.y += (ty - G.camera.y) * Math.min(1, dt * 5);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  update(dt);
  render(ctx, G, t);
  if (G.phase === 'play') drawHud(ctx, G);
  if (G.phase === 'title') drawTitle(ctx, G);
  if (G.phase === 'over') drawGameOver(ctx, G);
  if (G.paused && G.phase === 'play') {
    ctx.fillStyle = 'rgba(6,10,8,0.6)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillStyle = '#ffd97a';
    ctx.fillText('PAUSED — press P to continue', VIEW_W / 2, VIEW_H / 2);
  }
  G.pressed.clear();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
