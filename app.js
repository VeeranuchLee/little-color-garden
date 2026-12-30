"use strict";

const PAGES = [
  { id: "solar-system", file: "solar-system.webp", voice: "the happy planets", card: "#fff3a8", background: "space-soft.jpg" },
  { id: "space-kid", file: "space-kid.webp", voice: "the little astronaut", card: "#c4efff", background: "saturn.jpg" },
  { id: "moon-flag", file: "moon-flag.webp", voice: "the moon explorer", card: "#d5ccff", background: "moon.jpg" },
  { id: "mars-rover", file: "mars-rover.webp", voice: "the friendly space robot", card: "#ffd0ae", background: "moon.jpg" },
  { id: "star-astronaut", file: "star-astronaut.webp", voice: "the star astronaut", card: "#cfe9ff", background: "saturn.jpg" },
  { id: "space-ufo", file: "space-ufo.webp", voice: "the friendly spaceship", card: "#d9f7d2", background: "space-soft.jpg" },
  { id: "space-cat", file: "space-cat.webp", voice: "the space cat", card: "#ffe0d0", background: "moon.jpg" },
  { id: "pink-princess", file: "pink-princess.webp", voice: "the heart princess", card: "#ffd5eb", background: "rainbow-castle.jpg" },
  { id: "magic-princess", file: "magic-princess.webp", voice: "the magic princess", card: "#eee0ff", background: "rainbow-castle.jpg" },
  { id: "mermaid-princess", file: "mermaid-princess.webp", voice: "the ocean princess", card: "#c7f4ef", background: "rainbow-castle.jpg" },
  { id: "mermaid-dolphin", file: "mermaid-dolphin.webp", voice: "the mermaid and the dolphin", card: "#c9f0f7", background: "rainbow-castle.jpg" },
  { id: "mermaid-flower", file: "mermaid-flower.webp", voice: "the mermaid with a flower", card: "#ffe2f0", background: "rainbow-castle.jpg" },
  { id: "bird-princess", file: "bird-princess.webp", voice: "the bird princess", card: "#ffe6ca", background: "forest-friends.jpg" },
  { id: "hibiscus", file: "hibiscus.webp", voice: "the hibiscus flowers", card: "#ffd1d0", background: "spring-meadow.jpg" },
  { id: "ginger-lily", file: "ginger-lily.webp", voice: "the white flowers", card: "#ecf7c8", background: "spring-meadow.jpg" },
  { id: "blue-pea", file: "blue-pea.webp", voice: "the blue pea flowers", card: "#d4ddff", background: "spring-meadow.jpg" },
  { id: "ylang-ylang", file: "ylang-ylang.webp", voice: "the yellow flowers", card: "#fff4b9", background: "spring-meadow.jpg" }
];

// The Coloring palette: 48 colours, 12 hue families across × 4 shades down
// (owner brief, 2026-09-14: "use a richer palette of 48 colors", "organized
// and child-friendly"). The tray is one grid in both orientations -- 12
// columns × 4 rows, light over bright over classic over dark -- so it reads
// exactly like the pixel tray one screen away. The classic row keeps the
// app's original ten colours unchanged; the rows around them lean pastel,
// which is what this UI looks like. Colouring pages also need skin, wood and
// paper tones, so peach and brown are families of their own and the last
// column is the white→grey→black ramp a page of line art cannot do without.
const COLOR_FAMILIES = [
  { hue: "red",    shades: [{ name: "light red", value: "#ffd3cc" }, { name: "bright red", value: "#ff9184" }, { name: "red", value: "#f04455" }, { name: "dark red", value: "#a8203e" }] },
  { hue: "orange", shades: [{ name: "light orange", value: "#ffe3c2" }, { name: "bright orange", value: "#ffb877" }, { name: "orange", value: "#ff8a35" }, { name: "dark orange", value: "#d15f11" }] },
  { hue: "peach",  shades: [{ name: "light peach", value: "#ffeade" }, { name: "soft peach", value: "#ffd3b3" }, { name: "peach", value: "#f0a878" }, { name: "dark peach", value: "#cf7f4e" }] },
  { hue: "yellow", shades: [{ name: "light yellow", value: "#fff8c9" }, { name: "bright yellow", value: "#ffef9e" }, { name: "yellow", value: "#ffd93d" }, { name: "gold", value: "#eab215" }] },
  { hue: "lime",   shades: [{ name: "light lime", value: "#edf9b8" }, { name: "bright lime", value: "#d4f28a" }, { name: "lime", value: "#b0e04f" }, { name: "dark lime", value: "#84b62d" }] },
  { hue: "green",  shades: [{ name: "light green", value: "#cff3d3" }, { name: "bright green", value: "#96e19d" }, { name: "green", value: "#51c86b" }, { name: "dark green", value: "#239a4d" }] },
  { hue: "teal",   shades: [{ name: "light teal", value: "#ccf4ee" }, { name: "bright teal", value: "#93e6da" }, { name: "turquoise", value: "#31c8c6" }, { name: "dark teal", value: "#0f9b93" }] },
  { hue: "blue",   shades: [{ name: "light blue", value: "#cfe3ff" }, { name: "bright blue", value: "#97bdff" }, { name: "blue", value: "#3c83ef" }, { name: "dark blue", value: "#1f4fc4" }] },
  { hue: "purple", shades: [{ name: "light purple", value: "#e7dbff" }, { name: "bright purple", value: "#c1a8f7" }, { name: "purple", value: "#8257df" }, { name: "dark purple", value: "#5930a8" }] },
  { hue: "pink",   shades: [{ name: "light pink", value: "#ffdcec" }, { name: "bright pink", value: "#ffa9d2" }, { name: "pink", value: "#f46eb3" }, { name: "dark pink", value: "#d63d92" }] },
  { hue: "brown",  shades: [{ name: "light brown", value: "#efe0cf" }, { name: "soft brown", value: "#d9b48f" }, { name: "brown", value: "#9b623c" }, { name: "dark brown", value: "#5c3a24" }] },
  { hue: "grey",   shades: [{ name: "white", value: "#ffffff" }, { name: "light grey", value: "#d9dce4" }, { name: "grey", value: "#9a9aa5" }, { name: "black", value: "#30313b" }] }
];

// Flattened shade-band by shade-band (all lights, then all brights...), which
// is the row order the 12-column tray draws: every row is one rainbow.
const COLORS = [];
for (let shade = 0; shade < 4; shade += 1) {
  COLOR_FAMILIES.forEach((family) => COLORS.push(family.shades[shade]));
}

// Both colouring surfaces open on classic red, the middle of its family and
// the colour the app has always started on.
const DEFAULT_COLOR = COLORS.find((color) => color.name === "red") || COLORS[0];

const galleryScreen = document.querySelector("#galleryScreen");
const modeMenuScreen = document.querySelector("#modeMenuScreen");
const coloringScreen = document.querySelector("#coloringScreen");
const pageGallery = document.querySelector("#pageGallery");
const colorPalette = document.querySelector("#colorPalette");
const paintCanvas = document.querySelector("#paintCanvas");
const visibleContext = paintCanvas.getContext("2d", { alpha: false });
const canvasLoader = document.querySelector("#canvasLoader");
const undoButton = document.querySelector("#undoButton");
const clearButton = document.querySelector("#clearButton");
const eraserButton = document.querySelector("#eraserButton");
const peekButton = document.querySelector("#peekButton");
const mosaicSparkleButton = document.querySelector("#mosaicSparkle");
const canvasStage = document.querySelector("#canvasStage");
const referenceImage = document.querySelector("#referenceImage");
// The reference card's landscape home is a second figure down in the studio
// column (portrait draws the stage's own copy beside the paper), so it needs
// its own hooks for the image and the peek state.
const studioReference = document.querySelector("#studioReference");
const studioReferenceImage = document.querySelector("#studioReferenceImage");
const celebration = document.querySelector("#celebration");
const menuMusicButton = document.querySelector("#modeMenuMusic");
const studioMessage = document.querySelector("#studioMessage");
const gradientStart = document.querySelector("#gradientStart");
const gradientEnd = document.querySelector("#gradientEnd");
const stampSize = document.querySelector("#stampSize");
const stampRotation = document.querySelector("#stampRotation");

const REFERENCE_PREF_KEY = "little-color-garden:show-reference";
const menuMusic = new Audio("./assets/audio/menu-bed.m4a");
menuMusic.loop = true;
const MENU_MUSIC_VOLUME = 0.18;
menuMusic.volume = MENU_MUSIC_VOLUME;

const paintLayer = document.createElement("canvas");
const paintContext = paintLayer.getContext("2d");

let activePage = null;
let lineImage = null;
let strokes = [];
let drawing = false;
let activePointerId = null;
let currentStroke = null;
let currentColor = DEFAULT_COLOR.value;
let currentColorName = DEFAULT_COLOR.name;
let currentSize = 26;
let usingEraser = false;
let referenceVisible = false;
// Mosaic Sparkle. Remembered for this visit only: mosaic has no saved tool
// switch, and a fresh load starts off. The flag is also stored on each fill.
let mosaicSparkleOn = false;
let clearArmed = false;
let clearArmTimer = null;
let clearedBackup = null;
let frameRequested = false;
let currentTool = "brush";
let currentStamp = "★";
let linePixels = null;
let lineDrawRect = null;
/* MOSAIC FILL SAFETY (owner report 2026-09-19: "after fill color in, the color is out
   of the area often"). The fill itself never crosses a line -- proven by
   tools/check-mosaic-fill.py over every sheet under this app's own predicate. The
   overflow children actually hit is (a) a tap aimed at an edge cell landing OUTSIDE
   the card border, which used to flood the entire margin ring around the card in one
   shot, cut off straight at the canvas edges; and (b) interstitial white pockets
   (between star points, flame segments) that are technically regions of their own.
   The exterior mask closes (a): everything reachable from the canvas corners without
   crossing a line-pixel is marked and refuses ink. POCKET_MAX closes (b): a region
   at or under it is a pocket, and tapping it paints nothing.
   1815 is measured, not guessed: across all nine sheets the largest pocket is 1,685 px
   (sea-turtle) and the smallest region above it is 1,943 px (also sea-turtle) -- both
   sit ~7% clear of the constant, and tools/check-mosaic-fill.py fails if any region
   ever lands within 5% of it, forcing a re-measure instead of a silent misclassify.

   TAPPABLE POCKETS (owner report 2026-09-21: the smiling sunflower's tongue "cannot
   be colored"). Area alone cannot tell an intended small cell from an anti-aliasing
   sliver: the sunflower's mouth cell is 1,293 px (a pocket) sitting beside a 2,375 px
   cell that fills, and the same cutoff refuses the rocket's segment details, the
   planet's banded details, the turtle's shell scales and the astronaut's face cells
   -- every one compact, every one a thing a child plainly aims at. Whole Coloring
   Pages were worse: detailed pages (bird-princess and five more) had NOT ONE
   fillable enclosed region, because their cells sit under a constant calibrated for
   the mosaic canvas. The discriminator that separates them at any resolution is
   shape: a region whose inscribed square is at least TAPPABLE_RADIUS*2+1 px wide
   reads as a solid, colorable cell; the measured junk (anti-aliasing slivers between
   strokes) never inscribes more than a 5x5 square (radius 2), while the smallest
   colorable-looking dot inscribes 7x7 (radius 3). Measured across all 23 mosaic
   sheets and all 17 coloring pages, 2026-09-22, by tools/measure-fill-regions.py;
   check-mosaic-fill.py re-proves both constants over both corpora. */
