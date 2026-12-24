const PALETTES = {
  normal: { r: 0, g: 255, b: 170 },
  transAm: { r: 255, g: 70, b: 130 },
};

export class FluidRenderer {
  constructor(grid, options = {}) {
    this.grid = grid;
    this.exposure = options.exposure ?? 1.15;
    this.opacity = options.opacity ?? 0.9;
    this.palettes = { ...PALETTES, ...(options.palettes || {}) };

    this.canvas = document.createElement('canvas');
    this.canvas.width = grid.cols;
    this.canvas.height = grid.rows;
    this.ctx = this.canvas.getContext('2d');
    this.imageData = this.ctx.createImageData(grid.cols, grid.rows);
  }

  render(ctx, width, height, mode = 'normal') {
    const grid = this.grid;
    const palette = this.palettes[mode] || this.palettes.normal;
    const density = grid.density;
    const data = this.imageData.data;

    for (let i = 0; i < density.length; i++) {
      const raw = density[i];
      const d = raw > 0 ? 1 - Math.exp(-raw * this.exposure) : 0;
      const offset = i * 4;

      if (d < 0.004) {
        data[offset + 3] = 0;
        continue;
      }

      const boost = d * d * 0.65;
      data[offset] = Math.min(255, palette.r + (255 - palette.r) * boost);
      data[offset + 1] = Math.min(255, palette.g + (255 - palette.g) * boost);
      data[offset + 2] = Math.min(255, palette.b + (255 - palette.b) * boost);
      data[offset + 3] = Math.min(255, d * this.opacity * 255);
    }

    this.ctx.putImageData(this.imageData, 0, 0);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.canvas, 0, 0, grid.cols, grid.rows, 0, 0, width, height);
    ctx.restore();
  }
}
