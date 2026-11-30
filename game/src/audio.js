// audio.js — every sound is generated with WebAudio: no audio files.
// A low dusk drone, chop thunks, pickup blips, growls and hurt yelps.
export function createAudio() {
  let ctx = null;
  let drone = null;
  let enabled = true;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { ctx = null; }
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c || !enabled) return;
    try {
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, c.currentTime);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
      g.gain.setValueAtTime(vol, c.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + dur);
    } catch { /* audio is garnish, never a blocker */ }
  }
  function noise(dur, vol, low) {
    const c = ensure();
    if (!c || !enabled) return;
    try {
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = low || 900;
      const g = c.createGain();
      g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(c.destination);
      src.start();
    } catch { /* ignore */ }
  }

  return {
    unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume().catch(() => {}); },
    toggle() { enabled = !enabled; return enabled; },
    chop() { noise(0.09, 0.5, 500); tone(120, 0.08, 'triangle', 0.25, 70); },
    mine() { tone(420, 0.06, 'square', 0.12, 260); noise(0.06, 0.3, 2400); },
    pickup() { tone(660, 0.09, 'sine', 0.22, 990); },
    craft() { tone(180, 0.14, 'triangle', 0.3, 320); tone(90, 0.18, 'sine', 0.25, 60); },
    deny() { tone(160, 0.16, 'sawtooth', 0.14, 110); },
    eat() { tone(520, 0.1, 'sine', 0.2, 760); },
    swing() { noise(0.12, 0.18, 1600); },
    hit() { noise(0.1, 0.45, 700); tone(200, 0.1, 'square', 0.15, 90); },
    hurt() { tone(300, 0.22, 'sawtooth', 0.25, 120); },
    growl() { tone(75, 0.7, 'sawtooth', 0.16, 55); noise(0.6, 0.12, 300); },
    nightfall() { tone(220, 0.8, 'sine', 0.14, 110); tone(110, 1.1, 'sine', 0.12, 55); },
    dawn() { tone(330, 0.5, 'sine', 0.14, 660); tone(495, 0.7, 'sine', 0.1, 990); },
    startDrone() {
      const c = ensure();
      if (!c || drone) return;
      try {
        const o = c.createOscillator(); const o2 = c.createOscillator();
        const g = c.createGain();
        o.type = 'sine'; o.frequency.value = 55;
        o2.type = 'sine'; o2.frequency.value = 55.7;
        g.gain.value = 0.035;
        o.connect(g); o2.connect(g); g.connect(c.destination);
        o.start(); o2.start();
        drone = { o, o2, g };
      } catch { /* ignore */ }
    },
  };
}
