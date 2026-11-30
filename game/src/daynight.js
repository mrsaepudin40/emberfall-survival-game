// daynight.js — the day clock, sky, light and weather.
// t runs 0..1 across one DAY_SECONDS cycle: day, dusk, night, dawn.
import { PHASES } from './config.js';

export function phaseAt(t) {
  if (t < PHASES.day[1]) return 'day';
  if (t < PHASES.dusk[1]) return 'dusk';
  if (t < PHASES.night[1]) return 'night';
  return 'dawn';
}

// 0 = full daylight, 1 = deepest night. Dusk and dawn ease in and out.
export function darknessAt(t) {
  if (t < PHASES.day[1]) return 0;
  if (t < PHASES.dusk[1]) return (t - PHASES.day[1]) / (PHASES.dusk[1] - PHASES.day[1]) * 0.85;
  if (t < PHASES.night[1]) return 0.85 + Math.sin((t - PHASES.dusk[1]) / (PHASES.night[1] - PHASES.dusk[1]) * Math.PI) * 0.15;
  return 0.85 * (1 - (t - PHASES.night[1]) / (PHASES.dawn[1] - PHASES.night[1]));
}

// Sky gradient stops [top, horizon] for the clock time.
export function skyAt(t) {
  const p = phaseAt(t);
  if (p === 'day') return ['#7ec3ee', '#cfeeda'];
  if (p === 'dusk') return ['#3a2d5e', '#ff8a3d'];
  if (p === 'night') return ['#060a18', '#16233f'];
  return ['#7a6a9e', '#ffb36b'];
}

// Sun or moon position on its arc across the sky, 0..1 along the arc.
export function orbAt(t) {
  const p = phaseAt(t);
  if (p === 'day') return { kind: 'sun', u: t / PHASES.day[1] };
  if (p === 'dusk') return { kind: 'sun', u: 0.96 };
  if (p === 'night') return { kind: 'moon', u: (t - PHASES.dusk[1]) / (PHASES.night[1] - PHASES.dusk[1]) };
  return { kind: 'sun', u: 0.04 };
}

export function clockLabel(t, day) {
  const p = phaseAt(t);
  const hour = Math.floor(t * 24);
  const hh = String(hour).padStart(2, '0');
  const name = p === 'day' ? 'DAY' : p === 'dusk' ? 'DUSK' : p === 'night' ? 'NIGHT' : 'DAWN';
  return { label: `DAY ${day} · ${name}`, hour: `${hh}:00` };
}
