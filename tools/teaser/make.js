// Records the teaser video (assets/teaser.webm, ~16 s, no sound) and a still
// picture (assets/teaser.jpg) for game lists: hover over the game, see it play.
//
// Run from the repository folder:  node tools/teaser/make.js
// Needs Node 22+, a Chrome/Chromium and an ffmpeg with VP8 (libvpx). Playwright's
// downloads in ~/.cache/ms-playwright are found automatically; otherwise set
// CHROME=/path/to/chrome and FFMPEG=/path/to/ffmpeg.
// The scenes themselves are in driver.js.

const { spawn, execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = path.join(ROOT, 'assets', 'teaser.webm');
const POSTER = path.join(ROOT, 'assets', 'teaser.jpg');
const SIZE = { w: 960, h: 540 }, VIDEO = '640:360', PORT = 9333;

function find(envName, names, pwDir) {
  if (process.env[envName]) return process.env[envName];
  const pw = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (fs.existsSync(pw)) {
    for (const dir of fs.readdirSync(pw).filter((d) => d.startsWith(pwDir)).sort().reverse()) {
      for (const n of names) { const f = path.join(pw, dir, n); if (fs.existsSync(f)) return f; }
    }
  }
  for (const n of names.map((x) => path.basename(x))) {
    try { return execFileSync('which', [n]).toString().trim(); } catch { /* not there */ }
  }
  throw new Error(`Not found: set ${envName}=/path/to/program`);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const chrome = find('CHROME', ['chrome-linux/chrome', 'chrome-linux64/chrome', 'google-chrome', 'chromium'], 'chromium-');
  const ffmpeg = find('FFMPEG', ['ffmpeg-linux', 'ffmpeg'], 'ffmpeg');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'teaser-'));
  const browser = spawn(chrome, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--mute-audio', '--allow-file-access-from-files',
    `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, `--window-size=${SIZE.w},${SIZE.h}`, 'about:blank',
  ], { stdio: 'ignore' });

  try {
    // Connect to the browser (Chrome DevTools Protocol)
    let page;
    for (let k = 0; k < 50 && !page; k++) {
      await sleep(200);
      try { page = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).find((x) => x.type === 'page'); } catch { /* not ready */ }
    }
    if (!page) throw new Error('Chrome did not start');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0;
    const waiting = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id && waiting.has(msg.id)) { waiting.get(msg.id)(msg); waiting.delete(msg.id); }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const n = ++id;
      waiting.set(n, (msg) => (msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result)));
      ws.send(JSON.stringify({ id: n, method, params }));
    });
    const run = async (expr) => {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };

    await send('Emulation.setDeviceMetricsOverride', { width: SIZE.w, height: SIZE.h, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: 'file://' + path.join(ROOT, 'index.html') });
    await sleep(1500); // page and font
    // Stop the game's own loop; the teaser moves the game on frame by frame
    await run('window.requestAnimationFrame = () => 0; true');
    await sleep(200);
    await run(fs.readFileSync(path.join(__dirname, 'driver.js'), 'utf8'));
    console.log('canvas', await run('JSON.stringify(teaserInfo())'));

    const enc = spawn(ffmpeg, [
      '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', 'pipe:0',
      '-vf', `scale=${VIDEO}`, '-c:v', 'libvpx', '-b:v', '1M', '-crf', '8', '-auto-alt-ref', '0', '-an', OUT,
    ], { stdio: ['pipe', 'inherit', 'inherit'] });
    let encDone = false;
    const done = new Promise((r) => enc.on('close', (c) => { encDone = true; r(c); }));

    let frames = 0;
    for (;;) {
      const url = await run('teaserFrame()');
      if (!url) break;
      const jpg = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
      if (await run('window.teaserPoster')) fs.writeFileSync(POSTER, jpg); // still picture = first frame of the video
      if (encDone) throw new Error('ffmpeg stopped');
      if (!enc.stdin.write(jpg)) await Promise.race([new Promise((r) => enc.stdin.once('drain', r)), done]);
      frames++;
    }
    enc.stdin.end();
    const code = await done;
    ws.close();
    if (code !== 0) throw new Error('ffmpeg failed');
    console.log(`${frames} frames (${(frames / 30).toFixed(1)} s) → ${path.relative(ROOT, OUT)} (${(fs.statSync(OUT).size / 1024).toFixed(0)} KB), still picture ${path.relative(ROOT, POSTER)}`);
  } finally {
    browser.kill();
    await sleep(300);
    fs.rmSync(profile, { recursive: true, force: true });
  }
}

main().catch((e) => { console.error(e.message); process.exitCode = 1; });
