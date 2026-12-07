/* Periodic camouflage, visible danger zones, and predator exposure timers. */
(function (global) {
  'use strict';

  const DANGER_MS = 2_800;
  const EYE_RADIUS = 1.35;

  function visibleAt(index, time) {
    return Math.sin(time * 1.7 + index * 2) > .1;
  }

  function create() {
    const exposure = new Map();

    function update(predators, player, deltaTime, time) {
      const dt = Math.min(Math.max(deltaTime, 0), .1);
      let warning = false;
      let caught = false;
      let pressure = 0;
      predators.forEach(([x, y, radius], index) => {
        const distance = Math.hypot(player.x - x, player.y - y);
        const inside = distance < radius;
        const visible = visibleAt(index, time);
        const state = exposure.get(index) || { seconds: 0, armed: false };
        if (visible && inside) state.armed = true;
        if (inside && state.armed) state.seconds += dt;
        else if (!inside) {
          state.seconds = Math.max(0, state.seconds - dt * 1.2);
          if (state.seconds === 0) state.armed = false;
        }
        if (visible && distance < radius * EYE_RADIUS) warning = true;
        if (state.seconds >= DANGER_MS / 1000) caught = true;
        pressure = Math.max(pressure, Math.min(1, state.seconds / (DANGER_MS / 1000)));
        exposure.set(index, state);
      });
      return { warning, caught, pressure };
    }

    function draw(context, predators, time, player) {
      predators.forEach(([x, y, radius], index) => {
        const visible = visibleAt(index, time);
        const near = Math.hypot(player.x - x, player.y - y) < radius * EYE_RADIUS;
        context.save();
        context.globalAlpha = visible ? 1 : .14;
        if (visible) {
          context.fillStyle = '#ef655044';
          context.beginPath();
          context.arc(x, y, radius, 0, Math.PI * 2);
          context.fill();
          context.strokeStyle = '#ff725b99';
          context.setLineDash([7, 7]);
          context.stroke();
          context.setLineDash([]);
        }
        context.fillStyle = '#07150f';
        context.beginPath();
        context.ellipse(x, y, 21, 11, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = visible ? '#f44b39' : '#567445';
        for (const dx of [-7, 7]) {
          context.beginPath();
          context.ellipse(x + dx, y, 3, 5, 0, 0, Math.PI * 2);
          context.fill();
        }
        if (visible && near) {
          context.globalAlpha = 1;
          context.fillStyle = '#ffb479';
          context.font = 'bold 10px DM Mono';
          context.textAlign = 'center';
          context.fillText('MOVE', x, y - radius - 10);
        }
        context.restore();
      });
    }

    function reset() { exposure.clear(); }

    return Object.freeze({ update, draw, reset });
  }

  global.G1385CamouflagePredators = Object.freeze({ create, DANGER_MS });
})(window);
