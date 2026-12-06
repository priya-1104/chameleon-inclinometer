/* Keyboard state and browser-scroll prevention for game input. */
(function (global) {
  'use strict';

  const preventBrowserAction = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ']);

  function bind(handlers, keys = Object.create(null), target = global) {
    function keydown(event) {
      if (preventBrowserAction.has(event.key) || event.code === 'Space') event.preventDefault();
      keys[event.key] = true;
      keys[event.key.toLowerCase()] = true;
      if (!event.repeat && handlers.onDown) handlers.onDown(event, keys);
    }

    function keyup(event) {
      keys[event.key] = false;
      keys[event.key.toLowerCase()] = false;
      if (handlers.onUp) handlers.onUp(event, keys);
    }

    target.addEventListener('keydown', keydown);
    target.addEventListener('keyup', keyup);
    return {
      keys,
      destroy() {
        target.removeEventListener('keydown', keydown);
        target.removeEventListener('keyup', keyup);
      }
    };
  }

  global.G1385KeyboardControls = Object.freeze({ bind });
})(window);
