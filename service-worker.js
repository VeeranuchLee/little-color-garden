// v24 2026-09-22: tappable pockets -- the fill now answers compact small regions
//      (the sunflower's tongue, rocket segments, turtle shell scales) and the
//      Coloring Pages' enclosed details; see tools/check-mosaic-fill.py.
// v26 2026-09-25: mode-menu polish -- the Codex garden background and the five
//      mode-card icons under assets/menu/, plus the CBN clear/undo button and
//      the new menu music bed (menu-bed.m4a bypasses the cache the same way
//      the old garden-bed.m4a did; see the fetch handler below).
// v27 2026-09-28: cell-by-cell audit -- app.js and cbn-mode.js changed (the
//      24px-radius tap-assist for Mosaic and Color by Number); see
//      coloring-app/CELL-AUDIT-SPEC.md and qa/2026-09-28-cell-audit/.
// v27 2026-09-28: Blank Page tool expansion -- Fill/Shapes/Stamp/Magic/Undo/Redo
//      and a safe Clear, plus the themed sticker images under assets/blank-stamps/.
// v28 2026-09-28: merge cell-audit (v27) into blank-tools (v27) -- both touched
//      service-worker precache list and voice entries; bumped above main for a clean
//      cache that carries the cell-audit tap-assist and the blank-tools stamps/lines.
// v29 2026-10-02: Color by Number closed outlines -- the owl's branch tip, the
//      butterfly's stem, the cupcake's inner flames and the snail's spiral band
//      are now closed cells (bug found by the owner's daughter); the line art,
//      finished cards and data/cbn.json changed under the same names. Same v29:
//      "Number beside the shape" (owner) -- thin cells that were pre-painted are
//      now numbered cells with a number bubble; cbn-mode.js draws and taps them.
// v30 2026-10-05: Stamping's plant library grows by 20 silhouette-distinct
//      nature stamps, with picture-first category tabs for the 44-stamp tray.
//      Same v30: Blank Page stickers stay draggable, resize (corner handle + pinch,
//      0.4x-3x), delete, and the picker collapses after a choice.
//      Same v30 candidate: 60 more Blank Page stickers and 20 Stamping stamps;
//      this extends the already-armed candidate without advancing the cache name.
// 2026-10-25 (no version bump; set at merge): Stamping themes -- five scenes, the
//      Unicorn and School stamp packs, shared sticker-kit.js (letter/number tiles, sticker packs and the
//      rotate/mirror helpers), rotate and mirror for stamps and stickers.
// v41 2026-11-01: ./safe-storage.js -- Color by Number's progress save was the app's
//      one unguarded storage write, so with Safari's "Block All Cookies" on the first
//      fill tap threw and did nothing. Also Stamping's Clear on an empty page now
//      answers (a soft tick and a wiggle that points at the stamp tray).
// v42 2026-11-02: Blank Page brush picker -- five sizes and five styles (marker,
//      pencil, crayon, paintbrush, airbrush); owner: "I don't see how to change
//      brush size anywhere".
// v43 2026-11-04: add Bugs, Cleaning, berry and Beds stickers while retaining
//      the v42 Blank Page brush picker; distinct builds never share a cache name.
// v45 2026-12-04: menu logo no longer covers the back and "Hear what to do"
//      buttons in portrait; stamps are grabbed by their visible rectangle.
// v48 2026-12-30: My Art pictures go to Art Studio (Animate it) or to Photos (Save image).
const CACHE_NAME = "little-color-garden-v48";
const PAGE_IDS = [
  "solar-system",
  "space-kid",
  "moon-flag",
  "mars-rover",
  "star-astronaut",
  "space-ufo",
  "space-cat",
  "pink-princess",
  "magic-princess",
  "mermaid-princess",
  "mermaid-dolphin",
  "mermaid-flower",
  "bird-princess",
  "hibiscus",
  "ginger-lily",
  "blue-pea",
  "ylang-ylang"
];
const BACKGROUNDS = [
  "space-soft.jpg",
  "moon.jpg",
  "saturn.jpg",
  "rainbow-castle.jpg",
  "forest-friends.jpg",
  "spring-meadow.jpg"
];

