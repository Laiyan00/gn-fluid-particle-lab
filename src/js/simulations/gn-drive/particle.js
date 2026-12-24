// Cache string warna per rgb (256 tingkat alpha) agar draw tidak membuat string baru tiap frame.
const ALPHA_STEPS = 256;
const COLOR_CACHE = new Map();

function colorsFor(rgb) {
  let colors = COLOR_CACHE.get(rgb);
  if (!colors) {
    colors = new Array(ALPHA_STEPS + 1);
    for (let i = 0; i <= ALPHA_STEPS; i++) {
      colors[i] = `rgba(${rgb}, ${(i / ALPHA_STEPS).toFixed(3)})`;
    }
    COLOR_CACHE.set(rgb, colors);
  }
  return colors;
}

export class Particle {
  constructor(x, y, vx, vy, life, size, rgb) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.life = life;
    this.maxLife = life;
    this.size = size;
    this.rgb = rgb;
    this.colors = colorsFor(rgb);
  }

  update(dt, drag) {
    // Gaya melayang ringan ke atas seperti partikel GN
    this.vy -= 18 * dt;

    // Redaman agar kecepatan melambat halus
    const damping = Math.pow(drag, dt * 60);
    this.vx *= damping;
    this.vy *= damping;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.life -= dt;
  }

  get isDead() {
    return this.life <= 0;
  }

  draw(ctx) {
    const ratio = Math.max(0, this.life / this.maxLife);
    const radius = this.size * (0.4 + ratio * 0.6);
    let index = (ratio * ALPHA_STEPS + 0.5) | 0;
    if (index > ALPHA_STEPS) index = ALPHA_STEPS;

    ctx.fillStyle = this.colors[index];
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
