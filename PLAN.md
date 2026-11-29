# Plan for the next AI shift

Written by the team before an AI shift, worked through by one unattended cloud agent. Rewritten for each shift.

Wish of the team (MelvinWolf): no more jump and run. Move freely through a 2D world, dodge people, get to bed.

## Tasks (most important first)
- [ ] New world: top-down view (seen at an angle from above, like classic adventure games), 6 rooms in a 2×3 grid. Start bottom right, the bed is top left. Several doors, so there are several routes.
- [ ] Each room has its own theme and several people who walk around (cards in one room, beer in another, ...). If one touches you, their minigame starts. Dodging everyone should be almost impossible.
- [ ] Sneak / walk / run: sneaking is quiet but slow, running is fast but loud (people hear you from further away) and costs stamina.
- [ ] Phone controls: a joystick circle. Direction = where you go, distance from the centre = sneak / walk / run. Keyboard: arrows/WASD, Shift = run, Space = sneak.
- [ ] Dev mode: a button on the title screen to start any minigame directly, plus a "no people" walk mode.
- [ ] New minigames: stargazing (balcony), Blood on the Clocktower (living room), cuddling (dorm).
- [ ] Variants: every type of minigame gets a second, slightly different version (e.g. two card games, two beer games), picked at random.
- [ ] Update `tests/index.html` (minigames winnable by a bot and lost with no input; the map can be walked from start to bed).
- [ ] Update `GAME.md`, `game.json` and texts.

## Don't change
- Existing minigames and their lost-hour animations stay (they become one variant each).
- All game text stays German ("du", gender-neutral), in `js/content.js`.

## Result (filled in by the shift agent)
- Done:
- Not done, and why:
- Look at first:
