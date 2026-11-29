// ─────────────────────────────────────────────────────────────
//  ALL TEXT AND JOKES LIVE HERE. Edit freely, then reload.
//  Lists can be longer or shorter; the game picks from them at random.
//  Keep the names before each colon (cards, dance, how, ...) unchanged,
//  and keep placeholders such as {time}.
// ─────────────────────────────────────────────────────────────
globalThis.SD = globalThis.SD || {};

SD.content = {
  title: 'Sleepdefense',
  tagline: 'Es ist 22:00 Uhr. Dein Bett steht im anderen Gebäude. Schaff es zur Haustür!',
  intro: 'Weich allen aus, die dich wach halten wollen. Wirst du erwischt, kommt ein Minispiel. Gewinnst du, kommst du schnell davon. Verlierst du, bleibst du eine Stunde hängen.',

  // Room signs, left to right
  rooms: ['Aufenthaltsraum', 'Tanzfläche', 'Lounge', 'Sitzecke', 'Ruhige Ecke', 'Küche', 'Ausgang'],
  exitSign: 'Zu deinem Bett',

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
  },

  // The first entry whose "before" time is later than your exit time is used.
  endings: [
    { before: '01:00', title: 'Verdächtig ausgeschlafen', text: 'Beim Frühstück glaubt dir das niemand.' },
    { before: '02:30', title: 'Mit Kaffee einsatzfähig', text: 'Das wird schon. Zwei Tassen, vielleicht drei.' },
    { before: '04:30', title: 'Sekundenschlaf garantiert', text: 'In der ersten Session sitzt du besser ganz hinten.' },
    { before: '06:30', title: 'Eher ein Nickerchen', text: 'Dein Wecker klingelt gleich.' },
    { before: null, title: 'Direkt zum Frühstück', text: 'Die Sonne ist schon da. Immerhin bekommst du noch die guten Brötchen.' },
  ],

  share: 'Ich bin bei Sleepdefense um {time} Uhr im Zimmer angekommen. Ergebnis: {ending}.',

  // Buttons and other interface text
  ui: {
    controls: 'Laufen mit ← und →, springen mit der Leertaste. Länger halten = höher springen.',
    start: "Los geht's",
    best: 'Deine Bestzeit: {time} Uhr',
    newBest: 'Neue Bestzeit!',
    startMini: 'Nichts wie weg',
    lapse: '+1 Stunde',
    keepGoing: 'Schon {time} Uhr. Jetzt aber weiter!',
    exitAt: 'Im Zimmer angekommen um',
    stats: 'Ausgewichen: {dodged}, gewonnen: {won}, verloren: {lost}',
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
    jump: 'Sprung',
    left: 'Nach links laufen',
    right: 'Nach rechts laufen',
    tapHere: 'Du kannst auch hier tippen',
    allGames: 'Alle Spiele',
  },
};

// Difficulty settings
SD.tuning = {
  startMinutes: 22 * 60,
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
};