let exteriorMask = null;
const POCKET_MAX = 1815;
const TAPPABLE_RADIUS = 3;
// A line, junction or refused hairline pocket is not allowed to make a visible
// neighbouring cell unselectable.  Twenty-four CSS pixels extends a cell to the
// repository's 48px touch floor without changing the art or the flood mapping.
// The direct region always wins; assistance is only consulted after a no-op.
const CELL_TAP_ASSIST_RADIUS_CSS = 24;

function computeLineDrawRect(image, canvas, mosaic) {
  if (!mosaic) {
    return { x: 0, y: 0, width: canvas.width, height: canvas.height };
  }
  const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;
  return {
    x: (canvas.width - width) / 2,
    y: (canvas.height - height) / 2,
    width,
    height
  };
}

function buildExteriorMask() {
  const width = paintLayer.width;
  const height = paintLayer.height;
  const mask = new Uint8Array(width * height);
  const isLine = (index) => {
    const offset = index * 4;
    return linePixels[offset + 3] > 90 && linePixels[offset] + linePixels[offset + 1] + linePixels[offset + 2] < 430;
  };
  const stack = [0, width - 1, width * (height - 1), width * height - 1];
  while (stack.length) {
    const index = stack.pop();
    if (index < 0 || index >= width * height || mask[index] || isLine(index)) continue;
    mask[index] = 1;
    const x = index % width;
    if (x) stack.push(index - 1);
    if (x < width - 1) stack.push(index + 1);
    if (index >= width) stack.push(index - width);
    if (index < width * (height - 1)) stack.push(index + width);
  }
  return mask;
}

function showMessage(message) {
  studioMessage.textContent = message;
  window.clearTimeout(showMessage.timer);
  showMessage.timer = window.setTimeout(() => { studioMessage.textContent = ""; }, 3200);
}

// One music switch for the whole app (owner request 2026-10-25: "add calm
// music to stamping"). The same bed, menu-bed.m4a, plays on the mode menu when
// the child turns it on there, and softly while they are in Stamping -- the one
// mode that is free play with no narration to listen for. Every music button
// shows the same state, and the choice is remembered: a child who turned the
// music off is not met by it in Stamping. Never chosen, Stamping plays it (the
// owner asked for it there); the menu keeps its off-until-tapped start.
const MUSIC_PREF_KEY = "little-color-garden:music";
const STAMP_MUSIC_VOLUME = 0.12;
const MUSIC_FADE_MS = 700;
let musicPlace = "menu";
let musicFadeTimer = null;

let sessionMusicPreference;
function musicPreference() {
  if (sessionMusicPreference) return sessionMusicPreference;
  try { return localStorage.getItem(MUSIC_PREF_KEY); } catch (_) { return null; }
}

function rememberMusic(on) {
  sessionMusicPreference = on ? "on" : "off";
  try { localStorage.setItem(MUSIC_PREF_KEY, sessionMusicPreference); } catch (_) {}
}

function musicVolume() {
  return musicPlace === "stamp" ? STAMP_MUSIC_VOLUME : MENU_MUSIC_VOLUME;
}

function updateMusicButton(playing) {
  document.querySelectorAll("#modeMenuMusic, .stamp-music").forEach((button) => {
    button.classList.toggle("music-off", !playing);
    button.setAttribute("aria-pressed", String(playing));
    button.setAttribute("aria-label", playing ? "Stop music" : "Play music");
    button.querySelector("span").innerHTML = "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M9 18V5l11-2v13\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"6\" cy=\"18\" r=\"3\" fill=\"currentColor\"/><circle cx=\"17\" cy=\"16\" r=\"3\" fill=\"currentColor\"/></svg>";
  });
}

// iPadOS ignores media-element volume, so on the iPad the fade is a short
// ramp on desktop browsers and an immediate stop there; either way the bed
// ends when the child leaves.
function fadeMusic(target, thenPause) {
  window.clearInterval(musicFadeTimer);
  musicFadeTimer = null;
  const from = menuMusic.volume;
  const steps = Math.max(1, Math.round(MUSIC_FADE_MS / 50));
  let step = 0;
  musicFadeTimer = window.setInterval(() => {
    step += 1;
    menuMusic.volume = Math.max(0, Math.min(1, from + (target - from) * (step / steps)));
    if (step >= steps) {
      window.clearInterval(musicFadeTimer);
      musicFadeTimer = null;
      if (thenPause) menuMusic.pause();
    }
  }, 50);
}

function musicPlaying() {
  return !menuMusic.paused && !menuMusic.dataset.leaving;
}

async function startMusic() {
  delete menuMusic.dataset.leaving;
  delete menuMusic.dataset.ducked;
  if (!menuMusic.paused) {
    fadeMusic(musicVolume(), false);
    updateMusicButton(true);
    return true;
  }
  window.clearInterval(musicFadeTimer);
  menuMusic.volume = 0;
  try {
    await menuMusic.play();
    fadeMusic(musicVolume(), false);
    updateMusicButton(true);
    return true;
  } catch (_) {
    updateMusicButton(false);
    return false;
  }
}

function fadeOutMusic() {
  updateMusicButton(false);
  if (menuMusic.paused) return;
  menuMusic.dataset.leaving = "true";
  fadeMusic(0, true);
}

// The menu bed plays only on the mode menu (AUDIO-DIRECTION.md decision 10a)
// and, since 2026-10-25, in Stamping. Entering any other mode stops it.
function stopMenuMusic() {
  window.clearInterval(musicFadeTimer);
  musicFadeTimer = null;
  musicPlace = "menu";
  menuMusic.pause();
  delete menuMusic.dataset.leaving;
  updateMusicButton(false);
}

function duckMenuMusic() {
  if (musicPlaying() && !menuMusic.dataset.ducked) {
    menuMusic.dataset.ducked = "true";
    window.clearInterval(musicFadeTimer);
    menuMusic.volume = 0.04;
  }
}

function restoreMenuMusic() {
  // A bed that is fading out stays down: raising it first would lurch to full volume.
  if (menuMusic && menuMusic.dataset.leaving) return;
  if (menuMusic && menuMusic.dataset.ducked) {
    menuMusic.volume = musicVolume();
    delete menuMusic.dataset.ducked;
  }
}

async function toggleMenuMusic() {
  if (musicPlaying()) {
    rememberMusic(false);
    stopVoice();
    fadeOutMusic();
    return;
  }
  rememberMusic(true);
  await startMusic();
}

// Stamping's door in and out. Entering is always a tap (the mode card), so
// the iOS autoplay rule is met; if the browser still refuses, the next tap
// anywhere in Stamping tries once more.
function enterStampMusic() {
  musicPlace = "stamp";
  if (musicPreference() === "off") {
    if (!menuMusic.paused) fadeOutMusic();
    else updateMusicButton(false);
    return;
  }
  startMusic().then((playing) => {
    if (playing || musicPlace !== "stamp") return;
    const retry = () => {
      if (musicPlace === "stamp" && musicPreference() !== "off" && menuMusic.paused) startMusic();
    };
    document.addEventListener("pointerdown", retry, { once: true, capture: true });
  });
}

function leaveStampMusic() {
  musicPlace = "menu";
  fadeOutMusic();
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopVoice();
    if (!menuMusic.paused && musicPlace === "stamp") {
      window.clearInterval(musicFadeTimer);
      menuMusic.pause();
      menuMusic.dataset.hiddenPause = "true";
    }
    return;
  }
  if (menuMusic.dataset.hiddenPause) {
    delete menuMusic.dataset.hiddenPause;
    if (musicPlace === "stamp" && musicPreference() !== "off") startMusic();
    else updateMusicButton(false);
  }
});

