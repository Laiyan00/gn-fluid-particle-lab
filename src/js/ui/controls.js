export function createHUD(containerId, system, fluid = null) {
  const container = document.getElementById(containerId);
  if (!container) {
    throw new Error(`Container #${containerId} tidak ditemukan.`);
  }

  container.innerHTML = `
    <div class="hud-header">
      <span class="hud-title" id="hud-mode-label">${system.preset.name}</span>
      <span id="hud-fps">0 FPS</span>
    </div>
    <div class="hud-stats">
      <span>Particles</span>
      <span id="hud-particles">0</span>
    </div>
    <div class="hud-stats">
      <span>Fluid Grid</span>
      <span id="hud-fluid-grid">${fluid ? fluid.info : '-'}</span>
    </div>
    <div class="hud-control">
      <label for="hud-rate">
        <span>Spawn Rate</span>
        <span id="hud-rate-val">${system.spawnRateOverride ?? system.preset.spawnRate}</span>
      </label>
      <input id="hud-rate" type="range" min="40" max="600" step="10" value="${system.preset.spawnRate}" />
    </div>
    <div class="hud-control">
      <label for="hud-speed">
        <span>Speed Scale</span>
        <span id="hud-speed-val">1.0x</span>
      </label>
      <input id="hud-speed" type="range" min="0.4" max="2.5" step="0.1" value="1.0" />
    </div>
    <div class="hud-actions">
      <button type="button" class="hud-btn" id="hud-burst">Burst</button>
      <button type="button" class="hud-btn" id="hud-clear">Clear</button>
    </div>
    <button type="button" class="hud-btn hud-btn-full" id="hud-toggle-mode">
      Toggle Trans-Am [T]
    </button>
    ${
      fluid
        ? `<button type="button" class="hud-btn hud-btn-full" id="hud-fluid-toggle">Fluid: ${
            fluid.enabled ? 'ON' : 'OFF'
          }</button>`
        : ''
    }
    <div class="hud-hint">Hold Click di kanvas untuk burst</div>
  `;

  const modeLabel = container.querySelector('#hud-mode-label');
  const fpsEl = container.querySelector('#hud-fps');
  const particlesEl = container.querySelector('#hud-particles');
  const fluidGridEl = container.querySelector('#hud-fluid-grid');
  const rateInput = container.querySelector('#hud-rate');
  const rateVal = container.querySelector('#hud-rate-val');
  const speedInput = container.querySelector('#hud-speed');
  const speedVal = container.querySelector('#hud-speed-val');
  const burstBtn = container.querySelector('#hud-burst');
  const clearBtn = container.querySelector('#hud-clear');
  const toggleBtn = container.querySelector('#hud-toggle-mode');
  const fluidToggleBtn = container.querySelector('#hud-fluid-toggle');

  function syncModeUI() {
    const isTransAm = system.mode === 'transAm';
    container.classList.toggle('trans-am', isTransAm);
    modeLabel.textContent = system.preset.name;
    rateInput.value = system.spawnRateOverride ?? system.preset.spawnRate;
    rateVal.textContent = rateInput.value;
  }

  rateInput.addEventListener('input', () => {
    const val = Number(rateInput.value);
    system.setSpawnRate(val);
    rateVal.textContent = val;
  });

  speedInput.addEventListener('input', () => {
    const val = Number(speedInput.value);
    system.setSpeedScale(val);
    speedVal.textContent = `${val.toFixed(1)}x`;
  });

  burstBtn.addEventListener('click', () => {
    system.emit(120, 1.8);
  });

  clearBtn.addEventListener('click', () => {
    system.clear();
    if (fluid) fluid.clear();
  });

  toggleBtn.addEventListener('click', () => {
    system.toggleMode();
    syncModeUI();
  });

  if (fluidToggleBtn && fluid) {
    fluidToggleBtn.addEventListener('click', () => {
      fluid.setEnabled(!fluid.enabled);
      fluidToggleBtn.textContent = `Fluid: ${fluid.enabled ? 'ON' : 'OFF'}`;
      if (fluidGridEl) fluidGridEl.textContent = fluid.enabled ? fluid.info : 'OFF';
    });
  }

  syncModeUI();

  return {
    syncModeUI,
    updateStats(fps, particleCount) {
      fpsEl.textContent = `${fps} FPS`;
      particlesEl.textContent = particleCount;
      if (fluidGridEl && fluid) {
        fluidGridEl.textContent = fluid.enabled ? fluid.info : 'OFF';
      }
    },
  };
}
