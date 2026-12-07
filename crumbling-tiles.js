/* Two-second unstable floor timers, collapse visuals, and fall checks. */
(function (global) {
  'use strict';

  const CRUMBLE_MS = 2_000;
  const RADIUS = 27;

  function create() {
    const timers = new Map();

    function keyFor(x, y) { return `${x}_${y}`; }

    function update(tiles, player, now = global.performance.now()) {
      let fell = false;
      const collapsed = [];
      for (const [x, y] of tiles) {
        const key = keyFor(x, y);
        let tile = timers.get(key);
        if (Math.hypot(player.x - x, player.y - y) < RADIUS && !tile) {
          tile = { startedAt: now, collapsed: false };
          timers.set(key, tile);
        }
        if (!tile) continue;
        if (!tile.collapsed && now - tile.startedAt >= CRUMBLE_MS) {
          tile.collapsed = true;
          collapsed.push(key);
        }
        if (tile.collapsed && Math.hypot(player.x - x, player.y - y) < RADIUS) fell = true;
      }
      return { fell, collapsed };
    }

    function draw(context, tiles, now = global.performance.now()) {
      for (const [x, y] of tiles) {
        const tile = timers.get(keyFor(x, y));
        const remaining = tile ? Math.max(0, CRUMBLE_MS - (now - tile.startedAt)) : CRUMBLE_MS;
        context.save();
        if (tile?.collapsed) {
          context.fillStyle = '#09150f';
          context.beginPath();
          context.ellipse(x, y, 25, 12, 0, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = '#9b6345';
          context.lineWidth = 2;
          for (let i = 0; i < 5; i++) {
            const angle = i * Math.PI * 2 / 5 + .3;
            context.beginPath();
            context.moveTo(x + Math.cos(angle) * 14, y + Math.sin(angle) * 7);
            context.lineTo(x + Math.cos(angle) * 29, y + Math.sin(angle) * 16);
            context.stroke();
          }
        } else {
          if (tile && remaining < 700) context.translate(Math.sin(now * .04) * 2.5, 0);
          context.beginPath();
          context.roundRect(x - 23, y - 11, 46, 22, 5);
          context.fillStyle = tile && remaining < 700 ? '#78603a' : '#51613b';
          context.fill();
          context.strokeStyle = tile && remaining < 700 ? '#ff8055' : '#93a662';
          context.lineWidth = 1;
          context.stroke();
          context.strokeStyle = '#b2c783';
          context.beginPath();
          context.moveTo(x - 7, y - 7);
          context.lineTo(x + 2, y + 1);
          context.lineTo(x - 4, y + 8);
          context.moveTo(x + 10, y - 7);
          context.lineTo(x + 3, y - 1);
          context.stroke();
          if (tile) {
            context.fillStyle = remaining < 700 ? '#ffbd67' : '#f5d08c';
            context.font = 'bold 10px DM Mono';
            context.textAlign = 'center';
            context.fillText((remaining / 1000).toFixed(1), x, y - 17);
          }
        }
        context.restore();
      }
    }

    function reset() { timers.clear(); }

    return Object.freeze({ update, draw, reset });
  }

  global.G1385CrumblingTiles = Object.freeze({ create, CRUMBLE_MS });
})(window);
