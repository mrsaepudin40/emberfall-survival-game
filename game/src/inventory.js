// inventory.js — the survivor's pack: wood, stone, food, meat.
// Four slots, shown as a row in the HUD. Food is eaten, the rest is spent.
export function createInventory() {
  return { wood: 0, stone: 0, food: 0, meat: 0 };
}

export const SLOT_DEFS = [
  { key: 'wood', name: 'Wood', icon: '🪵', color: '#a9713a' },
  { key: 'stone', name: 'Stone', icon: '🪨', color: '#9aa0a8' },
  { key: 'food', name: 'Berries', icon: '🫐', color: '#c0392b' },
  { key: 'meat', name: 'Meat', icon: '🍖', color: '#d97b4f' },
];

export function addItem(inv, key, n) {
  inv[key] = (inv[key] || 0) + n;
}

export function hasCost(inv, cost) {
  return Object.entries(cost).every(([k, v]) => (inv[k] || 0) >= v);
}

export function payCost(inv, cost) {
  if (!hasCost(inv, cost)) return false;
  for (const [k, v] of Object.entries(cost)) inv[k] -= v;
  return true;
}

// Eating: berries first, then meat. Returns what was eaten, or null.
export function eatSomething(inv) {
  if (inv.food > 0) { inv.food -= 1; return { key: 'food', hunger: 26 }; }
  if (inv.meat > 0) { inv.meat -= 1; return { key: 'meat', hunger: 45 }; }
  return null;
}
