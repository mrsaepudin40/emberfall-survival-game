// gather.js — chopping, mining and picking: hold E near a node.
// Each hit shakes the node, pops a yield and floats a "+1 WOOD" label.
import { AXE_CHOP_TIME, HAND_CHOP_TIME, ROCK_MINE_TIME, BUSH_PICK_TIME } from './config.js';
import { addItem } from './inventory.js';

export function gatherTimeFor(node, hasAxe) {
  if (node.kind === 'pine') return hasAxe ? AXE_CHOP_TIME : HAND_CHOP_TIME;
  if (node.kind === 'rock') return ROCK_MINE_TIME;
  return BUSH_PICK_TIME;
}

export function applyGatherHit(G, node) {
  const p = G.player;
  node.hp -= 1;
  node.shake = 1;
  if (node.kind === 'pine') {
    addItem(G.inv, 'wood', 1);
    G.fx.float(node.x, node.y - 46, '+1 WOOD', '#e8b25a');
    G.fx.burst(node.x, node.y - 30, 8, '#8a5a2b', 90);
    G.audio.chop();
    G.score.chopped += 1;
    if (node.hp <= 0) {
      G.world.stumps.push({ x: node.x, y: node.y });
      G.fx.burst(node.x, node.y - 20, 16, '#6b4a26', 140);
      G.fx.float(node.x, node.y - 70, 'TREE DOWN  +2 WOOD', '#ffd97a');
      addItem(G.inv, 'wood', 2);
    }
  } else if (node.kind === 'rock') {
    addItem(G.inv, 'stone', 1);
    G.fx.float(node.x, node.y - 30, '+1 STONE', '#cfd4da');
    G.fx.burst(node.x, node.y - 10, 7, '#9aa0a8', 80);
    G.audio.mine();
    G.score.mined += 1;
  } else {
    addItem(G.inv, 'food', 2);
    G.fx.float(node.x, node.y - 30, '+2 BERRIES', '#ff7a6b');
    G.fx.burst(node.x, node.y - 14, 9, '#c0392b', 70);
    G.audio.pickup();
    G.score.picked += 1;
  }
  p.gatherT = 0;
}

// One tick of holding E: advance progress, fire a hit when the bar fills.
export function updateGather(G, dt) {
  const p = G.player;
  const target = p.gatherTarget;
  if (!target || target.hp <= 0) { p.gatherTarget = null; p.gatherT = 0; return; }
  const need = gatherTimeFor(target, p.axe);
  p.gatherT += dt;
  if (p.gatherT >= need) applyGatherHit(G, target);
  p.gatherProgress = Math.min(1, p.gatherT / need);
}
