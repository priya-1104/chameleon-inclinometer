/* Stage 3: expert emerald labyrinth with dual cargo paths. */
(function (global) {
  'use strict';

  global.G1385LevelThreeMap = Object.freeze({
    name: 'Emerald Switchback Labyrinth',
    short: 'Emerald Labyrinth',
    difficulty: 'EXPERT',
    goal: 'Enter the pigment sequence, then deliver both weighted loads.',
    sequence: [2, 1, 0],
    loads: ['Amber seed pod', 'Crystal sap vial'],
    loadWeights: [.85, 1.35],
    path: [
      { x: 70, y: 440 },
      { x: 180, y: 360, c: 2, a: -26 },
      { x: 305, y: 400, c: 1, a: 15 },
      { x: 435, y: 285, c: 0, a: -32 },
      { x: 560, y: 330, c: 2, a: 18 },
      { x: 680, y: 210, c: 1, a: -30 },
      { x: 805, y: 260, c: 0, a: 20 },
      { x: 900, y: 170 }
    ],
    hazards: [[350, 500, 90], [720, 440, 100]],
    predators: [[250, 165, 64], [590, 450, 72], [820, 145, 60]],
    platforms: [],
    tiles: [[245, 475], [480, 440], [650, 375], [770, 325]]
  });
})(window);
