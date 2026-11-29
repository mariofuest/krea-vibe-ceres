// ─────────────────────────────────────────────────────────────
//  ALL TEXT AND JOKES LIVE HERE. Edit freely, then reload.
//  Lists can be longer or shorter; the game picks from them at random.
//  Keep the names before each colon (cards, dance, how, ...) unchanged,
//  and keep placeholders such as {time}.
// ─────────────────────────────────────────────────────────────
globalThis.SD = globalThis.SD || {};

SD.content = {
  title: 'Sleepdefense',
  tagline: 'Es ist 22:00 Uhr. Dein Bett steht im Schlafsaal, ganz oben links. Schaff es dorthin!',
  intro: 'Alle wollen dich wach halten. Wer dich berührt, startet ein Minispiel. Gewinnst du, kommst du schnell davon. Verlierst du, bleibst du eine Stunde hängen. Schleichen ist leise, Rennen ist laut.',

  // Room signs. Rooms 0 to 2 are the top row (left to right), 3 to 5 the bottom row.
  rooms: ['Schlafsaal', 'Balkon', 'Lounge', 'Küche', 'Tanzfläche', 'Aufenthaltsraum'],
  bedSign: 'Dein Bett',
  modes: { still: 'Stehen', sneak: 'Schleichen', walk: 'Gehen', run: 'Rennen', tired: 'Puste!' },

  events: {
    cards: {
      title: 'Kartenspiel',
      invites: ['Uns fehlt noch genau eine Person!', 'Nur eine schnelle Runde?', 'Ist ganz einfach, wir erklären es dir beim Spielen.'],
      how: 'Tippe nur, wenn die Mondkarte kommt. Das musst du 3-mal schaffen.',
      keys: 'Tippen: Leertaste',
      win: 'Du steigst aus. Alle haben Respekt.',
      lose: ['Aus einer schnellen Runde werden sieben.', 'Du gewinnst. Jetzt wollen alle eine Revanche.'],
      bedCard: 'Ich geh ins Bett',
      decoys: ['Ich geh all-in', 'Ich bin dabei', 'Noch eine Runde', 'Doppelt oder nichts', 'Revanche!'],
    },
    dance: {
      title: 'Tanzsession',
      invites: ['Komm schon, nur ein Lied!', 'Die Schritte kannst du doch schon!', 'Wir brauchen noch eine Person!'],
      how: 'Tippe links oder rechts, wenn ein Pfeil auf seinem Feld landet. So kommst du im Moonwalk zur Tür.',
      keys: 'Tasten: ← und →',
      win: 'Ein perfekter Moonwalk nach draußen.',
      lose: ['Es blieb nicht bei einem Lied.', 'Du tanzt jetzt in der ersten Reihe.'],
    },
    ai: {
      title: 'Bringt KI das Ende der Welt?',
      invites: [
        'Wie hoch ist eigentlich dein p(doom)?',
        'Hast du das mit Riemann mitbekommen?',
        'Erst Riemann, und was kommt dann?',
        'Hast du mal über Timelines nachgedacht?',
      ],
      how: 'Halten: mehr Sorgen. Loslassen: weniger Sorgen. Bleib leicht besorgt, bis das Gespräch vorbei ist.',
      keys: 'Halten: Leertaste',
      win: '„Spannend. Da schlaf ich mal drüber.“',
      lowLose: [
        'Zu entspannt. Jetzt wird das Whiteboard geholt.',
        'Zu entspannt. Ihr lest jetzt den Lean-Beweis. Zeile 1 von 17 Millionen.',
      ],
      highLose: ['Viel zu besorgt. An Schlaf ist nicht zu denken.', 'Erst Riemann, dann wir alle? Jetzt bist du hellwach.'],
      timeLose: ['Du hast eine Rückfrage gestellt.', 'Du hast gefragt, was eine Nullstelle ist.'],
      quotes: [
        'Und wenn es schiefgeht?',
        'Kennst du das mit den Büroklammern?',
        'Okay, aber was ist überhaupt Intelligenz?',
        'Meine Timelines sind gerade kürzer geworden.',
        // Riemann proof made with AI help, announced on 20 November 2026,
        // with a Lean file of about 17 million lines
        'Riemann! Nach 167 Jahren!',
        'Hast du die 17 Millionen Zeilen Lean gelesen?',
        'Lean sagt, es stimmt. Aber wer versteht es?',
        'Alle nichttrivialen Nullstellen! Alle!',
        'Ist morgen P vs. NP dran?',
        'Welches Erdős-Problem fällt heute?',
      ],
      // Floating speech bubbles, shown in turn. Keep them short.
      bubbles: ['AGI?', 'Riemann!', 'p(doom)', 'Lean?', 'Skynet', 'P = NP?', 'Q.E.D.'],
      zones: { low: 'Zu ruhig', good: 'Leicht besorgt', high: 'Panik' },
      board: 'p(doom)',
    },
    drink: {
      title: 'Ein Bier?',
      invites: ['Setz dich doch kurz zu uns! Bier?', 'Ich hab dir schon eins aufgemacht!', 'Nur ein kleines Feierabendbier?'],
      call: 'Bier?', // speech bubble just before someone offers you one
      how: 'Halte, um dein Bier in die Pflanze zu kippen. Lass los, bevor jemand guckt.',
      keys: 'Halten: Leertaste',
      win: 'Flasche leer. Der Pflanze geht es blendend.',
      lose: ['Erwischt! Dafür bekommst du gleich noch eins.', 'Die Pflanze hat dich verpetzt.'],
      timeLose: ['Zu langsam. Da steht schon das nächste Bier.'],
      glass: 'Dein Bier',
    },
    talk: {
      title: 'Deeptalk',
      invites: ['Kann ich dich mal was Persönliches fragen?', 'Wie geht es dir wirklich?', 'Ich denke gerade viel nach ...'],
      how: 'Wähle schnell die passende Reaktion: 3 richtige, bevor du 3 Fehler machst!',
      keys: 'Tasten: ←, ↑ und → oder 1, 2 und 3',
      win: 'Da fühlt sich jemand verstanden. Du darfst gehen.',
      lose: ['Falsche Reaktion. Darüber müsst ihr jetzt reden.', 'Es fällt auf, dass du nur halb zuhörst.'],
      reactions: { surprised: 'Überrascht', sad: 'Mitfühlend', excited: 'Begeistert' },
      // feel must be 'surprised', 'sad' or 'excited'
      lines: [
        { say: 'Letzte Woche ist mein Goldfisch gestorben.', feel: 'sad' },
        { say: 'Manchmal habe ich richtig Heimweh.', feel: 'sad' },
        { say: 'Zu meinem Geburtstag ist niemand gekommen.', feel: 'sad' },
        { say: 'Ich habe das Gefühl, nicht dazuzugehören.', feel: 'sad' },
        { say: 'Ich habe meinen Traumjob bekommen!', feel: 'excited' },
        { say: 'Wir bekommen einen Welpen!', feel: 'excited' },
        { say: 'Endlich mache ich meine Weltreise!', feel: 'excited' },
        { say: 'Morgen kommt mich mein Lieblingsmensch besuchen!', feel: 'excited' },
        { say: 'Ich habe anscheinend einen geheimen Zwilling.', feel: 'surprised' },
        { say: 'Ich bin früher als Zauberclown aufgetreten.', feel: 'surprised' },
        { say: 'Ich habe noch nie eine Kartoffel gegessen.', feel: 'surprised' },
        { say: 'Ich war mal eine Nacht im Zoo eingesperrt.', feel: 'surprised' },
      ],
    },
    fryer: {
      title: 'Mitternachts-Airfryer',
      invites: ['Der Airfryer läuft! Willst du was?', 'Noch zwei Minuten, dann ist alles knusprig!', 'Riechst du das?'],
      how: 'Tippe links oder rechts: Fang 5 Zahnbürsten als Ausrede. Beim 3. Snack bleibst du hängen!',
      keys: 'Tasten: ← und →',
      win: '„Sorry, hab schon Zähne geputzt!“',
      lose: ['Aus einer Pommes werden vierzig.', 'Du bist jetzt für die nächste Ladung zuständig.'],
      early: 'Wir heizen schon mal vor!', // shown before midnight
      timeLose: ['Keine Ausrede gefunden. Dann wird eben gegessen.'],
      counters: { brushes: 'Zahnbürsten', snacks: 'Snacks' },
    },

    // ── Second versions. They share the invites of their first version. ──
    cards2: {
      title: 'Mau-Mau',
      how: 'Leg die Karte, die passt: gleiche Farbe oder gleiche Zahl. Tippe links oder rechts. 4 richtige!',
      keys: 'Tasten: ← und →',
      win: '„Mau-Mau!“ Und tschüss.',
      lose: ['Du musst zwei ziehen. Und noch eine Runde spielen.', 'Falsche Karte. Jetzt wird nach Hausregeln gespielt.'],
      timeLose: ['Zu lange überlegt. Alle warten auf dich.'],
      pile: 'Stapel',
    },
    dance2: {
      title: 'Stopptanz',
      how: 'Halten, solange die Musik läuft. Loslassen, wenn sie stoppt. Überstehe 4 Pausen!',
      keys: 'Halten: Leertaste',
      win: 'Du erstarrst so gut, dass dich niemand mehr sieht.',
      lose: ['Erwischt! Du bist raus. Also musst du jetzt die Musik machen.'],
      loseLazy: ['Du hast nicht getanzt. Jetzt bekommst du Privatunterricht.'],
      loseMoved: ['Du hast dich bewegt! Strafe: noch ein Lied.'],
      music: 'Tanzen!',
      stop: 'Stopp!',
    },
    ai2: {
      title: 'Der perfekte Ausstieg',
      how: 'Wähle den Satz, der das Gespräch beendet. Bloß keine Rückfrage! 3 richtige.',
      keys: 'Tasten: ←, ↑ und → oder 1, 2 und 3',
      win: 'Gesprächsende. Du bist frei.',
      lose: ['Du hast eine Rückfrage gestellt. Jetzt wird es grundsätzlich.', 'Ihr seid jetzt bei der Frage, was Bewusstsein ist.'],
      // Sentences that end the talk
      exits: ['Spannend! Da schlaf ich mal drüber.', 'Stimmt. Gute Nacht!', 'Lass uns das morgen klären.', 'Ich muss leider dringend ins Bett.', 'Puh. Zu groß für heute Nacht.'],
      // Sentences that make it longer
      traps: ['Was meinst du genau mit AGI?', 'Und was ist mit Riemann?', 'Erklär mal von vorne.', 'Aber was ist Intelligenz überhaupt?', 'Wie hoch ist denn dein p(doom)?', 'Hast du dazu ein Paper?', 'Und was ist mit P vs. NP?'],
    },
    drink2: {
      title: 'Wasser statt Bier',
      how: 'Unter einem Becher ist Wasser. Merk ihn dir, beobachte das Mischen und tippe auf den richtigen. 3-mal!',
      keys: 'Tasten: ←, ↑ und → oder 1, 2 und 3',
      win: 'Du trinkst Wasser. Niemand merkt es. Prost!',
      lose: ['Das war Bier. Und das nächste steht schon da.', 'Falscher Becher! Jetzt heißt es exen.'],
      water: 'Wasser',
    },
    talk2: {
      title: 'Zuhören und nicken',
      how: 'Tippe, wenn jemand einen Satz beendet hat. Nicht reinreden! 5-mal richtig nicken.',
      keys: 'Tippen: Leertaste',
      win: '„Danke, dass du so gut zuhörst.“ Gute Nacht!',
      lose: ['Du hast reingeredet. Jetzt fängt die Geschichte von vorne an.', 'Du hast nicht genickt. Es wird nachgefragt, ob du zuhörst.'],
      // Words appear one by one. Keep them short.
      sentences: [
        'Also, ich habe da echt viel drüber nachgedacht.',
        'Und dann hat sie einfach nicht zurückgeschrieben.',
        'Weißt du, was ich meine?',
        'Ich glaube, ich bin eigentlich eher introvertiert.',
        'Mein Horoskop hatte übrigens recht.',
        'Das ist alles irgendwie so viel gerade.',
        'Manchmal frage ich mich, was das alles soll.',
        'Ich mache jetzt jeden Morgen Yoga.',
      ],
      nod: 'Mhm.',
    },
    fryer2: {
      title: 'Teller weiterreichen',
      how: 'Reich jeden Teller schnell weiter, zu der Person, die ruft. Tippe links oder rechts. 7 Teller!',
      keys: 'Tasten: ← und →',
      win: 'Alle sind satt. Nur du bist noch hungrig auf dein Bett.',
      lose: ['Zu langsam. Jetzt isst du die Teller eben selbst leer.', 'Falsche Seite! Strafe: Abwasch.'],
      call: 'Hier!',
    },
    stars: {
      title: 'Sterne gucken',
      invites: ['Komm, leg dich kurz dazu. Siehst du den Wagen?', 'Heute soll es Sternschnuppen geben!', 'Psst! Gleich kommt die Raumstation vorbei.'],
      how: 'Tippe nur bei Sternschnuppen und wünsch dir Schlaf. Flugzeuge und Satelliten zählen nicht! 3 Wünsche.',
      keys: 'Tippen: Leertaste',
      win: 'Dein Wunsch: Bett. Er geht gleich in Erfüllung.',
      lose: ['Das war ein Flugzeug. Jetzt gibt es einen Vortrag über Sternbilder.', 'Du schläfst draußen auf der Liege ein. Unbequem.'],
      timeLose: ['Keine Sternschnuppe erwischt. Ihr wartet weiter.'],
    },
    stars2: {
      title: 'Sternbild merken',
      how: 'Die Sterne leuchten nacheinander auf. Tippe sie in derselben Reihenfolge nach: links, Mitte, rechts.',
      keys: 'Tasten: ←, ↑ und → oder 1, 2 und 3',
      win: '„Wow, du kennst dich ja aus!“ Du gähnst und gehst.',
      lose: ['Falsch. Jetzt wird jedes Sternbild einzeln erklärt.'],
      names: ['Großer Wagen', 'Kassiopeia', 'Orion', 'Schwan', 'Leier'],
    },
    clock: {
      title: 'Blood on the Clocktower',
      invites: ['Wir brauchen noch einen Spieler! Du wirst die Wäscherin.', 'Nur ein Skript, versprochen!', 'Du darfst auch Erzähler sein!'],
      how: 'Nachtphase: Alle schließen die Augen. Wer heimlich blinzelt, ist der Dämon. Tippe am Tag auf ihn. Zucken zählt nicht!',
      keys: 'Tasten: ←, ↑ und → oder 1, 2 und 3',
      win: 'Der Dämon ist tot. Das Gute siegt, und du gehst schlafen.',
      lose: ['Falsch geraten. Du wirst hingerichtet und bist jetzt ein Geist. Geister bleiben bis zum Ende.', 'Der Dämon gewinnt. Revanche!'],
      night: 'Nacht',
      day: 'Tag: Wer ist der Dämon?',
      roles: ['Wäscherin', 'Empath', 'Mönch'],
    },
    clock2: {
      title: 'Die Abstimmung',
      invites: ['Wir brauchen noch einen Spieler! Du wirst die Wäscherin.', 'Nur ein Skript, versprochen!'],
      how: 'Der Zeiger geht reihum. Tippe genau, wenn er auf dich zeigt, und heb die Hand. 3-mal!',
      keys: 'Tippen: Leertaste',
      win: 'Hingerichtet! Leider dich selbst. Dafür darfst du jetzt ins Bett.',
      lose: ['Falsch abgestimmt. Jetzt diskutiert ihr bis zum Morgengrauen.'],
      you: 'Du',
    },
    cuddle: {
      title: 'Kuschelhaufen',
      invites: ['Kuschelpause! Komm her!', 'Nur fünf Minuten kuscheln!', 'Hier ist noch Platz!'],
      how: 'Arme greifen nach dir. Tippe auf die Seite, von der ein Arm kommt, und rutsch so zum Bettrand. 6-mal!',
      keys: 'Tasten: ← und →',
      win: 'Du rollst vom Kuschelhaufen und bist frei.',
      lose: ['Zu gemütlich. Du schläfst hier ein, zwischen drei fremden Füßen.', 'Festgekuschelt. Für eine Stunde.'],
    },
    cuddle2: {
      title: 'Einschlafen vortäuschen',
      invites: ['Kuschelpause! Komm her!', 'Bleib doch noch kurz!'],
      how: 'Tu so, als ob du schläfst: Halten zum Einatmen, wenn der Kreis wächst. Loslassen zum Ausatmen.',
      keys: 'Halten: Leertaste',
      win: 'Alle schlafen. Du schleichst dich raus.',
      lose: ['Du atmest komisch. „Alles okay? Komm, wir reden.“'],
      inhale: 'Einatmen',
      exhale: 'Ausatmen',
      sleep: 'Schlafen?',
      doubt: 'Verdacht',
    },
  },

  // The first entry whose "before" time is later than your exit time is used.
  endings: [
    { before: '01:00', title: 'Verdächtig ausgeschlafen', text: 'Beim Frühstück glaubt dir das niemand.' },
    { before: '02:30', title: 'Mit Kaffee einsatzfähig', text: 'Das wird schon. Zwei Tassen, vielleicht drei.' },
    { before: '04:30', title: 'Sekundenschlaf garantiert', text: 'In der ersten Session sitzt du besser ganz hinten.' },
    { before: '06:30', title: 'Eher ein Nickerchen', text: 'Dein Wecker klingelt gleich.' },
    { before: null, title: 'Direkt zum Frühstück', text: 'Die Sonne ist schon da. Immerhin bekommst du noch die guten Brötchen.' },
  ],

  share: 'Ich bin bei Sleepdefense um {time} Uhr im Bett angekommen. Ergebnis: {ending}.',

  // Buttons and other interface text
  ui: {
    controls: 'Laufen: Pfeiltasten oder WASD. Shift = rennen, Leertaste = schleichen.',
    touchControls: 'Zieh den Finger irgendwo über den Bildschirm. Wenig ziehen = schleichen, weit ziehen = rennen.',
    stickHint: 'Hier ziehen zum Laufen',
    start: "Los geht's",
    best: 'Deine Bestzeit: {time} Uhr',
    newBest: 'Neue Bestzeit!',
    startMini: 'Nichts wie weg',
    lapse: '+1 Stunde',
    keepGoing: 'Schon {time} Uhr. Jetzt aber weiter!',
    exitAt: 'Im Bett um',
    stats: 'Entkommen: {dodged}, gewonnen: {won}, verloren: {lost}',
    dev: 'Dev-Modus',
    devTitle: 'Dev-Modus',
    devText: 'Starte ein Minispiel direkt. Gewinnen oder verlieren bringt dich hierher zurück.',
    devWalk: 'Ohne Leute laufen',
    devBack: 'Zurück',
    devWon: 'Gewonnen: {name}',
    devLost: 'Verloren: {name}',
    again: 'Nochmal spielen',
    share: 'Ergebnis teilen',
    copied: 'Kopiert',
    copyPrompt: 'Kopiere dein Ergebnis:',
    pause: 'Pause',
    pausedAt: 'Die Uhr steht bei {time}.',
    resume: 'Weiterspielen',
    restart: 'Neu starten',
    soundOn: 'Ton an',
    soundOff: 'Ton aus',
    tapHere: 'Du kannst auch hier tippen',
    allGames: 'Alle Spiele',
  },
};