// The original voice set, keyed by the id its rendered clip is
// named by (assets/audio/voice/<id>.m4a). voice/lines.json is the canonical
// manifest -- the renderer's input, and
// what the render is costed from -- and this registry is its in-app copy;
// tools/check-voice-lines.py fails the commit if the two ever differ. No line
// is built at runtime any more: a call site names an id, speak() resolves it,
// and the manifest is the only place text lives. The object is strict JSON on
// purpose so the checker can parse it straight out of this source.
const VOICE_LINES = {
  "app.already-clean": "The picture is already clean.",
  "app.clear-arm": "Tap the broom again to clean the whole picture.",
  "app.clear-done": "All clean! Tap the yellow arrow if you want it back.",
  "app.directions-mosaic": "Pick a color, then tap a shape to fill it.",
  "app.directions-page": "Pick a color, then draw with your finger. Tap the little picture button to see the finished picture next to yours.",
  "app.finish-praise": "Wow! Your picture is beautiful!",
  "app.load-error": "Oops. This picture needs a little help loading.",
  "app.mode-menu": "Pixel Art, Coloring Book, Mosaic, Color by Number, or Stamping? Pick one!",
  "app.mode-menu-repeat": "Pixel Art, Coloring Book, Mosaic, Color by Number, or Stamping? Pick one to play.",
  "app.pick-picture": "Pick a picture to color.",
  "app.reference-on": "Here is one way it can look. You can color it your own way!",
  "app.undo-restore": "Here it is again!",
  "blank.already-clean": "The page is already clean.",
  "blank.clear-arm": "Tap the broom again to clean the whole page.",
  "blank.clear-done": "All clean! Draw anything you like.",
  "blank.directions": "This is your own page. Pick a color, then draw anything you like!",
  "blank.open": "A blank page! Pick a color, then draw anything you like.",
  "mosaic.directions": "Pick a mosaic picture to color. Tap one to start filling its shapes.",
  "mosaic.gallery": "Pick a mosaic picture to color.",
  "page.abstract-bands": "Let's color the rainbow bands! Pick a color, then tap a shape to fill it.",
  "page.abstract-centerstone": "Let's color the magic gem! Pick a color, then tap a shape to fill it.",
  "page.abstract-crazy-paving": "Let's color the puzzle stones! Pick a color, then tap a shape to fill it.",
  "page.abstract-fine-100": "Let's color Little Pieces! Pick a color, then tap a shape to fill it.",
  "page.abstract-fine-130": "Let's color More Pieces! Pick a color, then tap a shape to fill it.",
  "page.abstract-fine-160": "Let's color Tiny Pieces! Pick a color, then tap a shape to fill it.",
  "page.abstract-fine-180": "Let's color Super Tiny Pieces! Pick a color, then tap a shape to fill it.",
  "page.abstract-fine-200": "Let's color Mosaic Challenge! Pick a color, then tap a shape to fill it.",
  "page.abstract-pebbles": "Let's color the pebbles! Pick a color, then tap a shape to fill it.",
  "page.abstract-rings": "Let's color the rainbow rings! Pick a color, then tap a shape to fill it.",
  "page.abstract-shards": "Let's color the crystal pieces! Pick a color, then tap a shape to fill it.",
  "page.animal-bunny": "Let's color the bunny! Pick a color, then tap a shape to fill it.",
  "page.animal-butterfly": "Let's color the butterfly! Pick a color, then tap a shape to fill it.",
  "page.animal-kitten": "Let's color the kitten! Pick a color, then tap a shape to fill it.",
  "page.animal-puppy": "Let's color the puppy! Pick a color, then tap a shape to fill it.",
  "page.bird-princess": "Let's color the bird princess! Pick a color, then draw with your finger.",
  "page.blue-pea": "Let's color the blue pea flowers! Pick a color, then draw with your finger.",
  "page.ginger-lily": "Let's color the white flowers! Pick a color, then draw with your finger.",
  "page.happy-rocket": "Let's color the happy rocket! Pick a color, then tap a shape to fill it.",
  "page.hibiscus": "Let's color the hibiscus flowers! Pick a color, then draw with your finger.",
  "page.magic-princess": "Let's color the magic princess! Pick a color, then draw with your finger.",
  "page.mars-rover": "Let's color the friendly space robot! Pick a color, then draw with your finger.",
  "page.mermaid-dolphin": "Let's color the mermaid and the dolphin! Pick a color, then draw with your finger.",
  "page.mermaid-flower": "Let's color the mermaid with a flower! Pick a color, then draw with your finger.",
  "page.mermaid-friend": "Let's color the mermaid! Pick a color, then tap a shape to fill it.",
  "page.mermaid-princess": "Let's color the ocean princess! Pick a color, then draw with your finger.",
  "page.moon-flag": "Let's color the moon explorer! Pick a color, then draw with your finger.",
  "page.pink-princess": "Let's color the heart princess! Pick a color, then draw with your finger.",
  "page.princess-castle": "Let's color the castle! Pick a color, then tap a shape to fill it.",
  "page.princess-crown": "Let's color the princess crown! Pick a color, then tap a shape to fill it.",
  "page.princess-fairy": "Let's color the fairy! Pick a color, then tap a shape to fill it.",
  "page.princess-gown": "Let's color the princess! Pick a color, then tap a shape to fill it.",
  "page.princess-mermaid": "Let's color the mermaid! Pick a color, then tap a shape to fill it.",
  "page.princess-seashells": "Let's color the seashells! Pick a color, then tap a shape to fill it.",
  "page.princess-unicorn": "Let's color the unicorn! Pick a color, then tap a shape to fill it.",
  "page.sea-fish": "Let's color the fish! Pick a color, then tap a shape to fill it.",
  "page.sea-octopus": "Let's color the octopus! Pick a color, then tap a shape to fill it.",
  "page.sea-turtle": "Let's color the sea turtle! Pick a color, then tap a shape to fill it.",
  "page.smiling-sunflower": "Let's color the smiling sunflower! Pick a color, then tap a shape to fill it.",
  "page.solar-system": "Let's color the happy planets! Pick a color, then draw with your finger.",
  "page.space-astronaut": "Let's color the astronaut! Pick a color, then tap a shape to fill it.",
  "page.space-cat": "Let's color the space cat! Pick a color, then draw with your finger.",
  "page.space-kid": "Let's color the little astronaut! Pick a color, then draw with your finger.",
  "page.space-moon": "Let's color the sleepy moon! Pick a color, then tap a shape to fill it.",
  "page.space-planet": "Let's color the planet! Pick a color, then tap a shape to fill it.",
  "page.space-rocket": "Let's color the rocket! Pick a color, then tap a shape to fill it.",
  "page.space-ufo": "Let's color the friendly spaceship! Pick a color, then draw with your finger.",
  "page.star-astronaut": "Let's color the star astronaut! Pick a color, then draw with your finger.",
  "page.sweet-cake": "Let's color the cake! Pick a color, then tap a shape to fill it.",
  "page.sweet-cupcake": "Let's color the cupcake! Pick a color, then tap a shape to fill it.",
  "page.sweet-donut": "Let's color the donut! Pick a color, then tap a shape to fill it.",
  "page.sweet-ice-cream": "Let's color the ice cream! Pick a color, then tap a shape to fill it.",
  "page.sweet-lollipop": "Let's color the lollipop! Pick a color, then tap a shape to fill it.",
  "page.ylang-ylang": "Let's color the yellow flowers! Pick a color, then draw with your finger.",
  "pixel.already-clean": "The board is already clean.",
  "pixel.clear-arm": "Tap the broom again to clean the whole board.",
  "pixel.clear-done": "All clean!",
  "pixel.color.black": "black",
  "pixel.color.blue": "blue",
  "pixel.color.brown": "brown",
  "pixel.color.dark-blue": "dark blue",
  "pixel.color.dark-brown": "dark brown",
  "pixel.color.dark-green": "dark green",
  "pixel.color.dark-lime": "dark lime",
  "pixel.color.dark-orange": "dark orange",
  "pixel.color.dark-peach": "dark peach",
  "pixel.color.dark-pink": "dark pink",
  "pixel.color.dark-purple": "dark purple",
  "pixel.color.dark-red": "dark red",
  "pixel.color.dark-teal": "dark teal",
  "pixel.color.gold": "gold",
  "pixel.color.green": "green",
  "pixel.color.grey": "grey",
  "pixel.color.light-blue": "light blue",
  "pixel.color.light-green": "light green",
  "pixel.color.light-grey": "light grey",
  "pixel.color.light-lime": "light lime",
  "pixel.color.light-orange": "light orange",
  "pixel.color.light-peach": "light peach",
  "pixel.color.light-pink": "light pink",
  "pixel.color.light-purple": "light purple",
  "pixel.color.light-red": "light red",
  "pixel.color.light-teal": "light teal",
  "pixel.color.light-yellow": "light yellow",
  "pixel.color.lime": "lime",
  "pixel.color.orange": "orange",
  "pixel.color.peach": "peach",
  "pixel.color.pink": "pink",
  "pixel.color.purple": "purple",
  "pixel.color.red": "red",
  "pixel.color.turquoise": "turquoise",
  "pixel.color.white": "white",
  "pixel.color.yellow": "yellow",
  "pixel.eraser": "Eraser",
  "pixel.finish-praise": "Wow! Your mosaic is beautiful!",
  "pixel.free-board": "Make your own picture! Tap a color, then fill the little squares.",
  "pixel.free-board-directions": "Tap a color, then fill the squares. Make anything you like!",
  "pixel.gallery-directions": "Pick how much help you want at the top, then pick a picture to copy!",
  "pixel.keep-going": "Look at the little card and keep going!",
  "pixel.level.easy": "Easy. The shaded squares show the colors, and only they take a tile.",
  "pixel.level.hard": "Hard! No shape. Look at the little card and copy it.",
  "pixel.level.medium": "Medium. The shaded squares show the colors. Every square can take a tile.",
  "pixel.matched.apple": "You made the apple! It matches the card!",
  "pixel.matched.car": "You made the car! It matches the card!",
  "pixel.matched.cat": "You made the cat! It matches the card!",
  "pixel.matched.daisy": "You made the daisy! It matches the card!",
  "pixel.matched.fish": "You made the fish! It matches the card!",
  "pixel.matched.heart": "You made the heart! It matches the card!",
  "pixel.matched.rainbow": "You made the rainbow! It matches the card!",
  "pixel.matched.rocket": "You made the rocket! It matches the card!",
  "pixel.matched.smile": "You made the smile! It matches the card!",
  "pixel.matched.strawberry": "You made the strawberry! It matches the card!",
  "pixel.matched.watermelon": "You made the watermelon! It matches the card!",
  "pixel.mode-menu": "Pixel or Coloring? Pick one!",
  "pixel.pick-card": "Pick a picture to copy.",
  "pixel.prompt.apple.easy": "Copy the apple! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.apple.hard": "Copy the apple! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.apple.medium": "Copy the apple! The shaded squares show which color goes where.",
  "pixel.prompt.car.easy": "Copy the car! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.car.hard": "Copy the car! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.car.medium": "Copy the car! The shaded squares show which color goes where.",
  "pixel.prompt.cat.easy": "Copy the cat! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.cat.hard": "Copy the cat! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.cat.medium": "Copy the cat! The shaded squares show which color goes where.",
  "pixel.prompt.daisy.easy": "Copy the daisy! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.daisy.hard": "Copy the daisy! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.daisy.medium": "Copy the daisy! The shaded squares show which color goes where.",
  "pixel.prompt.fish.easy": "Copy the fish! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.fish.hard": "Copy the fish! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.fish.medium": "Copy the fish! The shaded squares show which color goes where.",
  "pixel.prompt.heart.easy": "Copy the heart! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.heart.hard": "Copy the heart! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.heart.medium": "Copy the heart! The shaded squares show which color goes where.",
  "pixel.prompt.rainbow.easy": "Copy the rainbow! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.rainbow.hard": "Copy the rainbow! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.rainbow.medium": "Copy the rainbow! The shaded squares show which color goes where.",
  "pixel.prompt.rocket.easy": "Copy the rocket! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.rocket.hard": "Copy the rocket! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.rocket.medium": "Copy the rocket! The shaded squares show which color goes where.",
  "pixel.prompt.smile.easy": "Copy the smile! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.smile.hard": "Copy the smile! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.smile.medium": "Copy the smile! The shaded squares show which color goes where.",
  "pixel.prompt.strawberry.easy": "Copy the strawberry! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.strawberry.hard": "Copy the strawberry! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.strawberry.medium": "Copy the strawberry! The shaded squares show which color goes where.",
  "pixel.prompt.watermelon.easy": "Copy the watermelon! The shaded squares show which color goes where. The rest of the board is closed.",
  "pixel.prompt.watermelon.hard": "Copy the watermelon! Nothing is shown. Look at the little card and copy it.",
  "pixel.prompt.watermelon.medium": "Copy the watermelon! The shaded squares show which color goes where.",
  "show.curtain": "Here is your picture! Tap the curtain to see what Pip made.",
  "show.extras.butterfly-garden": "What else is in the garden? Tap one!",
  "show.extras.castle-hill": "What else is by the castle? Tap one!",
  "show.extras.meadow-picnic": "What do we eat at the picnic? Tap one!",
  "show.extras.pet-party": "What do we eat at the party? Tap one!",
  "show.extras.rocket-trip": "What else is in space? Tap one!",
  "show.extras.under-the-sea": "What else is in the sea? Tap one!",
  "show.friends.butterfly-garden": "Who lives in the garden? Tap a friend!",
  "show.friends.castle-hill": "Who lives at the castle? Tap one!",
  "show.friends.meadow-picnic": "Who comes to the picnic? Tap a friend!",
  "show.friends.pet-party": "Who comes to the party? Tap a friend!",
  "show.friends.rocket-trip": "What flies in space? Tap one!",
  "show.friends.under-the-sea": "Who lives in the sea? Tap a friend!",
  "show.magic.butterfly-garden": "Now draw magic flowers with your finger!",
  "show.magic.castle-hill": "Now draw magic stars with your finger!",
  "show.magic.meadow-picnic": "Now draw magic flowers with your finger!",
  "show.magic.pet-party": "Now throw magic confetti with your finger!",
  "show.magic.rocket-trip": "Now draw magic stars with your finger!",
  "show.magic.under-the-sea": "Now draw magic bubbles with your finger!",
  "show.more-tools": "Here are all the tools. Tap Simple to come back.",
  "show.move": "There it is! You can slide it with your finger.",
  "show.name.butterfly-garden": "A garden for a butterfly!",
  "show.name.castle-hill": "A magic castle on a hill!",
  "show.name.meadow-picnic": "A picnic in the meadow!",
  "show.name.pet-party": "A party for the animals!",
  "show.name.rocket-trip": "A rocket trip!",
  "show.name.under-the-sea": "Under the sea!",
  "show.nudge-next": "Tap more pictures, or tap the green Next button.",
  "show.nudge-show": "When you love your picture, tap the green button. Show it!",
  "show.nudge-tap": "Tap a picture up here, and it jumps onto your page!",
  "show.pick": "Welcome to the Art Show! Which picture shall we make? Tap the one you like.",
  "show.result": "Two lovely pictures! You win a trophy, and Pip claps for you!",
  "show.shelf": "Here are your trophies! Tap one to hear its picture.",
  "show.theme.butterfly-garden": "Today, let's make a garden for a butterfly! We'll put in some animal friends, some pretty things, and then a little magic.",
  "show.theme.castle-hill": "Today, let's make a magic castle on a hill! We'll choose the castle, who lives there, and then a little magic.",
  "show.theme.meadow-picnic": "Today, let's make a picnic in the meadow! We'll invite some friends, bring some food, and then a little magic.",
  "show.theme.pet-party": "Today, let's make a party for the animals! We'll invite some friends, bring some yummy food, and then a little magic.",
  "show.theme.rocket-trip": "Today, let's go on a rocket trip, way up in space! We'll put in a rocket, some planets, and then a little magic.",
  "show.theme.under-the-sea": "Today, let's make a picture under the sea! We'll put in some sea friends, some treasure, and then a little magic."
};

