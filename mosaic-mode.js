"use strict";

// Mosaic — card 3 of the Color Garden hub (owner decision, 2026-09-15):
// "pictures divided into many distinct enclosed shapes, like stained glass.
// No numbers." The spec is deliberate that Mosaic is a top-level card and not
// a content group inside a fill tool: to a child, "fill the shapes however
// you like" is a different activity from Coloring's brush, and from card 4's
// numbered regions. Tap-to-fill stays the *interaction*; it is not a
// destination of its own.
//
// That is why this file is only a doorway. The fill itself, the palette, the
// paper, undo, clear, the celebration and the saving are app.js's coloring
// machinery — a mosaic sheet enters through openPage with kind "mosaic" and
// takes the coloring screen's fill path exactly as a coloring page does. If a
// second flood fill ever grows here, that is the bug.
(() => {
  const screen = document.querySelector("#mosaicGalleryScreen");
  if (!screen) return;

  // Same entry shape as app.js's PAGES. `folder` points the page loader at
  // the mosaic art; `kind` is the branch openPage reads. There is no
  // `background` on purpose — the board keeps the coloring screen's own calm
  // gradient — and no references exist for these sheets, so there is no peek.
  //
  // Groups (owner, 2026-12-12: "make them into groups of pic"). The gallery
  // shows one group at a time behind a row of picture tabs, so 37 sheets do
  // not become one long scroll. Each tab's icon is its first sheet, because a
  // four-year-old reads the picture, not the word.
  const MOSAIC_GROUPS = [
    { id: "princess", label: "Princess & Fairies", card: "#ffe3f1", pages: [
      { id: "princess-crown", kind: "mosaic", folder: "mosaic", file: "princess-crown.webp", voice: "the princess crown", card: "#ffe3f1" },
      { id: "princess-gown", kind: "mosaic", folder: "mosaic", file: "princess-gown.webp", voice: "the princess", card: "#ffe6f4" },
      { id: "princess-fairy", kind: "mosaic", folder: "mosaic", file: "princess-fairy.webp", voice: "the fairy", card: "#f1e4ff" },
      { id: "princess-unicorn", kind: "mosaic", folder: "mosaic", file: "princess-unicorn.webp", voice: "the unicorn", card: "#e9e3ff" },
      { id: "princess-castle", kind: "mosaic", folder: "mosaic", file: "princess-castle.webp", voice: "the castle", card: "#e0ecff" }
    ] },
    { id: "sea", label: "Under the Sea", card: "#d9f2f7", pages: [
      { id: "princess-mermaid", kind: "mosaic", folder: "mosaic", file: "princess-mermaid.webp", voice: "the mermaid", card: "#d9f2f7" },
      { id: "mermaid-friend", kind: "mosaic", folder: "mosaic", file: "mermaid-friend.webp", voice: "the mermaid", card: "#dcecfb" },
      { id: "sea-turtle", kind: "mosaic", folder: "mosaic", file: "sea-turtle.webp", voice: "the sea turtle", card: "#cff3d3" },
      { id: "sea-fish", kind: "mosaic", folder: "mosaic", file: "sea-fish.webp", voice: "the fish", card: "#d4f0ff" },
      { id: "sea-octopus", kind: "mosaic", folder: "mosaic", file: "sea-octopus.webp", voice: "the octopus", card: "#ffe1ea" },
      { id: "princess-seashells", kind: "mosaic", folder: "mosaic", file: "princess-seashells.webp", voice: "the seashells", card: "#ffeede" }
    ] },
    { id: "animals", label: "Animals & Garden", card: "#e2f5d8", pages: [
      { id: "animal-kitten", kind: "mosaic", folder: "mosaic", file: "animal-kitten.webp", voice: "the kitten", card: "#ffeedd" },
      { id: "animal-puppy", kind: "mosaic", folder: "mosaic", file: "animal-puppy.webp", voice: "the puppy", card: "#fff3cf" },
      { id: "animal-bunny", kind: "mosaic", folder: "mosaic", file: "animal-bunny.webp", voice: "the bunny", card: "#e2f5d8" },
      { id: "animal-butterfly", kind: "mosaic", folder: "mosaic", file: "animal-butterfly.webp", voice: "the butterfly", card: "#f3e0ff" },
      { id: "smiling-sunflower", kind: "mosaic", folder: "mosaic", file: "smiling-sunflower.webp", voice: "the smiling sunflower", card: "#fff8c9" }
    ] },
    { id: "space", label: "Space", card: "#d7e8ff", pages: [
      { id: "happy-rocket", kind: "mosaic", folder: "mosaic", file: "happy-rocket.webp", voice: "the happy rocket", card: "#cfe3ff" },
      { id: "space-planet", kind: "mosaic", folder: "mosaic", file: "space-planet.webp", voice: "the planet", card: "#d7e8ff" },
      { id: "space-rocket", kind: "mosaic", folder: "mosaic", file: "space-rocket.webp", voice: "the rocket", card: "#cfe0ff" },
      { id: "space-astronaut", kind: "mosaic", folder: "mosaic", file: "space-astronaut.webp", voice: "the astronaut", card: "#e3e9ff" },
      { id: "space-moon", kind: "mosaic", folder: "mosaic", file: "space-moon.webp", voice: "the sleepy moon", card: "#e6e2ff" }
    ] },
    { id: "sweets", label: "Sweet Treats", card: "#ffe9f0", pages: [
      { id: "sweet-ice-cream", kind: "mosaic", folder: "mosaic", file: "sweet-ice-cream.webp", voice: "the ice cream", card: "#ffe9f0" },
      { id: "sweet-cake", kind: "mosaic", folder: "mosaic", file: "sweet-cake.webp", voice: "the cake", card: "#fff1d9" },
      { id: "sweet-cupcake", kind: "mosaic", folder: "mosaic", file: "sweet-cupcake.webp", voice: "the cupcake", card: "#ffe6ec" },
      { id: "sweet-donut", kind: "mosaic", folder: "mosaic", file: "sweet-donut.webp", voice: "the donut", card: "#ffe4d6" },
      { id: "sweet-lollipop", kind: "mosaic", folder: "mosaic", file: "sweet-lollipop.webp", voice: "the lollipop", card: "#ffdff0" }
    ] },
    { id: "patterns", label: "Patterns", card: "#e2d9ff", pages: [
      { id: "abstract-bands", kind: "mosaic", folder: "mosaic", file: "abstract-bands.webp", voice: "the rainbow bands", card: "#ffd9e3" },
      { id: "abstract-centerstone", kind: "mosaic", folder: "mosaic", file: "abstract-centerstone.webp", voice: "the magic gem", card: "#e2d9ff" },
      { id: "abstract-crazy-paving", kind: "mosaic", folder: "mosaic", file: "abstract-crazy-paving.webp", voice: "the puzzle stones", card: "#ffe6c9" },
      { id: "abstract-pebbles", kind: "mosaic", folder: "mosaic", file: "abstract-pebbles.webp", voice: "the pebbles", card: "#d9efe4" },
      { id: "abstract-rings", kind: "mosaic", folder: "mosaic", file: "abstract-rings.webp", voice: "the rainbow rings", card: "#d9ecff" },
      { id: "abstract-shards", kind: "mosaic", folder: "mosaic", file: "abstract-shards.webp", voice: "the crystal pieces", card: "#f3e0ff" },
      { id: "abstract-fine-100", kind: "mosaic", folder: "mosaic", file: "abstract-fine-100.webp", voice: "Little Pieces", card: "#e7f0e2" },
      { id: "abstract-fine-130", kind: "mosaic", folder: "mosaic", file: "abstract-fine-130.webp", voice: "More Pieces", card: "#e2eef0" },
      { id: "abstract-fine-160", kind: "mosaic", folder: "mosaic", file: "abstract-fine-160.webp", voice: "Tiny Pieces", card: "#eee6f5" },
      { id: "abstract-fine-180", kind: "mosaic", folder: "mosaic", file: "abstract-fine-180.webp", voice: "Super Tiny Pieces", card: "#f5ebe0" },
      { id: "abstract-fine-200", kind: "mosaic", folder: "mosaic", file: "abstract-fine-200.webp", voice: "Mosaic Challenge", card: "#e9e4f5" }
    ] }
  ];

  // app.js's helpers are global function declarations; resolve them through
  // window so this IIFE's own names cannot shadow them mid-initialisation.
  const speak = typeof window.speak === "function" ? window.speak : () => {};
  const speakLabel = window.speakLabel || (() => false);
  const pop = typeof window.tinyPop === "function" ? window.tinyPop : () => {};
  const stopMusic = typeof window.stopMenuMusic === "function" ? window.stopMenuMusic : () => {};
  const openPage = typeof window.openPage === "function" ? window.openPage : null;
  const showModeMenu = typeof window.showModeMenu === "function" ? window.showModeMenu : null;

  const gallery = document.querySelector("#mosaicGallery");
  const tabs = document.querySelector("#mosaicGroups");

  // The cards are the coloring gallery's own: same page-card, same line-art
  // preview, same "Color the..." label. Choosing a mosaic is choosing a
  // sheet, the way Coloring lets a child choose one.
  function showGroup(group) {
    const fragment = document.createDocumentFragment();
    group.pages.forEach((page) => {
      const button = document.createElement("button");
      button.className = "page-card";
      button.type = "button";
      button.setAttribute("aria-label", `Color ${page.voice}`);
      button.style.setProperty("--card-color", page.card);

      const image = document.createElement("img");
      image.src = `./assets/mosaic/${page.file}`;
      image.alt = "";
      image.draggable = false;
      button.appendChild(image);
      button.addEventListener("click", () => {
        if (!openPage) return;
        screen.hidden = true;
        openPage(page);
      });
      fragment.appendChild(button);
    });
    gallery.replaceChildren();
    gallery.appendChild(fragment);
    gallery.setAttribute("aria-label", `${group.label} pictures to color`);
    tabButtons.forEach(({ button, group: tabGroup }) => {
      const on = tabGroup === group;
      button.classList.toggle("is-selected", on);
      button.setAttribute("aria-selected", on ? "true" : "false");
    });
    currentGroup = group;
  }

  // One tab per group: the group's first sheet as its picture, its name under
  // it. The choice holds for this visit, so coming back from a finished sheet
  // lands on the same group the child was in.
  const tabButtons = [];
  let currentGroup = MOSAIC_GROUPS[0];
  function buildTabs() {
    if (!tabs) return;
    const fragment = document.createDocumentFragment();
    MOSAIC_GROUPS.forEach((group) => {
      const button = document.createElement("button");
      button.className = "mosaic-group-tab";
      button.type = "button";
      button.setAttribute("role", "tab");
      button.dataset.group = group.id;
      button.style.setProperty("--card-color", group.card);

      const image = document.createElement("img");
      image.src = `./assets/mosaic/${group.pages[0].file}`;
      image.alt = "";
      image.draggable = false;
      button.appendChild(image);

      const name = document.createElement("span");
      name.textContent = group.label;
      button.appendChild(name);

      button.addEventListener("click", () => {
        speakLabel(group.label);
        if (group === currentGroup) return;
        pop(600, 0.05);
        showGroup(group);
      });
      tabButtons.push({ button, group });
      fragment.appendChild(button);
    });
    tabs.appendChild(fragment);
  }

  // The gallery cards are built on the first visit, not at start-up (2026-12-03), so
  // opening the app no longer fetches every mosaic sheet first.
  let built = false;
  function showMosaicGallery(label) {
    if (!built) { built = true; buildTabs(); showGroup(currentGroup); }
    stopMusic();
    document.querySelector("#modeMenuScreen").hidden = true;
    screen.hidden = false;
    document.body.style.background = "#6fa4dc";
    if (!speakLabel(label)) speak("mosaic.gallery");
  }

  function backToMenu() {
    screen.hidden = true;
    // app.js's showModeMenu hides the coloring gallery, brings the menu back
    // and speaks the three-card line; this screen is hidden on the line above
    // because that function does not know it exists.
    if (showModeMenu) showModeMenu();
  }

  document.querySelector("#mosaicGalleryBack").addEventListener("click", backToMenu);
  document.querySelector("#mosaicGalleryVoice").addEventListener("click", () =>
    speak("mosaic.directions")
  );

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !screen.hidden) backToMenu();
  });

  // app.js's goHome comes back to the first door; the mode menu's Mosaic card
  // calls the second — the same pair of doors pixel-mode.js publishes, for the
  // same reason: this file loads after the one that owns the menu.
  window.showMosaicGallery = showMosaicGallery;
  // For the check tools: the sheets, in gallery order, without a DOM.
  window.mosaicGroups = MOSAIC_GROUPS;
  window.openMosaicGallery = (label) => {
    showMosaicGallery(label);
    pop(520, 0.06);
  };

})();
