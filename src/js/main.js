import { createCanvas } from './core/canvas.js';
import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { GNDriveSystem } from './simulations/gn-drive/GNDriveSystem.js';

const { canvas, ctx, getSize } = createCanvas('lab-canvas');
const input = createInput(canvas);

const initialSize = getSize();
const gnDrive = new GNDriveSystem(initialSize.width / 2, initialSize.height / 2);

// Tekan 'T' untuk toggle Trans-Am
window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 't') {
    gnDrive.toggleMode();
  }
});

const loop = createLoop((dt, fps) => {
  const { width, height } = getSize();
  const pointer = input.getState();

  const targetX = pointer.hasMoved ? pointer.x : width / 2;
  const targetY = pointer.hasMoved ? pointer.y : height / 2;

  // Efek jejak (trail) tipis dari latar semi-transparan
  ctx.fillStyle = 'rgba(5, 7, 10, 0.25)';
  ctx.fillRect(0, 0, width, height);

  gnDrive.update(dt, targetX, targetY, pointer.isDown);
  gnDrive.render(ctx);

  // HUD status sederhana
  ctx.fillStyle =
    gnDrive.mode === 'transAm'
      ? 'rgba(255, 180, 205, 0.9)'
      : 'rgba(180, 255, 220, 0.85)';
  ctx.font = '13px monospace';
  ctx.fillText(
    `${gnDrive.preset.name} | ${fps} FPS | PARTICLES: ${gnDrive.particles.length} | [HOLD CLICK: BURST] [T: TRANS-AM]`,
    16,
    28
  );
});

loop.start();