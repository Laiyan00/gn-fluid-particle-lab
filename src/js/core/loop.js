export function createLoop(onTick) {
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let frames = 0;
  let fps = 0;

  function frame(now) {
    // Batasi dt maks 0.05s agar animasi tidak "melompat" saat ganti tab
    const dt = Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
    lastTime = now;

    elapsed += dt;
    frames += 1;
    if (elapsed >= 0.5) {
      fps = Math.round(frames / elapsed);
      elapsed = 0;
      frames = 0;
    }

    onTick(dt, fps);
    rafId = requestAnimationFrame(frame);
  }

  return {
    start() {
      if (rafId !== null) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(frame);
    },
    stop() {
      if (rafId === null) return;
      cancelAnimationFrame(rafId);
      rafId = null;
    },
  };
}