/* The rendered voice lines. Listed one per line from voice/lines.json so a
   reviewer can see the set; tools/check-voice-lines.py is what keeps the manifest,
   app.js's registry and this list honest. Added with cache.add PER FILE rather than
   extended into APP_FILES: addAll is all-or-nothing, so one 404 would leave the app
   with no offline cache at all. A clip that fails to cache is a line not heard
   offline, which is the same outcome as a clip that fails to play -- silence, never
   the device voice. */
const VOICE_FILES = [
  "./assets/audio/voice/v1218/blank-page-draw-your-own-picture-19a773.m4a",
  "./assets/audio/voice/v1218/your-colour-7cf27b.m4a",
  "./assets/audio/voice/v1218/plain-fill-ced838.m4a",
  "./assets/audio/voice/v1218/tap-a-space-to-fill-it-f9a739.m4a",
  "./assets/audio/voice/v1218/drag-across-the-picture-to-blend-two-col-22e17f.m4a",
  "./assets/audio/voice/v1218/tap-the-picture-to-add-a-stamp-8bf600.m4a",
  "./assets/audio/voice/v1218/rainbow-magic-6716ff.m4a",
  "./assets/audio/voice/v1218/sparkle-magic-37402f.m4a",
  "./assets/audio/voice/v1218/heart-magic-bef989.m4a",
  "./assets/audio/voice/v1218/bubble-magic-b192c8.m4a",
  "./assets/audio/voice/v1218/confetti-magic-848b1a.m4a",
  "./assets/audio/voice/v1218/flower-magic-d8e3a8.m4a",
  "./assets/audio/voice/v1218/remove-this-sticker-397c66.m4a",
  "./assets/audio/voice/v1218/drag-to-turn-this-sticker-63958c.m4a",
  "./assets/audio/voice/v1218/now-tap-the-page-c4a2d1.m4a",
  "./assets/audio/voice/v1218/you-finished-it-e7eea8.m4a",
  "./assets/audio/voice/v1218/princess-fairies-aafa82.m4a",
  "./assets/audio/voice/v1218/animals-garden-6cda99.m4a",
  "./assets/audio/voice/v1218/sweet-treats-32ff28.m4a",
  "./assets/audio/voice/v1218/easy-level-the-shaded-squares-show-which-fa5957.m4a",
  "./assets/audio/voice/v1218/medium-level-the-shaded-squares-show-whi-c0694e.m4a",
  "./assets/audio/voice/v1218/hard-level-no-shape-is-shown-copy-the-li-2a7fe6.m4a",
  "./assets/audio/voice/v1218/weather-sky-9d4515.m4a",
  "./assets/audio/voice/v1218/bugs-garden-friends-3df26d.m4a",
  "./assets/audio/voice/v1218/under-the-sea-5a40a0.m4a",
  "./assets/audio/voice/v1218/magic-castle-a9b08f.m4a",
  "./assets/audio/voice/v1218/magic-effects-5c9573.m4a",
  "./assets/audio/voice/v1218/start-with-a-blank-stamping-page-204595.m4a",
  "./assets/audio/voice/v1218/what-will-you-make-25b28e.m4a",
  "./assets/audio/voice/v1218/copy-pictures-with-little-tiles-08b3f2.m4a",
  "./assets/audio/voice/v1218/colour-a-picture-or-draw-your-own-73c6b2.m4a",
  "./assets/audio/voice/v1218/tap-the-shapes-to-fill-them-with-color-f5f6f1.m4a",
  "./assets/audio/voice/v1218/color-by-number-match-numbers-and-colors-1781ac.m4a",
  "./assets/audio/voice/v1218/stamping-make-a-picture-with-stamps-68117c.m4a",
  "./assets/audio/voice/app.already-clean.m4a",
  "./assets/audio/voice/app.clear-arm.m4a",
  "./assets/audio/voice/app.clear-done.m4a",
  "./assets/audio/voice/app.directions-mosaic.m4a",
  "./assets/audio/voice/app.directions-page.m4a",
  "./assets/audio/voice/app.finish-praise.m4a",
  "./assets/audio/voice/app.load-error.m4a",
  "./assets/audio/voice/app.mode-menu.m4a",
  "./assets/audio/voice/app.mode-menu-repeat.m4a",
  "./assets/audio/voice/app.pick-picture.m4a",
  "./assets/audio/voice/app.reference-on.m4a",
  "./assets/audio/voice/app.undo-restore.m4a",
  "./assets/audio/voice/blank.already-clean.m4a",
  "./assets/audio/voice/blank.clear-arm.m4a",
  "./assets/audio/voice/blank.clear-done.m4a",
  "./assets/audio/voice/blank.directions.m4a",
  "./assets/audio/voice/blank.open.m4a",
  "./assets/audio/voice/mosaic.directions.m4a",
  "./assets/audio/voice/mosaic.gallery.m4a",
  "./assets/audio/voice/page.abstract-bands.m4a",
  "./assets/audio/voice/page.abstract-centerstone.m4a",
  "./assets/audio/voice/page.abstract-crazy-paving.m4a",
  "./assets/audio/voice/page.abstract-pebbles.m4a",
  "./assets/audio/voice/page.abstract-rings.m4a",
  "./assets/audio/voice/page.abstract-shards.m4a",
  "./assets/audio/voice/page.space-planet.m4a",
  "./assets/audio/voice/page.space-rocket.m4a",
  "./assets/audio/voice/page.space-astronaut.m4a",
  "./assets/audio/voice/page.princess-crown.m4a",
  "./assets/audio/voice/page.princess-mermaid.m4a",
  "./assets/audio/voice/page.mermaid-friend.m4a",
  "./assets/audio/voice/page.princess-fairy.m4a",
  "./assets/audio/voice/page.princess-unicorn.m4a",
  "./assets/audio/voice/page.princess-castle.m4a",
  "./assets/audio/voice/page.princess-gown.m4a",
  "./assets/audio/voice/page.space-moon.m4a",
  "./assets/audio/voice/page.sea-fish.m4a",
  "./assets/audio/voice/page.sea-octopus.m4a",
  "./assets/audio/voice/page.animal-kitten.m4a",
  "./assets/audio/voice/page.animal-puppy.m4a",
  "./assets/audio/voice/page.animal-bunny.m4a",
  "./assets/audio/voice/page.animal-butterfly.m4a",
  "./assets/audio/voice/page.sweet-donut.m4a",
  "./assets/audio/voice/page.sweet-lollipop.m4a",
  "./assets/audio/voice/page.princess-seashells.m4a",
  "./assets/audio/voice/page.sweet-ice-cream.m4a",
  "./assets/audio/voice/page.sweet-cake.m4a",
  "./assets/audio/voice/page.sweet-cupcake.m4a",
  "./assets/audio/voice/page.abstract-fine-100.m4a",
  "./assets/audio/voice/page.abstract-fine-130.m4a",
  "./assets/audio/voice/page.abstract-fine-160.m4a",
  "./assets/audio/voice/page.abstract-fine-180.m4a",
  "./assets/audio/voice/page.abstract-fine-200.m4a",
  "./assets/audio/voice/page.bird-princess.m4a",
  "./assets/audio/voice/page.blue-pea.m4a",
  "./assets/audio/voice/page.ginger-lily.m4a",
  "./assets/audio/voice/page.happy-rocket.m4a",
  "./assets/audio/voice/page.hibiscus.m4a",
  "./assets/audio/voice/page.magic-princess.m4a",
  "./assets/audio/voice/page.mars-rover.m4a",
  "./assets/audio/voice/page.mermaid-dolphin.m4a",
  "./assets/audio/voice/page.mermaid-flower.m4a",
  "./assets/audio/voice/page.mermaid-princess.m4a",
  "./assets/audio/voice/page.moon-flag.m4a",
  "./assets/audio/voice/page.pink-princess.m4a",
  "./assets/audio/voice/page.sea-turtle.m4a",
  "./assets/audio/voice/page.smiling-sunflower.m4a",
  "./assets/audio/voice/page.solar-system.m4a",
  "./assets/audio/voice/page.space-cat.m4a",
  "./assets/audio/voice/page.space-kid.m4a",
  "./assets/audio/voice/page.space-ufo.m4a",
  "./assets/audio/voice/page.star-astronaut.m4a",
  "./assets/audio/voice/page.ylang-ylang.m4a",
  "./assets/audio/voice/pixel.already-clean.m4a",
  "./assets/audio/voice/pixel.clear-arm.m4a",
  "./assets/audio/voice/pixel.clear-done.m4a",
  "./assets/audio/voice/pixel.color.black.m4a",
  "./assets/audio/voice/pixel.color.blue.m4a",
  "./assets/audio/voice/pixel.color.brown.m4a",
  "./assets/audio/voice/pixel.color.dark-blue.m4a",
  "./assets/audio/voice/pixel.color.dark-brown.m4a",
  "./assets/audio/voice/pixel.color.dark-green.m4a",
  "./assets/audio/voice/pixel.color.dark-lime.m4a",
  "./assets/audio/voice/pixel.color.dark-orange.m4a",
  "./assets/audio/voice/pixel.color.dark-peach.m4a",
  "./assets/audio/voice/pixel.color.dark-pink.m4a",
  "./assets/audio/voice/pixel.color.dark-purple.m4a",
  "./assets/audio/voice/pixel.color.dark-red.m4a",
  "./assets/audio/voice/pixel.color.dark-teal.m4a",
  "./assets/audio/voice/pixel.color.gold.m4a",
  "./assets/audio/voice/pixel.color.green.m4a",
  "./assets/audio/voice/pixel.color.grey.m4a",
  "./assets/audio/voice/pixel.color.light-blue.m4a",
  "./assets/audio/voice/pixel.color.light-green.m4a",
  "./assets/audio/voice/pixel.color.light-grey.m4a",
  "./assets/audio/voice/pixel.color.light-lime.m4a",
  "./assets/audio/voice/pixel.color.light-orange.m4a",
  "./assets/audio/voice/pixel.color.light-peach.m4a",
  "./assets/audio/voice/pixel.color.light-pink.m4a",
  "./assets/audio/voice/pixel.color.light-purple.m4a",
  "./assets/audio/voice/pixel.color.light-red.m4a",
  "./assets/audio/voice/pixel.color.light-teal.m4a",
  "./assets/audio/voice/pixel.color.light-yellow.m4a",
  "./assets/audio/voice/pixel.color.lime.m4a",
  "./assets/audio/voice/pixel.color.orange.m4a",
  "./assets/audio/voice/pixel.color.peach.m4a",
  "./assets/audio/voice/pixel.color.pink.m4a",
  "./assets/audio/voice/pixel.color.purple.m4a",
  "./assets/audio/voice/pixel.color.red.m4a",
  "./assets/audio/voice/pixel.color.turquoise.m4a",
  "./assets/audio/voice/pixel.color.white.m4a",
  "./assets/audio/voice/pixel.color.yellow.m4a",
  "./assets/audio/voice/pixel.eraser.m4a",
  "./assets/audio/voice/pixel.finish-praise.m4a",
  "./assets/audio/voice/pixel.free-board.m4a",
  "./assets/audio/voice/pixel.free-board-directions.m4a",
  "./assets/audio/voice/pixel.gallery-directions.m4a",
  "./assets/audio/voice/pixel.keep-going.m4a",
  "./assets/audio/voice/pixel.level.easy.m4a",
  "./assets/audio/voice/pixel.level.hard.m4a",
  "./assets/audio/voice/pixel.level.medium.m4a",
  "./assets/audio/voice/pixel.matched.apple.m4a",
  "./assets/audio/voice/pixel.matched.car.m4a",
  "./assets/audio/voice/pixel.matched.cat.m4a",
  "./assets/audio/voice/pixel.matched.daisy.m4a",
  "./assets/audio/voice/pixel.matched.fish.m4a",
  "./assets/audio/voice/pixel.matched.heart.m4a",
  "./assets/audio/voice/pixel.matched.rainbow.m4a",
  "./assets/audio/voice/pixel.matched.rocket.m4a",
  "./assets/audio/voice/pixel.matched.smile.m4a",
  "./assets/audio/voice/pixel.matched.strawberry.m4a",
  "./assets/audio/voice/pixel.matched.watermelon.m4a",
  "./assets/audio/voice/pixel.mode-menu.m4a",
  "./assets/audio/voice/pixel.pick-card.m4a",
  "./assets/audio/voice/pixel.prompt.apple.easy.m4a",
  "./assets/audio/voice/pixel.prompt.apple.hard.m4a",
  "./assets/audio/voice/pixel.prompt.apple.medium.m4a",
  "./assets/audio/voice/pixel.prompt.car.easy.m4a",
  "./assets/audio/voice/pixel.prompt.car.hard.m4a",
  "./assets/audio/voice/pixel.prompt.car.medium.m4a",
  "./assets/audio/voice/pixel.prompt.cat.easy.m4a",
  "./assets/audio/voice/pixel.prompt.cat.hard.m4a",
  "./assets/audio/voice/pixel.prompt.cat.medium.m4a",
  "./assets/audio/voice/pixel.prompt.daisy.easy.m4a",
  "./assets/audio/voice/pixel.prompt.daisy.hard.m4a",
  "./assets/audio/voice/pixel.prompt.daisy.medium.m4a",
  "./assets/audio/voice/pixel.prompt.fish.easy.m4a",
  "./assets/audio/voice/pixel.prompt.fish.hard.m4a",
  "./assets/audio/voice/pixel.prompt.fish.medium.m4a",
  "./assets/audio/voice/pixel.prompt.heart.easy.m4a",
  "./assets/audio/voice/pixel.prompt.heart.hard.m4a",
  "./assets/audio/voice/pixel.prompt.heart.medium.m4a",
  "./assets/audio/voice/pixel.prompt.rainbow.easy.m4a",
  "./assets/audio/voice/pixel.prompt.rainbow.hard.m4a",
  "./assets/audio/voice/pixel.prompt.rainbow.medium.m4a",
  "./assets/audio/voice/pixel.prompt.rocket.easy.m4a",
  "./assets/audio/voice/pixel.prompt.rocket.hard.m4a",
  "./assets/audio/voice/pixel.prompt.rocket.medium.m4a",
  "./assets/audio/voice/pixel.prompt.smile.easy.m4a",
  "./assets/audio/voice/pixel.prompt.smile.hard.m4a",
  "./assets/audio/voice/pixel.prompt.smile.medium.m4a",
  "./assets/audio/voice/pixel.prompt.strawberry.easy.m4a",
  "./assets/audio/voice/pixel.prompt.strawberry.hard.m4a",
  "./assets/audio/voice/pixel.prompt.strawberry.medium.m4a",
  "./assets/audio/voice/pixel.prompt.watermelon.easy.m4a",
  "./assets/audio/voice/pixel.prompt.watermelon.hard.m4a",
  "./assets/audio/voice/pixel.prompt.watermelon.medium.m4a",
  "./assets/audio/voice/show.curtain.m4a",
  "./assets/audio/voice/show.extras.butterfly-garden.m4a",
  "./assets/audio/voice/show.extras.castle-hill.m4a",
  "./assets/audio/voice/show.extras.meadow-picnic.m4a",
  "./assets/audio/voice/show.extras.pet-party.m4a",
  "./assets/audio/voice/show.extras.rocket-trip.m4a",
  "./assets/audio/voice/show.extras.under-the-sea.m4a",
  "./assets/audio/voice/show.friends.butterfly-garden.m4a",
  "./assets/audio/voice/show.friends.castle-hill.m4a",
  "./assets/audio/voice/show.friends.meadow-picnic.m4a",
  "./assets/audio/voice/show.friends.pet-party.m4a",
  "./assets/audio/voice/show.friends.rocket-trip.m4a",
  "./assets/audio/voice/show.friends.under-the-sea.m4a",
  "./assets/audio/voice/show.magic.butterfly-garden.m4a",
  "./assets/audio/voice/show.magic.castle-hill.m4a",
  "./assets/audio/voice/show.magic.meadow-picnic.m4a",
  "./assets/audio/voice/show.magic.pet-party.m4a",
  "./assets/audio/voice/show.magic.rocket-trip.m4a",
  "./assets/audio/voice/show.magic.under-the-sea.m4a",
  "./assets/audio/voice/show.more-tools.m4a",
  "./assets/audio/voice/show.move.m4a",
  "./assets/audio/voice/show.name.butterfly-garden.m4a",
  "./assets/audio/voice/show.name.castle-hill.m4a",
  "./assets/audio/voice/show.name.meadow-picnic.m4a",
  "./assets/audio/voice/show.name.pet-party.m4a",
  "./assets/audio/voice/show.name.rocket-trip.m4a",
  "./assets/audio/voice/show.name.under-the-sea.m4a",
  "./assets/audio/voice/show.nudge-next.m4a",
  "./assets/audio/voice/show.nudge-show.m4a",
  "./assets/audio/voice/show.nudge-tap.m4a",
  "./assets/audio/voice/show.pick.m4a",
  "./assets/audio/voice/show.result.m4a",
  "./assets/audio/voice/show.shelf.m4a",
  "./assets/audio/voice/show.theme.butterfly-garden.m4a",
  "./assets/audio/voice/show.theme.castle-hill.m4a",
  "./assets/audio/voice/show.theme.meadow-picnic.m4a",
  "./assets/audio/voice/show.theme.pet-party.m4a",
  "./assets/audio/voice/show.theme.rocket-trip.m4a",
  "./assets/audio/voice/show.theme.under-the-sea.m4a",
];

