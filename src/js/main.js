import { createCanvas } from './core/canvas.js';
import { createLoop } from './core/loop.js';
import { createInput } from './core/input.js';
import { GNDriveSystem } from './simulations/gn-drive/GNDriveSystem.js';
import { GNFluidBridge } from './simulations/gn-drive/fluid/GNFluidBridge.js';
import { createHUD } from './ui/controls.js';

const { canvas, ctx, getSize } = createCanvas('lab-canvas');
const input = createInput(canvas);

const initialSize = getSize();
const gnDrive = new GNDriveSystem(initialSize.width / 2, initialSize.height / 2);
const fluid = new GNFluidBridge(gnDrive);
const hud = createHUD('hud', gnDrive, fluid);

window.addEventListener('keydown', (e) => {
  if (e.key.toLowerCase() === 't') {
    gnDrive.toggleMode();
    hud.syncModeUI();
  }
});

const loop = createLoop((dt, fps) => {
  const { width, height } = getSize();
  const pointer = input.getState();

  const targetX = pointer.hasMoved ? pointer.x : width / 2;
  const targetY = pointer.hasMoved ? pointer.y : height / 2;

  // Trail fade dinormalisasi ke dt: alpha 0.25 pada 60 Hz, tetap sama di 120 Hz+.
  ctx.globalAlpha = 1 - Math.pow(0.75, dt * 60);
  ctx.fillStyle = '#05070a';
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;

  gnDrive.update(dt, targetX, targetY, pointer.isDown);
  fluid.update(dt, pointer, width, height);

  fluid.render(ctx, width, height);
  gnDrive.render(ctx);

  hud.updateStats(fps, gnDrive.particles.length);
});

loop.start();