// Difficulty settings
SD.tuning = {
  startMinutes: 22 * 60,
  graceSeconds: 2,     // after a minigame nobody can catch you for this long
  // Speeds in units per second (a room is 640 wide). hear = how far away people hear you.
  // Running is faster than everyone, but only for a moment (runTime seconds), then you need a break.
  player: {
    sneak: 80, walk: 165, run: 245, accel: 12, assist: 16, runTime: 2.2, restTime: 5, tiredUntil: 0.45,
    hear: { still: 0, sneak: 38, walk: 112, run: 245 }, sneakSight: 0.65, touchX: 22, touchY: 16,
  },
  // People. walk/chase = speeds, sight = how far they see in front of them,
  // cone = half the angle they see (radians), ears = multiplies hearing,
  // react = pause before chasing, chaseTime = how long they chase, cool = break afterwards
  npc: {
    cards: { walk: 62, chase: 172, chaseTime: 3.4, sight: 200, cone: 0.8, ears: 1, react: 0.4, cool: 1.8 },
    clock: { walk: 78, chase: 180, chaseTime: 3.8, sight: 190, cone: 0.85, ears: 1.1, react: 0.35, cool: 1.8 },
    dance: { walk: 130, chase: 190, chaseTime: 2.4, sight: 160, cone: 1.2, ears: 0.9, react: 0.3, cool: 1.5 },
    drink: { walk: 68, chase: 165, chaseTime: 3, sight: 210, cone: 0.95, ears: 1.2, react: 0.4, cool: 1.8 },
    fryer: { walk: 92, chase: 195, chaseTime: 2.4, sight: 190, cone: 0.85, ears: 1, react: 0.35, cool: 1.5 },
    ai: { walk: 78, chase: 170, chaseTime: 5, sight: 220, cone: 0.7, ears: 1.1, react: 0.4, cool: 2.2 },
    talk: { walk: 62, chase: 175, chaseTime: 5, sight: 230, cone: 0.95, ears: 1.2, react: 0.4, cool: 2.2 },
    stars: { walk: 48, chase: 150, chaseTime: 2.8, sight: 150, cone: 0.75, ears: 1.4, react: 0.45, cool: 1.6 },
    cuddle: { walk: 52, chase: 150, chaseTime: 3.4, sight: 180, cone: 1, ears: 1.6, react: 0.4, cool: 1.8 },
  },

  minutesPerSecond: 1.9, // how fast the in-game clock runs
  lapseMinutes: 60,      // time lost with a failed minigame (also change ui.lapse and intro above)
  lapseSeconds: 4.5,     // how long that animation takes

  cards: { hits: 3, cardTime: 0.95, timeLimit: 18, grace: 0.14 },
  dance: { start: 3, goal: 10, beat: 0.72, window: 0.2, notes: 18 },
  ai: { low: 37, high: 63, hold: 6, timeLimit: 14, rise: 34, fall: 30 },
  drink: { pourTime: 3.6, warn: 0.6, grace: 0.18, timeLimit: 18 },
  talk: { right: 3, wrong: 3, lineTime: 4, pause: 0.6 },
  // Goes from the "From" to the "To" speeds over the first "ramp" seconds.
  // gap = seconds between rows, fall = seconds each row takes to reach you.
  fryer: { brushes: 5, snacks: 3, timeLimit: 20, gapFrom: 0.85, gapTo: 0.52, fallFrom: 1.6, fallTo: 1.15, ramp: 9 },

  cards2: { right: 4, wrong: 2, cardTime: 2.6, timeLimit: 20 },
  dance2: { rounds: 4, wrong: 2, react: 0.45, freezeReact: 0.35 },
  ai2: { right: 3, wrong: 2, roundTime: 5 },
  drink2: { right: 3, wrong: 2, swaps: 4, swapTime: 0.5, chooseTime: 4 },
  talk2: { right: 5, wrong: 3, wordTime: 0.26, window: 0.9 },
  fryer2: { right: 7, wrong: 3, passFrom: 1.5, passTo: 0.95 },
  stars: { right: 3, wrong: 2, starTime: 0.85, timeLimit: 22 },
  stars2: { right: 3, wrong: 2, start: 3, showTime: 0.6, inputTime: 3 },
  clock: { right: 2, wrong: 2, peek: 0.45, chooseTime: 4 },
  clock2: { right: 3, wrong: 2, speed: 2.4, window: 0.16 },
  cuddle: { goal: 6, hugs: 3, reachFrom: 1.25, reachTo: 0.8 },
  cuddle2: { breath: 1.7, need: 6, doubt: 1.6, react: 0.35 },
};
