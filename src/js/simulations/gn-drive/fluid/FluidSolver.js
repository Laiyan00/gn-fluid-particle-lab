export class FluidSolver {
  constructor(grid, options = {}) {
    this.grid = grid;
    this.iterations = options.iterations ?? 12;
    this.densityDissipation = options.densityDissipation ?? 0.985;
    this.velocityDissipation = options.velocityDissipation ?? 0.99;

    const size = grid.size;
    this.uTmp = new Float32Array(size);
    this.vTmp = new Float32Array(size);
    this.dTmp = new Float32Array(size);
    this.pressure = new Float32Array(size);
    this.divergence = new Float32Array(size);
  }

  reset() {
    this.uTmp.fill(0);
    this.vTmp.fill(0);
    this.dTmp.fill(0);
    this.pressure.fill(0);
    this.divergence.fill(0);
  }

  // px, py dalam piksel CSS. amount adalah kepadatan per pemanggilan.
  addDensity(px, py, amount, radiusCells) {
    const grid = this.grid;
    const cs = grid.cellSize;
    const gx = px / cs;
    const gy = py / cs;
    const radius = Math.max(0.75, radiusCells);

    const minX = Math.max(0, Math.floor(gx - radius - 0.5));
    const maxX = Math.min(grid.cols - 1, Math.ceil(gx + radius - 0.5));
    const minY = Math.max(0, Math.floor(gy - radius - 0.5));
    const maxY = Math.min(grid.rows - 1, Math.ceil(gy + radius - 0.5));

    for (let cy = minY; cy <= maxY; cy++) {
      for (let cx = minX; cx <= maxX; cx++) {
        const dx = cx + 0.5 - gx;
        const dy = cy + 0.5 - gy;
        const dist = Math.hypot(dx, dy);
        if (dist > radius) continue;
        const w = 1 - dist / radius;
        grid.density[grid.idx(cx, cy)] += amount * w * w;
      }
    }
  }

  // vx, vy dalam satuan sel per detik.
  addVelocity(px, py, vx, vy, radiusCells) {
    const grid = this.grid;
    const cs = grid.cellSize;
    const gx = px / cs;
    const gy = py / cs;
    const radius = Math.max(0.75, radiusCells);

    const minX = Math.max(0, Math.floor(gx - radius - 0.5));
    const maxX = Math.min(grid.cols - 1, Math.ceil(gx + radius - 0.5));
    const minY = Math.max(0, Math.floor(gy - radius - 0.5));
    const maxY = Math.min(grid.rows - 1, Math.ceil(gy + radius - 0.5));

    for (let cy = minY; cy <= maxY; cy++) {
      for (let cx = minX; cx <= maxX; cx++) {
        const dx = cx + 0.5 - gx;
        const dy = cy + 0.5 - gy;
        const dist = Math.hypot(dx, dy);
        if (dist > radius) continue;
        const w = 1 - dist / radius;
        const i = grid.idx(cx, cy);
        grid.u[i] += vx * w * w;
        grid.v[i] += vy * w * w;
      }
    }
  }

  // Radius dalam sel. speed adalah tambahan kecepatan pusat (sel/detik).
  addRadialVelocity(px, py, speed, radiusCells) {
    const grid = this.grid;
    const cs = grid.cellSize;
    const gx = px / cs;
    const gy = py / cs;
    const radius = Math.max(0.75, radiusCells);

    const minX = Math.max(0, Math.floor(gx - radius - 0.5));
    const maxX = Math.min(grid.cols - 1, Math.ceil(gx + radius - 0.5));
    const minY = Math.max(0, Math.floor(gy - radius - 0.5));
    const maxY = Math.min(grid.rows - 1, Math.ceil(gy + radius - 0.5));

    for (let cy = minY; cy <= maxY; cy++) {
      for (let cx = minX; cx <= maxX; cx++) {
        const dx = cx + 0.5 - gx;
        const dy = cy + 0.5 - gy;
        const dist = Math.hypot(dx, dy);
        if (dist > radius || dist < 1e-4) continue;
        const w = 1 - dist / radius;
        const i = grid.idx(cx, cy);
        grid.u[i] += (dx / dist) * speed * w;
        grid.v[i] += (dy / dist) * speed * w;
      }
    }
  }

  step(dt) {
    const grid = this.grid;
    if (!grid || dt <= 0) return;
    const clampedDt = Math.min(dt, 0.05);

    this.advectVelocity(clampedDt);
    this.project();
    this.advectDensity(clampedDt);
  }

  advectVelocity(dt) {
    const grid = this.grid;
    const { cols, rows } = grid;
    const u0 = grid.u;
    const v0 = grid.v;
    const uTmp = this.uTmp;
    const vTmp = this.vTmp;
    const damp = Math.pow(this.velocityDissipation, dt * 60);

    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const i = grid.idx(cx, cy);
        const sx = cx + 0.5 - dt * u0[i];
        const sy = cy + 0.5 - dt * v0[i];
        uTmp[i] = grid.sample(u0, sx, sy) * damp;
        vTmp[i] = grid.sample(v0, sx, sy) * damp;
      }
    }

    grid.u = uTmp;
    grid.v = vTmp;
    this.uTmp = u0;
    this.vTmp = v0;
  }

  project() {
    const grid = this.grid;
    const { cols, rows } = grid;
    const u = grid.u;
    const v = grid.v;
    const p = this.pressure;
    const div = this.divergence;

    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const i = grid.idx(cx, cy);
        const left = grid.idx(Math.max(cx - 1, 0), cy);
        const right = grid.idx(Math.min(cx + 1, cols - 1), cy);
        const up = grid.idx(cx, Math.max(cy - 1, 0));
        const down = grid.idx(cx, Math.min(cy + 1, rows - 1));
        div[i] = -0.5 * (u[right] - u[left] + v[down] - v[up]);
      }
    }

    p.fill(0);

    for (let it = 0; it < this.iterations; it++) {
      for (let cy = 0; cy < rows; cy++) {
        for (let cx = 0; cx < cols; cx++) {
          const i = grid.idx(cx, cy);
          const left = grid.idx(Math.max(cx - 1, 0), cy);
          const right = grid.idx(Math.min(cx + 1, cols - 1), cy);
          const up = grid.idx(cx, Math.max(cy - 1, 0));
          const down = grid.idx(cx, Math.min(cy + 1, rows - 1));
          p[i] = (div[i] + p[left] + p[right] + p[up] + p[down]) * 0.25;
        }
      }
    }

    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const i = grid.idx(cx, cy);
        const left = grid.idx(Math.max(cx - 1, 0), cy);
        const right = grid.idx(Math.min(cx + 1, cols - 1), cy);
        const up = grid.idx(cx, Math.max(cy - 1, 0));
        const down = grid.idx(cx, Math.min(cy + 1, rows - 1));
        u[i] -= 0.5 * (p[right] - p[left]);
        v[i] -= 0.5 * (p[down] - p[up]);
      }
    }
  }

  advectDensity(dt) {
    const grid = this.grid;
    const { cols, rows } = grid;
    const density0 = grid.density;
    const dTmp = this.dTmp;
    const damp = Math.pow(this.densityDissipation, dt * 60);

    for (let cy = 0; cy < rows; cy++) {
      for (let cx = 0; cx < cols; cx++) {
        const i = grid.idx(cx, cy);
        const sx = cx + 0.5 - dt * grid.u[i];
        const sy = cy + 0.5 - dt * grid.v[i];
        dTmp[i] = grid.sample(density0, sx, sy) * damp;
      }
    }

    grid.density = dTmp;
    this.dTmp = density0;
  }
}
