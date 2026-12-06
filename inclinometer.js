/* Angle state and grade matching for the pigment-shift inclinometer. */
(function (global) {
  'use strict';

  function create({ min = -40, max = 40, degreesPerSecond = 40 } = {}) {
    return { angle: 0, min, max, degreesPerSecond };
  }

  function reset(instrument, angle = 0) {
    instrument.angle = Math.max(instrument.min, Math.min(instrument.max, angle));
    return instrument.angle;
  }

  function adjust(instrument, up, down, deltaTime) {
    const direction = Number(Boolean(down)) - Number(Boolean(up));
    const dt = Math.min(Math.max(deltaTime, 0), 1 / 20);
    const before = instrument.angle;
    instrument.angle = Math.max(
      instrument.min,
      Math.min(instrument.max, before + direction * instrument.degreesPerSecond * dt)
    );
    return instrument.angle !== before;
  }

  function gradeError(instrument, targetAngle = 0) {
    return Math.abs(instrument.angle - targetAngle);
  }

  global.G1385Inclinometer = Object.freeze({ create, reset, adjust, gradeError });
})(window);
