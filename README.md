# G1385: Chameleon Inclinometer

A self-contained Canvas adventure about moving precious cargo through a chromatic jungle. The game has exactly four playable levels and saves unlocked stages and best score in browser localStorage.

## Run locally

Open `index.html` in a current desktop or mobile browser. No build tools, dependencies, server, external assets, or backend are required. To deploy, upload `index.html`, `style.css`, `game.js`, and this README to a static host such as Netlify.

## Controls

- **← / →** or **A / D**: move the gecko along the jungle floor.
- **↑ / ↓**: adjust the inclinometer grade. Hold **Shift** with ↑ / ↓ to move vertically.
- **1–4** or click a pigment: select Ember, Tide, Canopy, or Bloom.
- **Space**: haul the load across the next junction when nearby.
- **R**: restart the current stage without resetting unlocks.
- **Esc**: pause or resume.
- Mobile: use the on-screen direction and action buttons. Tap a glowing junction to select its pigment and interact when close.

## Mechanics

The bridge's required grade is shown by its angle marker. Set the inclinometer close to that value before hauling. The balance meter responds to the difference between your grade and the next route segment; staying near the marked grade keeps cargo stable. Pigments control the vine color and each junction's active pathway. In expert and master stages, choose the displayed pigment sequence to unlock the route. Cracked tiles collapse two seconds after being stepped on, and predator eyes pulse visible danger circles. Remain inside a visible danger circle too long and the stage fails. The master level adds moving bridge platforms and timed vine sections with a visible ten-second crossing window.

## The four levels

1. **Jungle Balance Training — Beginner:** one calm route and a single supply crate.
2. **Predator Jungle Challenge — Advanced:** branching pigment routes, crumbling tiles, and camouflage predators.
3. **Emerald Switchback Labyrinth — Expert:** a three-node pigment sequence, two cargo deliveries, narrow switchbacks, and hazards.
4. **Chromatic Tempest Sanctuary — Master:** four pigment nodes, three cargo deliveries, moving platforms, hazards, and the longest route.

Finish a level to unlock the next one. Completed stages stay replayable from the route selection screen. Restarting only resets the active run. The best score and unlocked level are stored locally in the browser.
