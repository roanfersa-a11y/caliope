/**
 * Records the animated GIFs in the README.
 *
 * Each GIF loads a renderer view from the Vite dev server into a hidden
 * BrowserWindow with the mocked `window.caliope` bridge
 * (scripts/screenshot-preload.cjs), runs a short scripted interaction with a
 * drawn cursor, captures frames with `webContents.capturePage()`, and encodes
 * them with the bundled FFmpeg. No OS permissions, real projects, or people
 * are involved: the editor plays the synthetic clips from demo-assets/.
 *
 * Usage:
 *   1. npx electron scripts/readme-media/create-demo-media.cjs
 *   2. npx vite --host 127.0.0.1              # dev server on :5173
 *   3. npx electron scripts/readme-media/capture-gifs.cjs [editor-playback editor-tools timeline-edit]
 *
 * Output: docs/media/<name>.gif
 */
const { app, BrowserWindow } = require("electron");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const ffmpegPath = require("ffmpeg-static");
const { version: appVersion } = require("../../package.json");

const devServer = "http://127.0.0.1:5173/";
const outDir = path.join(__dirname, "..", "..", "docs", "media");
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// A drawn cursor and a few helpers the scenarios use. Timers instead of
// requestAnimationFrame, because a hidden window does not get frame callbacks.
const demoHelpers = `
(() => {
  if (window.__demo) return true;
  const cursor = document.createElement("div");
  cursor.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24"><path d="M3 2l7 19 2.6-7.6L20 11z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  Object.assign(cursor.style, { position: "fixed", left: "0", top: "0", zIndex: "2147483647", pointerEvents: "none", filter: "drop-shadow(0 2px 4px rgb(0 0 0 / 0.6))" });
  const ripple = document.createElement("div");
  Object.assign(ripple.style, { position: "fixed", left: "0", top: "0", width: "44px", height: "44px", borderRadius: "50%", border: "3px solid #e39a4a", zIndex: "2147483646", pointerEvents: "none", opacity: "0" });
  document.body.append(ripple, cursor);
  let pos = { x: innerWidth * 0.62, y: innerHeight * 0.72 };
  const place = () => { cursor.style.transform = "translate(" + (pos.x - 4) + "px," + (pos.y - 3) + "px)"; };
  place();
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  async function moveTo(x, y, ms = 650) {
    const from = { ...pos };
    const start = performance.now();
    for (;;) {
      const k = Math.min(1, (performance.now() - start) / ms);
      pos = { x: from.x + (x - from.x) * ease(k), y: from.y + (y - from.y) * ease(k) };
      place();
      if (k >= 1) return;
      await wait(16);
    }
  }
  async function pulse() {
    for (let step = 0; step <= 10; step++) {
      const k = step / 10;
      ripple.style.opacity = String(1 - k);
      ripple.style.transform = "translate(" + (pos.x - 22) + "px," + (pos.y - 22) + "px) scale(" + (0.4 + k * 0.9) + ")";
      await wait(30);
    }
    ripple.style.opacity = "0";
  }
  function find(target) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) throw new Error("missing element: " + target);
    return el;
  }
  async function hover(target, ms) {
    const rect = find(target).getBoundingClientRect();
    await moveTo(rect.left + rect.width / 2, rect.top + rect.height / 2, ms);
  }
  async function click(target, { ms = 650, at = null } = {}) {
    const el = find(target);
    const rect = el.getBoundingClientRect();
    const x = at ? rect.left + rect.width * at[0] : rect.left + rect.width / 2;
    const y = at ? rect.top + rect.height * at[1] : rect.top + rect.height / 2;
    await moveTo(x, y, ms);
    await wait(120);
    const pulsing = pulse();
    const init = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: "mouse", isPrimary: true };
    el.dispatchEvent(new PointerEvent("pointerdown", init));
    el.dispatchEvent(new MouseEvent("mousedown", init));
    el.dispatchEvent(new PointerEvent("pointerup", init));
    el.dispatchEvent(new MouseEvent("mouseup", init));
    el.click();
    await pulsing;
  }
  function key(key, options = {}) {
    const code = key === " " ? "Space" : key.length === 1 ? "Key" + key.toUpperCase() : key;
    window.dispatchEvent(new KeyboardEvent("keydown", { key, code, bubbles: true, cancelable: true, ...options }));
  }
  window.__demo = { wait, moveTo, hover, click, key };
  return true;
})()
`;