const OPTIONAL_CBN_FILES = [
  "butterfly", "cupcake", "fish", "house", "owl", "rocket", "sailboat", "snail"
].flatMap((name) => [
  `./assets/cbn/cbn-${name}.webp`,
  `./assets/cbn/cbn-${name}-finished.webp`
]);

const APP_FILES = [
  "./",
  "./index.html",
  "./audio-wake.js",
  "./styles.css",
  "./cg-back.css",
  "./cg-update.js",
  "./tap-zoom-guard.js",
  "./safe-storage.js",
  "./app.js",
  "./colour-field.js",
  "./pixel-cards.js",
  "./pixel-mode.js",
  "./blank-page.js",
  "./blank-shapes.js",
  "./blank-competition-core.js",
  "./blank-competition.js",
  "./mosaic-mode.js",
  "./cbn-mode.js",
  "./sticker-kit.js",
  "./stamp-mode.js",
  "./art-album.js",
  "./assets/blank-competition/judge-luma.webp",
  "./assets/blank-competition/rival-pip.webp",
  "./assets/blank-competition/stage-landscape.webp",
  "./assets/blank-competition/stage-portrait.webp",
  "./assets/blank-competition/theme-animals.webp",
  "./assets/blank-competition/theme-fruit.webp",
  "./assets/blank-competition/theme-garden.webp",
  "./assets/blank-competition/theme-night.webp",
  "./assets/blank-competition/theme-ocean.webp",
  "./assets/blank-competition/theme-rainbow.webp",
  "./data/cbn.json",
  "./data/stamps.json",
  ...[
    "apple", "bee", "bird", "bunny", "butterfly", "cat", "cloud", "daisy",
    "banana-plant", "berry-shrub", "cactus", "clover-groundcover", "dog", "fern",
    "fish", "flower-groundcover", "flowering-bush", "flowering-vine", "grass-tuft",
    "grass-wide", "heart", "ivy-trail", "ladybug", "leafy-plant", "monstera", "moon",
    "mushroom", "palm-tree", "pine-tree", "rainbow", "reeds", "rose", "round-bush",
    "sapling", "snail", "star", "strawberry", "succulent", "sun", "sunflower", "tree",
    "tulip", "turtle", "willow-tree",
    "weather-sun", "weather-cloud", "weather-rain-cloud", "weather-rainbow",
    "weather-snowflake", "weather-lightning", "weather-moon", "weather-star",
    "weather-wind-swirl", "weather-umbrella", "garden-ladybird", "garden-bee",
    "garden-butterfly", "garden-snail", "garden-caterpillar", "garden-dragonfly",
    "garden-ant", "garden-beetle", "garden-worm", "garden-spider",
    "school-alarm-clock", "school-apple", "school-backpack", "school-book",
    "school-crayon-box", "school-globe", "school-lunchbox", "school-paint-palette",
    "school-pencil", "school-ruler", "school-school-bus", "school-scissors",
    "unicorn-castle-tower", "unicorn-crown", "unicorn-cupcake", "unicorn-heart-balloon",
    "unicorn-moon-wand", "unicorn-pastel-cloud", "unicorn-rainbow", "unicorn-sparkle-star",
    "unicorn-star-wand", "unicorn-unicorn", "unicorn-unicorn-head", "unicorn-winged-pony"
  ].map((name) => `./assets/stamps/stamp-${name}.webp`),
  ...["garden", "sea", "sky", "space", "princess", "unicorn", "undersea", "school"].map((name) => `./assets/scenes/scene-${name}.webp`),
  ...Object.entries({
    space: ["ringed-planet", "smiling-star", "rocket", "crescent-moon", "blue-planet", "comet", "astronaut-helmet", "ufo", "sun", "constellation", "satellite", "telescope", "galaxy", "astronaut-boot", "lunar-rover"],
    princess: ["crown", "wand", "glass-slipper", "gown", "heart-tiara", "carriage", "royal-kitten", "rose-bouquet", "gem-heart", "mirror", "sceptre", "pearl-necklace", "hand-fan", "royal-pony", "teacup"],
    royal: ["king-crown", "royal-robe", "king-tunic", "golden-belt", "royal-boots", "chain-of-office", "signet-ring", "royal-gloves", "royal-cape", "queen-crown", "queen-gown", "royal-slippers", "king", "queen", "prince", "little-princess", "royal-guard", "jester", "herald", "throne", "royal-orb", "crown-cushion", "royal-banner", "treasure-chest", "red-carpet", "royal-feast-table", "royal-letter", "royal-dog"],
    mermaid: ["tail", "seashell", "pearl-oyster", "seahorse", "coral", "starfish", "treasure-chest", "dolphin", "tropical-fish", "sea-crown", "trident", "hair-comb", "harp", "kelp", "anchor"],
    friends: ["mermaid", "octopus", "seahorse", "reef-fish", "dolphin", "sea-turtle", "crab", "clownfish", "starfish", "pearl-clam", "penguin"],
    castle: ["rainbow-castle", "turret", "magic-door", "magic-key", "crystal-ball", "dragon", "unicorn", "potion", "spell-book", "crystal", "wizard-hat", "cauldron", "broom", "shield", "lantern"],
    animals: ["cat", "puppy", "bunny", "panda", "fox", "owl", "hamster", "turtle", "duck", "koala"],
    bugs: ["grasshopper", "firefly", "stag-beetle", "rhinoceros-beetle", "cricket", "luna-moth", "praying-mantis", "centipede", "pill-bug", "cicada", "lacewing", "stick-insect", "leaf-insect", "mayfly", "weevil"],
    ocean: ["fish", "octopus", "whale", "starfish", "shell", "crab", "seahorse", "dolphin", "jellyfish", "coral"],
    food: ["cupcake", "ice-cream", "donut", "strawberry", "lollipop", "cookie", "cake-slice", "watermelon", "cherries", "candy", "pudding", "macaron", "ice-lolly", "pancake-stack", "fruit-tart"],
    fruit: ["apple", "banana", "orange", "grapes", "pear", "pineapple", "mango", "peach", "lemon", "kiwi", "blueberries", "coconut", "plum", "papaya", "dragon-fruit", "raspberry", "blackberry", "cranberry", "gooseberry", "mulberry", "boysenberry", "cloudberry", "goji", "currants", "elderberry"],
    veg: ["carrot", "broccoli", "tomato", "corn", "peas-pod", "cucumber", "pumpkin", "mushroom", "potato", "onion", "bell-pepper", "aubergine", "lettuce", "sweet-potato", "radish"],
    meals: ["rice-bowl", "noodle-bowl", "dumplings", "sushi", "fried-egg", "toast", "sandwich", "pizza-slice", "spaghetti", "soup-bowl", "bread-loaf", "croissant", "cheese-wedge", "milk-carton", "rice-ball"],
    dishes: ["steak-vegetables", "fried-rice", "chicken-curry-rice", "pad-thai", "ramen", "burger", "fish-chips", "roast-chicken", "omelette", "fried-chicken", "salad-bowl", "tacos", "lasagne", "mac-cheese", "bibimbap", "tom-yum-soup", "green-curry", "dim-sum-basket", "pho", "roast-dinner-plate"],
    vehicles: ["car", "bus", "train", "plane", "boat", "bicycle", "fire-truck", "tractor", "hot-air-balloon", "scooter"],
    home: ["teapot", "teacup-saucer", "tea-table", "sofa", "armchair", "pink-princess-castle", "cupcake-stand", "lamp", "cushion", "bookshelf"],
    beds: ["double-bed", "king-canopy", "princess-canopy", "bunk-bed", "loft-bed", "toddler-bed", "car-bed", "castle-bed", "daybed", "four-poster", "floor-futon", "hammock", "sofa-bed", "rocket-bed", "heart-headboard", "trundle-bed", "single-bed", "japanese-futon", "cloud-bed", "sleigh-bed"],
    cleaning: ["broom", "dustpan", "mop-bucket", "spray-bottle", "sponge", "vacuum-cleaner", "feather-duster", "rubber-gloves", "laundry-basket", "washing-machine", "clothes-pegs", "soap-bottle", "scrub-brush", "cleaning-rag", "trash-bin", "bug-spray"],
    baby: ["baby-food-jar", "baby-bottle", "bib", "nappy", "pink-crib", "pram", "rattle", "dummy", "high-chair", "baby-bath", "baby-blanket", "onesie", "baby-booties", "cot-mobile", "teething-ring", "spoon-bowl", "sippy-cup", "changing-bag", "stacking-rings", "baby-monitor"],
    dinosaurs: ["t-rex", "triceratops", "stegosaurus", "brachiosaurus", "diplodocus", "ankylosaurus", "pteranodon", "parasaurolophus", "spinosaurus", "velociraptor", "egg", "baby-hatching"],
    effects: ["campfire-flames", "candle-flame", "ice-block", "icicles", "snowflakes", "water-splash", "rain-drops", "waves", "bubbles", "smoke-puff", "steam-swirl", "sparkles", "lightning-bolt", "rainbow", "wind-swirl"]
  }).flatMap(([theme, names]) => names.map((name) => `./assets/blank-stamps/${theme}-${name}.webp`)),
  ...["landscape", "portrait"].map((name) => `./assets/menu/menu-bg-${name}.webp`),
  ...["pixel", "coloring", "mosaic", "cbn", "stamping"].map((name) => `./assets/menu/icon-${name}.webp`),
  "./manifest.webmanifest",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/apple-touch-icon.png",
  ...PAGE_IDS.map((id) => `./assets/pages/${id}.webp`),
  ...PAGE_IDS.map((id) => `./assets/references/${id}.jpg`),
  ...BACKGROUNDS.map((file) => `./assets/backgrounds/${file}`)
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) =>
    cache.addAll(APP_FILES).then(() =>
      Promise.all([...VOICE_FILES, ...OPTIONAL_CBN_FILES].map((url) =>
        cache.add(url).catch(() => undefined))))));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    /* Evict only this app's old versions (little-color-garden-v*). Several repo
       apps share one origin when published, each with its own worker — deleting
       every cache that is not ours would evict the neighbours' offline caches.
       Foreign cache names are not ours to touch. */
    caches.keys().then((keys) => Promise.all(keys.filter((key) => /^little-color-garden-v/.test(key) && key !== CACHE_NAME).map((key) => caches.delete(key))))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  /* v16 ships this app's first media file (the gallery music bed), and a media
     element asks for it with `Range: bytes=0-`. The server answers 206, and
     `cache.put` REJECTS a partial response -- unhandled, inside the worker, every
     time the bed plays. The pattern below is the one writing-book/service-worker.js
     proves against a Range-honouring server; it is copied deliberately rather than
     invented. It does NOT make the bed available offline: nothing here can cache a
     206, so the bed needs the network. Do not claim otherwise.

     Guard 1 -- anything ranged goes straight to the browser. */
  if (request.headers.has("range")) return;

  /* Guard 2 -- the audio by path, because a no-cors media request does not expose
     its Range header in every engine. */
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  /* ...EXCEPT the rendered voice lines. This bypass is why precaching them alone
     would buy nothing: a bypassed request never reaches the cache, so the clips
     would sit in storage and never be served. The bed keeps bypassing -- it is a
     looped media element that fetches with Range, and a 206 throws on cache.put.
     The voice clips are short one-shot Audio srcs: precache fetches send no Range
     header, so they arrive as clean 200s. */
  if (url.pathname.indexOf("/assets/audio/") !== -1
      && url.pathname.indexOf("/assets/audio/voice/") === -1) return;

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      /* 200 exactly, not response.ok: ok is every 2xx, and 206 is the one that
         breaks cache.put. This also stops an error page being cached, which would
         pin the failure until the next version bump. */
      if (response && response.status === 200 && response.type === "basic") {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }))
  );
});
