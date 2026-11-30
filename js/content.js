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
  intro: 'Weich allen aus, die dich wach halten wollen. Wirst du erwischt, kommt ein Minispiel. Gewinnst du, kommst du schnell davon. Verlierst du, bleibst du eine Stunde hängen. Die Räume sind jedes Mal anders angeordnet.',

  // Room signs, in the standard order (the game shuffles them)
  rooms: ['Aufenthaltsraum', 'Tanzfläche', 'Lounge', 'Sitzecke', 'Besinnungsraum', 'Küche', 'Ausgang'],
  exitSign: 'Zu deinem Bett',
  // The two small rooms at a fork, one per kind of minigame
  forkRooms: { cards: 'Kartenecke', dance: 'Mini-Disco', ai: 'Denkerstube', drink: 'Bierkeller', talk: 'Sofaecke', fryer: 'Teeküche', stars: 'Sternwarte', clock: 'Spieleecke', cuddle: 'Kuschelecke' },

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
      title: 'Tanzschritte',
      invites: ['Komm schon, nur ein Lied!', 'Die Schritte kannst du doch schon!', 'Wir brauchen noch eine Person!'],
      how: 'Drück den Pfeil, wenn er unten auf seinem Feld landet. Kommen zwei zusammen, drück beide gleichzeitig. 16 Treffer!',
      keys: 'Tasten: ← ↓ ↑ → oder A S W D. Am Handy: tippe in die passende Spalte.',
      win: 'Applaus! Du verbeugst dich und tanzt rückwärts zur Tür hinaus.',
      lose: ['Du stolperst über deine eigenen Füße. Zur Strafe: Tanzkurs.', 'Alle klatschen im Takt. Nur du nicht. Noch ein Lied!'],
      oops: 'Hoppla!',
    },
    ai: {
      title: 'Bringt KI das Ende der Welt?',
      invites: [
        'Wie hoch ist eigentlich dein p(doom)?',
        'Hast du das mit Riemann mitbekommen?',
        'Erst Riemann, und was kommt dann?',
        'Hast du mal über Timelines nachgedacht?',
      ],
      how: 'Bleib leicht besorgt! Jede Antwort macht dich ruhiger oder besorgter. Bleib 5-mal im grünen Bereich. 2-mal raus = verloren.',
      keys: 'Tasten: ←, ↑ und → oder 1, 2 und 3',
      win: '„Spannend. Da schlaf ich mal drüber.“',
      lowLose: [
        'Zu entspannt. Jetzt wird das Whiteboard geholt.',
        'Zu entspannt. Ihr lest jetzt den Lean-Beweis. Zeile 1 von 17 Millionen.',
      ],
      highLose: ['Viel zu besorgt. An Schlaf ist nicht zu denken.', 'Erst Riemann, dann wir alle? Jetzt bist du hellwach.'],
      tooSlow: 'Zu lange gegrübelt!',
      // say = what the other person says. Your answers: calm2 = much calmer, calm1 = a bit calmer,
      // worry1 = a bit more worried, worry2 = much more worried. There are no neutral answers!
      // The "2" ones always push you out of the green zone. Keep every answer under about 48 characters.
      rounds: [
        { say: 'Wie hoch ist eigentlich dein p(doom)?', calm2: 'Null! Alles wird super!', calm1: 'Eher niedrig. Aber nicht null.', worry1: 'Schon etwas höher als letztes Jahr.', worry2: '99 Prozent! Mein Testament ist fertig.' },
        { say: 'Kennst du das mit den Büroklammern?', calm2: 'Juhu, endlich genug Büroklammern!', calm1: 'Klingt eher unwahrscheinlich.', worry1: 'Das gibt mir schon zu denken.', worry2: 'Wir werden ALLE zu Büroklammern!' },
        { say: 'Meine Timelines sind gerade kürzer geworden.', calm2: 'Ach, KI geht bestimmt wieder weg.', calm1: 'Vielleicht dauert es doch noch etwas.', worry1: 'Hm, meine auch ein bisschen.', worry2: 'Meine enden morgen beim Frühstück!' },
        // Riemann proof made with AI help, announced on 20 November 2026,
        // with a Lean file of about 17 million lines
        { say: 'Riemann! Nach 167 Jahren!', calm2: 'Riemann? Nie gehört. Gibt es noch Chips?', calm1: 'Ist doch schön für die Mathematik.', worry1: 'Das geht gerade schon etwas schnell.', worry2: 'Erst Riemann, dann wir alle!' },
        { say: 'Hast du die 17 Millionen Zeilen Lean gelesen?', calm2: 'Wozu? Computer machen nie Fehler!', calm1: 'Lean hat sie ja immerhin geprüft.', worry1: 'Nein. Etwas mulmig ist mir dabei schon.', worry2: 'In Zeile 9 Millionen steht unser Ende!' },
        { say: 'Lean sagt, es stimmt. Aber wer versteht es?', calm2: 'Egal! Verstehen wird total überschätzt!', calm1: 'Das lernen wir bestimmt noch.', worry1: 'Schon komisch, wenn es niemand versteht.', worry2: 'Niemand! Die Maschinen haben gewonnen!' },
        { say: 'Ist morgen P vs. NP dran?', calm2: 'Super, dann muss ich nie wieder denken!', calm1: 'So schnell geht das wohl nicht.', worry1: 'Möglich. Etwas unheimlich wäre das schon.', worry2: 'Dann sind alle Passwörter weg! Hilfe!' },
        { say: 'Welches Erdős-Problem fällt heute?', calm2: 'Alle! Und danach gibt es Eis!', calm1: 'Hoffentlich nur ein kleines.', worry1: 'Langsam werden es mir etwas viele.', worry2: 'Das letzte. Und danach fallen wir!' },
        { say: 'Und wenn es schiefgeht?', calm2: 'Was soll denn bitte schiefgehen?', calm1: 'Zum Glück passen viele Leute auf.', worry1: 'Wir sollten schon vorsichtiger sein.', worry2: 'Dann ab in den Bunker! Sofort! Alle!' },
        { say: 'Was ist, wenn die KI uns anlügt?', calm2: 'Meine lügt nie. Das hat sie mir gesagt!', calm1: 'Vieles davon merkt man in Tests.', worry1: 'Das sollte man besser genau prüfen.', worry2: 'Vielleicht bist DU ja die KI!' },
        { say: 'Kann man KI nicht einfach ausschalten?', calm2: 'Klar! Stecker raus, Problem gelöst!', calm1: 'Im Moment klappt das ja meistens.', worry1: 'Das könnte mal schwieriger werden.', worry2: 'Zu spät! Ihr gehört schon der Stecker!' },
        { say: 'Nimmt uns KI die Jobs weg?', calm2: 'Toll, für immer Urlaub!', calm1: 'Es entstehen ja auch neue Jobs.', worry1: 'Ein paar Sorgen mache ich mir schon.', worry2: 'Alle! Sogar den Job als Mensch!' },
      ],
      // Shown after your answer
      effects: { calm2: 'Viel zu entspannt!', calm1: 'Etwas ruhiger', worry1: 'Etwas besorgter', worry2: 'Panik!' },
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
      // More 'sad' and 'excited' lines than 'surprised': they are the funniest.
      lines: [
        { say: 'Mein Sauerteig ist eingegangen. Er hieß Bernd.', feel: 'sad' },
        { say: 'Mein Saugroboter ist ausgezogen. Ohne Abschied.', feel: 'sad' },
        { say: 'Meine Zimmerpflanze redet nicht mehr mit mir.', feel: 'sad' },
        { say: 'Mein Beweis hatte eine Lücke. Auf Seite eins.', feel: 'sad' },
        { say: 'Meine Lieblingssocke ist jetzt Single.', feel: 'sad' },
        { say: 'Ich wurde aus der Familiengruppe geworfen. Von Oma.', feel: 'sad' },
        { say: 'Mein Schneemann hat den Frühling nicht überlebt.', feel: 'sad' },
        { say: 'Mein Tamagotchi ist gestorben. Schon wieder.', feel: 'sad' },
        { say: 'Zu meinem Geburtstag kam nur der Paketbote.', feel: 'sad' },
        { say: 'Sogar mein Navi hat mich aufgegeben.', feel: 'sad' },
        { say: 'Mein Käsebrot ist runtergefallen. Käse nach unten.', feel: 'sad' },
        { say: 'Bernd der Zweite blubbert! Mein Sauerteig lebt!', feel: 'excited' },
        { say: 'Meine Oma hat jetzt mehr Follower als ich! Stark!', feel: 'excited' },
        { say: 'Mein Code lief beim ersten Versuch!', feel: 'excited' },
        { say: 'Ich kann jetzt endlich pfeifen! Willst du mal hören?', feel: 'excited' },
        { say: 'Ich habe ein Eichhörnchen gestreichelt! Freiwillig!', feel: 'excited' },
        { say: 'Meine verlorene Socke ist wieder da! Nach drei Jahren!', feel: 'excited' },
        { say: 'Ich habe das Spannbettlaken allein gefaltet!', feel: 'excited' },
        { say: 'Yes! Meine Avocado ist genau heute reif!', feel: 'excited' },
        { say: 'Der USB-Stick passte beim ersten Versuch! Juhu!', feel: 'excited' },
        { say: 'Eine Ente hat mir zugenickt! Bester Tag!', feel: 'excited' },
        { say: 'Ich bin früher als Zauberclown aufgetreten.', feel: 'surprised' },
        { say: 'Ich habe noch nie eine Kartoffel gegessen.', feel: 'surprised' },
        { say: 'Ich kann mit den Ohren wackeln. Nur mit dem linken.', feel: 'surprised' },
        { say: 'Eigentlich bin ich drei Waschbären im Mantel.', feel: 'surprised' },
        { say: 'Ich bin gar nicht angemeldet. Ich wohne nur hier.', feel: 'surprised' },
        { say: 'Übrigens: Ich habe den Döner erfunden.', feel: 'surprised' },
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
      title: 'Fußbus',
      how: 'Bleib hinten am Fußbus dran! Tippe links oder rechts, um der Schlange zu folgen. Die Leute vor dir zeigen, wo es hingeht.',
      keys: 'Tasten: ← und →',
      win: 'Der Fußbus bringt dich bis vor dein Zimmer. Endstation: Bett!',
      lose: ['Abgerissen! Zur Strafe fährst du jetzt vorne und musst lauter singen.', 'Du hast den Fußbus verpasst. Der nächste kommt in einer Stunde.'],
      slip: 'Abgerissen!',
      // Sung along while you play, one line after the other (repeats from the top)
      lyrics: [
        'Dubi Dam Dam - Da Dubi Daba Dibi Dam',
        'Dubi Dam Dam - Da Dubi Dibi Dam',
      ],
      lineTime: 2,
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
        'Also, Bernd war für mich mehr als nur Sauerteig.',
        'Und dann hat der Saugroboter einfach nicht zurückgeschrieben.',
        'Weißt du, was ich meine?',
        'Ich glaube, mein Toaster ist eigentlich eher introvertiert.',
        'Mein Horoskop hat mich übrigens blockiert.',
        'Tief in mir drin bin ich ein Faultier.',
        'Manchmal frage ich mich, ob Enten uns auch füttern wollen.',
        'Ich mache jetzt jeden Morgen Yoga. Im Traum.',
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
      title: 'Sternbild oder nicht?',
      invites: ['Komm, leg dich kurz dazu. Siehst du den Wagen?', 'Heute soll es Sternschnuppen geben!', 'Psst! Gleich kommt die Raumstation vorbei.'],
      how: 'Tippe nur, wenn da ein echtes Sternbild steht. Alles andere lässt du vorbeiziehen. 3 Sternbilder, höchstens 1 Fehler!',
      keys: 'Tippen: Leertaste',
      win: 'Du kennst dich aus. Niemand muss dir mehr etwas erklären. Gute Nacht!',
      lose: ['„Ich erklär dir mal alle 88 Sternbilder.“ Es sind wirklich 88.', 'Falsch! Jetzt kommt die Sternkarte raus. Und der grüne Laserpointer.'],
      isReal: 'Echtes Sternbild!',
      isFake: 'Kein Sternbild!',
      // Only official constellations (88 in total). The Großer Wagen isn't one: it's part of the Großer Bär!
      real: [
        'Großer Bär', 'Kleiner Bär', 'Orion', 'Kassiopeia', 'Andromeda', 'Pegasus', 'Perseus', 'Herkules',
        'Schwan', 'Leier', 'Adler', 'Delfin', 'Drache', 'Löwe', 'Jungfrau', 'Waage', 'Skorpion', 'Schütze',
        'Steinbock', 'Wassermann', 'Fische', 'Widder', 'Stier', 'Zwillinge', 'Krebs', 'Großer Hund', 'Kleiner Hund',
        'Walfisch', 'Einhorn', 'Giraffe', 'Phönix', 'Kreuz des Südens', 'Schlangenträger', 'Haar der Berenike',
        'Luftpumpe', 'Chemischer Ofen', 'Rabe', 'Nördliche Krone', 'Bärenhüter',
      ],
      // Made up. Mostly believable, with a few jokes: gods and heroes, animals, tools, twisted real names, single stars.
      // Check that a new one isn't one of the 88, an old constellation (e.g. Rentier, Katze, Biene, Schildkröte)
      // or a well-known star pattern (e.g. Großer Wagen, Sommerdreieck, Teekanne).
      fake: [
        'Zeus', 'Poseidon', 'Achilles', 'Odysseus', 'Ikarus', 'Minotaurus', 'Sphinx',
        'Elefant', 'Tiger', 'Dachs', 'Pelikan', 'Schwertwal', 'Meerjungfrau',
        'Kleiner Drache', 'Kleiner Schwan', 'Großer Adler', 'Kreuz des Ostens', 'Haar der Kleopatra',
        'Drachenträger', 'Löwenhüter', 'Fliegender Hirsch', 'Polarstern', 'Sirius',
        'Fahrradpumpe', 'Chemische Reinigung', 'Taschenuhr', 'Thermometer', 'Zuckerhut', 'Regenschirm',
        'Großer Kater', 'Kleiner Hunger', 'Haar in der Suppe', 'Südlicher Döner', 'Nördliches Kissen',
      ],
    },
    clock: {
      title: 'Annikas Anklage',
      invites: ['Du bist still, du musst Dämon sein!', 'Ich klage dich an! Einfach so.', 'Halt! Erst deine Verteidigungsrede!'],
      how: 'Blood on the Clocktower: Annika klagt dich an! Wähle 3-mal die beste Verteidigung. Bei 2 schlechten wirst du hingerichtet.',
      keys: 'Tasten: ←, ↑ und → oder 1, 2 und 3',
      win: 'Das Dorf glaubt dir. Annika klagt jetzt jemand anderen an. Einfach so.',
      lose: ['Hingerichtet! Du warst unschuldig. Geister müssen leider bis zum Ende bleiben.', 'Das ganze Dorf stimmt gegen dich. Annika sogar mit beiden Händen. Als Geist bleibst du bis zum Ende.'],
      accuser: 'Annika',
      // What the village says about your defence
      believe: ['Klingt logisch.', 'Da ist was dran.', 'Okay, guter Punkt.'],
      doubt: ['Hinrichten!', 'Sehr verdächtig!', 'Ich hebe die Hand!'],
      tooSlow: 'Schweigen ist verdächtig!',
      // say = what Annika says, good = good defences (the game picks one), bad = at least two bad ones (it picks two).
      // Keep every defence under about 55 characters.
      rounds: [
        { say: 'Du bist still, du musst Dämon sein!', good: ['Ich bin nicht still, ich bin müde.', 'Dann wäre ja die halbe Runde Dämon.', 'Ich habe zugehört. Soll ich alles zusammenfassen?'], bad: ['…', 'Ich musste mir erst eine gute Lüge ausdenken.', 'Pssst! Ich plane gerade die nächste Nacht.'] },
        { say: 'Du redest so viel, du musst Dämon sein!', good: ['Klar! Das Dorf braucht meine Infos.', 'Und wenn ich still bin, ist es auch falsch?'], bad: ['Ja, damit niemand nach dem Dämon sucht.', 'Dabei hab ich die Leichen noch gar nicht erwähnt!', 'Okay, ab jetzt morde ich schweigend.'] },
        { say: 'Ich klage dich an! Einfach so. Bauchgefühl.', good: ['Dein Bauch wollte gestern schon den Mönch hinrichten.', 'Dein Bauch hat Hunger. Das ist kein Beweis.'], bad: ['Mein Bauch sagt auch, dass ich es bin.', 'Mist. Wie hast du das gemerkt?', 'Respekt. Dein Bauch ist echt gut.'] },
        { say: 'Du hast verdächtig gegähnt!', good: ['Es ist mitten in der Nacht. Hier gähnen alle.', 'Du hast doch gerade mitgegähnt!'], bad: ['Töten macht eben müde.', 'Das war kein Gähnen. Das war mein Dämonenlachen.', 'Ich wollte nur meine Reißzähne zeigen.'] },
        { say: 'Du hast gelacht, du musst Dämon sein!', good: ['Das war lustig. Du hast auch gelacht.', 'Böse Leute lachen nicht. Die sind viel zu nervös.'], bad: ['Ich musste nur an die Opfer denken.', 'Mua-ha-ha! Äh, ich meine: haha.', 'Mein Plan läuft einfach so gut!'] },
        { say: 'Was ist überhaupt deine Rolle?', good: ['Wäscherin. Ich sag euch gern, was ich weiß.', 'Das sag ich dir gleich unter vier Augen.'], bad: ['Welche Rolle ist denn noch frei?', 'Dämon. Äh, ich meine natürlich: Mönch!', 'Moment, ich frag kurz meine Komplizen.'] },
        { say: 'Du bist Wäscherin? Was hast du denn erfahren?', good: ['Eine von zwei Personen hier ist der Empath.', 'Zwei Namen, eine Rolle. Ich sag sie euch gern.'], bad: ['Bunt und Weiß soll man trennen.', 'Dass Blut nur kalt rausgeht. Ich hab viel davon.', 'Ups. Das habe ich mir noch nicht ausgedacht.'] },
        { say: 'Wo warst du letzte Nacht?', good: ['Hier im Kreis. Augen zu, wie alle anderen.', 'Neben dir. Du hast sogar geschnarcht.'], bad: ['Nur kurz jemanden umbringen.', 'Kommt drauf an. Wer ist denn gestorben?', 'Das steht alles in meinem Mordtagebuch.'] },
        { say: 'Warum lebst du eigentlich noch?', good: ['Damit ihr mich verdächtigt! Das ist der Plan des Dämons.', 'Du lebst doch auch noch. Und jetzt?'], bad: ['Ich greife mich doch nicht selbst an!', 'Weil ich die Opfer aussuche.', 'Ich stand einfach nicht auf meiner Liste.'] },
        { say: 'Der Empath hat eine 1. Und du sitzt daneben!', good: ['Daneben sitzen zwei. Prüft auch die andere Seite!', 'Vielleicht ist der Empath ja vergiftet.'], bad: ['Nur eine 1? Dann fehlt da noch jemand von uns.', 'Okay, dann setze ich mich eben um.', 'Den Empathen nehme ich mir heute Nacht vor.'] },
        { say: 'Gib es zu: Du bist der Dämon!', good: ['Vergleicht erst mal meine Infos mit euren.', 'Nein. Aber lasst uns den echten suchen.'], bad: ['Nur beruflich. Privat bin ich sehr nett.', 'Ja, aber nur ein ganz kleiner.', 'Das wollte ich eigentlich erst am Ende verraten.'] },
        { say: 'Du willst doch nur ins Bett!', good: ['Klar! Aber vorher finden wir noch den Dämon.', 'Das wollen alle. Das macht niemanden böse.'], bad: ['Nein, erst muss ich noch zwei Leute töten.', 'Quatsch, Dämonen schlafen nie. Ups.', 'Ja, morden kann ich morgen auch noch.'] },
        { say: 'Du hast mich letzte Runde angelogen!', good: ['Da war ich böse. Das ist eine neue Runde.', 'Neue Runde, neue Rolle. So geht das Spiel.'], bad: ['Und diese Runde wieder! Merkst du das nicht?', 'Nur letzte Runde? Da hast du was verpasst.', 'Ich lüge immer. Auch jetzt. Oder?'] },
        { say: 'Du hast gerade mit dem Auge gezuckt!', good: ['Ich habe seit drei Tagen kaum geschlafen.', 'Das liegt am Kaffee. Zucken ist kein Beweis.'], bad: ['Das war unser geheimes Zeichen. Ups.', 'Ich habe nur meinem Giftmischer zugezwinkert.', 'Mein drittes Auge zuckt viel schlimmer.'] },
        { say: 'Alle vertrauen dir. Das ist doch verdächtig!', good: ['Vielleicht, weil meine Infos stimmen?', 'Wenn Vertrauen verdächtig ist, gewinnt nur das Böse.'], bad: ['Ja, hat mich viel Mühe gekostet, die reinzulegen.', 'Die sind halt alle sehr leichtgläubig.', 'Genau so steht es in meinem Plan.'] },
        { say: 'Niemand vertraut dir. Das ist doch verdächtig!', good: ['Dann prüft meine Infos. Die stimmen nämlich.', 'Vertraut nicht mir, vertraut der Logik.'], bad: ['Die Toten haben mir vertraut.', 'Meine Komplizen vertrauen mir sehr wohl!', 'Ich würde mir auch nicht vertrauen.'] },
        { say: 'Du hast mit dem Erzähler geflüstert!', good: ['Ich hatte nur eine Frage zu den Regeln.', 'Ich hab gefragt, wo das Klo ist.'], bad: ['Ich habe nur meine nächsten Opfer bestellt.', 'Nein, das war nur Bestechung.', 'Ich habe nur Tipps zum Morden geholt.'] },
        { say: 'Wen würdest du denn hinrichten?', good: ['Die Person, deren Infos nicht zusammenpassen.', 'Erst mal niemanden. Wir brauchen mehr Infos.'], bad: ['Egal, Hauptsache nicht mich. Und nicht den Dämon.', 'Alle Guten. Der Reihe nach.', 'Alle, die mir auf der Spur sind.'] },
        { say: 'Heute Nacht ist niemand gestorben. Warst du das?', good: ['Vielleicht hat der Mönch jemanden beschützt.', 'Freu dich doch! Ist doch gut fürs Dorf.'], bad: ['Sorry, ich habe verschlafen.', 'Ich mache auch mal Pause, okay?', 'Wie, niemand? Ich habe doch extra gezielt!'] },
        { say: 'Du hast gestern nicht mit abgestimmt!', good: ['Ich war mir nicht sicher. Da stimme ich nicht ab.', 'Stimmt, und die Person war ja auch unschuldig.'], bad: ['Ich stimme doch nicht gegen mein eigenes Team!', 'Ich hatte noch Blut an den Händen.', 'Ich erledige so was lieber nachts.'] },
        { say: 'Du sitzt da so böse!', good: ['Der Stuhl ist einfach unbequem.', 'So sitzen hier alle. Schau dich mal um.'], bad: ['Danke! Das habe ich lange geübt.', 'Mein Dämonenschwanz stört beim Sitzen.', 'Dann müsstest du mich erst mal stehen sehen!'] },
        { say: 'Ich klage immer dich an. Irgendwann stimmt es!', good: ['Dann verschwendest du jeden Tag eine Anklage.', 'Such lieber nach Beweisen als nach mir.'], bad: ['Ja, heute zum Beispiel.', 'Stimmt, diesmal hast du Glück.', 'Nicht so laut, sonst merken es alle!'] },
      ],
    },
    cuddle: {
      title: 'Durch den Kuschelhaufen',
      invites: ['Kuschelpause! Komm her!', 'Nur fünf Minuten kuscheln!', 'Hier ist noch Platz!'],
      how: 'Du kriechst von selbst. Tippe links oder rechts und kriech durch die Lücken. Bei 3 Berührungen wirst du festgekuschelt!',
      keys: 'Tasten: ← und →. Am Handy: linke oder rechte Hälfte.',
      win: 'Unbemerkt durch den ganzen Kuschelhaufen gekrochen. Niemand vermisst dich. Fast schade.',
      lose: ['Festgekuschelt. Für eine Stunde.', 'Jetzt sind alle wach, und du liegst in der Mitte. Gruppenkuscheln!'],
      goal: 'Freiheit',
      // What people say when you touch them
      wake: ['Bleib doch noch!', 'Hiergeblieben!', 'Mmh, kuscheln ...', 'Wo willst du hin?'],
    },
    cuddle2: {
      title: 'Kissentausch',
      how: 'Links: zieh dich raus. Rechts: schieb das Kissen rein. Halte beides im Gleichgewicht! Bei offenen Augen: nichts tippen!',
      keys: 'Tasten: ← und →. Am Handy: linke oder rechte Hälfte.',
      win: 'Perfekt getauscht! Das Kissen wird jetzt liebevoll gekuschelt. Es kuschelt sogar besser als du.',
      lose: ['Aufgewacht! Jetzt wirst du noch fester umarmt.'],
      loseSeen: ['Erwischt! „Wolltest du mich etwa durch ein Kissen ersetzen?“ Jetzt wird geredet. Und gekuschelt.'],
      loseEmpty: ['Da war plötzlich nichts mehr zum Kuscheln. Jetzt wirst du mit Armen und Beinen festgehalten.'],
      loseTight: ['Zu eng! Alle sind wach. Jetzt wird zu dritt gekuschelt: du, das Kissen und ein sehr fester Arm.'],
      timeLose: ['Zu gemütlich. Du schläfst selbst ein. Das Kissen auch.'],
      you: 'Du raus',
      pillow: 'Kissen rein',
      empty: 'Zu leer',
      tight: 'Zu eng',
      still: 'Stillhalten!',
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
    controls: 'Laufen mit ← und →, springen mit der Leertaste. Länger halten = höher springen.',
    start: "Los geht's",
    best: 'Deine Bestzeit: {time} Uhr',
    newBest: 'Neue Bestzeit!',
    startMini: 'Nichts wie weg',
    lapse: '+1 Stunde',
    keepGoing: 'Schon {time} Uhr. Jetzt aber weiter!',
    exitAt: 'Im Zimmer angekommen um',
    stats: 'Ausgewichen: {dodged}, gewonnen: {won}, verloren: {lost}',
    games: 'Minispiele',
    gamesTitle: 'Minispiele',
    gamesText: 'Spiel jedes Minispiel direkt. Danach kommst du hierher zurück.',
    gamesRandom: 'Zufällig',
    gamesBack: 'Zurück',
    gamesWon: 'Gewonnen: {name}',
    gamesLost: 'Verloren: {name}',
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
    // High score list (only when the game runs on its server, see server.js)
    scoresTitle: 'Bestenliste',
    scoresName: 'Dein Name',
    scoresSave: 'Eintragen',
    scoresSaved: 'Eingetragen! Du bist auf Platz {rank}.',
    scoresError: 'Hat nicht geklappt. Versuch es gleich nochmal.',
    scoresEmpty: 'Noch niemand eingetragen. Sei die erste Person!',
  },
};

