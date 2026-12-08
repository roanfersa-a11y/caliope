/**
 * Builds the synthetic demo media that the README captures load into the
 * editor: two short "screen recordings" rendered from demo-scene.html and a
 * generated music bed. Nothing comes from a real screen, camera, or person.
 *
 * Usage: npx electron scripts/readme-media/create-demo-media.cjs
 * Output: demo-assets/{product-demo.mp4,intro.mp4,music.m4a} (git-ignored)
 */
const { app, BrowserWindow } = require("electron");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const ffmpegPath = require("ffmpeg-static");

const root = path.join(__dirname, "..", "..");
const outDir = path.join(root, "demo-assets");
const scenePath = path.join(__dirname, "demo-scene.html");
const fps = 30;

const scenes = [
  { scene: "dashboard", seconds: 12, file: "product-demo.mp4" },
  { scene: "code", seconds: 8, file: "intro.mp4" }
];

function ffmpeg(args) {
  execFileSync(ffmpegPath, ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
}

async function renderScene({ scene, seconds, file }) {
  const frameDir = fs.mkdtempSync(path.join(os.tmpdir(), `caliope-${scene}-`));
  const win = new BrowserWindow({
    width: 1280,
    height: 720,
    show: false,
    frame: false,
    paintWhenInitiallyHidden: true,
    webPreferences: { backgroundThrottling: false }
  });
  // A load right after the previous window's teardown can abort with
  // ERR_FAILED; one retry after a short pause is reliable.
  try {
    await win.loadFile(scenePath, { query: { scene } });
  } catch {
    await new Promise((resolve) => setTimeout(resolve, 750));
    await win.loadFile(scenePath, { query: { scene } });
  }

  const total = seconds * fps;
  for (let frame = 0; frame < total; frame++) {
    await win.webContents.executeJavaScript(`window.renderAt(${frame / fps})`);
    win.webContents.invalidate();
    const image = await win.webContents.capturePage();
    fs.writeFileSync(path.join(frameDir, `${String(frame).padStart(5, "0")}.png`), image.toPNG());
  }
  win.destroy();

  ffmpeg([
    "-framerate", String(fps),
    "-i", path.join(frameDir, "%05d.png"),
    "-vf", "scale=1920:1080:flags=lanczos,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "20",
    "-movflags", "+faststart",
    path.join(outDir, file)
  ]);
  fs.rmSync(frameDir, { recursive: true, force: true });
  console.log(`saved demo-assets/${file}`);
}

function createMusic() {
  // A soft arpeggio over a held chord, four chords on a loop.
  const roots = [220, 174.61, 261.63, 196];
  const pick = (values) =>
    values.reduce((expr, value, index) => (index === 0 ? `${value}` : `if(eq(mod(floor(t/2),4),${index}),${value},${expr})`), "");
  const chord = pick(roots);
  const step = "mod(floor(t*4),4)";
  const arp = `${chord}*if(eq(${step},0),2,if(eq(${step},1),2.5198,if(eq(${step},2),2.9966,4)))`;
  const env = "exp(-6*mod(t,0.25))";
  const expr =
    `0.10*sin(2*PI*${chord}*t)+0.06*sin(2*PI*${chord}*1.4983*t)` +
    `+0.16*${env}*sin(2*PI*${arp}*t)`;
  ffmpeg([
    "-f", "lavfi", "-i", `aevalsrc='${expr}':s=48000:d=30`,
    "-af", "afade=t=in:d=1,afade=t=out:st=28:d=2,aecho=0.6:0.5:180:0.25",
    "-c:a", "aac", "-b:a", "160k",
    path.join(outDir, "music.m4a")
  ]);
  console.log("saved demo-assets/music.m4a");
}

// Scenes render one window at a time; without this, Electron quits as soon as
// the first scene's window is destroyed.
app.on("window-all-closed", () => undefined);

app.whenReady().then(async () => {
  let exitCode = 0;
  try {
    fs.mkdirSync(outDir, { recursive: true });
    for (const scene of scenes) await renderScene(scene);
    createMusic();
  } catch (error) {
    console.error(error);
    exitCode = 1;
  }
  app.exit(exitCode);
});
