/* Accessible balance and angle readout for the HUD. */
(function (global) {
  'use strict';

  const COLORS = { steady: '#bef36c', caution: '#ffbd67', critical: '#ff6758' };
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

  function create({ track, indicator, status, angleValue, needle, gauge }) {
    function update({ angle = 0, targetAngle = 0, pressure = 0, weight = 1 } = {}) {
      const offset = angle - targetAngle;
      const weightedOffset = offset * Math.max(.25, weight);
      const balance = clamp(Math.abs(weightedOffset) / 38 + Math.max(0, pressure) * .17, 0, 1);
      const state = balance < .29 ? 'steady' : balance < .58 ? 'caution' : 'critical';
      const position = clamp(50 + weightedOffset / 38 * 40, 10, 90);

      indicator.style.left = `${position}%`;
      status.textContent = state.toUpperCase();
      status.style.color = COLORS[state];
      status.dataset.state = state;
      track.setAttribute('aria-valuenow', String(Math.round(offset)));
      track.setAttribute('aria-valuetext', `${state}, ${Math.round(offset)} degrees from route grade`);
      angleValue.textContent = String(Math.round(angle));
      gauge.setAttribute('aria-valuenow', String(Math.round(angle)));
      needle.style.transform = `rotate(${-90 + angle}deg)`;
      return { balance, state, offset };
    }

    return Object.freeze({ update });
  }

  global.G1385BalanceMeter = Object.freeze({ create });
})(window);
