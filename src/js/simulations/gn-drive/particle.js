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

    ctx.fillStyle = `rgba(${this.rgb}, ${ratio.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}
