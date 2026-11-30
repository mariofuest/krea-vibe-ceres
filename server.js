// Sleepdefense server: serves the game and keeps a high score list in a database.
// Only needed for the high scores. The game itself also runs without it (GitHub Pages, Live Server).
//
// Start:  node server.js        then open http://localhost:8080
// Needs Node 22.5 or newer, nothing to install (uses the built-in SQLite).
// Settings (optional): PORT=3000 node server.js, DB=/path/to/highscores.db node server.js
//
// API (the game calls it from js/scores.js):
//   GET  api/highscores                   → { scores: [{ name, minutes, at }] }  best 10, earliest bedtime first
//   POST api/highscores { name, minutes } → { rank, scores }

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const DB_FILE = process.env.DB || path.join(ROOT, 'data', 'highscores.db');
const TOP = 10;
// minutes = in-game clock in minutes since the start of the day before (22:00 = 1320).
// A real run can't end before 23:00 or after 22:00 the next evening.
const MIN_MINUTES = 23 * 60, MAX_MINUTES = 46 * 60;
const NAME_MAX = 20;
const WAIT_MS = 5000; // one entry per 5 seconds from the same address

// ── Database ───────────────────────────────────────────────────
fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec(`CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  minutes REAL NOT NULL,
  at TEXT NOT NULL DEFAULT (datetime('now'))
)`);
db.exec('CREATE INDEX IF NOT EXISTS scores_by_minutes ON scores (minutes, id)');
const topScores = db.prepare('SELECT name, minutes, at FROM scores ORDER BY minutes, id LIMIT ?');
const addScore = db.prepare('INSERT INTO scores (name, minutes) VALUES (?, ?)');
const betterThan = db.prepare('SELECT COUNT(*) AS n FROM scores WHERE minutes < ?');

// Removes control characters and extra spaces, null if nothing is left
function cleanName(raw) {
  if (typeof raw !== 'string') return null;
  const name = raw.replace(/[\p{C}]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  return name || null;
}

// ── HTTP ───────────────────────────────────────────────────────
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.txt': 'text/plain; charset=utf-8',
};
const HIDDEN = new Set(['data', 'node_modules', 'server.js']);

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

const lastPost = new Map(); // address → time of the last entry

async function api(req, res) {
  if (req.method === 'GET') { send(res, 200, { scores: topScores.all(TOP) }); return; }
  if (req.method !== 'POST') { send(res, 405, { error: 'method' }); return; }
  const ip = req.socket.remoteAddress || '?', now = Date.now();
  if (now - (lastPost.get(ip) || 0) < WAIT_MS) { send(res, 429, { error: 'wait' }); return; }
  let body;
  try { body = await readJson(req); } catch { send(res, 400, { error: 'body' }); return; }
  const name = cleanName(body && body.name);
  const minutes = Number(body && body.minutes);
  if (!name || !Number.isFinite(minutes) || minutes < MIN_MINUTES || minutes > MAX_MINUTES) { send(res, 400, { error: 'invalid' }); return; }
  lastPost.set(ip, now);
  if (lastPost.size > 10000) lastPost.clear();
  addScore.run(name, minutes);
  send(res, 200, { rank: betterThan.get(minutes).n + 1, scores: topScores.all(TOP) });
}

function serveFile(req, res, urlPath) {
  let rel;
  try { rel = decodeURIComponent(urlPath); } catch { send(res, 400, 'Bad request', 'text/plain'); return; }
  const parts = rel.split('/').filter(Boolean);
  // No hidden files, no database, nothing outside the game folder
  if (parts.some((p) => p.startsWith('.') || p === '..') || HIDDEN.has(parts[0])) { send(res, 404, 'Not found', 'text/plain'); return; }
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

server.listen(PORT, () => console.log(`Sleepdefense runs on http://localhost:${PORT} (high scores in ${DB_FILE})`));
