# Game: Sleepdefense, Team Ceres

Shared notes for this team and its AI agents. Agents: read this at the start of every session and keep it short and current.

## Team
- Size: 1 (solo team)
- MelvinWolf

## Concept
- Jump and run set in the hostel (side view). It's 22:00 and your bed is in another building: get to the front door (far right) as early as you can. Your exit time is your score. (We tried a top-down world and a 3D runner in between; the team went back to the jump and run.)
- 6 rooms, each with one event: Aufenthaltsraum (Blood on the Clocktower), Tanzfläche (dance), Lounge (AI doom talk), Sitzecke (beer), Besinnungsraum (deep talk), Küche (air fryer). Then the exit.
- Room order changes every game, with rules (`PLACES` in `js/level.js`): Aufenthaltsraum 1st or 2nd, Besinnungsraum not before 3rd, Küche 5th or 6th, exit always last. 72 orders, never the same twice in a row.
- Every room has 3 versions, picked at random per room. Same length; the event and the furniture move a bit and the people's routine is shifted in time (`VERSIONS` in `js/level.js`). Colours, floor, lights and wall decoration differ (`LOOKS` in `js/drawlevel.js`). Never hardcode world positions in drawing code.
- Fork: every game has **exactly one**, at a random doorway (2nd to 5th room): two small rooms stacked on top of each other (260 wide, so there is always room before and after it), each with its own look and name. Walk through the lower one = its minigame; jump onto the floor between them and walk through the upper one = the other minigame. You can't avoid both. Both sides are always the minigames of rooms still ahead. The room of the side you pick is **removed from the level** (everything after it moves left, won or lost), the other room stays. So no minigame comes twice in a run, there are no free passes and no empty rooms. Keep it that way. (`makeFork`/`removeRoom`/`FORK` in `js/level.js`, `drawFork` in `js/drawlevel.js`, names in `forkRooms` in `js/content.js`.)
- Balance: the 6 minigames with a room take a typical player about 13–18 s to win, so both sides of the fork cost about the same.
- Getting caught starts that event's minigame. Win: carry on, and that event is over for the night. Lose: an animation plays while the clock jumps ahead one hour, then you carry on from the same spot. No game over.
- The clock runs while you move and during minigames. It stops while you read instructions.
- Green puddles slow you down. The ending depends on your exit time.
- Online, the title screen only has "Los geht's" and "Bestenliste". The minigame mode and the "Alle Spiele" gallery link only exist on localhost or when opened as a file, for developing (`DEV` in `js/game.js`).
- Minigame mode (localhost or opened as a file: "Minispiele" on the title screen, or `?games` in the address): play any of the 7 minigames directly, or a random one.
- All text in the game is German ("du", gender-neutral). It's an inside joke for the academy; more jokes will be added.

