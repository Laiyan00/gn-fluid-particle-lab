export class FluidGrid {
  constructor(width, height, cellSize) {
    this.cellSize = Math.max(1, cellSize);
    this.width = width;
    this.height = height;
    this.cols = Math.max(1, Math.ceil(width / this.cellSize));
    this.rows = Math.max(1, Math.ceil(height / this.cellSize));

    const size = this.cols * this.rows;
    // Kecepatan dalam satuan sel per detik.
    this.u = new Float32Array(size);
    this.v = new Float32Array(size);
    this.density = new Float32Array(size);
  }

  get size() {
    return this.cols * this.rows;
  }

  idx(cx, cy) {
    return cy * this.cols + cx;
  }

  // x dan y dalam satuan sel, dengan pusat sel i di koordinat i + 0.5.
  sample(field, x, y) {
    const fx = Math.min(Math.max(x - 0.5, 0), this.cols - 1);
    const fy = Math.min(Math.max(y - 0.5, 0), this.rows - 1);

    const x0 = Math.floor(fx);
    const y0 = Math.floor(fy);
    const x1 = Math.min(x0 + 1, this.cols - 1);
    const y1 = Math.min(y0 + 1, this.rows - 1);

    const tx = fx - x0;
    const ty = fy - y0;

    const top = field[y0 * this.cols + x0] * (1 - tx) + field[y0 * this.cols + x1] * tx;
    const bottom = field[y1 * this.cols + x0] * (1 - tx) + field[y1 * this.cols + x1] * tx;

    return top * (1 - ty) + bottom * ty;
  }

  clear() {
    this.u.fill(0);
    this.v.fill(0);
    this.density.fill(0);
  }
}
