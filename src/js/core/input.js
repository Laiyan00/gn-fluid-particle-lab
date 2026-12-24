export function createInput(canvas) {
  const state = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    isDown: false,
    hasMoved: false,
  };

  function updatePosition(event) {
    const rect = canvas.getBoundingClientRect();
    state.x = event.clientX - rect.left;
    state.y = event.clientY - rect.top;
    state.hasMoved = true;
  }

  function onPointerMove(e) {
    updatePosition(e);
  }

  function onPointerDown(e) {
    updatePosition(e);
    state.isDown = true;
  }

  function onPointerUp() {
    state.isDown = false;
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);

  return {
    getState: () => state,
    destroy() {
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    },
  };
}
