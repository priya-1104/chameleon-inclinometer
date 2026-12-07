/* Stage 1: an open, calm canopy route for balance practice. */
(function (global) {
  'use strict';

  global.G1385LevelOneMap = Object.freeze({
    name: 'Jungle Balance Training',
    short: 'Jungle Balance',
    difficulty: 'BEGINNER',
    goal: 'Balance the crate and follow the glowing vine to camp.',
    sequence: [2],
    loads: ['Supply crate'],
    path: [
      { x: 85, y: 420 },
      { x: 245, y: 385, c: 2, a: -10 },
      { x: 400, y: 425, c: 2, a: 10 },
      { x: 565, y: 355, c: 2, a: -16 },
      { x: 740, y: 380, c: 2, a: 7 },
      { x: 875, y: 300 }
    ],
    hazards: [],
    predators: [],
    platforms: [],
    tiles: []
  });
})(window);
