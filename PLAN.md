# Plan for the next AI shift

Written by the team before an AI shift, worked through by one unattended cloud agent. Rewritten for each shift.

Wish of the team (MelvinWolf): no more jump and run. Move freely through a 2D world, dodge people, get to bed.

## Tasks (most important first)
- [x] New world: top-down view (seen at an angle from above, like classic adventure games), 6 rooms in a 2×3 grid. Start bottom right, the bed is top left. Several doors, so there are several routes.
- [x] Each room has its own theme and several people who walk around (cards in one room, beer in another, ...). If one touches you, their minigame starts. Dodging everyone should be almost impossible.
- [x] Sneak / walk / run: sneaking is quiet but slow, running is fast but loud (people hear you from further away) and costs stamina.
- [x] Phone controls: a joystick circle. Direction = where you go, distance from the centre = sneak / walk / run. Keyboard: arrows/WASD, Shift = run, Space = sneak.
- [x] Dev mode: a button on the title screen to start any minigame directly, plus a "no people" walk mode.
- [x] New minigames: stargazing (balcony), Blood on the Clocktower (living room), cuddling (dorm).
- [x] Variants: every type of minigame gets a second, slightly different version (e.g. two card games, two beer games), picked at random.
- [x] Update `tests/index.html` (minigames winnable by a bot and lost with no input; the map can be walked from start to bed).
- [x] Update `GAME.md`, `game.json` and texts.

## Don't change
- Existing minigames and their lost-hour animations stay (they become one variant each).
- All game text stays German ("du", gender-neutral), in `js/content.js`.

## Result (filled in by the shift agent)
- Done: everything on the list. The jump and run is gone, the new game is a top-down hostel with 6 rooms, 7 doors and 21 people. Sneak/walk/run with a phone joystick (drag anywhere). Dev mode on the title screen (or `?dev`). 3 new kinds of minigame (stars, Blood on the Clocktower, cuddling) and a second version of every minigame: 18 in total. All tests in `tests/index.html` pass.
- Decisions I made: "isometric" became a slanted top-down view (like classic adventure games), which is easier to read on small phone screens and easier to steer with a joystick. The old minigames stayed exactly as they were. People never leave their own room, so going through a door is a way to escape. The old fixed room order shuffle is gone; instead you choose your own route.
- Not done, and why: nothing skipped. The difficulty is only tested with bots, not with real people yet.
- Look at first: play one round on a phone. If it's too hard or too easy, change `SD.tuning.player` (speeds, how loud you are) and `SD.tuning.npc` (how far people see and how fast they chase) in `js/content.js`. Use the dev mode to try all 18 minigames.