// speak() is a resolver, not a sentence builder: it takes a voice-line id and
// never a string of prose. Every id it can be given names a record in
// voice/lines.json and a rendered clip on disk, assets/audio/voice/<id>.m4a --
// tools/check-voice-lines.py enforces both directions, because a missing
// record would ship silence and an unused one wastes render credits.
//
// The clip is the cast narrator (AUDIO-DIRECTION.md decision 1: every shipped
// spoken line is AI-generated rendered audio; the device's own voice was only
// ever scaffolding and is gone). A clip that cannot load or play is a line
// simply not heard -- no OS-voice fallback, under any name, and the play()
// rejection is swallowed rather than retried.
//
// One Audio element is reused, and pausing it is the whole cancel story: the
// outgoing line stops the moment a new one is asked for, so a child tapping
// quickly hears the newest line, never a queue. The element is created on the
// first speak() and play() is called synchronously inside the tap every call
// site already sits in -- iOS unlocks media only inside a user gesture, and a
// first play deferred behind a timer or a promise chain is the silent-iPad
// bug this repo has shipped in the math app.
// Exact UI copy from narration/just-in-case-1218.json. Only a matching
// label gets a clip, and both sets share the same interruptible player.
const LABEL_CLIPS = {
  "Blank page. Draw your own picture.": "blank-page-draw-your-own-picture-19a773",
  "Your colour": "your-colour-7cf27b",
  "Plain fill": "plain-fill-ced838",
  "Tap a space to fill it.": "tap-a-space-to-fill-it-f9a739",
  "Drag across the picture to blend two colors.": "drag-across-the-picture-to-blend-two-col-22e17f",
  "Tap the picture to add a stamp.": "tap-the-picture-to-add-a-stamp-8bf600",
  "Rainbow magic!": "rainbow-magic-6716ff",
  "Sparkle magic!": "sparkle-magic-37402f",
  "Heart magic!": "heart-magic-bef989",
  "Bubble magic!": "bubble-magic-b192c8",
  "Confetti magic!": "confetti-magic-848b1a",
  "Flower magic!": "flower-magic-d8e3a8",
  "Remove this sticker": "remove-this-sticker-397c66",
  "Drag to turn this sticker": "drag-to-turn-this-sticker-63958c",
  "Now tap the page!": "now-tap-the-page-c4a2d1",
  "You finished it!": "you-finished-it-e7eea8",
  "Princess & Fairies": "princess-fairies-aafa82",
  "Animals & Garden": "animals-garden-6cda99",
  "Sweet Treats": "sweet-treats-32ff28",
  "Easy level. The shaded squares show which color goes where, and only they can take a tile.": "easy-level-the-shaded-squares-show-which-fa5957",
  "Medium level. The shaded squares show which color goes where, and every square can take a tile.": "medium-level-the-shaded-squares-show-whi-c0694e",
  "Hard level. No shape is shown. Copy the little card.": "hard-level-no-shape-is-shown-copy-the-li-2a7fe6",
  "Weather & Sky": "weather-sky-9d4515",
  "Bugs & Garden Friends": "bugs-garden-friends-3df26d",
  "Under the Sea": "under-the-sea-5a40a0",
  "Magic Castle": "magic-castle-a9b08f",
  "Magic Effects": "magic-effects-5c9573",
  "Start with a blank stamping page": "start-with-a-blank-stamping-page-204595",
  "What will you make?": "what-will-you-make-25b28e",
  "Copy pictures with little tiles": "copy-pictures-with-little-tiles-08b3f2",
  "Colour a picture, or draw your own": "colour-a-picture-or-draw-your-own-73c6b2",
  "Tap the shapes to fill them with color": "tap-the-shapes-to-fill-them-with-color-f5f6f1",
  "Color by Number: Match numbers and colors": "color-by-number-match-numbers-and-colors-1781ac",
  "Stamping: Make a picture with stamps": "stamping-make-a-picture-with-stamps-68117c"
};

function speakLabel(text) {
  const id = LABEL_CLIPS[text];
  if (!id) return false;
  playVoice("v1218/" + id);
  return true;
}

function speakModeTitle() {
  return speakLabel(modeMenuScreen.querySelector(".mode-title").textContent);
}

let voiceClip = null;
let voiceRequest = 0;

function stopVoice() {
  voiceRequest++;
  if (voiceClip) voiceClip.pause();
  restoreMenuMusic();
}

function speak(id) {
  if (VOICE_LINES[id] === undefined) {
    // Unreachable while check-voice-lines.py passes; loud for a dev when not.
    console.warn(`speak(): unknown voice line "${id}"`);
    return;
  }
  playVoice(id);
}

function playVoice(id) {
  if (document.hidden || musicPreference() === "off") return;
  const request = ++voiceRequest;
  try {
    if (!voiceClip) {
      voiceClip = new Audio();
      voiceClip.onended = voiceClip.onerror = restoreMenuMusic;
    }
    voiceClip.pause();
    voiceClip.src = `./assets/audio/voice/${id}.m4a`;
    duckMenuMusic();
    const played = voiceClip.play();
    if (played && played.catch) played.catch(() => {
      if (request === voiceRequest) restoreMenuMusic();
    });
  } catch (_) {
    restoreMenuMusic();
    // Sound is a bonus; coloring remains fully usable without audio permission.
  }
}

function tinyPop(frequency = 520, duration = 0.055) {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const audio = tinyPop.context || (tinyPop.context = new AudioContextClass());
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(frequency * 1.3, audio.currentTime + duration);
    gain.gain.setValueAtTime(0.05, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  } catch (_) {
    // Sound is a bonus; coloring remains fully usable without audio permission.
  }
}
if (typeof AudioWake !== "undefined") AudioWake.attach(() => tinyPop.context, () => { tinyPop.context = null; });

function buildGallery() {
  const fragment = document.createDocumentFragment();
  PAGES.forEach((page, index) => {
    const button = document.createElement("button");
    button.className = "page-card";
    button.type = "button";
    button.setAttribute("aria-label", `Color ${page.voice}`);
    button.style.setProperty("--card-color", page.card);

    const image = document.createElement("img");
    image.src = `./assets/pages/${page.file}`;
    image.alt = "";
    image.draggable = false;
    if (index > 3) image.loading = "lazy";
    button.appendChild(image);
    button.addEventListener("click", () => openPage(page));
    fragment.appendChild(button);
  });
  pageGallery.appendChild(fragment);
}

// Blank Page is the first card of the Coloring gallery (owner brief,
// 2026-09-14). Its art is drawn here rather than shipped: a white page with a
// few soft pastel strokes, so it reads as "a page you draw on yourself" next
// to the printed line-art pages. blank-page.js owns the screen itself; it
// loads after this file, so the card only opens it once it is there.
function buildBlankCard() {
  const button = document.createElement("button");
  button.className = "page-card page-card--blank";
  button.type = "button";
  const label = "Blank page. Draw your own picture.";
  button.setAttribute("aria-label", label);
  button.style.setProperty("--card-color", "#ffffff");

  const canvas = document.createElement("canvas");
  canvas.width = 290;
  canvas.height = 362;
  canvas.setAttribute("aria-hidden", "true");
  const context = canvas.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const strokes = [
    { color: "#f9a8c9", from: [58, 92], bend: [104, 64], to: [158, 138] },
    { color: "#7fd4e8", from: [96, 258], bend: [152, 280], to: [226, 306] },
    { color: "#ffd93d", from: [186, 92], bend: [224, 122], to: [212, 168] },
    { color: "#b8a6ef", from: [64, 300], bend: [92, 310], to: [118, 334] }
  ];
  strokes.forEach((stroke) => {
    context.strokeStyle = stroke.color;
    context.lineWidth = 16;
    context.lineCap = "round";
    context.globalAlpha = 0.9;
    context.beginPath();
    context.moveTo(stroke.from[0], stroke.from[1]);
    context.quadraticCurveTo(stroke.bend[0], stroke.bend[1], stroke.to[0], stroke.to[1]);
    context.stroke();
  });
  button.appendChild(canvas);
  button.addEventListener("click", () => {
    if (typeof window.openBlankPage === "function") window.openBlankPage(label);
  });
  pageGallery.appendChild(button);
}

