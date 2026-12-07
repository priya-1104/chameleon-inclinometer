/* Stage 2: connected pigment bridges through a hazardous predator canopy. */
(function (global) {
  'use strict';

  global.G1385LevelTwoMap = Object.freeze({
    name: 'Predator Jungle Challenge',
    short: 'Predator Jungle',
    difficulty: 'ADVANCED',
    goal: 'Switch pigments at each junction. Keep moving through the warning eyes.',
    sequence: [2, 0, 1],
    loads: ['Field supplies'],
    path: [
      { x: 75, y: 440 },
      { x: 205, y: 376, c: 2, a: -20 },
      { x: 330, y: 415, c: 0, a: 14 },
      { x: 490, y: 315, c: 1, a: -25 },
      { x: 620, y: 350, c: 2, a: 12 },
      { x: 790, y: 250, c: 0, a: -18 },
      { x: 890, y: 290 }
    ],
    hazards: [[280, 475, 95], [620, 470, 92]],
    predators: [[430, 180, 78], [740, 420, 68]],
    platforms: [],
    tiles: [[365, 485], [525, 465], [690, 410]]
  });
})(window);
