/* Guided prompts for the Beginner stage. */
(function (global) {
  'use strict';

  const lessons = [
    ['Meet your field instrument', 'This inclinometer sets the grade of each jungle vine. Keep the supply crate steady as you travel.'],
    ['Tune the path grade', 'Use ↑ and ↓ to match the angle marker to the next switchback. A close match keeps the load in the green zone.'],
    ['Wake the Canopy vine', 'Choose the green Canopy node, or press 3. The matching vine glows when it is ready.'],
    ['Find a steady balance', 'Watch the balance meter. Adjust the grade until the indicator rests in the safe zone.'],
    ['Cross the switchback', 'Move near the glowing junction and press Space or HAUL. Match each new angle before crossing.'],
    ['Deliver the crate', 'Follow the Canopy route to the camp beacon. Your time and score are recorded when you arrive.']
  ];

  function create({ card, stepLabel, title, message, actionButton }) {
    let active = false;
    let step = -1;

    function render() {
      if (!active || step < 0) {
        card.hidden = true;
        return;
      }
      const lesson = lessons[step];
      card.hidden = false;
      stepLabel.textContent = `FIELD LESSON ${step + 1} / ${lessons.length}`;
      title.textContent = lesson[0];
      message.textContent = lesson[1];
      actionButton.hidden = step !== 0 && step !== lessons.length - 1;
      actionButton.textContent = step === lessons.length - 1 ? 'CLOSE LESSON' : 'BEGIN';
    }

    function start(enabled) {
      active = Boolean(enabled);
      step = active ? 0 : -1;
      render();
    }

    function advance(expectedStep) {
      if (!active || step !== expectedStep || step >= lessons.length - 1) return;
      step++;
      render();
    }

    function close() {
      active = false;
      render();
    }

    actionButton.addEventListener('click', () => {
      if (step === 0) advance(0);
      else if (step === lessons.length - 1) close();
    });

    return Object.freeze({
      start,
      angleChanged: () => advance(1),
      pigmentSelected: index => { if (index === 2) advance(2); },
      balanceReady: safe => { if (safe) advance(3); },
      checkpoint: route => { if (route > 0) advance(4); },
      close
    });
  }

  global.G1385LevelOneTutorial = Object.freeze({ create });
})(window);