// One palette builder serves both colouring surfaces (the page screen and
// Blank Page). Selection state is scoped to the container it builds into:
// two palettes live in the document at once, and a tap on one must never
// move the other's ring.
function buildColorPalette(container, onSelect, options = {}) {
  const initialIndex = COLORS.indexOf(DEFAULT_COLOR);
  const api = {};
  COLORS.forEach((color, index) => {
    const button = document.createElement("button");
    button.className = `color-button${index === initialIndex ? " is-selected" : ""}`;
    button.type = "button";
    button.style.setProperty("--swatch", color.value);
    button.setAttribute("aria-label", color.name);
    button.dataset.color = color.value;
    button.dataset.name = color.name;
    button.addEventListener("click", () => api.select(button));
    container.appendChild(button);
  });
  // "Your colour" (owner, 2026-12-09: a hue-to-black field like their
  // screenshot). Opt-in, because the picture tray is sized to exactly 48
  // swatches; the Blank Page's scrolling row asks for it and shows it first.
  // It is an ordinary .color-button, so the tray reads dataset.color exactly
  // as it does for the fixed colours.
  if (options.custom && window.ColourField && typeof window.ColourField.open === "function") {
    const input = document.createElement("input");
    input.type = "color";
    input.value = "#8a5cf6";
    input.className = "cf-native";
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");
    const custom = document.createElement("button");
    custom.className = "color-button color-button--custom";
    custom.type = "button";
    custom.style.setProperty("--swatch", input.value);
    custom.setAttribute("aria-label", "Your colour");
    custom.setAttribute("aria-haspopup", "dialog");
    custom.dataset.color = input.value;
    custom.dataset.name = "your colour";
    const take = () => {
      custom.dataset.color = input.value;
      custom.style.setProperty("--swatch", input.value);
      custom.classList.add("is-chosen");
      api.select(custom);
    };
    input.addEventListener("input", take);
    custom.addEventListener("click", () => {
      if (custom.classList.contains("is-chosen")) api.select(custom);
      speakLabel(custom.getAttribute("aria-label"));
      window.ColourField.open(input);
    });
    container.prepend(custom);
    container.prepend(input);
  }
  api.select = (button) => {
    container.querySelectorAll(".color-button").forEach((item) => item.classList.toggle("is-selected", item === button));
    onSelect(button);
  };
  api.clearSelection = () => {
    container.querySelectorAll(".color-button").forEach((item) => item.classList.remove("is-selected"));
  };
  // Bringing a tool back after the eraser must restore the ring the eraser
  // cleared (owner: "selected color must be visually obvious"). Silent, and
  // deliberately not api.select: restoring state is not a tap, so it plays
  // no tone and announces nothing.
  api.markSelected = (value) => {
    container.querySelectorAll(".color-button").forEach((item) => item.classList.toggle("is-selected", item.dataset.color === value));
  };
  return api;
}

// The tap tone rises across the tray's columns and deepens down its rows, the
// same shape of mapping the pixel tray uses, kept inside a child-friendly
// band now that there are 48 positions.
function swatchTone(color) {
  const index = COLORS.findIndex((item) => item.value === color);
  const column = index < 0 ? 0 : index % 12;
  const row = index < 0 ? 0 : Math.floor(index / 12);
  return 440 + column * 26 + row * 55;
}

// Mosaic (card 3 of the hub, CG-093) enters through this same door: its pages
// carry kind "mosaic" and folder "mosaic", and each genuine difference keeps
// one guarded branch below — the art folder, the absent scene background and
// references, the fill-only tool row. A coloring page takes the exact path it
// always did, because every branch defaults to that path.
function openPage(page) {
  stopMenuMusic();
  const mosaic = page.kind === "mosaic";
  activePage = page;
  galleryScreen.hidden = true;
  coloringScreen.hidden = false;
  canvasLoader.hidden = false;
  coloringScreen.classList.toggle("is-mosaic", mosaic);
  syncMosaicSparkleButton();
  if (page.background) {
    coloringScreen.style.setProperty("--game-bg", `url("./assets/backgrounds/${page.background}")`);
  } else {
    // Mosaic ships no scene background; drop any inline --game-bg a previous
    // coloring page left so the screen's own mosaic gradient applies.
    coloringScreen.style.removeProperty("--game-bg");
  }
  document.body.style.background = page.card;
  disarmClear();
  clearedBackup = null;
  // No finished-picture references exist for the mosaic sheets, so there is
  // nothing to peek at: the button is hidden (styles.css) and the state stays off.
  referenceVisible = mosaic ? false : loadReferencePref();
  applyReferenceState();
  if (!mosaic) {
    referenceImage.src = `./assets/references/${page.id}.jpg`;
    studioReferenceImage.src = referenceImage.src;
  }
  strokes = loadStrokes(page.id);
  lineImage = new Image();
  lineImage.onload = () => {
    if (mosaic) {
      // Mosaic art is ~745x964, wider than the page box's 724x1086, and the
      // paper frame's aspect is what the stage arithmetic was validated on —
      // so the art is letterboxed into the standard page box rather than
      // reshaping the paper. canvasPoint stays exact: the bitmap still fills
      // the canvas element edge to edge.
      paintCanvas.width = 724;
      paintCanvas.height = 1086;
    } else {
      paintCanvas.width = lineImage.naturalWidth;
      paintCanvas.height = lineImage.naturalHeight;
    }
    paintLayer.width = paintCanvas.width;
    paintLayer.height = paintCanvas.height;
    // One page-load transform owns every line-art consumer. For mosaics this is
    // the calibrated, centred letterbox; for regular pages it is the identity
    // rectangle because their canvas already has the art's natural dimensions.
    lineDrawRect = computeLineDrawRect(lineImage, paintCanvas, mosaic);
    const lineCanvas = document.createElement("canvas");
    lineCanvas.width = paintCanvas.width;
    lineCanvas.height = paintCanvas.height;
    const lineContext = lineCanvas.getContext("2d", { willReadFrequently: true });
    lineContext.drawImage(lineImage, lineDrawRect.x, lineDrawRect.y, lineDrawRect.width, lineDrawRect.height);
    linePixels = lineContext.getImageData(0, 0, paintCanvas.width, paintCanvas.height).data;
    /* Mosaic only: a regular coloring page fills its whole canvas and its background
       is fillable by design; the mask exists for the letterboxed mosaic card, whose
       margin ring is where an edge-aimed tap used to flood. Computed once per load,
       from the same predicate the fill uses -- the harness checks the two never drift
       apart in effect. */
    exteriorMask = mosaic ? buildExteriorMask() : null;
    rebuildPaintLayer();
    composeCanvas();
    canvasLoader.hidden = true;
    undoButton.disabled = strokes.length === 0;
    if (mosaic) selectTool("fill");
    // The greeting is the page's own manifest record: a mosaic sheet says
    // "tap a shape", a coloring page says "draw with your finger", and the
    // record for this page id already holds the right one -- resolved in
    // voice/lines.json, never built here.
    speak(`page.${page.id}`);
  };
  lineImage.onerror = () => {
    canvasLoader.hidden = true;
    speak("app.load-error");
  };
  lineImage.src = `./assets/${page.folder || "pages"}/${page.file}`;
}

function goHome() {
  saveStrokes();
  disarmClear();
  clearedBackup = null;
  const mosaic = Boolean(activePage && activePage.kind === "mosaic");
  activePage = null;
  lineImage = null;
  lineDrawRect = null;
  exteriorMask = null;
  strokes = [];
  coloringScreen.hidden = true;
  coloringScreen.classList.remove("is-mosaic");
  syncMosaicSparkleButton();
  // A mosaic page returns to the mosaic gallery; mosaic-mode.js publishes that
  // door the way pixel-mode.js publishes its own, and the coloring gallery is
  // the fallback if it has not loaded.
  if (mosaic && typeof window.showMosaicGallery === "function") {
    window.showMosaicGallery();
    return;
  }
  showColoringGallery();
}

// --- the level above the galleries -------------------------------------
// The mode menu is the app's first screen now (owner brief, 2026-09-14).
// Every screen's back arrow climbs exactly one level, and the hub arrow that
// used to live on the coloring gallery moved up with the menu, unchanged.

function showColoringGallery() {
  openColoringGallery();
  speak("app.pick-picture");
}

function openColoringGallery() {
  stopMenuMusic();
  modeMenuScreen.hidden = true;
  galleryScreen.hidden = false;
  document.body.style.background = "#8a6bea";
}

function showModeMenu() {
  // The menu bed plays only here; entering a mode stops it elsewhere.
  // Hide EVERY screen, not just this file's gallery: the mode scripts (stamp,
  // cbn, pixel, mosaic) own screens this file never names, and a screen left
  // open under the menu showed through when the next mode opened -- owner
  // 2026-09-26: "pixel -> i get stamping" after visiting Stamping first.
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.hidden = true;
  });
  modeMenuScreen.hidden = false;
  document.body.style.background = "#6f52d6";
  if (!speakModeTitle()) speak("app.mode-menu");
}

function canvasPoint(event) {
  const rect = paintCanvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (paintCanvas.width / rect.width),
    y: (event.clientY - rect.top) * (paintCanvas.height / rect.height)
  };
}

function beginStroke(event) {
  if (!lineImage || drawing) return;
  if (clearArmed) disarmClear();
  event.preventDefault();
  drawing = true;
  activePointerId = event.pointerId;
  paintCanvas.setPointerCapture(event.pointerId);
  const point = canvasPoint(event);
  if (currentTool === "fill") {
    const action = { type: "fill", color: currentColor, point };
    // The flag travels with the fill, so undo, clear-restore and save/reload
    // replay the same glitter. A later plain fill omits it and paints the cell solid.
    if (mosaicSparkleOn && activePage && activePage.kind === "mosaic") action.sparkle = true;
    /* Record only what painted. A tap on the mosaic's exterior or on a pocket fills
       nothing, so it must not live in the undo stack either -- Undo should never
       step through no-ops a child never saw. */
    if (applyAction(action) > 0) strokes.push(action);
    finishInstantAction();
    return;
  }
  if (currentTool === "stamp") {
    const action = { type: "stamp", color: currentColor, point, stamp: currentStamp, size: Number(stampSize.value), rotation: Number(stampRotation.value) };
    strokes.push(action);
    applyAction(action);
    finishInstantAction();
    return;
  }
  currentStroke = {
    type: currentTool,
    color: currentColor,
    size: currentSize,
    erase: usingEraser,
    points: [point]
  };
  if (currentTool === "brush") drawSegment(currentStroke, point, point);
  requestCompose();
}

function continueStroke(event) {
  if (!drawing || event.pointerId !== activePointerId || !currentStroke) return;
  event.preventDefault();
  const point = canvasPoint(event);
  const previous = currentStroke.points[currentStroke.points.length - 1];
  const dx = point.x - previous.x;
  const dy = point.y - previous.y;
  if (dx * dx + dy * dy < 2.5) return;
  currentStroke.points.push(point);
  if (currentTool === "brush") drawSegment(currentStroke, previous, point);
  requestCompose();
}

function endStroke(event) {
  if (!drawing || event.pointerId !== activePointerId || !currentStroke) return;
  event.preventDefault();
  if (currentStroke.type === "gradient") {
    currentStroke.end = currentStroke.points[currentStroke.points.length - 1];
    currentStroke.start = currentStroke.points[0];
    if (currentStroke.start.x === currentStroke.end.x && currentStroke.start.y === currentStroke.end.y) {
      currentStroke.end = { x: currentStroke.start.x + 1, y: currentStroke.start.y };
    }
    currentStroke.color = gradientStart.value;
    currentStroke.endColor = gradientEnd.value;
    currentStroke.points = undefined;
    applyAction(currentStroke);
  }
  strokes.push(currentStroke);
  currentStroke = null;
  drawing = false;
  activePointerId = null;
  clearedBackup = null;
  undoButton.disabled = false;
  saveStrokes();
  requestCompose();
}

function finishInstantAction() {
  drawing = false;
  activePointerId = null;
  currentStroke = null;
  clearedBackup = null;
  undoButton.disabled = false;
  saveStrokes();
  requestCompose();
}

function drawSegment(stroke, from, to) {
  paintContext.save();
  paintContext.globalCompositeOperation = stroke.erase ? "destination-out" : "source-over";
  paintContext.strokeStyle = stroke.color;
  paintContext.fillStyle = stroke.color;
  paintContext.lineWidth = stroke.size;
  paintContext.lineCap = "round";
  paintContext.lineJoin = "round";
  paintContext.beginPath();
  paintContext.moveTo(from.x, from.y);
  paintContext.lineTo(to.x, to.y);
  paintContext.stroke();
  if (from.x === to.x && from.y === to.y) {
    paintContext.beginPath();
    paintContext.arc(from.x, from.y, stroke.size / 2, 0, Math.PI * 2);
    paintContext.fill();
  }
  paintContext.restore();
}

function rebuildPaintLayer() {
  paintContext.clearRect(0, 0, paintLayer.width, paintLayer.height);
  strokes.forEach(applyAction);
}

function applyAction(stroke) {
    if (stroke.type === "fill") {
      return floodFill(stroke.point, stroke.color, stroke.sparkle);
    }
    if (stroke.type === "gradient") {
      const gradient = paintContext.createLinearGradient(stroke.start.x, stroke.start.y, stroke.end.x, stroke.end.y);
      gradient.addColorStop(0, stroke.color);
      gradient.addColorStop(1, stroke.endColor);
      paintContext.save();
      paintContext.fillStyle = gradient;
      paintContext.fillRect(0, 0, paintLayer.width, paintLayer.height);
      paintContext.restore();
      return;
    }
    if (stroke.type === "stamp") {
      paintContext.save();
      paintContext.translate(stroke.point.x, stroke.point.y);
      paintContext.rotate(stroke.rotation * Math.PI / 180);
      paintContext.fillStyle = stroke.color;
      paintContext.font = `900 ${stroke.size}px Arial, sans-serif`;
      paintContext.textAlign = "center";
      paintContext.textBaseline = "middle";
      paintContext.fillText(stroke.stamp, 0, 0);
      paintContext.restore();
      return;
    }
    if (stroke.points.length === 1) {
      drawSegment(stroke, stroke.points[0], stroke.points[0]);
      return;
    }
    stroke.points.forEach((point, index) => {
      if (index) drawSegment(stroke, stroke.points[index - 1], point);
    });
}

/* Returns how many pixels were painted. Three ways to paint none: nothing loaded, the
   tap landed in the mosaic's non-fillable exterior (mask), or the region is a pocket
   too thin to read as a cell -- an area at or under POCKET_MAX whose inscribed square
   is smaller than TAPPABLE_RADIUS. A compact pocket (the sunflower's tongue, a rocket
   segment) paints, because a child aiming at it can see it is a cell. In every
   refuse case the canvas is left untouched, so the caller can leave the tap out of
   the undo stack. Pixels are only written after the whole region is known; nothing
   is painted to decide it. */
function inscribedRadius(indices, width) {
  /* Chebyshev distance from region pixels to the nearest non-region pixel, by
     8-neighbour BFS seeded from just outside the region. Pockets are small
     (<= POCKET_MAX), so this walk costs microseconds per refused tap. */
  const region = new Set(indices);
  const dist = new Map();
  const frontier = [];
  for (const index of indices) {
    const x = index % width;
    const y = (index - x) / width;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width) continue;
        const neighbour = ny * width + nx;
        if (!region.has(neighbour) && !dist.has(neighbour)) {
          dist.set(neighbour, 0);
          frontier.push(neighbour);
        }
      }
    }
  }
  let best = 0;
  for (let cursor = 0; cursor < frontier.length; cursor++) {
    const index = frontier[cursor];
    const depth = dist.get(index) + 1;
    const x = index % width;
    const y = (index - x) / width;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width) continue;
        const neighbour = ny * width + nx;
        if (region.has(neighbour) && !dist.has(neighbour)) {
          dist.set(neighbour, depth);
          if (depth > best) best = depth;
          frontier.push(neighbour);
        }
      }
    }
  }
  return best;
}

/* One mosaic cell's glitter. Stars are drawn on a spare canvas, then
   destination-in keeps only the pixels the flood just filled, so the clip is
   that set. The seed is Math.round of the fill point, the same numbers
   saveStrokes writes, so undo and reload replay the same scatter. */
function mosaicSparkleSeed(point) {
  const x = Math.round(point.x);
  const y = Math.round(point.y);
  return (Math.imul(x, 374761393) ^ Math.imul(y, 668265263)) >>> 0;
}

function mosaicSparkleRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mosaicLighterTint(color) {
  const channels = String(color).match(/[a-f\d]{2}/gi);
  if (!channels || channels.length < 3) return "#ffffff";
  const mixed = channels.slice(0, 3).map((part) => {
    const value = parseInt(part, 16);
    return Math.round(value + (255 - value) * 0.62);
  });
  return `rgb(${mixed[0]}, ${mixed[1]}, ${mixed[2]})`;
}

// Glitter colours for a fill: white plus a lighter tint, except on a pale fill, where
// white glitter would vanish -- there it is soft gold plus a deeper tint instead.
function mosaicGlitterColours(color) {
  const channels = String(color).match(/[a-f\d]{2}/gi);
  if (!channels || channels.length < 3) return ["#ffffff", "#ffffff"];
  const rgb = channels.slice(0, 3).map((part) => parseInt(part, 16));
  const light = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2] > 200;
  if (!light) return ["#ffffff", mosaicLighterTint(color)];
  const deeper = rgb.map((v) => Math.round(v * 0.72));
  return ["#e2b13c", `rgb(${deeper[0]}, ${deeper[1]}, ${deeper[2]})`];
}

function mosaicGlintPath(ctx, x, y, radius, rotation) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = rotation - Math.PI / 2 + i * Math.PI / 4;
    const arm = i % 2 ? radius * 0.3 : radius;
    const px = x + Math.cos(angle) * arm;
    const py = y + Math.sin(angle) * arm;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  ctx.closePath();
}

function paintMosaicSparkle(indices, color, point) {
  if (!indices.length || !point) return;
  const width = paintLayer.width;
  const height = paintLayer.height;
  const layer = paintMosaicSparkle.layer || (paintMosaicSparkle.layer = document.createElement("canvas"));
  const mask = paintMosaicSparkle.mask || (paintMosaicSparkle.mask = document.createElement("canvas"));
  layer.width = width;
  layer.height = height;
  mask.width = width;
  mask.height = height;
  const glitter = layer.getContext("2d");
  const maskContext = mask.getContext("2d");
  const maskImage = maskContext.createImageData(width, height);
  const maskPixels = maskImage.data;
  for (const index of indices) maskPixels[index * 4 + 3] = 255;
  maskContext.putImageData(maskImage, 0, 0);

  const random = mosaicSparkleRandom(mosaicSparkleSeed(point));
  const [shine, tint] = mosaicGlitterColours(color);
  // The 724px canvas shows at roughly a third of that on an iPad, so glints are sized
  // in canvas px to read as 4-8 CSS px stars and 1-2 CSS px dots.
  const count = Math.max(1, Math.round(indices.length / 2600));
  const place = () => {
    const index = indices[Math.floor(random() * indices.length)];
    const x = index % width;
    return { x: x + 0.5, y: (index - x) / width + 0.5 };
  };
  for (let n = 0; n < count; n += 1) {
    const at = place();
    glitter.fillStyle = n % 2 ? tint : shine;
    mosaicGlintPath(glitter, at.x, at.y, 12 + random() * 12, random() * Math.PI);
    glitter.fill();
  }
  for (let n = 0; n < count; n += 1) {
    const at = place();
    glitter.beginPath();
    glitter.arc(at.x, at.y, 3 + random() * 2.5, 0, Math.PI * 2);
    glitter.fillStyle = n % 2 ? shine : tint;
    glitter.fill();
  }
  glitter.globalCompositeOperation = "destination-in";
  glitter.drawImage(mask, 0, 0);
  paintContext.save();
  paintContext.globalCompositeOperation = "source-over";
  paintContext.drawImage(layer, 0, 0);
  paintContext.restore();
}

