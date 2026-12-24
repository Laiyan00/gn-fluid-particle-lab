import { Particle } from './Particle.js';
import { GN_PRESETS } from './presets.js';

export class GNDriveSystem {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.particles = [];
    this.spawnBuffer = 0;
    this.pulse = 0;
    this.mode = 'normal';
    this.maxParticles = 900;
  }

  get preset() {
    return GN_PRESETS[this.mode];
  }

  toggleMode() {
    this.mode = this.mode === 'normal' ? 'transAm' : 'normal';
  }

  emit(count, speedMultiplier = 1) {
    const p = this.preset;
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) break;

      const angle = Math.random() * Math.PI * 2;
      const speed = (0.3 + Math.random() * 0.9) * p.speed * speedMultiplier;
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
    const rate = isBursting ? this.preset.spawnRate * 2.2 : this.preset.spawnRate;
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

    // Pendar luar inti GN Drive
    const glow = ctx.createRadialGradient(
      this.x,
      this.y,
      0,
      this.x,
      this.y,
      coreRadius * 5
    );
    glow.addColorStop(0, p.coreColor);
    glow.addColorStop(0.25, p.glowInner);
    glow.addColorStop(1, p.glowOuter);

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, coreRadius * 5, 0, Math.PI * 2);
    ctx.fill();

    // Gambar seluruh partikel
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].draw(ctx);
    }

    ctx.restore();
  }
}

import { Particle } from './Particle.js';
import { GN_PRESETS } from './presets.js';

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

    const followSpeed = Math.min(1, dt * 8);
    this.x += (targetX - this.x) * followSpeed;
    this.y += (targetY - this.y) * followSpeed;

    const baseRate = this.spawnRateOverride ?? this.preset.spawnRate;
    const rate = isBursting ? baseRate * 2.2 : baseRate;
    this.spawnBuffer += rate * dt;
    const spawnCount = Math.floor(this.spawnBuffer);
    if (spawnCount > 0) {
      this.spawnBuffer -= spawnCount;
      this.emit(spawnCount, isBursting ? 1.6 : 1);
    }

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

    const glow = ctx.createRadialGradient(
      this.x,
      this.y,
      0,
      this.x,
      this.y,
      coreRadius * 5
    );
    glow.addColorStop(0, p.coreColor);
    glow.addColorStop(0.25, p.glowInner);
    glow.addColorStop(1, p.glowOuter);

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, this.y, coreRadius * 5, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].draw(ctx);
    }

    ctx.restore();
  }
}