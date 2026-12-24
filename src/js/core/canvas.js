export function createCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) {
    throw new Error(`Canvas #${canvasId} tidak ditemukan.`);
  }

  const ctx = canvas.getContext('2d');
  const size = { width: 0, height: 0, dpr: 1 };

  function resize() {
    size.dpr = Math.min(window.devicePixelRatio || 1, 2);
    size.width = window.innerWidth;
    size.height = window.innerHeight;

    canvas.width = Math.floor(size.width * size.dpr);
    canvas.height = Math.floor(size.height * size.dpr);
    canvas.style.width = `${size.width}px`;
    canvas.style.height = `${size.height}px`;

    // Reset transform agar skala tidak menumpuk saat jendela di-resize
    ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    canvas,
    ctx,
    getSize: () => ({ width: size.width, height: size.height }),
    destroy: () => window.removeEventListener('resize', resize),
  };
}