function floodFill(point, color, sparkle) {
  if (!linePixels) return 0;
  const width = paintLayer.width;
  const height = paintLayer.height;
  const rgba = color.match(/[a-f\d]{2}/gi).map((part) => parseInt(part, 16));
  const isBoundary = (index) => {
    if (exteriorMask && exteriorMask[index]) return true;
    const offset = index * 4;
    return linePixels[offset + 3] > 90 && linePixels[offset] + linePixels[offset + 1] + linePixels[offset + 2] < 430;
  };
  const regionFrom = (seedPoint) => {
    const startX = Math.max(0, Math.min(width - 1, Math.round(seedPoint.x)));
    const startY = Math.max(0, Math.min(height - 1, Math.round(seedPoint.y)));
    const visited = new Uint8Array(width * height);
    const indices = [];
    const stack = [startY * width + startX];
    while (stack.length) {
      const index = stack.pop();
      if (index < 0 || index >= visited.length || visited[index] || isBoundary(index)) continue;
      visited[index] = 1;
      indices.push(index);
      const x = index % width;
      if (x) stack.push(index - 1);
      if (x < width - 1) stack.push(index + 1);
      if (index >= width) stack.push(index - width);
      if (index < width * (height - 1)) stack.push(index + width);
    }
    if (!indices.length) return [];
    if (indices.length <= POCKET_MAX && inscribedRadius(indices, width) < TAPPABLE_RADIUS) return [];
    return indices;
  };

  let indices = regionFrom(point);
  if (!indices.length) {
    const rect = paintCanvas.getBoundingClientRect();
    const radius = Math.ceil(CELL_TAP_ASSIST_RADIUS_CSS * width / Math.max(1, rect.width));
    // Nearest-first rings keep assistance deterministic. It cannot redirect a tap
    // from one genuine cell to another because this branch runs only after a no-op.
    outer: for (let distance = 1; distance <= radius; distance++) {
      for (let dx = -distance; dx <= distance; dx++) {
        for (const dy of [-distance, distance]) {
          indices = regionFrom({ x: point.x + dx, y: point.y + dy });
          if (indices.length) break outer;
        }
      }
      for (let dy = -distance + 1; dy < distance; dy++) {
        for (const dx of [-distance, distance]) {
          indices = regionFrom({ x: point.x + dx, y: point.y + dy });
          if (indices.length) break outer;
        }
      }
    }
  }
  if (!indices.length) return 0;
  const output = paintContext.getImageData(0, 0, width, height);
  for (const index of indices) {
    const offset = index * 4;
    output.data[offset] = rgba[0]; output.data[offset + 1] = rgba[1]; output.data[offset + 2] = rgba[2]; output.data[offset + 3] = 255;
  }
  paintContext.putImageData(output, 0, 0);
  if (sparkle) paintMosaicSparkle(indices, color, point);
  return indices.length;
}

// Color by Number shares this app's region walk and tap-target predicate.
window.colorGardenFloodRegion = function (pixels, width, height, point) {
  const startX = Math.max(0, Math.min(width - 1, Math.round(point.x)));
  const startY = Math.max(0, Math.min(height - 1, Math.round(point.y)));
  const visited = new Uint8Array(width * height), indices = [], stack = [startY * width + startX];
  const isBoundary = (index) => {
    const offset = index * 4;
    return pixels[offset + 3] > 90 && pixels[offset] + pixels[offset + 1] + pixels[offset + 2] < 430;
  };
  while (stack.length) {
    const index = stack.pop();
    if (index < 0 || index >= visited.length || visited[index] || isBoundary(index)) continue;
    visited[index] = 1; indices.push(index);
    const x = index % width;
    if (x) stack.push(index - 1);
    if (x < width - 1) stack.push(index + 1);
    if (index >= width) stack.push(index - width);
    if (index < width * (height - 1)) stack.push(index + width);
  }
  if (!indices.length || (indices.length <= POCKET_MAX && inscribedRadius(indices, width) < TAPPABLE_RADIUS)) return [];
  return indices;
};

function composeCanvas() {
  if (!lineImage || !lineDrawRect) return;
  visibleContext.save();
  visibleContext.globalCompositeOperation = "source-over";
  visibleContext.fillStyle = "#fff";
  visibleContext.fillRect(0, 0, paintCanvas.width, paintCanvas.height);
  visibleContext.drawImage(paintLayer, 0, 0);
  visibleContext.globalCompositeOperation = "multiply";
  visibleContext.drawImage(lineImage, lineDrawRect.x, lineDrawRect.y, lineDrawRect.width, lineDrawRect.height);
  visibleContext.restore();
}

function requestCompose() {
  if (frameRequested) return;
  frameRequested = true;
  requestAnimationFrame(() => {
    composeCanvas();
    frameRequested = false;
  });
}

function undoLastStroke() {
  if (!strokes.length && clearedBackup && clearedBackup.length) {
    strokes = clearedBackup;
    clearedBackup = null;
    rebuildPaintLayer();
    composeCanvas();
    undoButton.disabled = strokes.length === 0;
    saveStrokes();
    tinyPop(560, 0.09);
    speak("app.undo-restore");
    return;
  }
  if (!strokes.length) return;
  strokes.pop();
  clearedBackup = null;
  rebuildPaintLayer();
  composeCanvas();
  undoButton.disabled = strokes.length === 0;
  saveStrokes();
  tinyPop(300, 0.08);
}

function clearPicture() {
  clearedBackup = strokes.length ? strokes : clearedBackup;
  strokes = [];
  rebuildPaintLayer();
  composeCanvas();
  undoButton.disabled = !(clearedBackup && clearedBackup.length);
  saveStrokes();
  celebrateClearSound();
  speak("app.clear-done");
}

function celebrateClearSound() {
  tinyPop(320, 0.07);
  window.setTimeout(() => tinyPop(240, 0.09), 90);
}

function armClear() {
  clearArmed = true;
  clearButton.classList.add("is-armed");
  if (clearArmTimer) window.clearTimeout(clearArmTimer);
  clearArmTimer = window.setTimeout(disarmClear, 6000);
  tinyPop(360);
  speak("app.clear-arm");
}

function disarmClear() {
  clearArmed = false;
  clearButton.classList.remove("is-armed");
  if (clearArmTimer) {
    window.clearTimeout(clearArmTimer);
    clearArmTimer = null;
  }
}

function handleClearTap() {
  if (!strokes.length) {
    disarmClear();
    speak("app.already-clean");
    return;
  }
  if (clearArmed) {
    disarmClear();
    clearPicture();
  } else {
    armClear();
  }
}

function celebrate() {
  celebration.replaceChildren();
  // The classic row of the 48 (shade band 2 of 4) -- confetti wants the loud
  // versions, not the pastels the palette now opens with.
  const colors = COLORS.filter((_, index) => index % 4 === 2).map((item) => item.value);
  for (let index = 0; index < 72; index += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti";
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[index % colors.length];
    piece.style.setProperty("--fall-time", `${1.8 + Math.random() * 1.6}s`);
    piece.style.setProperty("--spin", `${Math.random() * 180}deg`);
    piece.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
    piece.style.animationDelay = `${Math.random() * 0.55}s`;
    celebration.appendChild(piece);
  }
  [523, 659, 784].forEach((frequency, index) => window.setTimeout(() => tinyPop(frequency, 0.18), index * 130));
  speak("app.finish-praise");
  window.setTimeout(() => celebration.replaceChildren(), 3900);
}

function applyReferenceState() {
  canvasStage.classList.toggle("is-split", referenceVisible);
  // is-split splits the portrait stage; the studio card is the same state
  // showing through landscape's copy of the figure.
  studioReference.hidden = !referenceVisible;
  peekButton.classList.toggle("is-on", referenceVisible);
  peekButton.setAttribute("aria-pressed", String(referenceVisible));
}

function setReferenceVisible(visible, announce = false) {
  referenceVisible = visible;
  applyReferenceState();
  try {
    localStorage.setItem(REFERENCE_PREF_KEY, visible ? "1" : "0");
  } catch (_) {
    // Storage may be disabled; the toggle still works for this session.
  }
  if (!announce) return;
  if (visible) {
    tinyPop(620, 0.06);
    speak("app.reference-on");
  } else {
    tinyPop(420, 0.06);
  }
}

function loadReferencePref() {
  try {
    const savedPreference = localStorage.getItem(REFERENCE_PREF_KEY);
    return savedPreference === null ? true : savedPreference === "1";
  } catch (_) {
    return true;
  }
}

function toggleReference() {
  if (!activePage) return;
  setReferenceVisible(!referenceVisible, true);
}

function storageKey() {
  return activePage ? `little-color-garden:${activePage.id}` : "";
}

function saveStrokes() {
  if (!activePage) return;
  try {
    const trimmed = strokes.slice(-180).map((stroke) => {
      const saved = { ...stroke };
      if (stroke.points) saved.points = stroke.points.map((point) => ({ x: Math.round(point.x), y: Math.round(point.y) }));
      if (stroke.point) saved.point = { x: Math.round(stroke.point.x), y: Math.round(stroke.point.y) };
      if (stroke.start) saved.start = { x: Math.round(stroke.start.x), y: Math.round(stroke.start.y) };
      if (stroke.end) saved.end = { x: Math.round(stroke.end.x), y: Math.round(stroke.end.y) };
      return saved;
    });
    localStorage.setItem(storageKey(), JSON.stringify(trimmed));
  } catch (_) {
    // Storage may be disabled; the current session still works.
  }
}

function loadStrokes(pageId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`little-color-garden:${pageId}`) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (_) {
    return [];
  }
}

menuMusicButton.addEventListener("click", toggleMenuMusic);
document.querySelector("#voiceButton").addEventListener("click", () => {
  // The shared board's own directions; a mosaic page has no brush and no
  // finished picture to peek at, so its sentence is its own.
  if (activePage && activePage.kind === "mosaic") {
    speak("app.directions-mosaic");
    return;
  }
  speak("app.directions-page");
});
document.querySelector("#homeButton").addEventListener("click", goHome);
document.querySelector("#finishButton").addEventListener("click", celebrate);

// My Art (owner brief, 2026-12-28): save this picture to the in-app album.
// #paintCanvas holds the whole picture -- composeCanvas() composes the paint
// layer with the line art multiplied over it -- and the one Save button
// serves both sheets this screen hosts: a coloring page, and a Mosaic sheet
// (mosaic-mode.js opens through openPage with kind "mosaic").
async function saveToArt() {
  if (!window.cgArtAlbum || !activePage) return;
  composeCanvas();
  const mode = activePage.kind === "mosaic" ? "mosaic" : "coloring";
  // The gallery card's own words ("the happy planets") are the picture's
  // name -- the same words the app already says for the page.
  const title = activePage.voice || (mode === "mosaic" ? "my mosaic picture" : "my coloring picture");
  await window.cgArtAlbum.save(paintCanvas, { mode, title });
}
document.querySelector("#coloringArtSave").addEventListener("click", saveToArt);
undoButton.addEventListener("click", undoLastStroke);
clearButton.addEventListener("click", handleClearTap);

function syncMosaicSparkleButton() {
  if (!mosaicSparkleButton) return;
  const mosaic = Boolean(activePage && activePage.kind === "mosaic");
  mosaicSparkleButton.hidden = !mosaic;
  mosaicSparkleButton.classList.toggle("is-on", mosaicSparkleOn);
  mosaicSparkleButton.setAttribute("aria-pressed", mosaicSparkleOn ? "true" : "false");
}

mosaicSparkleButton.addEventListener("click", () => {
  if (!activePage || activePage.kind !== "mosaic") return;
  mosaicSparkleOn = !mosaicSparkleOn;
  syncMosaicSparkleButton();
  tinyPop(mosaicSparkleOn ? 680 : 420, 0.06);
  showMessage(mosaicSparkleOn ? "Sparkle" : "Plain fill");
  speakLabel(studioMessage.textContent);
});

