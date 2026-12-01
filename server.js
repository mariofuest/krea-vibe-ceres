// Sleepdefense server: serves the game and keeps a high score list in a database.
// Only needed for the high scores. The game itself also runs without it (GitHub Pages, Live Server).
//
// Start:  node server.js        then open http://localhost:8080
// Needs Node 22.13 or newer, nothing to install (uses the built-in SQLite).
// Settings (optional, put them in front, e.g. PORT=3000 node server.js):
//   PORT=3000                           other port
//   HOST=127.0.0.1                      only reachable from this computer (use this behind Caddy or nginx)
//   DB=/path/to/highscores.db           other database file
//   GAME=/path/to/game                  folder with the game files, if they are not next to server.js
//   ALLOW_ORIGIN=https://name.github.io other websites that may use the list (separate several with commas)
// Delete entries (also works while the server runs; use the same DB setting as the server):
//   node server.js list                 shows all entries
//   node server.js remove "Name"        deletes all entries with this name
//
// API (the game calls it from js/scores.js):
//   GET  api/highscores                   → { scores: [{ name, minutes, attempts, at }] }  best 10, earliest bedtime first,
//                                           only the best time of every name
//                                           attempts = all runs this name has started
//   POST api/highscores { name, minutes, attempts } → { rank, best, improved, scores }
//                                           attempts = runs started since the last entry (at least 1),
//                                           rank and best belong to this name's best time

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.resolve(process.env.GAME || __dirname); // folder with the game files
const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || undefined; // undefined = reachable from other devices too
const ORIGINS = new Set((process.env.ALLOW_ORIGIN || '').split(',').map((s) => s.trim().replace(/\/$/, '')).filter(Boolean));
const DB_FILE = process.env.DB || path.join(__dirname, 'data', 'highscores.db');
const TOP = 10;
// minutes = in-game clock in minutes since the start of the day before (22:00 = 1320).
// A real run can't end before 23:00 or after 22:00 the next evening.
const MIN_MINUTES = 23 * 60, MAX_MINUTES = 46 * 60;
const NAME_MAX = 20;
const ATTEMPTS_MAX = 1000; // per entry
// Entries allowed from one address within LIMIT_MS. Everyone on the same wifi usually
// shares one address, so this has to be enough for a whole group finishing together.
const LIMIT = 120, LIMIT_MS = 60000;

// ── Database ───────────────────────────────────────────────────
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA busy_timeout = 2000');
// "Anna" and "anna" are the same player (SQLite's own lower() doesn't know umlauts)
const nameKey = (name) => String(name).normalize('NFKC').toLowerCase();
db.function('name_key', { deterministic: true }, nameKey);
db.exec(`CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  minutes REAL NOT NULL,
  at TEXT NOT NULL DEFAULT (datetime('now'))
)`);
// Databases from before attempts were counted: every old entry is one attempt
if (!db.prepare('PRAGMA table_info(scores)').all().some((col) => col.name === 'attempts')) {
  db.exec('ALTER TABLE scores ADD COLUMN attempts INTEGER NOT NULL DEFAULT 1');
}
db.exec('CREATE INDEX IF NOT EXISTS scores_by_minutes ON scores (minutes, id)');
// Every name's best time and all its attempts, with its place in the list
const RANKED = `WITH best AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY name_key(name) ORDER BY minutes, id) AS nth,
    SUM(attempts) OVER (PARTITION BY name_key(name)) AS total FROM scores
), ranked AS (
  SELECT id, name, minutes, total AS attempts, at, ROW_NUMBER() OVER (ORDER BY minutes, id) AS place FROM best WHERE nth = 1
)`;
const topScores = db.prepare(`${RANKED} SELECT name, minutes, attempts, at FROM ranked ORDER BY place LIMIT ?`);
const placeOf = db.prepare(`${RANKED} SELECT id, minutes, place FROM ranked WHERE name_key(name) = name_key(?)`);
const addScore = db.prepare('INSERT INTO scores (name, minutes, attempts) VALUES (?, ?, ?)');

// Removes control characters and extra spaces, null if nothing is left
function cleanName(raw) {
  if (typeof raw !== 'string') return null;
  const name = raw.normalize('NFC').replace(/[\p{C}]/gu, '').replace(/\s+/g, ' ').trim();
  return [...name].slice(0, NAME_MAX).join('').trim() || null; // [...] keeps emojis whole
}

