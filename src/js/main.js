import { createCanvas } from './core/canvas.js';
import { createLoop } from './core/loop.js';

const { ctx, getSize } = createCanvas('lab-canvas');

let pulse = 0;

const loop = createLoop((dt, fps) => {
  const { width, height } = getSize();
  pulse += dt * 2.5;

  // Latar gelap
  ctx.fillStyle = '#05070a';
  ctx.fillRect(0, 0, width, height);

  // Inti uji hijau emerald di tengah layar
  const radius = 14 + Math.sin(pulse) * 4;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(
    width / 2,
    height / 2,
    0,
    width / 2,
    height / 2,
    radius * 4
  );
  glow.addColorStop(0, 'rgba(0, 255, 160, 0.9)');
  glow.addColorStop(0.4, 'rgba(0, 210, 120, 0.25)');
  glow.addColorStop(1, 'rgba(0, 210, 120, 0)');

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, radius * 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Indikator status sistem
  ctx.fillStyle = 'rgba(180, 255, 220, 0.8)';
  ctx.font = '13px monospace';
  ctx.fillText(`GN LAB READY | ${fps} FPS | ${width}x${height}`, 16, 28);
});

loop.start();