// Difficulty settings
SD.tuning = {
  startMinutes: 22 * 60,
  minutesPerSecond: 1.9, // how fast the in-game clock runs
  lapseMinutes: 60,      // time lost with a failed minigame (also change ui.lapse and intro above)
  lapseSeconds: 4.5,     // how long that animation takes

  cards: { hits: 3, cardTime: 0.95, timeLimit: 18, grace: 0.14 },
  // notes = arrows (plus extra ones that come in pairs), gap = seconds between them (gets shorter),
  // chords = chance of two at once from note chordsFrom on, window = seconds you can be early or late
  dance: { notes: 22, goal: 16, wrong: 5, gapFrom: 0.75, gapTo: 0.5, chords: 0.35, chordsFrom: 6, window: 0.2 },
  // KI: low and high = the green zone. An answer moves you by small (plus or minus jitter) or by big.
  // Keep small + jitter at most half the zone (so there's always a good answer) and big larger than the zone.
  ai: { right: 5, wrong: 2, low: 33, high: 67, small: 14, jitter: 3, big: 36, roundTime: 11 },
  drink: { pourTime: 3.6, warn: 0.6, grace: 0.18, timeLimit: 18 },
  talk: { right: 3, wrong: 3, lineTime: 4, pause: 0.6 },
  // Goes from the "From" to the "To" speeds over the first "ramp" seconds.
  // gap = seconds between rows, fall = seconds each row takes to reach you.
  fryer: { brushes: 5, snacks: 3, timeLimit: 20, gapFrom: 0.85, gapTo: 0.52, fallFrom: 1.6, fallTo: 1.15, ramp: 9 },

  cards2: { right: 4, wrong: 2, cardTime: 2.6, timeLimit: 20 },
  // Fußbus: duration in seconds, grip = how long you may be in the wrong lane,
  // seg = seconds between turns (From at the start, To at the end), jump2 = chance of a 2-lane turn,
  // gap = how far apart (in seconds of the line's route) the people walk
  dance2: { duration: 16, wrong: 3, grip: 0.6, segFrom: 1.1, segTo: 0.75, jump2: 0.25, gap: 0.45 },
  drink2: { right: 3, wrong: 2, swaps: 4, swapTime: 0.5, chooseTime: 4 },
  talk2: { right: 5, wrong: 3, wordTime: 0.26, window: 0.9 },
  fryer2: { right: 7, wrong: 3, passFrom: 1.5, passTo: 0.95 },
  // Sternbild oder nicht: right = constellations to tap, wrong = mistakes (tapped a random word or missed a constellation).
  // Each word stays for wordFrom (at the start) to wordTo (at the end) seconds. real = chance of a constellation.
  stars: { right: 3, wrong: 2, wordFrom: 2.8, wordTo: 2.2, real: 0.5 },
  clock: { right: 3, wrong: 2, roundTime: 11 }, // Annikas Anklage: roundTime = seconds to read and pick a defence
  // Kuschelhaufen: rows of sleepers, a new one every rowGap seconds. x goes from 0 (left) to 1 (right), a tap moves you by step.
  // The gap gets smaller (gapFrom to gapTo) and moves by up to sway. body = half your width, pullBack = seconds you're pulled back.
  cuddle: { right: 8, wrong: 3, rowGap: 1.7, step: 0.125, gapFrom: 0.37, gapTo: 0.31, sway: 0.08, body: 0.05, pullBack: 1.1 },
  // Kissentausch: you and the pillow both have to get from 0 to 100. A tap moves one by tapFrom to tapTo.
  // limit = how far apart they may be. Every calmFrom to calmTo s the person stirs (warn s), then looks for lookFrom to lookTo s.
  cuddle2: { wrong: 3, tapFrom: 3, tapTo: 15, limit: 18, calmFrom: 1.5, calmTo: 2.8, warn: 0.6, lookFrom: 0.8, lookTo: 1.4, grace: 0.2, setback: 15, timeLimit: 28 },
};
