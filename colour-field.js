/* Hue-by-shade colour field for input[type=color][data-colour-field].
   The native input stays in the page and remains the value holder.
   Touch: the field uses touch-action:pinch-zoom, never none, and this file
   adds no document gesture handler (INTERACTION-DIRECTION.md). */
(function () {
  "use strict";

  var NEUTRAL_NAMES = ["White", "Light grey", "Grey", "Medium grey", "Dark grey", "Very dark grey", "Black"];
  var NEUTRALS = buildNeutrals();

  var backdrop = null;
  var dialog = null;
  var canvas = null;
  var ring = null;
  var preview = null;
  var neutralButtons = [];
  var activeInput = null;
  var dragId = null;

  function buildNeutrals() {
    var colours = [];
    var index;
    // Seven steps from white to black. The hit area is 64px tall; the width shares the row.
    for (index = 0; index < 7; index += 1) {
      var level = Math.round(255 * (6 - index) / 6);
      var byte = level.toString(16);
      if (byte.length < 2) byte = "0" + byte;
      colours.push("#" + byte + byte + byte);
    }
    return colours;
  }

  function ensureStyle() {
    if (document.getElementById("colour-field-style")) return;
    var style = document.createElement("style");
    style.id = "colour-field-style";
    style.textContent = [
      "input.cf-native[type='color']{position:absolute;width:1px;height:1px;padding:0;margin:0;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);border:0;opacity:0;pointer-events:none;-webkit-appearance:none;appearance:none}",
      "button.cf-swatch{width:64px;height:64px;min-width:64px;min-height:64px;padding:0;border:3px solid #fff;border-radius:16px;box-shadow:0 0 0 2px rgba(52,39,90,.35);flex:0 0 auto;touch-action:manipulation;box-sizing:border-box}",
      "button.cf-swatch:active,.cf-dialog button:active{transform:none}",
      ".gradient-options{flex-wrap:wrap;max-width:100%}",
      "label.custom-colour{display:flex;flex-flow:row wrap;align-items:center;justify-content:center;gap:6px;width:auto;max-width:100%;height:auto;min-height:64px;box-sizing:border-box}",
      ".cf-backdrop{position:fixed;inset:0;z-index:4000;background:rgba(36,20,40,.46);touch-action:manipulation}",
      ".cf-backdrop[hidden],.cf-ring[hidden]{display:none !important}",
      ".cf-dialog{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);box-sizing:border-box;width:min(452px,calc(100vw - 32px));max-height:calc(100vh - 32px);max-height:calc(100dvh - 32px);overflow:auto;padding:12px 16px 16px;border:0;border-radius:28px;background:#fffaf2;color:#34275a;box-shadow:0 18px 50px rgba(40,20,48,.35);font-family:\"Avenir Next\",Avenir,\"Trebuchet MS\",sans-serif;touch-action:manipulation;user-select:none}",
      ".cf-top{display:flex;justify-content:flex-end;margin:0 0 8px}",
      ".cf-close{width:64px;height:64px;min-width:64px;min-height:64px;padding:0;border:0;border-radius:18px;background:#fff;color:#34275a;box-shadow:0 0 0 2px rgba(52,39,90,.18);display:grid;place-items:center;touch-action:manipulation}",
      ".cf-close svg{width:32px;height:32px;display:block}",
      ".cf-field-wrap{position:relative;width:100%;max-width:420px;margin:0 auto}",
      ".cf-dialog canvas.cf-field{position:relative;inset:auto;margin:0}",
      ".cf-field{display:block;width:100%;height:min(280px,calc(100vh - 320px));height:min(280px,calc(100dvh - 320px));min-height:140px;border:0;border-radius:18px;box-shadow:inset 0 0 0 1px rgba(36,20,40,.2);touch-action:pinch-zoom}",
      ".cf-ring{position:absolute;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #241428;pointer-events:none;box-sizing:border-box}",
      ".cf-neutrals{display:flex;gap:4px;margin-top:8px}",
      ".cf-neutral{flex:1 1 0;height:64px;min-width:0;padding:0;border:0;border-radius:12px;box-shadow:inset 0 0 0 1px rgba(36,20,40,.35);touch-action:manipulation}",
      ".cf-neutral.is-chosen{box-shadow:0 0 0 3px #fff,0 0 0 5px #241428}",
      ".cf-bar{display:flex;align-items:center;gap:12px;margin-top:12px}",
      ".cf-preview{width:72px;height:72px;flex:0 0 auto;border-radius:50%;box-shadow:inset 0 0 0 3px #fff,0 0 0 2px rgba(36,20,40,.45)}",
      ".cf-done{flex:1 1 auto;height:64px;min-height:64px;border:0;border-radius:18px;background:#ffe56a;color:#3a2a10;font-weight:800;font-size:22px;touch-action:manipulation}"
    ].join("");
    (document.head || document.documentElement).appendChild(style);
  }

  function crossIcon() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M6 6l12 12M18 6L6 18");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2.6");
    path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path);
    return svg;
  }

  function ensureDialog() {
    if (backdrop) return;
    backdrop = document.createElement("div");
    backdrop.className = "cf-backdrop";
    backdrop.hidden = true;

    dialog = document.createElement("div");
    dialog.className = "cf-dialog";
    dialog.id = "colour-field-dialog";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-label", "Choose a colour");
    dialog.tabIndex = -1;

    var top = document.createElement("div");
    top.className = "cf-top";
    var close = document.createElement("button");
    close.type = "button";
    close.className = "cf-close";
    close.setAttribute("aria-label", "Close");
    close.appendChild(crossIcon());
    close.addEventListener("click", closeDialog);
    top.appendChild(close);

    var wrap = document.createElement("div");
    wrap.className = "cf-field-wrap";
    canvas = document.createElement("canvas");
    canvas.className = "cf-field";
    canvas.setAttribute("aria-label", "Colour field. Left to right is the hue. Top is bright and bottom is black.");
    ring = document.createElement("div");
    ring.className = "cf-ring";
    ring.hidden = true;
    ring.setAttribute("aria-hidden", "true");
    wrap.appendChild(canvas);
    wrap.appendChild(ring);

    var strip = document.createElement("div");
    strip.className = "cf-neutrals";
    strip.setAttribute("role", "group");
    strip.setAttribute("aria-label", "White to black");
    var index;
    for (index = 0; index < NEUTRALS.length; index += 1) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "cf-neutral";
      chip.style.backgroundColor = NEUTRALS[index];
      chip.setAttribute("aria-label", NEUTRAL_NAMES[index]);
      chip.setAttribute("aria-pressed", "false");
      chip.addEventListener("click", neutralClick(index));
      neutralButtons.push(chip);
      strip.appendChild(chip);
    }

    var bar = document.createElement("div");
    bar.className = "cf-bar";
    preview = document.createElement("div");
    preview.className = "cf-preview";
    preview.setAttribute("aria-hidden", "true");
    var done = document.createElement("button");
    done.type = "button";
    done.className = "cf-done";
    done.textContent = "Done";
    done.addEventListener("click", closeDialog);
    bar.appendChild(preview);
    bar.appendChild(done);

    dialog.appendChild(top);
    dialog.appendChild(wrap);
    dialog.appendChild(strip);
    dialog.appendChild(bar);
    backdrop.appendChild(dialog);
    document.body.appendChild(backdrop);

    backdrop.addEventListener("pointerdown", function (event) {
      if (event.target === backdrop) closeDialog();
    });
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("resize", onResize);
  }

  function neutralClick(index) {
    return function () {
      chooseNeutral(index);
    };
  }

  function normalizeHex(value) {
    var raw = String(value || "").trim().toLowerCase();
    if (raw.charAt(0) === "#") raw = raw.slice(1);
    if (/^[0-9a-f]{3}$/.test(raw)) {
      raw = raw.charAt(0) + raw.charAt(0) + raw.charAt(1) + raw.charAt(1) + raw.charAt(2) + raw.charAt(2);
    }
    if (!/^[0-9a-f]{6}$/.test(raw)) return "#000000";
    return "#" + raw;
  }

  function hexToRgb(hex) {
    var raw = normalizeHex(hex).slice(1);
    var number = parseInt(raw, 16);
    return {
      r: (number >> 16) & 255,
      g: (number >> 8) & 255,
      b: number & 255
    };
  }

  function rgbToHex(r, g, b) {
    function byte(channel) {
      var clamped = Math.max(0, Math.min(255, Math.round(channel)));
      var text = clamped.toString(16);
      return text.length < 2 ? "0" + text : text;
    }
    return "#" + byte(r) + byte(g) + byte(b);
  }

  function rgbToHsv(r, g, b) {
    var red = r / 255;
    var green = g / 255;
    var blue = b / 255;
    var max = Math.max(red, green, blue);
    var min = Math.min(red, green, blue);
    var delta = max - min;
    var hue = 0;
    if (delta !== 0) {
      if (max === red) hue = ((green - blue) / delta) % 6;
      else if (max === green) hue = (blue - red) / delta + 2;
      else hue = (red - green) / delta + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }
    return {
      h: hue,
      s: max === 0 ? 0 : delta / max,
      v: max
    };
  }

  function hsvToRgb(h, s, v) {
    var hue = ((h % 360) + 360) % 360;
    var chroma = v * s;
    var hp = hue / 60;
    var x = chroma * (1 - Math.abs(hp % 2 - 1));
    var match = v - chroma;
    var red = 0;
    var green = 0;
    var blue = 0;
    if (hp < 1) {
      red = chroma;
      green = x;
    } else if (hp < 2) {
      red = x;
      green = chroma;
    } else if (hp < 3) {
      green = chroma;
      blue = x;
    } else if (hp < 4) {
      green = x;
      blue = chroma;
    } else if (hp < 5) {
      red = x;
      blue = chroma;
    } else {
      red = chroma;
      blue = x;
    }
    return {
      r: Math.round((red + match) * 255),
      g: Math.round((green + match) * 255),
      b: Math.round((blue + match) * 255)
    };
  }

  function drawField() {
    var context = canvas.getContext("2d");
    var width = canvas.width;
    var height = canvas.height;
    var hue = context.createLinearGradient(0, 0, width, 0);
    var step;
    for (step = 0; step <= 360; step += 15) {
      var rgb = hsvToRgb(step === 360 ? 0 : step, 1, 1);
      hue.addColorStop(step / 360, rgbToHex(rgb.r, rgb.g, rgb.b));
    }
    context.fillStyle = hue;
    context.fillRect(0, 0, width, height);
    var shade = context.createLinearGradient(0, 0, 0, height);
    shade.addColorStop(0, "rgba(0,0,0,0)");
    shade.addColorStop(1, "rgba(0,0,0,1)");
    context.fillStyle = shade;
    context.fillRect(0, 0, width, height);
  }

  function sizeCanvas() {
    var rect = canvas.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    drawField();
  }

  function paintSwatch(input) {
    var swatch = input.nextElementSibling;
    if (!swatch || !swatch.classList.contains("cf-swatch")) return;
    swatch.style.backgroundColor = normalizeHex(input.value);
  }

  function commit(hex, phase) {
    if (!activeInput) return;
    var next = normalizeHex(hex);
    activeInput.value = next;
    paintSwatch(activeInput);
    preview.style.backgroundColor = next;
    activeInput.dispatchEvent(new Event(phase, { bubbles: true }));
  }

  function highlightNeutral(index) {
    var i;
    for (i = 0; i < neutralButtons.length; i += 1) {
      var chosen = i === index;
      neutralButtons[i].classList.toggle("is-chosen", chosen);
      neutralButtons[i].setAttribute("aria-pressed", chosen ? "true" : "false");
    }
  }

  function placeRing(x, y) {
    ring.style.left = x + "px";
    ring.style.top = y + "px";
    ring.hidden = false;
  }

  function isNeutral(hex) {
    var rgb = hexToRgb(hex);
    return rgbToHsv(rgb.r, rgb.g, rgb.b).s < 0.1;
  }

  function neutralIndex(hex) {
    var rgb = hexToRgb(hex);
    var level = Math.round((rgb.r + rgb.g + rgb.b) / 3);
    var index = Math.round((255 - level) * 6 / 255);
    if (index < 0) return 0;
    if (index > 6) return 6;
    return index;
  }

  function placeFromValue(value) {
    var hex = normalizeHex(value);
    preview.style.backgroundColor = hex;
    if (isNeutral(hex)) {
      ring.hidden = true;
      highlightNeutral(neutralIndex(hex));
      return;
    }
    highlightNeutral(-1);
    var rgb = hexToRgb(hex);
    var hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
    var rect = canvas.getBoundingClientRect();
    placeRing((hsv.h / 360) * rect.width, (1 - hsv.v) * rect.height);
  }

  function colourAt(x, y, width, height) {
    var hue = width <= 0 ? 0 : (x / width) * 360;
    if (hue >= 360) hue = 0;
    var value = height <= 0 ? 1 : 1 - (y / height);
    if (value < 0) value = 0;
    if (value > 1) value = 1;
    var rgb = hsvToRgb(hue, 1, value);
    return rgbToHex(rgb.r, rgb.g, rgb.b);
  }

  function pointFromEvent(event) {
    var rect = canvas.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    if (x < 0) x = 0;
    if (y < 0) y = 0;
    if (x > rect.width) x = rect.width;
    if (y > rect.height) y = rect.height;
    return { x: x, y: y, width: rect.width, height: rect.height };
  }

  function applyPoint(event, phase) {
    var point = pointFromEvent(event);
    highlightNeutral(-1);
    placeRing(point.x, point.y);
    commit(colourAt(point.x, point.y, point.width, point.height), phase);
  }

  function onPointerDown(event) {
    if (event.button !== undefined && event.button !== 0) return;
    dragId = event.pointerId;
    canvas.setPointerCapture(event.pointerId);
    applyPoint(event, "input");
  }

  function onPointerMove(event) {
    if (event.pointerId !== dragId) return;
    applyPoint(event, "input");
  }

  function onPointerUp(event) {
    if (event.pointerId !== dragId) return;
    if (event.type !== "pointercancel") {
      var point = pointFromEvent(event);
      highlightNeutral(-1);
      placeRing(point.x, point.y);
      var hex = colourAt(point.x, point.y, point.width, point.height);
      commit(hex, "input");
      commit(hex, "change");
    } else if (activeInput) {
      activeInput.dispatchEvent(new Event("change", { bubbles: true }));
    }
    dragId = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  }

  function chooseNeutral(index) {
    ring.hidden = true;
    highlightNeutral(index);
    commit(NEUTRALS[index], "input");
    commit(NEUTRALS[index], "change");
  }

  function onKey(event) {
    if (event.key === "Escape" || event.key === "Esc") closeDialog();
  }

  function onResize() {
    if (!backdrop || backdrop.hidden || !activeInput) return;
    sizeCanvas();
    placeFromValue(activeInput.value);
  }

  function closeDialog() {
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    dragId = null;
    document.removeEventListener("keydown", onKey);
    var input = activeInput;
    activeInput = null;
    if (!input) return;
    var swatch = input.nextElementSibling;
    if (swatch && swatch.classList.contains("cf-swatch")) swatch.focus();
  }

  function openPicker(input) {
    ensureDialog();
    if (!backdrop.hidden && activeInput === input) return;
    var wasClosed = backdrop.hidden;
    activeInput = input;
    backdrop.hidden = false;
    sizeCanvas();
    paintSwatch(input);
    placeFromValue(input.value);
    if (wasClosed) document.addEventListener("keydown", onKey);
    dialog.focus();
  }

  function upgradeInput(input) {
    if (input.getAttribute("data-colour-field-ready") === "yes") return;
    input.setAttribute("data-colour-field-ready", "yes");
    input.classList.add("cf-native");
    input.tabIndex = -1;
    input.setAttribute("aria-hidden", "true");

    var button = document.createElement("button");
    button.type = "button";
    button.className = "cf-swatch";
    button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-controls", "colour-field-dialog");
    button.setAttribute("aria-label", input.getAttribute("aria-label") || "Choose a colour");
    button.style.backgroundColor = normalizeHex(input.value);
    button.addEventListener("click", function () {
      openPicker(input);
    });
    input.insertAdjacentElement("afterend", button);
    input.addEventListener("click", function (event) {
      event.preventDefault();
      if (!backdrop || backdrop.hidden) openPicker(input);
    });
    input.addEventListener("input", function () { paintSwatch(input); });
    input.addEventListener("change", function () { paintSwatch(input); });
  }

  function upgrade(root) {
    ensureStyle();
    var scope = root && root.nodeType === 1 ? root : document;
    var list = [];
    if (scope.matches && scope.matches("input[type='color'][data-colour-field]")) list.push(scope);
    if (scope.querySelectorAll) {
      var found = scope.querySelectorAll("input[type='color'][data-colour-field]");
      var index;
      for (index = 0; index < found.length; index += 1) list.push(found[index]);
    }
    for (index = 0; index < list.length; index += 1) upgradeInput(list[index]);
  }

  // open(input): show the field for any colour input, upgraded or not. A palette
  // that draws its own "your colour" button keeps a plain hidden input and calls this.
  function open(input) {
    ensureStyle();
    if (input) openPicker(input);
  }

  window.ColourField = { upgrade: upgrade, open: open };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { upgrade(document); });
  else upgrade(document);
})();
