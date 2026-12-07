/* Per-load mass factors for grade tolerance and the balance instrument. */
(function (global) {
  'use strict';

  function create() {
    let weights = [1];

    function reset(loadWeights = []) {
      weights = loadWeights.length ? loadWeights.map(weight => Math.max(.25, Number(weight) || 1)) : [1];
    }

    function weight(loadIndex = 0) {
      return weights[loadIndex] ?? weights.at(-1) ?? 1;
    }

    function weightedError(error, loadIndex = 0) {
      return Math.abs(error) * weight(loadIndex);
    }

    return Object.freeze({ reset, weight, weightedError });
  }

  global.G1385CargoBalance = Object.freeze({ create });
})(window);