## Minigames (id: name)
- dance: Fußbus (a polonaise with sung-along "Dubi Dam Dam" lyrics, `lyrics` in `js/content.js`; stay behind the line in 5 lanes)
- ai: stay slightly worried (each answer makes you calmer or more worried, none is neutral; stay in the green zone)
- drink: Wasser statt Bier (shell game, find the water)
- talk: pick the reaction
- fryer: catch toothbrushes
- stars (**only in the minigame mode at the moment**: it has no room, so it can't be at the fork): Sternbild oder nicht? (words appear, tap only the real constellations; word lists in `js/content.js`, official 88 only; each real one needs its shape in `js/starshapes.js`)
- clock: Angeklagt! (Blood on the Clocktower: you are accused, pick the one good defence out of three; accusations in `js/content.js`)

## Controls
- Move: ← → or A D. Jump: Space, ↑ or W (hold for higher). Pause: P or Esc. Sound: M.
- Phone: on-screen buttons, portrait and landscape. In minigames, tap anywhere (left/right half, or left/middle/right third).

## Files
- `index.html`: page and script loading order
- `style.css`: page layout, touch buttons, dialogs
- `js/content.js`: **all text and jokes**, plus difficulty settings (`SD.tuning`: clock speed, minigame settings)
- `js/level.js`: level layout, events (hazards), player physics, room order rules and room versions (no drawing)
- `js/minigames.js`: the rules of the older minigames (talk, fryer)
- `js/minigames2.js`: the second versions and the new minigames (rules only), and `SD.families` (which minigames each kind of person can start)
- `js/starshapes.js`: real constellation shapes for stars (from d3-celestial, BSD licence in `assets/data/`)
- `js/render.js`: drawing helpers, the older minigames (talk, fryer), lost-hour animations, end screen
- `js/drawlevel.js`: drawing of the level: the 3 looks of every room, furniture, events, player, clock and progress bar
- `js/drawmini.js`: drawing of the minigames from `minigames2.js` and their lost-hour animations
- `js/audio.js`: generated sound effects
- `js/game.js`: game flow, input (keyboard, touch buttons), minigame mode, screen layout, main loop
- `assets/fonts/`: Jersey 20 (SIL Open Font License, see `OFL.txt`)
- `server.js`: optional server for the high score list (`node server.js`, Node 22.13+, nothing to install). Serves the game and stores scores in SQLite (`data/highscores.db`, not in Git). Without it the list is simply hidden. Only files listed in `PUBLIC` are served: add new top-level files or folders there.
- `deploy/`: the settings and scripts used on the VPS (Caddy, systemd, updates, backups)
- `js/scores.js`: high score list (title screen and end screen) and name entry (end screen) (talks to `server.js`)
- `tests/index.html`: open in a browser after changing the level, room versions or a minigame (takes about 2 minutes). Checks every event can be dodged in every version, all room orders keep the rules, the level can be finished, and every minigame can be won and lost.
- `assets/teaser.webm` + `assets/teaser.jpg`: ~18 s teaser video (dance floor, Fußbus, lost hour, Sternbild, kitchen, front door and bed) (no sound, 640×360) and still picture for game lists (hover to play). Listed in `game.json` as `preview` and `poster`.
- `tools/teaser/`: records the teaser again after bigger changes: `node tools/teaser/make.js` (needs Chrome/Chromium and ffmpeg with VP8; Playwright's downloads are found automatically). The scenes are in `tools/teaser/driver.js`.
- `game.json`: title, description, `teaser` (one short line), `preview`/`poster` (video and picture) and `play` (where the gallery links to: sleepdefense.melvinwolf.com) for the workshop gallery

## High scores on a server
- Copy the repository to a server with Node 22.13 or newer and run `node server.js` (port 8080, or `PORT=3000 node server.js`). The database file is created in `data/`; back it up to keep the scores.
- Live at https://sleepdefense.melvinwolf.com (Melvin's VPS, behind Caddy, set up with the files in `deploy/`). GitHub Pages uses the same list (`SERVER` in `js/scores.js`, `ALLOW_ORIGIN` on the server).
- Game files update by themselves within about 5 minutes after a push to `main`. **`server.js` and `deploy/` don't** (on purpose, so pushed code never runs on the VPS unchecked). After changing them, someone with access to the VPS has to review and install them: copy `server.js` to `/opt/sleepdefense/` and run `systemctl restart sleepdefense`. Until then the game has to keep working with the old `server.js`. New top-level files or folders also need to be added to `deploy/update.sh`.
- Delete entries on the VPS (as root): `runuser -u sleepdefense -- env DB=/var/lib/sleepdefense/highscores.db node /opt/sleepdefense/server.js remove "Name"` (`list` instead of `remove "Name"` shows all). Deleted names stay in the backups for up to 14 days.
- Backups: every night in `/var/lib/sleepdefense-backups`, kept for 14 days. They're on the same VPS, there is no copy elsewhere yet.
- Still to do: a short privacy note in the game, and check whether an Impressum is needed.
- The list shows place, name, best time and attempts. Attempts = every started run (restarts and unfinished runs too, not the minigame mode). The browser counts them (`countRun` in `js/scores.js`) and sends them with the next entry, so runs after the last entry are not in the list yet.
- Best 10 are shown from the title screen and at the end of a run, only the best time per nickname (upper/lower case doesn't matter, no accounts); anyone can enter a name (max 20 characters). The server only accepts plausible times (23:00 to 22:00 next evening) and up to 120 entries per minute per address (a whole group on the same wifi usually shares one address).

## Currently working on
- Solo team, so this is not tracked

## Ideas / next steps
- Play it on real phones and adjust the difficulty
- Add the academy's inside jokes to `js/content.js`
- Maybe: a room of its own for stars, so it's part of the runs again (now only in the minigame mode). The teaser video still shows it.
