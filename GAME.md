# Game: Sleepdefense, Team Ceres

Shared notes for this team and its AI agents. Agents: read this at the start of every session and keep it short and current.

## Team
- Size: 1 (solo team)
- MelvinWolf

## Concept
- Endless-runner style (3D hallway seen from behind the player). It's 22:00, you run through the whole hostel to your bed. Your arrival time is your score.
- Route (always the same order): Aufenthaltsraum → Tanzfläche → Küche → Lounge → Balkon → Schlafsaal (bed at the end). Each room is a long hallway with a turn in the middle and a turn at the door. Turn directions are random each run; a big arrow on the end wall shows the way.
- 3 lanes. Swipe/arrow left-right = change lane, or take the turn when close to one. Miss a turn: you hit the wall, +10 min. Low things (bags, crates, speakers) = jump, hanging things (garlands, disco, laundry) = slide. Tripping costs +5 min.
- People stand in lanes (the kinds from each room). Some step into your lane when you come close (more often later). Run into someone: their minigame starts. Win: carry on. Lose: the clock jumps ahead one hour. Afterwards 2 s where nobody can catch you.
- Balance (bots in `tests/index.html`): a perfect run takes ~85 s and arrives ~00:40; never dodging means ~12 minigames.
- The clock runs while you run and during minigames. It stops while you read instructions.
- All text in the game is German ("du", gender-neutral). It's an inside joke for the academy; more jokes will be added.

## Minigames (id: name)
- cards: Mondkarte / cards2: Mau-Mau
- dance: Moonwalk arrows / dance2: Stopptanz (freeze dance)
- ai: p(doom) slider / ai2: pick the sentence that ends the talk
- drink: beer in the plant / drink2: shell game, find the water
- talk: pick the reaction / talk2: nod in the pauses, don't interrupt
- fryer: catch toothbrushes / fryer2: pass the plates
- stars: tap shooting stars, not planes / stars2: repeat the star order (memory)
- clock: night phase, spot who opens their eyes / clock2: tap when the clock hand points at you
- cuddle: wriggle away from arms / cuddle2: fake sleeping, breathe with the circle

## Controls
- Keyboard: left/right (A/D) = change lane or turn, up/W/Space = jump, down/S = slide. Pause: P or Esc. Sound: M.
- Phone: swipe anywhere (left/right/up/down), a short tap = jump. In minigames, tap anywhere (left/right half, or left/middle/right third).
- Dev mode: "Dev-Modus" on the title screen, or open the game with `?dev` at the end of the address. Start any minigame directly, or run without minigames.

## Files
- `index.html`: page and script loading order
- `style.css`: page layout, dialogs
- `js/content.js`: **all text and jokes**, plus difficulty settings (`SD.tuning.runner`: speeds, room length, how many people, jump/slide, time penalties; plus minigame settings)
- `js/runner.js`: the run: builds the track (rooms, turns, people, obstacles), player lanes/jump/slide/turns, collisions (no drawing)
- `js/minigames.js`: the first 6 minigames (rules only)
- `js/minigames2.js`: the second versions and the new minigames (rules only), and `SD.families` (which minigames each kind of person can start)
- `js/render.js`: drawing helpers, the first 6 minigames, lost-hour animations, end screen
- `js/drawrunner.js`: drawing of the 3D hallway, people, obstacles, the player from behind, and the HUD (clock, room progress)
- `js/drawmini.js`: drawing of the minigames from `minigames2.js` and their lost-hour animations
- `js/audio.js`: generated sound effects
- `js/game.js`: game flow, input (keyboard, swipes), dev mode, screen layout, main loop
- `assets/fonts/`: Jersey 20 (SIL Open Font License, see `OFL.txt`)
- `tests/index.html`: open in a browser after changing the map, the people or a minigame. Checks the track always has a way through, that bots reach the bed (a perfect one without being caught), and that a bot wins every minigame and doing nothing loses.
- `game.json`: title and description for the workshop gallery

## Currently working on
- Solo team, so this is not tracked

## Ideas / next steps
- Play it on real phones and adjust the difficulty (`SD.tuning.runner` in `js/content.js`)
- Add the academy's inside jokes to `js/content.js`
- Maybe: coins/pillows to collect, power-ups (coffee = faster), nicer turn animation
