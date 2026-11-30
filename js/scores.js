// High score list on the end screen. Needs the game's server (node server.js).
// Without a server (Live Server, opened as a file, or GitHub Pages while SERVER
// is empty) the list stays hidden and everything else works as usual.
globalThis.SD = globalThis.SD || {};

(() => {
  // Address of the game's own server, e.g. 'https://game.example.com'. The GitHub Pages
  // version then uses the same list (the server also needs ALLOW_ORIGIN, see server.js).
  const SERVER = '';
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

  // Adds the list (and a form to enter your name) to the end screen card
  function show(card, minutes) {
    if (!location.protocol.startsWith('http')) return;
    const box = el('div', 'scores');
    box.hidden = true;
    const list = el('ol');
    const form = el('form');
    const input = el('input');
    Object.assign(input, { type: 'text', maxLength: 20, placeholder: U().scoresName, autocomplete: 'nickname', enterKeyHint: 'done' });
    try { input.value = localStorage.getItem('sd-name') || ''; } catch { /* storage unavailable */ }
    const save = el('button', '', U().scoresSave);
    save.type = 'submit';
    const msg = el('p', 'small', U().scoresHint);
    msg.setAttribute('role', 'status');
    form.append(input, save);
    box.append(el('h3', '', U().scoresTitle), list, form, msg);
    card.insertBefore(box, card.querySelector('.buttons'));

    const render = (scores, mine) => {
      list.replaceChildren();
      if (!scores.length) list.append(el('li', 'empty', U().scoresEmpty));
      scores.forEach((s, i) => {
        const li = el('li', i + 1 === mine ? 'mine' : '');
        li.append(el('span', 'who', s.name), el('span', 'when', SD.render.clockText(s.minutes)));
        list.append(li);
      });
    };

    call().then((data) => { render(data.scores); box.hidden = false; }, () => box.remove());

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      save.disabled = input.disabled = true;
      try {
        const data = await call({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, minutes }) });
        try { localStorage.setItem('sd-name', name); } catch { /* storage unavailable */ }
        render(data.scores, data.rank);
        form.remove();
        msg.textContent = fill(data.improved ? U().scoresSaved : U().scoresKept, { rank: data.rank, time: SD.render.clockText(data.best) });
      } catch {
        save.disabled = input.disabled = false;
        msg.textContent = U().scoresError;
      }
    });
  }

  SD.scores = { show };
})();
