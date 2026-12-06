/* Four-stage route selection view. */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);
  }

  function render(levels, completedCount = 0) {
    const fourStages = levels.slice(0, 4);
    return `<div class="level-cards" aria-label="Four expedition stages">
      ${fourStages.map((level, index) => {
        const locked = index > completedCount;
        const completed = index < completedCount;
        const status = locked ? 'LOCKED' : completed ? 'COMPLETED' : 'UNLOCKED';
        return `<button type="button" class="level-card" data-level="${index}" ${locked ? 'disabled aria-disabled="true"' : ''}>
          <b>${completed ? '✓ ' : ''}0${index + 1} · ${escapeHtml(level.name)}</b>
          <span>${escapeHtml(level.difficulty)} · ${status}</span>
        </button>`;
      }).join('')}
    </div>`;
  }

  global.G1385LevelSelect = Object.freeze({ render });
})(window);
