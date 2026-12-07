/* Pigment-to-bridge activation rules shared by gameplay and rendering. */
(function (global) {
  'use strict';

  function create(path, pigmentNames) {
    function requiredPigment(segmentIndex) {
      const pigment = path[segmentIndex]?.c;
      return Number.isInteger(pigment) ? pigment : null;
    }

    function canActivate(segmentIndex, selectedPigment) {
      const required = requiredPigment(segmentIndex);
      return required === null || required === selectedPigment;
    }

    function isActive(segmentIndex, selectedPigment, progressedSegments = 0) {
      if (segmentIndex <= progressedSegments) return true;
      const required = requiredPigment(segmentIndex);
      if (required !== null) return required === selectedPigment;
      return segmentIndex === progressedSegments + 1;
    }

    function color(segmentIndex, selectedPigment, palette) {
      return palette[requiredPigment(segmentIndex) ?? selectedPigment];
    }

    function status(segmentIndex, selectedPigment) {
      const required = requiredPigment(segmentIndex);
      if (required === null) return `${pigmentNames[selectedPigment]} pathway ready`;
      return required === selectedPigment
        ? `${pigmentNames[required]} pathway active`
        : `Select ${pigmentNames[required]} for this bridge`;
    }

    return Object.freeze({ requiredPigment, canActivate, isActive, color, status });
  }

  global.G1385VineNetwork = Object.freeze({ create });
})(window);
