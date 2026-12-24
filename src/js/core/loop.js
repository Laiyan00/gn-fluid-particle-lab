export function createLoop(onTick) {
  const MAX_DT = 0.05;
  let rafId = null;
  let lastTime = 0;
  let elapsed = 0;
  let frames = 0;
  let fps = 0;

  function frame(now) {
    // dt fisika dibatasi maks 0.05s agar aman saat ganti tab/refresh rate tinggi.
    // FPS dihitung dari waktu nyata (bukan dt yang di-clamp) supaya HUD tetap akurat.
    const rawDt = Math.max(0, (now - lastTime) / 1000);
    const dt = Math.min(rawDt, MAX_DT);
    lastTime = now;

    elapsed += rawDt;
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
