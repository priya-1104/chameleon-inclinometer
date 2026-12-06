/* Smooth, bounded movement for the trailkeeper. */
(function (global) {
  'use strict';

  const MAX_SPEED = 190;
  const ACCELERATION = 1_250;
  const DRAG = 1_550;

  function create(x, y) {
    return { x, y, vx: 0, vy: 0 };
  }

  function approach(value, target, step) {
    if (value < target) return Math.min(value + step, target);
    if (value > target) return Math.max(value - step, target);
    return value;
  }

  function move(player, keys, deltaTime, bounds = {}) {
    const dt = Math.min(Math.max(deltaTime, 0), 1 / 20);
    const minX = bounds.minX ?? 25;
    const maxX = bounds.maxX ?? 930;
    const minY = bounds.minY ?? 95;
    const maxY = bounds.maxY ?? 540;
    const xInput = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0);
    const yInput = keys.shift
      ? (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0)
      : 0;
    const magnitude = Math.hypot(xInput, yInput) || 1;
    const targetX = xInput / magnitude * MAX_SPEED;
    const targetY = yInput / magnitude * MAX_SPEED;
    const rateX = (xInput ? ACCELERATION : DRAG) * dt;
    const rateY = (yInput ? ACCELERATION : DRAG) * dt;

    player.vx = approach(player.vx || 0, targetX, rateX);
    player.vy = approach(player.vy || 0, targetY, rateY);
    const oldX = player.x;
    const oldY = player.y;
    player.x = Math.max(minX, Math.min(maxX, player.x + player.vx * dt));
    player.y = Math.max(minY, Math.min(maxY, player.y + player.vy * dt));
    if (player.x === minX || player.x === maxX) player.vx = 0;
    if (player.y === minY || player.y === maxY) player.vy = 0;
    return { moved: player.x !== oldX || player.y !== oldY };
  }

  function place(player, x, y) {
    player.x = x;
    player.y = y;
    player.vx = 0;
    player.vy = 0;
  }

  global.G1385PlayerController = Object.freeze({ create, move, place });
})(window);
