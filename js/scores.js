// High score list on the title screen and the end screen. Needs the game's server (node server.js).
// The GitHub Pages version uses the list on SERVER (below). Without a server (Live Server, opened as
// a file) the title screen's list says so, the end screen's stays hidden, and everything else works as usual.
globalThis.SD = globalThis.SD || {};

(() => {
  // Address of the game's own server. The GitHub Pages version uses the same list (the server also needs ALLOW_ORIGIN, see server.js).
  const SERVER = 'https://sleepdefense.melvinwolf.com';
  const API = SERVER && location.hostname.endsWith('.github.io')
    ? SERVER.replace(/\/$/, '') + '/api/highscores'
    : 'api/highscores'; // relative, so it also works in a subfolder
  const U = () => SD.content.ui;
  const fill = (str, values) => str.replace(/\{(\w+)\}/g, (all, k) => values[k] ?? all);

  async function call(options) {
    const res = await fetch(API, { cache: 'no-store', ...options });
    const type = res.headers.get('content-type') || '';
    if (!res.ok || !type.includes('json')) throw new Error(String(res.status));
    return res.json();
  }

  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };

  // Runs started in this browser since the last entry. They're added to the
  // name that is entered next. Also kept in storage, so reloading doesn't reset them.
  let runs = 0;
  try { runs = Math.max(0, parseInt(localStorage.getItem('sd-attempts'), 10) || 0); } catch { /* storage unavailable */ }
  function setRuns(n) {
    runs = Math.max(0, n);
    try { localStorage.setItem('sd-attempts', String(runs)); } catch { /* storage unavailable */ }
  }
  const countRun = () => setRuns(runs + 1);

  // Fills the table with the scores. mine = your place (marked), if any
  function render(list, scores, mine) {
    list.replaceChildren();
    if (!scores.length) { list.createCaption().textContent = U().scoresEmpty; return; }
    const head = list.createTHead().insertRow();
    for (const [cls, label] of [['place', '#'], ['who', U().scoresColName], ['when', U().scoresColTime], ['tries', U().scoresColAttempts]]) {
      const th = el('th', cls, label);
      th.scope = 'col';
      head.append(th);
    }
    const body = list.createTBody();
    scores.forEach((s, i) => {
      const row = body.insertRow();
      if (i + 1 === mine) row.className = 'mine';
      row.append(el('td', 'place', `${i + 1}.`), el('td', 'who', s.name),
        el('td', 'when', SD.render.clockText(s.minutes)), el('td', 'tries', String(s.attempts)));
    });
  }

  // Adds only the list to a card (opened from the title screen)
  async function board(card) {
    const box = el('div', 'scores'), wrap = el('div', 'scroll'), list = el('table'), msg = el('p', 'small', U().scoresLoading);
    msg.setAttribute('role', 'status');
    wrap.append(list);
    box.append(wrap, msg);
    card.insertBefore(box, card.querySelector('.buttons'));
    try {
      if (!location.protocol.startsWith('http')) throw new Error('no server');
      render(list, (await call()).scores);
      msg.remove();
    } catch {
      msg.textContent = U().scoresOffline;
    }
  }

  // Adds the list (and a form to enter your name) to the end screen card
  function show(card, minutes) {
    if (!location.protocol.startsWith('http')) return;
    const box = el('div', 'scores');
    box.hidden = true;
    const wrap = el('div', 'scroll');
    const list = el('table');
    wrap.append(list);
    const form = el('form');
    const input = el('input');
    Object.assign(input, { type: 'text', maxLength: 20, placeholder: U().scoresName, autocomplete: 'nickname', enterKeyHint: 'done' });
    try { input.value = localStorage.getItem('sd-name') || ''; } catch { /* storage unavailable */ }
    const save = el('button', '', U().scoresSave);
    save.type = 'submit';
    const msg = el('p', 'small', U().scoresHint);
    msg.setAttribute('role', 'status');
    form.append(input, save);
    box.append(el('h3', '', U().scoresTitle), wrap, form, msg);
    card.insertBefore(box, card.querySelector('.buttons'));

    call().then((data) => { render(list, data.scores); box.hidden = false; }, () => box.remove());

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      save.disabled = input.disabled = true;
      const attempts = Math.max(1, runs);
      try {
        const data = await call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, minutes, attempts }) });
        setRuns(runs - attempts); // keeps a run that was started while saving
        try { localStorage.setItem('sd-name', name); } catch { /* storage unavailable */ }
        render(list, data.scores, data.rank);
        form.remove();
        msg.textContent = fill(data.improved ? U().scoresSaved : U().scoresKept, { rank: data.rank, time: SD.render.clockText(data.best) });
      } catch {
        save.disabled = input.disabled = false;
        msg.textContent = U().scoresError;
      }
    });
  }

  SD.scores = { show, board, countRun };
})();
