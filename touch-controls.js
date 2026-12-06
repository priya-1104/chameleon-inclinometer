/* Pointer and keyboard activation for the on-screen control pad. */
(function (global) {
  'use strict';

  function bind({ keys, onAction, onPigmentCycle }, root = document) {
    const unbind = [];

    root.querySelectorAll('[data-key]').forEach(button => {
      const key = button.dataset.key;
      if (key === 'Space') {
        const action = () => onAction();
        button.addEventListener('click', action);
        unbind.push(() => button.removeEventListener('click', action));
        return;
      }

      const setPressed = value => {
        keys[key] = value;
        keys[key.toLowerCase()] = value;
        button.classList.toggle('pressed', value);
        button.setAttribute('aria-pressed', String(value));
      };
      const down = event => {
        event.preventDefault();
        if (button.setPointerCapture && event.pointerId !== undefined) {
          try { button.setPointerCapture(event.pointerId); } catch {}
        }
        setPressed(true);
      };
      const up = () => setPressed(false);
      const keyboardClick = event => {
        if (event.detail !== 0) return;
        setPressed(true);
        global.setTimeout(up, 180);
      };
      button.addEventListener('pointerdown', down);
      button.addEventListener('pointerup', up);
      button.addEventListener('pointercancel', up);
      button.addEventListener('lostpointercapture', up);
      button.addEventListener('click', keyboardClick);
      unbind.push(() => {
        button.removeEventListener('pointerdown', down);
        button.removeEventListener('pointerup', up);
        button.removeEventListener('pointercancel', up);
        button.removeEventListener('lostpointercapture', up);
        button.removeEventListener('click', keyboardClick);
        setPressed(false);
      });
    });

    root.querySelectorAll('[data-pigment-cycle]').forEach(button => {
      const cycle = () => onPigmentCycle();
      button.addEventListener('click', cycle);
      unbind.push(() => button.removeEventListener('click', cycle));
    });

    return () => unbind.forEach(remove => remove());
  }

  global.G1385TouchControls = Object.freeze({ bind });
})(window);
