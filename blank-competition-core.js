"use strict";

// The Art Show -- pure rules and data, the Blank Page twin of the Nail
// Salon's competition-core.js. Owner brief, 2026-12-29: "art show still too
// hard for users." No DOM, no storage side effects, no randomness at call
// time; the UI half is blank-competition.js and the checks live in
// tools/check-blank-competition.mjs.
//
// A theme is a picture a child of 6 to 8 can make without reading. The page
// opens on a scene that is already painted (backdropOps: Pip's own recipe
// with his stickers and magic left out), and three steps each offer four
// picture choices. Every choice is a real sticker from the app's own packs
// with its own two or three spots for this scene: x is a fraction of the
// page's width; base or y a fraction of its height (base: feet on that
// line, y: flying or swimming there); scale a multiple of the usual sticker
// size. Nothing is required and nothing is judged: every picture shown
// earns the theme's trophy.
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.BlankCompetitionRules = factory();
}(globalThis, function () {

  // The show's kind words (Luma and Pip speak in bubbles only: this app has
  // no recorded lines for them, so nothing here speaks).
  // Everything the show says (owner, 2026-12-29: "the theme is not announced such that users
  // understand. Need more voice guide"). The bubbles show these same words, so what a child hears
  // is what is written. tools/check-voice-lines.py holds this block equal to voice/lines.json.
  const SAY = {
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

  const LINES = {
    pick: SAY["show.pick"],
    shelf: SAY["show.shelf"],
    clap: "Pip claps for you!",
    twoPictures: "Two lovely pictures!",
    next: "Next",
    show: "Show it!"
  };


  // The rewards, in SafeStorage's own shape (little-color-garden
  // /blank-show-v1(:@testSlot)/id/kind). Every picture shown earns the
  // theme's trophy, once. Pearls are no longer handed out; a pearl earned
  // before this change still reads, so the shelf keeps showing it.
  function rewardsFor(storage, key = "little-color-garden:blank-show-v1") {
    const earned = new Set();
    const entryFor = (id, kind) => key + ":" + id + ":" + kind;
    function has(id, kind) {
      const entry = entryFor(id, kind);
      try {
        if (typeof storage.getItem === "function" && storage.getItem(entry) === "1") earned.add(entry);
      } catch (_) { /* storage said no; this visit's own memory still knows */ }
      return earned.has(entry);
    }
    function add(id, kind) {
      if (has(id, kind)) return false;
      const entry = entryFor(id, kind);
      earned.add(entry);
      try {
        if (typeof storage.setItem === "function") storage.setItem(entry, "1");
      } catch (_) { /* keep this visit's own memory */ }
      return true;
    }
    function award(id) { add(id, "trophy"); }
    return { has, award };
  }

  const themes = [
    {
      id: "butterfly-garden",
      name: "A garden for a butterfly",
      cover: "theme-garden.webp",
      prize: "#72bd83",
      emblem: "bugs/luna-moth",
      pip: { paper: "white" },
      brushes: ["flowers", "rainbow", "sparkle", "hearts"],
      friends: [
        { card: "bugs/luna-moth", spots: [{ x: .3, y: .42, scale: 1.5 }, { x: .55, y: .44, scale: 1.2 }, { x: .44, y: .2, scale: 1 }] },
        { card: "bugs/grasshopper", spots: [{ x: .36, base: .96, scale: .9 }, { x: .58, base: .97, scale: .8 }, { x: .48, base: .94, scale: .7 }] },
        { card: "animals/bunny", spots: [{ x: .78, base: .96, scale: 1.1 }, { x: .42, base: .97, scale: 1 }, { x: .3, base: .95, scale: .9 }] },
        { card: "animals/duck", spots: [{ x: .56, base: .96, scale: .95 }, { x: .32, base: .97, scale: .9 }, { x: .7, base: .95, scale: .85 }] }
      ],
      extras: [
        { card: "bugs/firefly", spots: [{ x: .68, y: .58, scale: .9 }, { x: .16, y: .56, scale: .75 }, { x: .5, y: .62, scale: .7 }] },
        { card: "food/strawberry", spots: [{ x: .47, base: .97, scale: .8 }, { x: .68, base: .96, scale: .7 }, { x: .26, base: .96, scale: .75 }] },
        { card: "effects/rainbow", spots: [{ x: .5, y: .18, scale: 1.5 }, { x: .72, y: .24, scale: 1.3 }, { x: .34, y: .16, scale: 1.1 }] },
        { card: "vehicles/hot-air-balloon", spots: [{ x: .88, y: .36, scale: 1.1 }, { x: .22, y: .34, scale: .9 }, { x: .62, y: .18, scale: .8 }] }
      ]
    },
    {
      id: "under-the-sea",
      name: "Under the sea",
      cover: "theme-ocean.webp",
      prize: "#397cbd",
      emblem: "friends/reef-fish",
      pip: { paper: "white" },
      brushes: ["bubbles", "rainbow", "hearts", "stars"],
      friends: [
        { card: "friends/dolphin", spots: [{ x: .38, y: .26, scale: 1.4 }, { x: .6, y: .2, scale: 1.1 }, { x: .45, y: .42, scale: .9 }] },
        { card: "friends/octopus", spots: [{ x: .57, base: .92, scale: 1.6 }, { x: .25, base: .94, scale: 1.2 }, { x: .7, base: .9, scale: 1 }] },
        { card: "friends/clownfish", spots: [{ x: .75, y: .35, scale: .9 }, { x: .4, y: .5, scale: .8 }, { x: .65, y: .14, scale: .7 }] },
        { card: "friends/sea-turtle", spots: [{ x: .15, y: .55, scale: 1.2 }, { x: .5, y: .62, scale: 1 }, { x: .82, y: .52, scale: .85 }] }
      ],
      extras: [
        { card: "ocean/coral", spots: [{ x: .86, base: .96, scale: 1.3 }, { x: .32, base: .96, scale: 1.1 }, { x: .64, base: .95, scale: 1 }] },
        { card: "ocean/shell", spots: [{ x: .4, base: .97, scale: .7 }, { x: .2, base: .96, scale: .7 }, { x: .55, base: .96, scale: .65 }] },
        { card: "mermaid/treasure-chest", spots: [{ x: .2, base: .96, scale: 1 }, { x: .68, base: .95, scale: 1.2 }, { x: .5, base: .93, scale: .9 }] },
        { card: "ocean/jellyfish", spots: [{ x: .14, y: .2, scale: 1 }, { x: .55, y: .12, scale: .85 }, { x: .8, y: .26, scale: .75 }] }
      ]
    },
    {
      id: "rocket-trip",
      name: "A rocket trip",
      cover: "theme-night.webp",
      prize: "#6351ac",
      emblem: "space/rocket",
      pip: { paper: "white" },
      brushes: ["stars", "rainbow", "sparkle", "snow"],
      friends: [
        { card: "space/rocket", spots: [{ x: .5, y: .42, scale: 1.8 }, { x: .35, y: .28, scale: 1.4 }, { x: .62, y: .56, scale: 1.1 }] },
        { card: "space/ufo", spots: [{ x: .87, y: .2, scale: .9 }, { x: .22, y: .16, scale: .8 }, { x: .6, y: .72, scale: .7 }] },
        { card: "space/smiling-star", spots: [{ x: .29, y: .4, scale: .7 }, { x: .68, y: .14, scale: .7 }, { x: .4, y: .6, scale: .6 }] },
        { card: "space/crescent-moon", spots: [{ x: .12, y: .2, scale: 1 }, { x: .85, y: .42, scale: .85 }, { x: .3, y: .52, scale: .7 }] }
      ],
      extras: [
        { card: "space/ringed-planet", spots: [{ x: .79, y: .74, scale: 1.6 }, { x: .18, y: .6, scale: 1.2 }, { x: .55, y: .78, scale: 1 }] },
        { card: "space/blue-planet", spots: [{ x: .17, y: .68, scale: 1.1 }, { x: .58, y: .22, scale: .9 }, { x: .35, y: .72, scale: .8 }] },
        { card: "space/comet", spots: [{ x: .74, y: .42, scale: .9 }, { x: .28, y: .3, scale: .85 }, { x: .8, y: .58, scale: .7 }] },
        { card: "space/satellite", spots: [{ x: .68, y: .14, scale: .8 }, { x: .72, y: .32, scale: .8 }, { x: .25, y: .54, scale: .7 }] }
      ]
    },
    {
      id: "castle-hill",
      name: "A magic castle on a hill",
      cover: "theme-rainbow.webp",
      prize: "#f268a4",
      emblem: "castle/rainbow-castle",
      pip: { paper: "white" },
      brushes: ["stars", "rainbow", "hearts", "sparkle"],
      friends: [
        { card: "castle/dragon", spots: [{ x: .76, base: .8, scale: 1.1 }, { x: .24, base: .9, scale: 1 }, { x: .6, base: .97, scale: .9 }] },
        { card: "royal/little-princess", spots: [{ x: .31, base: .88, scale: 1 }, { x: .55, base: .9, scale: .9 }, { x: .7, base: .96, scale: .8 }] },
        { card: "royal/royal-dog", spots: [{ x: .52, base: .98, scale: .75 }, { x: .2, base: .96, scale: .8 }, { x: .62, base: .94, scale: .75 }] },
        { card: "princess/royal-pony", spots: [{ x: .66, base: .98, scale: 1 }, { x: .68, base: .92, scale: .95 }, { x: .38, base: .97, scale: .85 }] }
      ],
      extras: [
        { card: "castle/rainbow-castle", spots: [{ x: .5, base: .68, scale: 2.2 }, { x: .34, base: .7, scale: 1.8 }, { x: .66, base: .7, scale: 1.6 }] },
        { card: "effects/rainbow", spots: [{ x: .79, y: .2, scale: 1.4 }, { x: .26, y: .2, scale: 1.2 }, { x: .72, y: .14, scale: 1 }] },
        { card: "princess/carriage", spots: [{ x: .89, base: .98, scale: 1.1 }, { x: .14, base: .97, scale: 1.1 }, { x: .6, base: .96, scale: .9 }] },
        { card: "royal/treasure-chest", spots: [{ x: .36, base: .99, scale: .7 }, { x: .58, base: .97, scale: .8 }, { x: .3, base: .96, scale: .75 }] }
      ]
    },
    {
      id: "pet-party",
      name: "A party for the animals",
      cover: "theme-animals.webp",
      prize: "#c99eed",
      emblem: "animals/puppy",
      pip: { paper: "white" },
      brushes: ["confetti", "hearts", "rainbow", "sparkle"],
      friends: [
        { card: "animals/puppy", spots: [{ x: .3, base: .95, scale: 1.5 }, { x: .6, base: .9, scale: 1.2 }, { x: .45, base: .97, scale: 1 }] },
        { card: "animals/cat", spots: [{ x: .68, base: .95, scale: 1.4 }, { x: .25, base: .88, scale: 1.1 }, { x: .5, base: .92, scale: .95 }] },
        { card: "animals/bunny", spots: [{ x: .5, base: .82, scale: 1.1 }, { x: .75, base: .88, scale: .9 }, { x: .35, base: .85, scale: .85 }] },
        { card: "animals/panda", spots: [{ x: .86, base: .94, scale: 1.3 }, { x: .2, base: .96, scale: 1.2 }, { x: .55, base: .97, scale: 1 }] }
      ],
      extras: [
        { card: "food/cupcake", spots: [{ x: .42, base: .97, scale: .65 }, { x: .55, base: .95, scale: .7 }, { x: .45, base: .85, scale: .6 }] },
        { card: "food/donut", spots: [{ x: .5, base: .98, scale: .55 }, { x: .62, base: .96, scale: .65 }, { x: .52, base: .86, scale: .55 }] },
        { card: "meals/sandwich", spots: [{ x: .15, base: .97, scale: .8 }, { x: .28, base: .95, scale: .8 }, { x: .5, base: .9, scale: .7 }] },
        { card: "food/ice-cream", spots: [{ x: .57, base: .96, scale: .6 }, { x: .34, base: .94, scale: .7 }, { x: .44, base: .88, scale: .6 }] }
      ]
    },
    {
      id: "meadow-picnic",
      name: "A picnic in the meadow",
      cover: "theme-fruit.webp",
      prize: "#f57068",
      emblem: "fruit/apple",
      pip: { paper: "white" },
      brushes: ["flowers", "sparkle", "rainbow", "hearts"],
      friends: [
        { card: "animals/fox", spots: [{ x: .1, base: .78, scale: 1.1 }, { x: .85, base: .93, scale: 1.1 }, { x: .2, base: .64, scale: .8 }] },
        { card: "animals/koala", spots: [{ x: .88, base: .96, scale: 1.3 }, { x: .15, base: .9, scale: 1.1 }, { x: .8, base: .63, scale: .85 }] },
        { card: "animals/hamster", spots: [{ x: .12, base: .98, scale: .9 }, { x: .82, base: .97, scale: .9 }, { x: .3, base: .65, scale: .7 }] },
        { card: "animals/duck", spots: [{ x: .78, base: .67, scale: .8 }, { x: .9, base: .9, scale: .9 }, { x: .75, base: .64, scale: .7 }] }
      ],
      extras: [
        { card: "fruit/apple", spots: [{ x: .4, base: .8, scale: .65 }, { x: .65, base: .7, scale: .75 }, { x: .24, base: .93, scale: .7 }] },
        { card: "food/watermelon", spots: [{ x: .4, base: .94, scale: .75 }, { x: .4, base: .9, scale: .8 }, { x: .55, base: .8, scale: .7 }] },
        { card: "food/cookie", spots: [{ x: .57, base: .93, scale: .6 }, { x: .58, base: .84, scale: .65 }, { x: .5, base: .72, scale: .6 }] },
        { card: "meals/milk-carton", spots: [{ x: .6, base: .79, scale: .7 }, { x: .38, base: .78, scale: .75 }, { x: .5, base: .86, scale: .7 }] }
      ]
    }
  ];

  // Pip's pictures: one fixed scene per theme, made of this app's own papers,
  // stickers and magic brushes plus simple crayon-box shapes. x and y are
  // fractions of the page; r, w, h, size and scale are fractions of its
  // shorter side (scale 1 is the size a fresh sticker lands at), so nothing
  // stretches when the page is tall or wide. A sticker with `base` stands with
  // its feet on that line; one with `y` flies, swims or hangs there. Near
  // things are large and low, far things small and high.
  const PIP_PLANS = {
    "butterfly-garden": [
      { op: "fill", color: "#dcecff" },
      { op: "cloud", x: .72, y: .2, r: .05, color: "#ffffff" },
      { op: "sun", x: .13, y: .17, r: .07, color: "#ffd93d" },
      { op: "hill", y: .9, bump: .02, color: "#96e19d" },
      { op: "flower", x: .1, base: .96, h: .24, color: "#f46eb3", heart: "#ffd93d" },
      { op: "flower", x: .24, base: .985, h: .32, color: "#8257df", heart: "#ffd93d" },
      { op: "flower", x: .66, base: .95, h: .2, color: "#f04455", heart: "#ffef9e" },
      { op: "flower", x: .92, base: .98, h: .3, color: "#ff8a35", heart: "#ffef9e" },
      { op: "stamp", pack: "bugs", value: "luna-moth", x: .47, y: .4, scale: 1.7, rot: -10 },
      { op: "stamp", pack: "bugs", value: "grasshopper", x: .79, base: .97, scale: .9 }
    ],
    "under-the-sea": [
      { op: "fill", color: "#97bdff" },
      { op: "hill", y: .34, bump: .02, color: "#8fb6fb" },
      { op: "hill", y: .84, bump: .04, color: "#ffef9e" },
      { op: "weed", x: .07, base: .95, h: .46, color: "#239a4d" },
      { op: "weed", x: .12, base: .97, h: .32, color: "#51c86b" },
      { op: "weed", x: .95, base: .95, h: .38, color: "#239a4d" },
      { op: "stamp", pack: "ocean", value: "coral", x: .84, base: .97, scale: 1.35 },
      { op: "stamp", pack: "friends", value: "dolphin", x: .3, y: .27, scale: 1.5, rot: -8 },
      { op: "stamp", pack: "friends", value: "octopus", x: .57, base: .9, scale: 1.7 },
      { op: "stamp", pack: "friends", value: "clownfish", x: .8, y: .34, scale: .95, flip: true },
      { op: "stamp", pack: "friends", value: "starfish", x: .28, base: .97, scale: .8 },
      { op: "magic", brush: "bubbles", from: [.7, .56], to: [.66, .1], color: "#3c83ef" }
    ],
    "rocket-trip": [
      { op: "fill", color: "#24508f" },
      { op: "hill", y: .93, bump: .05, color: "#97bdff" },
      { op: "magic", brush: "sparkle", from: [.52, .95], to: [.52, .6], color: "#ffd93d" },
      { op: "stamp", pack: "space", value: "crescent-moon", x: .13, y: .2, scale: 1 },
      { op: "stamp", pack: "space", value: "ringed-planet", x: .82, y: .73, scale: 1.7 },
      { op: "stamp", pack: "space", value: "smiling-star", x: .36, y: .2, scale: .6 },
      { op: "stamp", pack: "space", value: "smiling-star", x: .62, y: .84, scale: .45, rot: 14 },
      { op: "stamp", pack: "space", value: "ufo", x: .85, y: .2, scale: .9 },
      { op: "stamp", pack: "space", value: "rocket", x: .52, y: .46, scale: 1.9 }
    ],
    "castle-hill": [
      { op: "fill", color: "#cfe3ff" },
      { op: "sun", x: .13, y: .17, r: .07, color: "#ffd93d" },
      { op: "cloud", x: .36, y: .16, r: .05, color: "#ffffff" },
      { op: "cloud", x: .88, y: .3, r: .04, color: "#ffffff" },
      { op: "hill", y: .66, bump: .02, color: "#96e19d" },
      { op: "hill", y: .74, bump: .16, color: "#51c86b" },
      { op: "path", from: [.5, .62], to: [.42, 1], w0: .05, w1: .2, color: "#ffef9e" },
      { op: "stamp", pack: "castle", value: "rainbow-castle", x: .5, base: .67, scale: 2.4 },
      { op: "stamp", pack: "castle", value: "dragon", x: .8, base: .96, scale: 1.3 },
      { op: "flower", x: .1, base: .97, h: .16, color: "#f46eb3", heart: "#ffd93d" },
      { op: "flower", x: .2, base: .99, h: .2, color: "#8257df", heart: "#ffd93d" }
    ],
    "pet-party": [
      { op: "fill", color: "#ffe9f1" },
      { op: "hill", y: .78, bump: 0, color: "#d9b48f" },
      { op: "flags", from: [0, .06], to: [1, .06], drop: .16, colours: ["#f04455", "#ffd93d", "#3c83ef", "#51c86b"] },
      { op: "balloon", x: .09, y: .42, base: .82, r: .075, color: "#f04455" },
      { op: "balloon", x: .17, y: .32, base: .82, r: .075, color: "#3c83ef" },
      { op: "balloon", x: .92, y: .38, base: .82, r: .075, color: "#8257df" },
      { op: "stamp", pack: "animals", value: "owl", x: .37, base: .82, scale: 1 },
      { op: "stamp", pack: "animals", value: "bunny", x: .64, base: .82, scale: 1.15 },
      { op: "stamp", pack: "animals", value: "cat", x: .22, base: .97, scale: 1.55 },
      { op: "stamp", pack: "home", value: "cupcake-stand", x: .5, base: .98, scale: 1.35 },
      { op: "stamp", pack: "animals", value: "puppy", x: .79, base: .97, scale: 1.55 }
    ],
    "meadow-picnic": [
      { op: "fill", color: "#cfe3ff" },
      { op: "sun", x: .87, y: .16, r: .07, color: "#ffd93d" },
      { op: "cloud", x: .55, y: .15, r: .045, color: "#ffffff" },
      { op: "hill", y: .5, bump: .07, color: "#96e19d" },
      { op: "hill", y: .6, bump: .03, color: "#7fd68b" },
      { op: "stamp", pack: "vehicles", value: "hot-air-balloon", x: .2, y: .22, scale: 1 },
      { op: "blanket", x: .5, y0: .68, y1: .95, w0: .72, w1: 1, colours: ["#ff9184", "#ffffff"] },
      { op: "stamp", pack: "animals", value: "bunny", x: .5, base: .72, scale: 1.05 },
      { op: "stamp", pack: "home", value: "teapot", x: .43, base: .86, scale: .85 },
      { op: "stamp", pack: "home", value: "teacup-saucer", x: .59, base: .89, scale: .65 },
      { op: "stamp", pack: "animals", value: "panda", x: .15, base: .94, scale: 1.5 },
      { op: "stamp", pack: "animals", value: "puppy", x: .86, base: .94, scale: 1.4 }
    ]
  };


  function pipRecipe(theme) {
    return { id: theme.id, paper: theme.pip.paper, ops: PIP_PLANS[theme.id] || [] };
  }

  // The scene the child starts from: the non-stamp, non-magic ops of Pip's
  // own recipe -- the same sky, ground, sun, hills, sea, flags and blanket
  // -- drawn by blank-competition.js's INK into her page bitmap.
  function backdropOps(theme) {
    return (PIP_PLANS[theme.id] || []).filter((op) => op.op !== "stamp" && op.op !== "magic");
  }

  return { themes, LINES, SAY, pipRecipe, backdropOps, rewardsFor };
}));
