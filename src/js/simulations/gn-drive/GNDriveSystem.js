import { Particle } from './particle.js';
import { GN_PRESETS } from './presets.js';

// Radius dasar gradient pendar yang di-cache; diskalakan sesuai pulse tiap frame.
const GLOW_BASE_RADIUS = 60;

export class GNDriveSystem {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.particles = [];
    this.spawnBuffer = 0;
    this.pulse = 0;
    this.mode = 'normal';
    this.maxParticles = 1200;
    this.spawnRateOverride = null;
    this.speedScale = 1.0;
    this._glowGradients = {};
  }

  get preset() {
    return GN_PRESETS[this.mode];
  }

  toggleMode() {
    this.mode = this.mode === 'normal' ? 'transAm' : 'normal';
    this.spawnRateOverride = null;
  }

  setSpawnRate(rate) {
    this.spawnRateOverride = rate;
  }

  setSpeedScale(scale) {
    this.speedScale = scale;
  }

  clear() {
    this.particles.length = 0;
  }

  emit(count, speedMultiplier = 1) {
    const p = this.preset;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const angle = Math.random() * Math.PI * 2;
      const speed =
        (0.3 + Math.random() * 0.9) * p.speed * this.speedScale * speedMultiplier;
      const life = 0.6 + Math.random() * 1.1;
      const size = 1.2 + Math.random() * 2.8;

      this.particles.push(
        new Particle(
          this.x,
          this.y,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed,
          life,
          size,
          p.particleRGB
        )
      );
    }
  }

  update(dt, targetX, targetY, isBursting) {
    this.pulse += dt * (this.mode === 'transAm' ? 8 : 3);

    // Gerakkan inti mengikuti kursor secara mulus (lerp)
    const followSpeed = Math.min(1, dt * 8);
    this.x += (targetX - this.x) * followSpeed;
    this.y += (targetY - this.y) * followSpeed;

    // Emit partikel rutin
    const baseRate = this.spawnRateOverride ?? this.preset.spawnRate;
    const rate = isBursting ? baseRate * 2.2 : baseRate;
    this.spawnBuffer += rate * dt;
    const spawnCount = Math.floor(this.spawnBuffer);
    if (spawnCount > 0) {
      this.spawnBuffer -= spawnCount;
      this.emit(spawnCount, isBursting ? 1.6 : 1);
    }

    // Update & hapus partikel mati
    const drag = this.preset.drag;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(dt, drag);
      if (particle.isDead) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx) {
    const p = this.preset;
    const coreRadius = 12 + Math.sin(this.pulse) * 3;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Pendar luar inti GN Drive. Gradient di-cache per mode agar tidak dialokasikan tiap frame;
    // bentuk dan warnanya sama karena digambar di origin lalu ditranslasi + diskalakan.
    let glow = this._glowGradients[this.mode];
    if (!glow) {
      glow = ctx.createRadialGradient(0, 0, 0, 0, 0, GLOW_BASE_RADIUS);
      glow.addColorStop(0, p.coreColor);
      glow.addColorStop(0.25, p.glowInner);
      glow.addColorStop(1, p.glowOuter);
      this._glowGradients[this.mode] = glow;
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    const glowScale = (coreRadius * 5) / GLOW_BASE_RADIUS;
    ctx.scale(glowScale, glowScale);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, GLOW_BASE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gambar seluruh partikel
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].draw(ctx);
    }

    ctx.restore();
  }
}
