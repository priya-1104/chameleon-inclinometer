/* Selectable color nodes for the chromatic vine console. */
(function (global) {
  'use strict';

  function create({ container, colors, names, onSelect }) {
    let buttons = [];
    let activeIndex = -1;

    function mount() {
      container.replaceChildren();
      buttons = colors.map((color, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'pigment';
        button.style.setProperty('--pig', color);
        button.innerHTML = `<span>${index + 1}</span>`;
        button.title = `${names[index]} pigment`;
        button.setAttribute('aria-label', `${names[index]} pigment node, ${index + 1}`);
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => onSelect(index));
        container.append(button);
        return button;
      });
      activeIndex = -1;
      return buttons;
    }

    function select(index) {
      if (!Number.isInteger(index) || index < 0 || index >= buttons.length || index === activeIndex) return;
      buttons.forEach((button, buttonIndex) => {
        const active = buttonIndex === index;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
      });
      activeIndex = index;
    }

    return Object.freeze({ mount, select });
  }

  global.G1385PigmentNodes = Object.freeze({ create });
})(window);
