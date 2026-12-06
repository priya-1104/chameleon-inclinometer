/* Shared HTML5 Canvas setup and procedural jungle backdrop. */
(function (global) {
  'use strict';

  function resize(canvas, context, width, height) {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = Math.max(1, global.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio));
    const scale = Math.min(canvas.width / width, canvas.height / height);
    context.setTransform(
      scale,
      0,
      0,
      scale,
      (canvas.width - width * scale) / 2,
      (canvas.height - height * scale) / 2
    );
    return scale;
  }

  function drawBackdrop(context, width, height, level, time) {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, level === 3 ? '#25304a' : level === 2 ? '#143729' : '#19412d');
    gradient.addColorStop(.65, level === 3 ? '#18302a' : '#173c28');
    gradient.addColorStop(1, '#10291d');
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    const canopyColors = ['#204a32', '#193c2b', '#153424'];
    for (let layer = 0; layer < canopyColors.length; layer++) {
      context.fillStyle = canopyColors[layer];
      context.beginPath();
      context.moveTo(0, 140 + layer * 36);
      for (let x = 0; x <= width; x += 42) {
        const y = 100 + layer * 55 + Math.sin(x * .019 + layer * 2 + time * .15) * 26;
        context.quadraticCurveTo(x - 20, y - 32, x, y);
      }
      context.lineTo(width, 0);
      context.lineTo(0, 0);
      context.fill();
    }

    for (let i = 0; i < 42; i++) {
      const x = (i * 137 + time * (7 + i % 5)) % width;
      const y = 40 + (i * 71) % 480;
      context.globalAlpha = .15 + .35 * (Math.sin(time * 1.4 + i) + 1) / 2;
      context.fillStyle = i % 4 === 0 ? '#d0f58a' : '#8ee4b0';
      context.beginPath();
      context.arc(x, y, 1.3 + i % 3 * .3, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;

    const islandY = [510, 525, 535, 540][level] || 510;
    context.fillStyle = '#1c402b';
    context.beginPath();
    context.moveTo(0, islandY);
    for (let x = 0; x <= width; x += 35) {
      context.quadraticCurveTo(x - 15, islandY - 24 + Math.sin(x * .03) * 10, x, islandY);
    }
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.fill();
  }

  global.G1385CanvasRenderer = Object.freeze({ resize, drawBackdrop });
})(window);