// ── Commands: list and remove ──────────────────────────────────
const [command, target] = process.argv.slice(2);
if (command) {
  if (command === 'list') {
    console.table(db.prepare('SELECT id, name, minutes, attempts, at FROM scores ORDER BY minutes, id').all());
  } else if (command === 'remove' && target) {
    const { changes } = db.prepare('DELETE FROM scores WHERE name_key(name) = name_key(?)').run(target);
    console.log(`Deleted ${changes} entries for "${target}" (${DB_FILE})`);
  } else {
    console.error('Use: node server.js, node server.js list, or node server.js remove "Name"');
    process.exitCode = 1;
  }
  db.close();
  process.exit();
}

// ── HTTP ───────────────────────────────────────────────────────
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.txt': 'text/plain; charset=utf-8',
};
// Only these files and folders are public. Add new top-level ones here.
const PUBLIC = new Set(['index.html', 'style.css', 'game.json', 'js', 'assets', 'lib', 'tests']);

function send(res, status, body, type = 'application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > 2048) { reject(new Error('too big')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(new Error('bad json')); } });
    req.on('error', reject);
  });
}

const recent = new Map(); // address → times of its entries within the last LIMIT_MS

// Counts an entry, or returns false if this address has reached the limit
function allow(ip) {
  const now = Date.now();
  if (!recent.has(ip) && recent.size >= 10000) {
    for (const [key, list] of recent) if (now - list[list.length - 1] >= LIMIT_MS) recent.delete(key);
    if (recent.size >= 10000) recent.clear(); // keeps memory small
  }
  const times = (recent.get(ip) || []).filter((t) => now - t < LIMIT_MS);
  const ok = times.length < LIMIT;
  if (ok) times.push(now);
  recent.set(ip, times);
  return ok;
}

// Behind a web server on the same machine (Caddy, nginx) every request comes from
// this machine. The last X-Forwarded-For address is the one that web server saw.
// Requests from anywhere else could fake this header, so it's ignored for them.
function addressOf(req) {
  const direct = req.socket.remoteAddress || '?';
  if (!['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(direct)) return direct;
  return String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || direct;
}

async function api(req, res) {
  if (ORIGINS.size) res.setHeader('Vary', 'Origin');
  if (ORIGINS.has(req.headers.origin)) {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  if (req.method === 'GET') { send(res, 200, { scores: topScores.all(TOP) }); return; }
  if (req.method !== 'POST') { send(res, 405, { error: 'method' }); return; }
  let body;
  try { body = await readJson(req); } catch { send(res, 400, { error: 'body' }); return; }
  const name = cleanName(body && body.name);
  const minutes = Number(body && body.minutes);
  if (!name || !Number.isFinite(minutes) || minutes < MIN_MINUTES || minutes > MAX_MINUTES) { send(res, 400, { error: 'invalid' }); return; }
  const sent = Number(body.attempts);
  const attempts = Number.isInteger(sent) ? Math.min(Math.max(sent, 1), ATTEMPTS_MAX) : 1;
  // Checked and counted in one go, after reading the request, so entries sent at the same time can't slip past
  if (!allow(addressOf(req))) { send(res, 429, { error: 'wait' }); return; }
  const id = addScore.run(name, minutes, attempts).lastInsertRowid;
  const mine = placeOf.get(name);
  send(res, 200, { rank: mine.place, best: mine.minutes, improved: mine.id === Number(id), scores: topScores.all(TOP) });
}

function serveFile(req, res, urlPath) {
  let rel;
  try { rel = decodeURIComponent(urlPath); } catch { send(res, 400, 'Bad request', 'text/plain'); return; }
  const parts = rel.split('/').filter(Boolean);
  // Only the game's own files: no hidden files, no database, nothing outside the game folder
  if (/[\\\0]/.test(rel) || parts.some((p) => p.startsWith('.')) || (parts.length && !PUBLIC.has(parts[0]))) { send(res, 404, 'Not found', 'text/plain'); return; }
  let file = path.join(ROOT, ...parts);
  if (!file.startsWith(ROOT)) { send(res, 404, 'Not found', 'text/plain'); return; }
  fs.stat(file, (err, st) => {
    if (!err && st.isDirectory()) file = path.join(file, 'index.html');
    fs.readFile(file, (err2, data) => {
      if (err2) { send(res, 404, 'Not found', 'text/plain'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  // Works at the root and in a subfolder (e.g. /krea-vibe-ceres/api/highscores)
  if (urlPath.endsWith('/api/highscores')) { api(req, res).catch(() => send(res, 500, { error: 'server' })); return; }
  if (req.method !== 'GET' && req.method !== 'HEAD') { send(res, 405, 'Method not allowed', 'text/plain'); return; }
  serveFile(req, res, urlPath);
});

server.listen(PORT, HOST, () => console.log(`Sleepdefense runs on http://localhost:${PORT} (high scores in ${DB_FILE})`));
