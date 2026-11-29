# Game: Sleepdefense, Team Ceres

Shared notes for this team and its AI agents. Agents: read this at the start of every session and keep it short and current.

## Team
- Size: 1 (solo team)
- MelvinWolf

## Concept
- Jump and run set in the hostel. It's 22:00 and your bed is in another building: get to the front door (far right) as early as you can. Your exit time is your score.
- The room order changes every game (see `setOrder` in `js/level.js`). Each room stays within 2 places of its standard spot, the kitchen is always 5th or 6th, and the exit is always last. Standard positions in `js/level.js` don't change; never hardcode world positions in `js/render.js`.
- Six events try to keep you up. Standard order: cards, dance, AI doom talk, beer (people sitting in the Sitzecke; there is no bar), deep talk, air fryer (around midnight). Each is hard but possible to dodge.
- Getting caught starts an easy minigame. Win: carry on, and that event is over for the night. Lose: an animation plays while the clock jumps ahead one hour, then you carry on from the same spot and that event is over too. You never go back to the start, and there is no game over.
- The clock runs while you move and during minigames. It stops while you read instructions.
- Air fryer minigame: dodge snacks in 3 lanes and catch 5 toothbrushes as an excuse ("hab schon Zähne geputzt"). The 3rd snack loses.
- Green puddles slow you down. The ending depends on your exit time.
- All text in the game is German ("du", gender-neutral). It's an inside joke for the academy; more jokes will be added.

## Controls
- Move: ← → or A D. Jump: Space, ↑ or W (hold for higher).
- Pause: P or Esc. Sound: M.
- Phone: on-screen buttons, portrait and landscape. In minigames, tap anywhere.

## Files
- `index.html`: page and script loading order
- `style.css`: page layout, touch buttons, dialogs
- `js/content.js`: **all text and jokes**, plus difficulty settings (`SD.tuning`)
- `js/level.js`: level layout, hazards and player physics (no drawing)
- `js/minigames.js`: minigame rules (no drawing)
- `js/render.js`: all drawing, including the lost-hour animations (`LAPSE`)
- `js/audio.js`: generated sound effects
- `js/game.js`: game flow, input, screen layout, main loop
- `assets/fonts/`: Jersey 20 (SIL Open Font License, see `OFL.txt`)
- `tests/index.html`: open in a browser after changing the level or difficulty (takes a few minutes). Checks that every event can be dodged, the level can be finished, and the minigames can be won and lost.
- `game.json`: title and description for the workshop gallery

## Currently working on
- Solo team, so this is not tracked

## Ideas / next steps
- Add the academy's inside jokes to `js/content.js`
- Play it on real phones, check the sound, and adjust the difficulty
