import { FluidGrid } from './FluidGrid.js';
import { FluidSolver } from './FluidSolver.js';
import { FluidRenderer } from './FluidRenderer.js';

const NORMAL_RATE = 180;
const MAX_POINTER_SPEED = 90; // sel per detik

export class GNFluidBridge {
  constructor(system, options = {}) {
    this.system = system;
    this.enabled = options.enabled ?? true;
    this.baseCellSize = options.cellSize ?? 16;
    this.maxCols = options.maxCols ?? 160;
    this.maxRows = options.maxRows ?? 100;

    this.grid = null;
    this.solver = null;
    this.renderer = null;
    this.width = 0;
    this.height = 0;
    this.lastPointer = { x: 0, y: 0, active: false };
  }

  get info() {
    if (!this.grid) return '-';
    return `${this.grid.cols}x${this.grid.rows}`;
  }

  resize(width, height) {
    if (width <= 0 || height <= 0) return;
    if (this.grid && this.width === width && this.height === height) return;

    const cellSize = Math.max(
      this.baseCellSize,
      width / this.maxCols,
      height / this.maxRows
    );

    this.width = width;
    this.height = height;
    this.grid = new FluidGrid(width, height, cellSize);
    this.solver = new FluidSolver(this.grid);
    this.renderer = new FluidRenderer(this.grid);
    this.lastPointer.active = false;
  }

  setEnabled(enabled) {
    this.enabled = !!enabled;
    this.lastPointer.active = false;
    if (!this.enabled) this.clear();
  }

  clear() {
    if (this.grid) this.grid.clear();
    if (this.solver) this.solver.reset();
  }

  update(dt, pointer, width, height) {
    this.resize(width, height);
    if (!this.grid || !this.solver) return;
    if (!this.enabled) {
      this.lastPointer.active = false;
      return;
    }

    const stepDt = Math.min(Math.max(dt, 0), 0.05);
    if (stepDt <= 0) return;

    this.applyPointer(stepDt, pointer);
    this.applyCore(stepDt, pointer);
    this.solver.step(stepDt);
  }

  render(ctx, width, height) {
    if (!this.enabled || !this.renderer || !this.grid) return;
    this.renderer.render(ctx, width, height, this.system.mode);
  }

  applyPointer(dt, pointer) {
    const grid = this.grid;
    const cs = grid.cellSize;

    if (!pointer || !pointer.hasMoved) {
      this.lastPointer.active = false;
      return;
    }

    const x = pointer.x;
    const y = pointer.y;

    if (!this.lastPointer.active) {
      this.lastPointer.x = x;
      this.lastPointer.y = y;
      this.lastPointer.active = true;
      return;
    }

    const dx = x - this.lastPointer.x;
    const dy = y - this.lastPointer.y;
    this.lastPointer.x = x;
    this.lastPointer.y = y;

    // Abaikan lompatan kursor yang terlalu besar, misalnya saat ganti tab.
    if (dx * dx + dy * dy > 160 * 160) return;

    const moving = dx !== 0 || dy !== 0;

    if (moving) {
      let vx = dx / cs / dt;
      let vy = dy / cs / dt;
      const speed = Math.hypot(vx, vy);
      if (speed > MAX_POINTER_SPEED) {
        const scale = MAX_POINTER_SPEED / speed;
        vx *= scale;
        vy *= scale;
      }
      this.solver.addVelocity(x, y, vx * 0.55, vy * 0.55, 2.4);
    }

    if (moving || pointer.isDown) {
      const densityPerFrame = pointer.isDown ? 0.28 : 0.1;
      this.solver.addDensity(x, y, densityPerFrame * dt * 60, 2.4);
    }
  }

  applyCore(dt, pointer) {
    const system = this.system;
    const isTransAm = system.mode === 'transAm';
    const isBursting = !!(pointer && pointer.isDown);
    const rate = system.spawnRateOverride ?? system.preset.spawnRate;
    const rateScale = Math.min(2.5, Math.max(0.3, rate / NORMAL_RATE));

    const densityPerFrame = (isBursting ? 0.2 : 0.09) * rateScale;
    this.solver.addDensity(
      system.x,
      system.y,
      densityPerFrame * dt * 60,
      isTransAm ? 4.0 : 3.2
    );

    const speedScale = system.speedScale || 1;
    const burstScale = isBursting ? 1.5 : 1;
    const radialSpeed = (isTransAm ? 55 : 30) * speedScale * burstScale;
    this.solver.addRadialVelocity(
      system.x,
      system.y,
      radialSpeed * dt,
      isTransAm ? 4.8 : 4.0
    );
  }
}