async function openView(view, { width, height, query = {}, css = null, settleMs = 5000 }) {
  const win = new BrowserWindow({
    width,
    height,
    show: false,
    frame: false,
    backgroundColor: "#121317",
    paintWhenInitiallyHidden: true,
    webPreferences: {
      preload: path.join(__dirname, "..", "screenshot-preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      autoplayPolicy: "no-user-gesture-required",
      additionalArguments: [`--screenshot-app-version=${appVersion}`]
    }
  });
  win.webContents.on("console-message", (details) => {
    if (details.level === "error") console.error(`renderer error (${view}):`, details.message);
  });
  const url = new URL(devServer);
  url.searchParams.set("view", view);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  try {
    await win.loadURL(url.toString());
  } catch {
    await delay(750);
    await win.loadURL(url.toString());
  }
  if (css) await win.webContents.insertCSS(css);
  await delay(settleMs);
  await win.webContents.executeJavaScript(demoHelpers);
  return win;
}

async function record(name, win, scenario, { fps = 12, width = 1200 } = {}) {
  const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), `caliope-gif-${name}-`));
  const frames = [];
  let running = true;
  const started = Date.now();
  const done = win.webContents
    .executeJavaScript(`(async () => { const d = window.__demo; ${scenario} })()`)
    .finally(() => { running = false; });

  while (running) {
    const tick = Date.now();
    win.webContents.invalidate();
    const image = await win.webContents.capturePage();
    const file = path.join(frameDir, `${String(frames.length).padStart(5, "0")}.png`);
    fs.writeFileSync(file, image.resize({ width, quality: "best" }).toPNG());
    frames.push({ file, at: tick - started });
    await delay(Math.max(0, 1000 / fps - (Date.now() - tick)));
  }
  await done;

  // Real capture times become per-frame durations, so playback speed is true
  // even when a capture takes longer than one frame.
  const list = frames.map((frame, index) => {
    const next = frames[index + 1]?.at ?? frame.at + 1000 / fps;
    return `file '${frame.file}'\nduration ${((next - frame.at) / 1000).toFixed(4)}`;
  });
  list.push(`file '${frames[frames.length - 1].file}'`);
  const listFile = path.join(frameDir, "frames.txt");
  fs.writeFileSync(listFile, list.join("\n"));

  const output = path.join(outDir, `${name}.gif`);
  execFileSync(ffmpegPath, [
    "-hide_banner", "-loglevel", "error", "-y",
    "-f", "concat", "-safe", "0", "-i", listFile,
    "-vf", `fps=${fps},split[a][b];[a]palettegen=max_colors=256:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle`,
    "-loop", "0",
    output
  ], { stdio: "inherit" });
  fs.rmSync(frameDir, { recursive: true, force: true });
  const seconds = (frames[frames.length - 1].at / 1000).toFixed(1);
  console.log(`saved ${name}.gif (${frames.length} frames, ${seconds}s, ${Math.round(fs.statSync(output).size / 1024)} KB)`);
}

const editorWindow = { width: 1440, height: 900, query: { projectId: "demo" }, settleMs: 9000 };

const recordings = {
  // Plays the demo edit: zoom, karaoke subtitles, and the playhead moving.
  "editor-playback": {
    window: editorWindow,
    options: { fps: 12, width: 1100 },
    scenario: `
      await d.wait(700);
      await d.click('button[title="Play"]', { ms: 900 });
      await d.moveTo(innerWidth * 0.5, innerHeight * 0.93, 900);
      await d.wait(7600);
      await d.click('button[title="Pause"]', { ms: 700 });
      await d.wait(900);
    `
  },
  // Walks the tool rail: every panel the editor offers.
  "editor-tools": {
    window: editorWindow,
    options: { fps: 10, width: 1100 },
    scenario: `
      // Park the playhead where the demo dashboard is fully drawn.
      for (let i = 0; i < 7; i++) d.key("ArrowRight");
      await d.wait(900);
      for (const tool of ["Layout", "Style", "Zoom", "Speed", "Subtitles", "Text", "Audio", "Music AI", "AI"]) {
        await d.click('button[title="' + tool + '"]', { ms: 450 });
        await d.wait(1150);
      }
    `
  },
  // Select a clip, move the playhead, split it, delete half, then undo.
  "timeline-edit": {
    window: editorWindow,
    options: { fps: 12, width: 1100 },
    scenario: `
      await d.wait(600);
      await d.click('[data-segment-id="imp-clip:segment-1"]', { at: [0.2, 0.5] });
      await d.wait(500);
      for (let i = 0; i < 5; i++) { d.key("ArrowRight"); await d.wait(220); }
      await d.wait(400);
      d.key("b", { metaKey: true });
      await d.wait(900);
      const pieces = [...document.querySelectorAll('[data-segment-id^="imp-clip"]')];
      const second = pieces.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)[1];
      if (second) {
        await d.click(second, { at: [0.5, 0.5] });
        await d.wait(700);
        d.key("Delete");
        await d.wait(1200);
        d.key("z", { metaKey: true });
        await d.wait(1400);
      }
    `
  }
};

app.on("window-all-closed", () => undefined);

app.whenReady().then(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const requested = process.argv.slice(2).filter((arg) => !arg.startsWith("-"));
  for (const name of requested) {
    if (!recordings[name]) throw new Error(`Unknown recording: ${name}`);
  }
  const names = requested.length ? requested : Object.keys(recordings);
  let exitCode = 0;
  try {
    for (const name of names) {
      const { window, options, scenario } = recordings[name];
      const win = await openView("editor", window);
      await record(name, win, scenario, options);
      win.destroy();
      await delay(500);
    }
  } catch (error) {
    console.error(error);
    exitCode = 1;
  }
  app.exit(exitCode);
});