peekButton.addEventListener("click", toggleReference);

const galleryPalette = buildColorPalette(colorPalette, (button) => {
  currentColor = button.dataset.color;
  currentColorName = button.dataset.name;
  usingEraser = false;
  eraserButton.classList.remove("is-selected");
  tinyPop(swatchTone(currentColor));
  showMessage(currentColorName[0].toUpperCase() + currentColorName.slice(1));
});

eraserButton.addEventListener("click", () => {
  selectTool("brush");
  usingEraser = true;
  galleryPalette.clearSelection();
  eraserButton.classList.add("is-selected");
  tinyPop(340);
  showMessage("Eraser");
});

document.querySelector("#galleryBackButton").addEventListener("click", showModeMenu);
function modeLabel(button) {
  const tag = button.querySelector(".mode-tag").textContent;
  return button.id === "modeStamp" || button.id === "modeCbn"
    ? button.querySelector(".mode-name").textContent + ": " + tag : tag;
}

document.querySelector("#modeColoring").addEventListener("click", (event) => {
  stopMenuMusic();
  openColoringGallery();
  speakLabel(modeLabel(event.currentTarget));
});
document.querySelector("#modePixel").addEventListener("click", (event) => {
  // pixel-mode.js owns the pixel screens and the renderer that drew this
  // card's art; it publishes the door once it has loaded.
  stopMenuMusic();
  if (typeof window.openPixelGallery === "function") window.openPixelGallery(modeLabel(event.currentTarget));
});
document.querySelector("#modeMosaic").addEventListener("click", (event) => {
  // mosaic-mode.js owns the mosaic gallery the same way; the board beyond it
  // is this file's own coloring screen opened on a mosaic page.
  stopMenuMusic();
  if (typeof window.openMosaicGallery === "function") window.openMosaicGallery(modeLabel(event.currentTarget));
});
document.querySelector("#modeCbn").addEventListener("click", (event) => {
  stopMenuMusic();
  speakLabel(modeLabel(event.currentTarget));
  if (window.openCbnGallery) window.openCbnGallery();
});
document.querySelector("#modeStamp").addEventListener("click", (event) => {
  // Stamping keeps the bed (owner 2026-10-25): no stop here, so music the
  // child already turned on carries straight on, softer, into Stamping.
  // Open first: the gallery restarts the bed, and the label then ducks it like every other mode.
  if (window.openStampGallery) window.openStampGallery();
  speakLabel(modeLabel(event.currentTarget));
});
document.querySelector("#modeMenuVoice").addEventListener("click", () => speak("app.mode-menu-repeat"));

// Other mode scripts stop the menu bed when they open their own screens.
window.stopMenuMusic = stopMenuMusic;
window.cgStampMusic = { enter: enterStampMusic, leave: leaveStampMusic, toggle: toggleMenuMusic };

// Owner report 2026-10-25: "i see stickers that cut off at the edges."
// A scrolling sticker tray used to end wherever the box ended, so the last
// sticker showed as a sliver -- or sat under the size buttons. A whole-item
// tray shows only whole stickers: it works out how many fit, gives the rest of
// the run to a sticky "more" cue that covers whatever would peek in, and snaps
// scrolling to whole stickers. The cue is a real tap target (>= 64px on its
// long side): it pages forward, and from the end it goes back to the start.
// The scroll axis is read from the CSS each time, so one tray can scroll
// sideways in portrait and downwards in landscape.
window.wholeItemTray = function wholeItemTray(scroller) {
  if (!scroller || scroller.dataset.wholeTray) return;
  scroller.dataset.wholeTray = "1";
  scroller.classList.add("whole-tray");
  const MIN_CUE = 64;
  const cue = document.createElement("div");
  cue.className = "tray-more";
  cue.hidden = true;
  cue.setAttribute("aria-hidden", "true");
  cue.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  let horizontal = true;
  let pitch = 0;
  let shown = 1;
  let queued = false;
  let pendingReveal = null;

  const items = () => [...scroller.children].filter((element) => element !== cue && !element.hidden && element.offsetWidth);

  function updateEnd() {
    const position = horizontal ? scroller.scrollLeft : scroller.scrollTop;
    const max = horizontal ? scroller.scrollWidth - scroller.clientWidth : scroller.scrollHeight - scroller.clientHeight;
    cue.classList.toggle("is-end", position >= max - 2);
  }

  function fit() {
    queued = false;
    if (scroller.lastElementChild !== cue) scroller.appendChild(cue);
    const style = getComputedStyle(scroller);
    horizontal = /(auto|scroll)/.test(style.overflowX);
    scroller.classList.toggle("whole-tray--down", !horizontal);
    const list = items();
    const client = horizontal ? scroller.clientWidth : scroller.clientHeight;
    if (!list.length || !client) return;
    const size = horizontal ? list[0].offsetWidth : list[0].offsetHeight;
    const gap = parseFloat(horizontal ? style.columnGap : style.rowGap) || 0;
    const pad = parseFloat(horizontal ? style.paddingLeft : style.paddingTop) || 0;
    // Snap stickers to just inside the leading padding (not to the bare
    // edge), so the counted run starts where the first sticker does.
    scroller.style.scrollPadding = horizontal ? `0 0 0 ${pad}px` : `${pad}px 0 0 0`;
    const tracks = new Set(list.map((element) => (horizontal ? element.offsetLeft : element.offsetTop))).size;
    pitch = size + gap;
    if (pad + tracks * pitch - gap <= client + 0.5) {
      cue.hidden = true;
      pendingReveal = null;
      return;
    }
    shown = Math.max(1, Math.floor((client - pad - MIN_CUE) / pitch));
    const cueSize = Math.max(0, client - pad - shown * pitch);
    cue.hidden = false;
    cue.style.width = horizontal ? `${cueSize}px` : "";
    cue.style.height = horizontal ? "" : `${cueSize}px`;
    alignToWholeItem(list);
    updateEnd();
  }

  // Controller QA 2026-10-25: a scroll set from code (a scene opening on its
  // group) could land between two items, so the first one showed only its
  // lower half. Every fit now settles the scroll on a whole-item boundary --
  // a multiple of the pitch from the start -- and a revealed item is brought
  // to the leading edge if it is not already wholly in view.
  function alignToWholeItem(list) {
    if (!pitch) return;
    const offset = (element) => (horizontal ? element.offsetLeft : element.offsetTop);
    const position = horizontal ? scroller.scrollLeft : scroller.scrollTop;
    const max = horizontal ? scroller.scrollWidth - scroller.clientWidth : scroller.scrollHeight - scroller.clientHeight;
    let target = Math.round(position / pitch);
    if (pendingReveal && list.includes(pendingReveal)) {
      const index = Math.round((offset(pendingReveal) - offset(list[0])) / pitch);
      if (index < target || index > target + shown - 1) target = index;
    }
    pendingReveal = null;
    const steps = Math.max(0, Math.min(target, Math.floor((max + 0.5) / pitch)));
    const next = steps * pitch;
    if (Math.abs(next - position) > 0.5) {
      scroller.scrollTo(horizontal ? { left: next, behavior: "instant" } : { top: next, behavior: "instant" });
    }
  }

  function queueFit() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(fit);
  }

  // Bring one item wholly into view (used when a scene opens on its group).
  scroller.revealWhole = (element) => {
    pendingReveal = element;
    queueFit();
  };

  cue.addEventListener("click", () => {
    const step = Math.max(1, shown) * pitch;
    const atEnd = cue.classList.contains("is-end");
    const target = atEnd ? 0 : (horizontal ? scroller.scrollLeft : scroller.scrollTop) + step;
    scroller.scrollTo(horizontal ? { left: target, behavior: "smooth" } : { top: target, behavior: "smooth" });
    if (window.tinyPop) window.tinyPop(atEnd ? 380 : 460, 0.04);
  });
  scroller.addEventListener("scroll", updateEnd, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(queueFit).observe(scroller);
  window.addEventListener("resize", queueFit);
  new MutationObserver((records) => {
    if (records.some((record) => record.target !== cue && ![...record.addedNodes].includes(cue))) queueFit();
  }).observe(scroller, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  queueFit();
};

function selectTool(tool) {
  currentTool = tool;
  document.querySelectorAll(".primary-tool[data-tool]").forEach((button) => button.classList.toggle("is-selected", button.dataset.tool === tool));
  document.querySelectorAll(".tool-options").forEach((options) => { options.hidden = options.dataset.options !== tool; });
  colorPalette.hidden = false;
  if (tool !== "brush") usingEraser = false;
  // Every tool paints with currentColor, so leaving the eraser for any of
  // them brings the ring back on it. The eraser's own handler calls this
  // first and clears after, so erasing still leaves the palette unmarked.
  galleryPalette.markSelected(currentColor);
  const directions = { brush: "Draw with your finger.", fill: "Tap a space to fill it.", gradient: "Drag across the picture to blend two colors.", stamp: "Tap the picture to add a stamp." };
  showMessage(directions[tool]);
  tinyPop(430 + ["brush", "fill", "gradient", "stamp"].indexOf(tool) * 60);
}

document.querySelectorAll(".primary-tool[data-tool]").forEach((button) => button.addEventListener("click", () => {
  selectTool(button.dataset.tool);
  speakLabel(studioMessage.textContent);
}));
document.querySelectorAll(".stamp-choice").forEach((button) => button.addEventListener("click", () => {
  currentStamp = button.dataset.stamp;
  document.querySelectorAll(".stamp-choice").forEach((item) => item.classList.toggle("is-selected", item === button));
}));

document.querySelectorAll(".size-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".size-button").forEach((item) => item.classList.toggle("is-selected", item === button));
    currentSize = Number(button.dataset.size);
    tinyPop(400 + currentSize * 4);
  });
});

paintCanvas.addEventListener("pointerdown", beginStroke);
paintCanvas.addEventListener("pointermove", continueStroke);
paintCanvas.addEventListener("pointerup", endStroke);
paintCanvas.addEventListener("pointercancel", endStroke);
paintCanvas.addEventListener("contextmenu", (event) => event.preventDefault());

window.addEventListener("beforeunload", saveStrokes);
window.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
    event.preventDefault();
    undoLastStroke();
  }
  if (event.key === "Escape" && !coloringScreen.hidden) {
    if (referenceVisible) setReferenceVisible(false);
    else if (clearArmed) disarmClear();
    else goHome();
  }
});

buildBlankCard();
buildGallery();
updateMusicButton(false);

if (
  "serviceWorker" in navigator &&
  location.protocol !== "file:" &&
  !["localhost", "127.0.0.1"].includes(location.hostname)
) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
}
