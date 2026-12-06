/* Main menu view for the expedition. */
(function (global) {
  'use strict';

  function mainMenu({ completed = 0, bestScore = 0 } = {}) {
    const startLabel = completed ? 'CONTINUE EXPEDITION' : 'START EXPEDITION';
    return `<div class="modal">
      <div class="eyebrow">FIELD JOURNAL · EXPEDITION 1385</div>
      <h1>G1385:<br>Chameleon<br>Inclinometer</h1>
      <p>A balance-driven journey through the chromatic jungle. Tune your grade, wake the right vines, and guide each precious cargo home.</p>
      <div class="btn-row">
        <button type="button" class="primary-btn" data-action="start">${startLabel}</button>
        <button type="button" class="secondary-btn" data-action="instructions">HOW TO PLAY</button>
      </div>
      <p class="muted">${completed}/4 stages completed · best score ${bestScore}</p>
    </div>`;
  }

  global.G1385MenuScreen = Object.freeze({ mainMenu });
})(window);
