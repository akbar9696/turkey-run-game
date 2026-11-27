// Keyboard + mouse controls. Space / Up / click = jump, Down / S = hide,
// Shift / double-click = dash, P = pause, M = mute, R = restart, Enter = start.
export class Input {
  constructor(canvas, hooks) {
    this.hooks = hooks;
    this.hideHeld = false;
    this.keys = new Set();
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); hooks.onJump(); }
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { this.hideHeld = true; hooks.onHide(true); }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') hooks.onDash();
      if (e.code === 'KeyP') hooks.onPause();
      if (e.code === 'KeyM') hooks.onMute();
      if (e.code === 'KeyR') hooks.onRestart();
      if (e.code === 'Enter') hooks.onStart();
    });
    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'ArrowDown' || e.code === 'KeyS') { this.hideHeld = false; hooks.onHide(false); }
    });
    let lastClick = 0;
    canvas.addEventListener('pointerdown', (e) => {
      const now = performance.now();
      if (now - lastClick < 300) hooks.onDash();
      lastClick = now;
      hooks.onJump();
      hooks.onPointer(e.clientX, e.clientY);
    });
    canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); hooks.onHide(true); });
    window.addEventListener('contextmenu', (e) => { if (e.target === canvas) e.preventDefault(); });
    window.addEventListener('mouseup', (e) => { if (e.button === 2) hooks.onHide(false); });
  }
}
