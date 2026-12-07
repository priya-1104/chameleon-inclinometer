/* Ordered pigment-node puzzle state for Expert and Master stages. */
(function (global) {
  'use strict';

  function create() {
    let required = [];
    let cursor = 0;
    let unlocked = true;

    function reset(sequence = [], startUnlocked = false) {
      required = sequence.slice();
      cursor = 0;
      unlocked = Boolean(startUnlocked);
      return status();
    }

    function status() {
      return { progress: cursor, length: required.length, unlocked, expected: unlocked ? null : required[cursor] };
    }

    function choose(pigment) {
      if (unlocked) return { accepted: false, complete: true, ...status() };
      if (pigment !== required[cursor]) return { accepted: false, complete: false, ...status() };
      cursor++;
      unlocked = cursor >= required.length;
      return { accepted: true, complete: unlocked, ...status() };
    }

    return Object.freeze({ reset, choose, status });
  }

  global.G1385PigmentSequence = Object.freeze({ create });
})(window);
