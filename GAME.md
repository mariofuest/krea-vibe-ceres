# Game: Sleepdefense, Team Ceres

Shared notes for this team and its AI agents. Agents: read this at the start of every session and keep it short and current.

## Team
- Size: 1 (solo team)
- MelvinWolf

## Concept
- Top-down hostel at night (seen at an angle from above). It's 22:00, start bottom right in the Aufenthaltsraum, your bed is top left in the Schlafsaal. Your arrival time is your score.
- 6 rooms in a 2×3 grid, 7 doors, so there are several routes. Rooms (top row left to right, then bottom row): Schlafsaal, Balkon, Lounge / Küche, Tanzfläche, Aufenthaltsraum.
- 27 people walk around. Each kind starts its own minigame: cards and Blood on the Clocktower (Aufenthaltsraum), dance and beer (Tanzfläche), air fryer and beer (Küche), AI doom talk and deep talk (Lounge), beer and stargazing (Balkon), cuddling and deep talk (Schlafsaal).
- People see you in their cone of sight (drawn on the floor) and hear you in a ring around you. Sneak = slow and quiet (and harder to see), walk = normal, run = fast and loud, costs stamina. When they notice you ("!"), they chase you for a few seconds, but never leave their room. Walking straight to bed gets you caught about 6–7 times (the version with 12 was too hard, about 5 too easy), so dodging everyone is almost impossible. Running is faster than everyone, but only for 2.2 s, then you need 5 s to recover.
- Caught: minigame. Each kind of person has 2 versions, picked at random. Win: carry on. Lose: the clock jumps ahead one hour. Either way that person is done for the night, and you have 2 s where nobody can catch you. No game over.
- The clock runs while you move and during minigames. It stops while you read instructions.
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
- Keyboard: arrows or WASD to move. Shift = run, Space (or C) = sneak. Pause: P or Esc. Sound: M.
- Phone: put a finger down anywhere and drag (joystick). Inner ring = sneak (green), middle = walk, outer ring = run (red). A tiny drag does nothing. If you drag past the ring, it follows your finger. Upright phones show the world zoomed in (1.3×). In portrait there's room for your thumb below the scene. In minigames, tap anywhere (left/right half, or left/middle/right third).
- Dev mode: "Dev-Modus" on the title screen, or open the game with `?dev` at the end of the address. Start any minigame directly, or walk around without people.

## Files
- `index.html`: page and script loading order
- `style.css`: page layout, joystick, dialogs
- `js/content.js`: **all text and jokes**, plus difficulty settings (`SD.tuning`: player speeds, what each kind of person sees and hears, minigame settings)
- `js/world.js`: map, walls, doors, furniture, the people and how they move, player movement (no drawing)
- `js/minigames.js`: the first 6 minigames (rules only)
- `js/minigames2.js`: the second versions and the new minigames (rules only), and `SD.families` (which minigames each kind of person can start)
- `js/render.js`: drawing helpers, the first 6 minigames, lost-hour animations, end screen
- `js/drawworld.js`: drawing of the top-down world and the HUD (clock, mode, stamina, map)
- `js/drawmini.js`: drawing of the minigames from `minigames2.js` and their lost-hour animations
- `js/audio.js`: generated sound effects
- `js/game.js`: game flow, input (keyboard, joystick), dev mode, screen layout, main loop
- `assets/fonts/`: Jersey 20 (SIL Open Font License, see `OFL.txt`)
- `tests/index.html`: open in a browser after changing the map, the people or a minigame. Checks the bed can be reached (also with any door closed), how often you get caught walking straight, and that a bot wins every minigame and doing nothing loses.
- `game.json`: title and description for the workshop gallery

## Currently working on
- Solo team, so this is not tracked

## Ideas / next steps
- Play it on real phones and adjust the difficulty (`SD.tuning.player` and `SD.tuning.npc` in `js/content.js`)
- Add the academy's inside jokes to `js/content.js`
- Maybe: a bigger scene in portrait mode, more rooms, people who switch rooms
