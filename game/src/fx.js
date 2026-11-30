// fx.js — particles, embers, floating labels and screen shake.
// Every pickup pops, every chop shakes, every hit flashes.
export function createFx() {
  return { particles: [], floats: [] };
}

export function makeFx() {
  const fx = createFx();
  return {
    particles: fx.particles,
    floats: fx.floats,
    burst(x, y, n, color, speed) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random() * 0.8);
        fx.particles.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30,
          life: 0.5 + Math.random() * 0.5, maxLife: 1, size: 2 + Math.random() * 4,
          color, gravity: 160,
        });
      }
    },
    ember(x, y) {
      fx.particles.push({
        x: x + (Math.random() - 0.5) * 22, y, vx: (Math.random() - 0.5) * 12,
        vy: -28 - Math.random() * 30, life: 0.8 + Math.random() * 0.7, maxLife: 1.5,
        size: 1.5 + Math.random() * 2.5, color: Math.random() < 0.5 ? '#ff9a2a' : '#ffc23d', gravity: -30,
      });
    },
    firefly(x, y) {
      fx.particles.push({
        x, y, vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 14,
        life: 1.6 + Math.random(), maxLife: 2.6, size: 2, color: '#b8ff7a', gravity: 0,
      });
    },
    float(x, y, text, color) {
      fx.floats.push({ x, y, text, color, life: 1.4, maxLife: 1.4 });
    },
    update(dt) {
      for (const pt of fx.particles) {
        pt.life -= dt;
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        pt.vy += pt.gravity * dt;
      }
      fx.particles = fx.particles.filter((pt) => pt.life > 0);
      for (const f of fx.floats) { f.life -= dt; f.y -= 34 * dt; }
      fx.floats = fx.floats.filter((f) => f.life > 0);
      this.particles = fx.particles;
      this.floats = fx.floats;
    },
    draw(ctx) {
      for (const pt of fx.particles) {
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.textAlign = 'center';
      ctx.font = 'bold 15px system-ui, sans-serif';
      for (const f of fx.floats) {
        ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(10,14,10,0.85)';
        ctx.strokeText(f.text, f.x, f.y);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.globalAlpha = 1;
    },
  };
}
