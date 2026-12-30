"use strict";

// The Art Show (owner brief, 2026-12-28) -- the Blank Page twin of the Nail
// Salon's competition.js. One tile in the Blank Page tool strip opens it; a
// child who never taps it sees nothing else change. While a show picture is
// being made, blank-page.js swaps the saved page over to the show's own
// storage key (window.cgBlankShowKit), so the free page is never touched and
// comes back exactly on the way out.
//
// Easier since 2026-12-29 (owner: "art show still too hard for users"): the
// scene is already painted, one bar offers four pictures at a time, one tap
// puts a sticker on the page, and every picture shown wins the trophy.
//
// Luma and Pip are the Salon's own judges; their portraits are copied from
// nail-salon-app/assets/competition/ into assets/blank-competition/.
//
// Luma talks (owner, 2026-12-29: "the theme is not announced such that users
// understand. Need more voice guide"): a page announces the picture first,
// every step asks about that picture, and a quiet moment brings one hint.
// The words are rules.SAY, recorded in the app's own narrator; tapping Luma
// says the line again. The app's sound switch silences her like every line.
//
// No emoji anywhere; every control is at least 64px and every text at least
// 18px (styles.css, "The Art Show" section); nothing sets touch-action -- the
// show is all taps, so the app's tap-zoom rules are untouched.
(() => {
  const rules = window.BlankCompetitionRules;
  const stage = document.querySelector("#blankShowScreen");
  const blankScreen = document.querySelector("#blankScreen");
  const guideCard = document.querySelector("#blankShowGoal");
  const entryButton = document.querySelector("#blankShowEntry");
  const simpleButton = document.querySelector("#blankShowSimple");
  const kit = () => window.cgBlankShowKit;
  if (!rules || !stage || !blankScreen || !guideCard || !entryButton || !kit()) return;

  const themes = rules.themes;
  const pop = window.tinyPop || (() => {});
  const reducedMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  // Rewards live in SafeStorage.local, scoped to a test slot the way the art
  // album scopes its own storage.
  const testSlot = (location.pathname.match(/\/test-apps\/([^\/]+)/) || [])[1];
  const rewardKey = "little-color-garden:blank-show-v1" + (testSlot ? "@" + testSlot : "");
  const store = window.SafeStorage ? SafeStorage.local : { getItem: () => null, setItem: () => {} };
  const rewards = rules.rewardsFor(store, rewardKey);

  // ---- Little DOM helpers (the Salon's make/button/image, this app's style)
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const button = (label, onClick, className = "blank-show-button") => {
    const node = make("button", className, label);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  };
  const image = (src, className, alt = "") => {
    const node = make("img", className);
    node.alt = alt;
    node.src = src;
    return node;
  };
  const art = (name) => `./assets/blank-competition/${name}`;
  const stickerArt = (card) => `./assets/blank-stamps/${card.replace("/", "-")}.webp`;
  const actions = (...buttons) => {
    const row = make("div", "blank-show-actions");
    for (const item of buttons) row.append(item);
    return row;
  };
  const backIcon = '<svg class="icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  const backButton = (label, onClick) => {
    const node = button("", onClick, "round-button blank-show-back");
    node.setAttribute("aria-label", label);
    node.innerHTML = backIcon;
    return node;
  };
  const ICONS = {
    speaker: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 6a9 9 0 0 1 0 12"/></svg>',
    trophy: '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9H4v6c0 6 5 10 12 10m20-16h8v6c0 6-5 10-12 10" stroke-width="3"/><path d="M10 5h28l-2 12c-1 7-5 12-10 13v8h8l3 6H11l3-6h8v-8c-5-1-9-6-10-13Z" stroke-width="2"/></svg>'
  };

  // ---- Screens ---------------------------------------------------------------
  // free | picker | shelf | design | reveal | result
  let screen = "free";
  let theme = null;
  let shown = "";                // the picture that has just been in the show
  let revealTimer = null;
  let revealing = false;

  // One hint per step, only when she has gone quiet: any touch starts the wait again.
  const QUIET_MS = 9000;
  // Long enough to hear "tap the curtain" before it opens by itself.
  const CURTAIN_MS = 6500;
  let hintTimer = null;
  let hint = null;
  let toldToMove = false;
  function waitForQuiet() {
    window.clearTimeout(hintTimer);
    if (!hint) return;
    hintTimer = window.setTimeout(() => {
      const tell = hint;
      hint = null;
      if (tell && screen === "design" && !blankScreen.hidden && blankScreen.classList.contains("is-guided")) tell();
    }, QUIET_MS);
  }
  function stopHints() {
    window.clearTimeout(hintTimer);
    hint = null;
  }
  for (const name of ["pointerdown", "pointerup"]) blankScreen.addEventListener(name, waitForQuiet, true);

  function changeScreen(next) {
    window.clearTimeout(revealTimer);
    stopHints();
    screen = next;
    const inBlank = next === "free" || next === "design";
    blankScreen.hidden = !inBlank;
    stage.hidden = inBlank;
    stage.replaceChildren();
    blankScreen.classList.toggle("is-guided", next === "design");
    blankScreen.classList.remove("is-more", "is-magic");
    guideCard.hidden = next !== "design";
    entryButton.setAttribute("aria-label", next === "design" ? "Back to the Art Show pictures" : "Art show");
  }

  // Back or Escape closed the Blank Page from inside the show: blank-page.js
  // has already saved the show page and brought the free page back
  // (closeBlankPage), so only this UI needs a reset.
  // (My Art hides it too, and comes back: then the show is still active.)
  new MutationObserver(() => {
    if (blankScreen.hidden && screen === "design" && !kit().active()) {
      window.clearTimeout(revealTimer);
      stopHints();
      screen = "free";
      stage.hidden = true;
      guideCard.hidden = true;
      blankScreen.classList.remove("is-guided", "is-more", "is-magic");
      theme = null;
      revealing = false;
      entryButton.setAttribute("aria-label", "Art show");
    }
  }).observe(blankScreen, { attributes: true, attributeFilter: ["hidden"] });

  // `again` says the line once more; with it, Luma is a button with a speaker on her.
  function luma(text, again) {
    const line = make(again ? "button" : "div", "blank-show-luma" + (again ? " can-repeat" : ""));
    if (again) {
      line.type = "button";
      line.setAttribute("aria-label", text + " Hear it again");
      line.addEventListener("click", () => again());
    }
    const portrait = make("span", "blank-show-portrait");
    portrait.setAttribute("aria-hidden", "true");
    portrait.append(image(art("judge-luma.webp")));
    if (again) {
      const badge = make("span", "blank-show-speaker");
      badge.innerHTML = ICONS.speaker;
      line.append(badge);
    }
    const bubble = make("span", "blank-show-bubble", text);
    bubble.setAttribute("role", "status");
    line.append(portrait, bubble);
    return line;
  }

  function stagePage(title, back, backLabel) {
    const header = make("header", "blank-show-header");
    const heading = make("h1", "", title);
    heading.tabIndex = -1;
    header.append(backButton(backLabel, back), heading);
    const body = make("div", "blank-show-body");
    stage.append(header, body);
    heading.focus({ preventScroll: true });
    return { body, heading };
  }

  function clap() {
    const line = make("p", "blank-show-clap", rules.LINES.clap);
    line.prepend(image(art("rival-pip.webp"), "blank-show-pip-face"));
    return line;
  }

  function leaveShow() {
    stopVoice();
    // On screen first, so the free page can be measured, then handed back.
    changeScreen("free");
    kit().leave();
    entryButton.focus({ preventScroll: true });
  }

  function trophy(item, earned) {
    const cup = make("span", "blank-show-cup" + (earned ? " earned" : ""));
    cup.setAttribute("aria-hidden", "true");
    cup.style.setProperty("--trophy-colour", item.prize);
    cup.innerHTML = ICONS.trophy;
    const emblem = make("span", "blank-show-emblem");
    emblem.append(image(stickerArt(item.emblem)));
    cup.append(emblem);
    return cup;
  }

  function picker() {
    changeScreen("picker");
    const { body } = stagePage("Pick a picture", leaveShow, "My page");
    speak("show.pick");
    const ask = luma(rules.LINES.pick, () => speak("show.pick"));
    ask.classList.add("blank-show-ask");
    const pipFace = image(art("rival-pip.webp"), "blank-show-pip-face");
    pipFace.setAttribute("aria-hidden", "true");
    ask.append(pipFace);
    const row = make("div", "blank-show-themes");
    for (const item of themes) {
      const won = rewards.has(item.id, "trophy");
      const card = button("", () => announce(item), "blank-show-theme");
      card.setAttribute("aria-label", item.name + (won ? ", trophy earned" : ", trophy to collect"));
      card.append(exampleImage(item, "blank-show-cover"), make("strong", "", item.name), trophy(item, won));
      row.append(card);
    }
    body.append(ask, row, actions(button("See the prize shelf", showShelf)));
  }

  // The picture is announced before anything has to be done: its cover, its
  // name, what goes in it, and one big button.
  function announce(item) {
    changeScreen("announce");
    const { body } = stagePage("Today's picture", picker, "Pick another picture");
    speak(`show.theme.${item.id}`);
    pop(560, .05);
    const card = make("div", "blank-show-announce");
    card.append(exampleImage(item, "blank-show-announce-cover"), make("strong", "blank-show-announce-name", item.name));
    const words = make("div", "blank-show-announce-words");
    const go = button("Let's make it!", () => design(item, shown === item.id), "blank-show-button primary blank-show-go");
    words.append(luma(rules.SAY[`show.theme.${item.id}`], () => speak(`show.theme.${item.id}`)), go);
    const page = make("div", "blank-show-announcement");
    page.append(card, words);
    body.append(page);
  }

  function showShelf() {
    changeScreen("shelf");
    const { body } = stagePage("The prize shelf", picker, "Back");
    speak("show.shelf");
    const judge = luma(rules.LINES.shelf);
    const slots = make("div", "blank-show-shelf");
    for (const item of themes) {
      const won = rewards.has(item.id, "trophy");
      const hasPearl = rewards.has(item.id, "pearl");   // earned before this change
      const slot = button("", () => { judge.querySelector(".blank-show-bubble").textContent = item.name; pop(520, .05); speak(`show.name.${item.id}`); }, "blank-show-shelf-slot");
      slot.disabled = !won && !hasPearl;
      slot.setAttribute("aria-label", item.name + (won ? ", trophy earned" : hasPearl ? ", pearl earned" : ", waiting for your picture"));
      slot.append(trophy(item, won), make("strong", "", item.name));
      if (hasPearl) slot.append(make("span", "blank-show-pearl"));
      slots.append(slot);
    }
    body.append(judge, slots);
  }

  // ---- The design page: scene, guide bar, steps ------------------------------

  let step = 1;
  let guidedBrush = "rainbow";
  const spotTaps = new Map();

  // The scene she starts from: the theme's own sky, ground, sun, hills, sea,
  // flags and blanket -- Pip's recipe without his stickers and magic, drawn
  // by the same INK functions straight into her page bitmap. It is painted
  // onto a page that was just started fresh, saved with the page (so it
  // survives closing and turning), and never committed: it is the state
  // before her first step, so undo never removes it.
  function paintScene(item) {
    kit().scene((pen, width, height) => {
      const short = Math.min(width, height);
      pen.fillStyle = "#fff";
      pen.fillRect(0, 0, width, height);
      for (const op of rules.backdropOps(item)) {
        pen.save();
        pen.fillStyle = pen.strokeStyle = op.color || "#000";
        pen.lineCap = "round";
        pen.lineJoin = "round";
        INK[op.op](pen, op, width, height, short);
        pen.restore();
      }
    });
  }

  // Further taps go round the spots again with a small shift, so a fourth or
  // fifth friend still finds fresh grass.
  function shiftSpot(spot, lap) {
    if (!lap) return spot;
    const next = { ...spot, x: Math.min(.9, spot.x + .06 * lap) };
    if (spot.base !== undefined) next.base = Math.min(.98, spot.base + .015 * lap);
    else next.y = Math.max(.12, Math.min(.88, spot.y + .05 * lap));
    return next;
  }

  function choiceButton(choice) {
    const [pack, value] = choice.card.split("/");
    const picture = image(stickerArt(choice.card));
    const node = button("", () => {
      const taps = spotTaps.get(choice.card) || 0;
      spotTaps.set(choice.card, taps + 1);
      kit().place({ theme: pack, value, ratio: picture.naturalWidth ? picture.naturalHeight / picture.naturalWidth : 1 }, shiftSpot(choice.spots[taps % choice.spots.length], Math.floor(taps / choice.spots.length)));
      pop(520, .05);
      hint = () => speak("show.nudge-next");
      waitForQuiet();
      if (!toldToMove) { toldToMove = true; speak("show.move"); }
    }, "blank-show-choice");
    node.setAttribute("aria-label", value.replaceAll("-", " "));
    node.append(picture);
    return node;
  }

  function brushButton(brush, chosen) {
    const node = button("", () => {
      guidedBrush = brush.id;
      kit().guide(brush.id);
      node.parentElement.querySelectorAll(".blank-show-choice").forEach((candidate) => candidate.classList.toggle("is-selected", candidate === node));
      pop(480, .04);
    }, "blank-show-choice");
    node.setAttribute("aria-label", brush.label + " magic brush");
    const sample = document.createElement("canvas");
    sample.width = 128;
    sample.height = 64;
    sample.setAttribute("aria-hidden", "true");
    kit().drawMagicPreview(sample, brush);
    node.append(sample);
    if (chosen) node.classList.add("is-selected");
    return node;
  }

  function tellStep() {
    if (step === 1) speak(`show.friends.${theme.id}`);
    else if (step === 2) speak(`show.extras.${theme.id}`);
    else speak(`show.magic.${theme.id}`);
  }

  function buildBar() {
    const line = ["friends", "extras", "magic"][step - 1];
    tellStep();
    hint = step === 3 ? () => speak("show.nudge-show") : () => speak("show.nudge-tap");
    waitForQuiet();
    blankScreen.classList.toggle("is-magic", step === 3);   // magic draws past the stickers, it never drags one
    const bar = make("div", "blank-show-guide");
    bar.append(luma(rules.SAY[`show.${line}.${theme.id}`], tellStep));
    const choices = make("div", "blank-show-guide-choices");
    if (step < 3) {
      const list = step === 1 ? theme.friends : theme.extras;
      for (const choice of list) choices.append(choiceButton(choice));
    } else {
      const brushes = theme.brushes.map((id) => window.cgMagicBrushKit.brushes.find((brush) => brush.id === id)).filter(Boolean);
      brushes.forEach((brush) => choices.append(brushButton(brush, brush.id === guidedBrush)));
    }
    const side = make("div", "blank-show-guide-side");
    const row = make("div", "blank-show-guide-row");
    if (step > 1) {
      const back = backButton("Back a step", () => { step -= 1; buildBar(); pop(320, .04); });
      back.classList.add("blank-show-guide-back");
      row.append(back);
    }
    const dots = make("span", "blank-show-guide-dots");
    dots.setAttribute("aria-hidden", "true");
    for (let index = 1; index <= 3; index += 1) dots.append(make("i", "blank-show-dot" + (index === step ? " is-on" : "")));
    row.append(dots, button("More tools", moreTools, "blank-show-guide-more"));
    side.append(
      button(step === 3 ? rules.LINES.show : rules.LINES.next, step === 3 ? reveal : () => { step += 1; buildBar(); pop(480, .05); }, "blank-show-button primary blank-show-next"),
      row
    );
    bar.append(choices, side);
    guideCard.replaceChildren(bar);
  }

  function moreTools() {
    stopHints();
    speak("show.more-tools");
    blankScreen.classList.remove("is-guided", "is-magic");
    blankScreen.classList.add("is-more");
    guideCard.hidden = true;
    kit().refit();
    pop(440, .04);
  }

  function simpleButtons() {
    blankScreen.classList.remove("is-more");
    blankScreen.classList.add("is-guided");
    blankScreen.classList.toggle("is-magic", step === 3);
    guideCard.hidden = false;
    kit().guide(guidedBrush);
    kit().refit();
    pop(520, .04);
    tellStep();
  }

  // A picture begun for this theme always comes back as she left it; the
  // scene is painted only on a page that was started fresh. The guide bar is
  // built first so the page is sized around it, not under it.
  // `fresh` starts over: a picture that has been in the show is finished.
  async function design(item, fresh = false) {
    theme = item;
    shown = "";
    step = 1;
    spotTaps.clear();
    toldToMove = false;
    guidedBrush = item.brushes[0];
    changeScreen("design");
    buildBar();
    if (await kit().enter(item, fresh)) paintScene(item);
    kit().guide(guidedBrush);
    pop(560, .05);
  }

  // ---- Pip's picture: the recipe, rendered with this app's own things ------

  const stampCache = new Map();
  function loadStamp(src) {
    if (!stampCache.has(src)) {
      stampCache.set(src, new Promise((resolve) => {
        const picture = new Image();
        picture.onload = () => resolve(picture);
        picture.onerror = () => resolve(null);
        picture.src = src;
      }));
    }
    return stampCache.get(src);
  }

  function seeded(seedStart) {
    let state = seedStart | 0;
    return () => {
      state = (state * 1664525 + 1013904223) | 0;
      return ((state >>> 8) % 10000) / 10000;
    };
  }

  function magicWalk(pen, brush, from, to, colour, rand) {
    const env = { color: colour, random: rand };
    const steps = 14;
    let previous = from;
    let carry = 0;
    if (brush.stroke) brush.stroke(pen, from, from, env);
    for (let step = 1; step <= steps; step += 1) {
      const point = { x: from.x + (to.x - from.x) * step / steps, y: from.y + (to.y - from.y) * step / steps };
      if (brush.stroke) brush.stroke(pen, previous, point, env);
      if (brush.stamp) {
        const walk = window.cgMagicBrushKit.stampsAlong(previous, point, brush.spacing, carry);
        carry = walk.carry;
        for (const spot of walk.points) brush.stamp(pen, spot, env);
      }
      previous = point;
    }
  }

  // The crayon-box shapes of Pip's scenes. Everything is measured in the
  // page's shorter side, so a flower is the same flower on a tall page.
  const INK = {
    fill(pen, op, w, h) { pen.fillRect(0, 0, w, h); },
    hill(pen, op, w, h, short) {
      const y = op.y * h, bump = op.bump * h;
      pen.beginPath();
      pen.moveTo(0, h); pen.lineTo(0, y);
      pen.bezierCurveTo(w * .3, y - bump * 1.33, w * .7, y - bump * 1.33, w, y);
      pen.lineTo(w, h); pen.closePath(); pen.fill();
    },
    sun(pen, op, w, h, short) {
      const r = op.r * short, x = op.x * w, y = op.y * h;
      pen.beginPath(); pen.arc(x, y, r, 0, Math.PI * 2); pen.fill();
      pen.lineWidth = r * .2;
      for (let ray = 0; ray < 10; ray += 1) {
        const angle = ray * Math.PI / 5;
        pen.beginPath();
        pen.moveTo(x + Math.cos(angle) * r * 1.3, y + Math.sin(angle) * r * 1.3);
        pen.lineTo(x + Math.cos(angle) * r * 1.65, y + Math.sin(angle) * r * 1.65);
        pen.stroke();
      }
    },
    cloud(pen, op, w, h, short) {
      const r = op.r * short, x = op.x * w, y = op.y * h;
      for (const [dx, dy, size] of [[-1.3, .3, .8], [-.4, -.2, 1.1], [.7, 0, .95], [1.5, .35, .7]]) {
        pen.beginPath(); pen.arc(x + dx * r, y + dy * r, size * r, 0, Math.PI * 2); pen.fill();
      }
      pen.beginPath(); pen.rect(x - 1.3 * r, y + .3 * r, 2.8 * r, .75 * r); pen.fill();
    },
    flower(pen, op, w, h, short) {
      const x = op.x * w, base = op.base * h, tall = op.h * short, r = tall * .15, top = base - tall + r * 2;
      pen.strokeStyle = "#239a4d"; pen.lineWidth = Math.max(3, tall * .05);
      pen.beginPath(); pen.moveTo(x, base); pen.quadraticCurveTo(x + tall * .06, base - tall * .4, x, top); pen.stroke();
      pen.fillStyle = "#239a4d";
      for (const side of [-1, 1]) {
        pen.beginPath(); pen.ellipse(x + side * tall * .12, base - tall * .25, tall * .12, tall * .05, side * -.6, 0, Math.PI * 2); pen.fill();
      }
      pen.fillStyle = op.color;
      for (let petal = 0; petal < 6; petal += 1) {
        const angle = petal * Math.PI / 3;
        pen.beginPath(); pen.arc(x + Math.cos(angle) * r, top + Math.sin(angle) * r, r * .72, 0, Math.PI * 2); pen.fill();
      }
      pen.fillStyle = op.heart; pen.beginPath(); pen.arc(x, top, r * .62, 0, Math.PI * 2); pen.fill();
    },
    weed(pen, op, w, h, short) {
      const x = op.x * w, base = op.base * h, tall = op.h * short;
      pen.lineWidth = Math.max(5, short * .024);
      pen.beginPath(); pen.moveTo(x, base);
      pen.bezierCurveTo(x - tall * .16, base - tall * .33, x + tall * .16, base - tall * .66, x, base - tall); pen.stroke();
    },
    path(pen, op, w, h, short) {
      const [x0, y0, x1, y1] = [op.from[0] * w, op.from[1] * h, op.to[0] * w, op.to[1] * h];
      const a = op.w0 * short / 2, b = op.w1 * short / 2, mid = (y0 + y1) / 2;
      pen.beginPath(); pen.moveTo(x0 - a, y0); pen.quadraticCurveTo(x0 + a, mid, x1 - b, y1);
      pen.lineTo(x1 + b, y1); pen.quadraticCurveTo(x0 + a * 4, mid, x0 + a, y0); pen.closePath(); pen.fill();
    },
    balloon(pen, op, w, h, short) {
      const x = op.x * w, y = op.y * h, r = op.r * short;
      pen.strokeStyle = "#9b623c"; pen.lineWidth = Math.max(2, short * .005);
      pen.beginPath(); pen.moveTo(x, y + r * 1.2); pen.quadraticCurveTo(x + r * .4, (y + op.base * h) / 2, x, op.base * h); pen.stroke();
      pen.beginPath(); pen.ellipse(x, y, r, r * 1.2, 0, 0, Math.PI * 2); pen.fill();
      pen.beginPath(); pen.moveTo(x, y + r * 1.1); pen.lineTo(x - r * .18, y + r * 1.42); pen.lineTo(x + r * .18, y + r * 1.42); pen.closePath(); pen.fill();
      pen.fillStyle = "rgba(255,255,255,.55)"; pen.beginPath(); pen.ellipse(x - r * .38, y - r * .45, r * .16, r * .3, .5, 0, Math.PI * 2); pen.fill();
    },
    flags(pen, op, w, h, short) {
      const drop = op.drop * h, count = Math.max(7, Math.round(w / (short * .12)));
      const at = (t) => ({ x: (op.from[0] + (op.to[0] - op.from[0]) * t) * w, y: op.from[1] * h + drop * 4 * t * (1 - t) });
      const side = short * .075;
      for (let index = 0; index < count; index += 1) {
        const spot = at((index + .5) / count);
        pen.fillStyle = op.colours[index % op.colours.length];
        const before = at(index / count), after = at((index + 1) / count);
        pen.save(); pen.translate(spot.x, spot.y); pen.rotate(Math.atan2(after.y - before.y, after.x - before.x));
        pen.beginPath(); pen.moveTo(-side / 2, 0); pen.lineTo(side / 2, 0); pen.lineTo(0, side * 1.15); pen.closePath(); pen.fill();
        pen.restore();
      }
      pen.strokeStyle = "#9b623c"; pen.lineWidth = Math.max(3, short * .008); pen.beginPath();
      for (let step = 0; step <= 30; step += 1) { const spot = at(step / 30); pen.lineTo(spot.x, spot.y); }
      pen.stroke();
    },
    // A checked cloth lying on the grass: narrower and tighter at the far edge.
    blanket(pen, op, w, h, short) {
      const y0 = op.y0 * h, y1 = op.y1 * h, x = op.x * w, rows = 5, columns = 8;
      const reach = Math.min(w * .62, short * 1.05);
      const half = (t) => reach / 2 * (op.w0 + (op.w1 - op.w0) * t);
      const depth = (row) => { const t = row / rows; return t * (.72 + .28 * t); };
      for (let row = 0; row < rows; row += 1) {
        const a = depth(row), b = depth(row + 1);
        for (let column = 0; column < columns; column += 1) {
          pen.fillStyle = op.colours[(row + column) % 2];
          const u0 = column / columns * 2 - 1, u1 = (column + 1) / columns * 2 - 1;
          pen.beginPath();
          pen.moveTo(x + u0 * half(a), y0 + (y1 - y0) * a); pen.lineTo(x + u1 * half(a), y0 + (y1 - y0) * a);
          pen.lineTo(x + u1 * half(b), y0 + (y1 - y0) * b); pen.lineTo(x + u0 * half(b), y0 + (y1 - y0) * b);
          pen.closePath(); pen.fill();
        }
      }
    }
  };

  // Draw the recipe at the child's page shape, as a page looks: the paper, the
  // ink multiplied over it, the stickers on top.
  async function renderPip(recipe, width, height) {
    const short = Math.min(width, height);
    const sheet = () => {
      const canvas = document.createElement("canvas");
      canvas.width = width; canvas.height = height;
      return canvas;
    };
    const ink = sheet(), top = sheet(), picture = sheet();
    const pen = ink.getContext("2d");
    pen.fillStyle = "#fff"; pen.fillRect(0, 0, width, height);
    const rand = seeded(1234 + recipe.ops.length * 7);
    for (const op of recipe.ops) {
      if (op.op === "magic") {
        const brush = window.cgMagicBrushKit.brushes.find((entry) => entry.id === op.brush);
        if (brush) magicWalk(pen, brush, { x: op.from[0] * width, y: op.from[1] * height }, { x: op.to[0] * width, y: op.to[1] * height }, op.color, rand);
      } else if (op.op === "stamp") {
        const source = await loadStamp(stickerArt(op.pack + "/" + op.value));
        if (!source) continue;
        const w = .2 * op.scale * short;
        const h = w * source.naturalHeight / source.naturalWidth;
        // Whole on the page, the way layoutSticker keeps a child's.
        const x = Math.min(width - w / 2, Math.max(w / 2, op.x * width));
        const middle = op.base === undefined ? op.y * height : op.base * height - h / 2;
        const y = Math.min(height - h / 2, Math.max(h / 2, middle));
        const stamp = top.getContext("2d");
        stamp.save();
        stamp.translate(x, y);
        stamp.rotate((op.rot || 0) * Math.PI / 180);
        if (op.flip) stamp.scale(-1, 1);
        stamp.drawImage(source, -w / 2, -h / 2, w, h);
        stamp.restore();
      } else if (INK[op.op]) {
        pen.save();
        pen.fillStyle = pen.strokeStyle = op.color || "#000";
        pen.lineCap = "round"; pen.lineJoin = "round";
        INK[op.op](pen, op, width, height, short);
        pen.restore();
      }
    }
    const composed = picture.getContext("2d");
    kit().paintPaper(composed, recipe.paper, width, height);
    const paper = await kit().paperImage(recipe.paper);
    if (paper) {
      const scale = Math.max(width / paper.naturalWidth, height / paper.naturalHeight);
      composed.drawImage(paper, (width - paper.naturalWidth * scale) / 2, (height - paper.naturalHeight * scale) / 2, paper.naturalWidth * scale, paper.naturalHeight * scale);
    }
    if (recipe.paper !== "white") composed.globalCompositeOperation = "multiply";
    composed.drawImage(ink, 0, 0);
    composed.globalCompositeOperation = "source-over";
    composed.drawImage(top, 0, 0);
    return picture;
  }

  // ---- What the picture could look like --------------------------------------

  // The card for a theme is that theme made: its own scene with its own
  // friends and things, each at its first spot. The painted covers it
  // replaces showed a moon for the rocket and a rainbow for the castle, so
  // nobody could tell what the picture was going to be (owner, 2026-12-29).
  const examples = new Map();
  function example(item) {
    if (!examples.has(item.id)) {
      const ops = [...rules.backdropOps(item)];
      for (const choice of [...item.extras, ...item.friends]) {
        const [pack, value] = choice.card.split("/");
        ops.push({ op: "stamp", pack, value, ...choice.spots[0] });
      }
      examples.set(item.id, renderPip({ paper: "white", ops }, 720, 720).then((canvas) => canvas.toDataURL("image/png")).catch(() => { examples.delete(item.id); return ""; }));
    }
    return examples.get(item.id);
  }
  function exampleImage(item, className) {
    const picture = make("img", className);
    picture.alt = "";
    example(item).then((src) => { if (src) picture.src = src; });
    return picture;
  }

  // ---- The reveal and the prizes (the Salon's, picture for picture) --------

  function contender(name, pictureCanvas, isPip) {
    const panel = make("div", "blank-show-contender");
    const title = make("h2", "blank-show-contender-name", name);
    if (isPip) title.prepend(image(art("rival-pip.webp"), "blank-show-pip-face"));
    const shot = make("img", "blank-show-picture");
    shot.src = pictureCanvas.toDataURL("image/png");
    shot.alt = isPip ? "Pip's picture" : "Your picture";
    const stand = make("div", "blank-show-prize-stand");
    stand.append(trophy(theme, true), make("strong", "", isPip ? "Pip's trophy" : "Your trophy"));
    panel.append(title, shot, stand);
    return panel;
  }

  async function reveal() {
    if (screen !== "design" || !theme || revealing) return;
    revealing = true;
    try {
      const childCanvas = await kit().compose();
      // Saved to My Art by itself, once per changed version (showKept): the
      // album shows its own toast.
      if (!kit().kept()) {
        try { await kit().saveToArt({ mode: "blank", title: theme.name }); } catch (_) { /* the show goes on */ }
      }
      const pip = await renderPip(rules.pipRecipe(theme), childCanvas.width, childCanvas.height);
      changeScreen("reveal");
      const { body, heading } = stagePage(theme.name, () => design(theme), "My picture");
      const hands = make("div", "blank-show-contenders");
      hands.append(contender("Your picture", childCanvas, false), contender("Pip's picture", pip, true));
      const footer = make("div", "blank-show-reveal-footer");
      body.append(hands, footer);
      const curtain = button("Tap to peek", null, "blank-show-curtain");
      hands.lastElementChild.append(curtain);
      curtain.focus({ preventScroll: true });
      pop(440, .12);
      speak("show.curtain");
      let finished = false;
      const finishReveal = () => {
        if (screen !== "reveal" || finished) return;
        finished = true;
        window.clearTimeout(revealTimer);
        screen = "result";
        shown = theme.id;
        rewards.award(theme.id);      // every picture shown earns the trophy
        if (reducedMotion.matches) curtain.remove();
        else {
          curtain.disabled = true;
          curtain.setAttribute("aria-hidden", "true");
          curtain.classList.add("opening");
          curtain.addEventListener("animationend", () => curtain.remove(), { once: true });
        }
        heading.focus({ preventScroll: true });
        footer.append(
          luma(rules.LINES.twoPictures, () => speak("show.result")),
          clap(),
          actions(
            button("Draw more", () => design(theme)),
            button("New picture", picker, "blank-show-button primary"),
            button("My trophies", showShelf)
          )
        );
        pop(660, .12);
        speak("show.result");
      };
      curtain.addEventListener("click", finishReveal);
      revealTimer = window.setTimeout(finishReveal, CURTAIN_MS);
    } finally {
      revealing = false;
    }
  }


  // ---- The one door in ------------------------------------------------------

  // The stage and the friends are fetched when Blank Page opens, so the first
  // screen is never bare while they load.
  new MutationObserver((_, watcher) => {
    if (blankScreen.hidden) return;
    watcher.disconnect();
    const wide = window.matchMedia && window.matchMedia("(orientation: landscape)").matches;
    for (const name of [wide ? "stage-landscape.webp" : "stage-portrait.webp", "judge-luma.webp", "rival-pip.webp"]) new Image().src = art(name);
    for (const item of themes) example(item);
  }).observe(blankScreen, { attributes: true, attributeFilter: ["hidden"] });

  entryButton.addEventListener("click", () => {
    pop(520, .04);
    picker();
  });
  if (simpleButton) simpleButton.addEventListener("click", simpleButtons);
})();
