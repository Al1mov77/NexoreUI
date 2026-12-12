import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import { execSync } from 'child_process';
import { detectProject, type PackageManager } from '../utils/detect.js';
import { ensureCnUtil, copyComponentFile, ensureDir } from '../utils/copy.js';
import { registry, canonicalRegistry } from '../registry/index.js';
import { readStoredConfig, verifyRemoteLicense, fetchRemoteTemplate } from '../utils/auth.js';

function askQuestion(query: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans);
    })
  );
}

const TOYBERRY_ASSETS_LIST = [
  ...Array.from({ length: 120 }, (_, i) => `/templates/toyberry/frames/s1/${String(i + 1).padStart(4, "0")}.webp`),
  ...Array.from({ length: 120 }, (_, i) => `/templates/toyberry/frames/s2/${String(i + 1).padStart(4, "0")}.webp`),
  "/templates/toyberry/toys/dino.png",
  "/templates/toyberry/toys/rocket.png",
  "/templates/toyberry/toys/bear.png",
  "/templates/toyberry/toys/pinkcar.png",
  "/templates/toyberry/toys/duck.png",
  "/templates/toyberry/toys/redcar.png",
  "/templates/toyberry/toys/robot.png",
  "/templates/toyberry/toys/train.png",
];

const KARMIN_ASSETS_LIST = [
  ...Array.from({ length: 120 }, (_, i) => `/templates/karmin/frames/eye/${String(i + 1).padStart(4, "0")}.webp`),
  ...Array.from({ length: 120 }, (_, i) => `/templates/karmin/frames/smoke/${String(i + 1).padStart(4, "0")}.webp`),
  ...Array.from({ length: 120 }, (_, i) => `/templates/karmin/frames/morph/${String(i + 1).padStart(4, "0")}.webp`),
  "/templates/karmin/stills/halo.webp",
  "/templates/karmin/stills/panther.webp",
  "/templates/karmin/stills/tiger.webp",
];

const FIZZWICK_ASSETS_LIST = [
  "/templates/fizzwick/bg.webp",
  "/templates/fizzwick/box.webp",
  "/templates/fizzwick/ice.webp",
  "/templates/fizzwick/logo.png",
  ...["cherry", "lime", "orange", "lemon", "grape", "blueberry"].flatMap((f) => [
    `/templates/fizzwick/can-${f}-s.webp`,
    `/templates/fizzwick/mascot-${f}.webp`,
    `/templates/fizzwick/splash-${f}.webp`,
    `/templates/fizzwick/wrap-${f}.webp`,
  ]),
  ...Array.from({ length: 6 }, (_, i) => `/templates/fizzwick/fx-cherry-${i}.webp`),
  ...Array.from({ length: 5 }, (_, i) => `/templates/fizzwick/fx-lime-${i}.webp`),
  ...Array.from({ length: 5 }, (_, i) => `/templates/fizzwick/fx-orange-${i}.webp`),
  ...Array.from({ length: 5 }, (_, i) => `/templates/fizzwick/fx-lemon-${i}.webp`),
  ...Array.from({ length: 3 }, (_, i) => `/templates/fizzwick/fx-grape-${i}.webp`),
  ...Array.from({ length: 4 }, (_, i) => `/templates/fizzwick/fx-blueberry-${i}.webp`),
];

const ORVIK_ASSETS_LIST = [
  "/templates/orvik/helical-titanium-hero.webp",
];

const KINETA_ASSETS_LIST = [
  "/templates/kineta/sculpted-ribs-hero.webp",
];

const VERRON_ASSETS_LIST = [
  "/templates/verron/fluted-hero.webp",
];

const HELION_ASSETS_LIST = [
  "/templates/helion/horizon-hero.webp",
  "/templates/helion/case-northgate.webp",
  "/templates/helion/case-kora.webp",
  "/templates/helion/case-solaris.webp",
];

const TIMBERLINE_ASSETS_LIST = [
  "/templates/timberline/layer-1-foundation.webp",
  "/templates/timberline/layer-2-interior.webp",
  "/templates/timberline/layer-3-walls.webp",
  "/templates/timberline/layer-4-roof.webp",
  "/templates/timberline/facade-charred-day.webp",
  "/templates/timberline/facade-charred-dusk.webp",
  "/templates/timberline/facade-larch-day.webp",
  "/templates/timberline/facade-larch-dusk.webp",
  "/templates/timberline/facade-zinc-day.webp",
  "/templates/timberline/facade-zinc-dusk.webp",
  "/templates/timberline/macro-yakisugi.webp",
  "/templates/timberline/macro-larch.webp",
  "/templates/timberline/macro-zinc.webp",
];

const MACHINA65_ASSETS_LIST = [
  "/templates/machina-65/hero-board.webp",
  "/templates/machina-65/exploded-1-keycaps.webp",
  "/templates/machina-65/exploded-2-switches.webp",
  "/templates/machina-65/exploded-3-plate.webp",
  "/templates/machina-65/exploded-4-foam.webp",
  "/templates/machina-65/exploded-5-pcb.webp",
  "/templates/machina-65/exploded-6-chassis.webp",
  "/templates/machina-65/exploded-7-weight.webp",
  "/templates/machina-65/top-master.webp",
  "/templates/machina-65/top-chassis-empty.webp",
  "/templates/machina-65/plate-alu.webp",
  "/templates/machina-65/plate-brass.webp",
  "/templates/machina-65/plate-pc.webp",
  "/templates/machina-65/switch-linear.webp",
  "/templates/machina-65/switch-tactile.webp",
  "/templates/machina-65/switch-silent.webp",
  "/templates/machina-65/knob-brass.webp",
  "/templates/machina-65/knob-black.webp",
  "/templates/machina-65/knob-orange.webp",
  "/templates/machina-65/cap-esc-orange.webp",
  "/templates/machina-65/cap-esc-brass.webp",
  "/templates/machina-65/cap-enter-accent.webp",
  "/templates/machina-65/cap-space-accent.webp",
  "/templates/machina-65/cable-coiled.webp",
  "/templates/machina-65/puller-tool.webp",
  "/templates/machina-65/swatch-alu.webp",
  "/templates/machina-65/swatch-brass.webp",
  "/templates/machina-65/swatch-pbt.webp",
  "/templates/machina-65/compare-raw-cnc.webp",
  "/templates/machina-65/compare-finished.webp",
  "/templates/machina-65/case-bottom.webp",
  "/templates/machina-65/case-lid.webp",
  "/templates/machina-65/case-dustcover.webp",
];

const SOLECRAFT_ASSETS_LIST = [
  "/templates/solecraft/shoe-master.webp",
  "/templates/solecraft/shoe-day1.webp",
  "/templates/solecraft/shoe-month12.webp",
  "/templates/solecraft/exploded-1-upper.webp",
  "/templates/solecraft/exploded-2-footbed.webp",
  "/templates/solecraft/exploded-3-strobel.webp",
  "/templates/solecraft/exploded-4-midsole.webp",
  "/templates/solecraft/exploded-5-outsole.webp",
  "/templates/solecraft/swatch-suede.webp",
  "/templates/solecraft/swatch-leather.webp",
  "/templates/solecraft/swatch-ripstop.webp",
  "/templates/solecraft/tex-suede.webp",
  "/templates/solecraft/tex-leather.webp",
  "/templates/solecraft/tex-ripstop.webp",
  "/templates/solecraft/trim-dubrae.webp",
  "/templates/solecraft/trim-hangtag.webp",
  "/templates/solecraft/trim-patch.webp",
  "/templates/solecraft/box-sleeve.webp",
  "/templates/solecraft/box-tray-full.webp",
  "/templates/solecraft/box-tray-front.webp",
  "/templates/solecraft/tissue-paper.webp",
];

const TEMPLATE_MEDIA_ASSETS: Record<string, string[]> = {
  "template-orvik-quant-pro": ORVIK_ASSETS_LIST,
  "template-orvik-quant": ORVIK_ASSETS_LIST,
  "orvik-quant": ORVIK_ASSETS_LIST,
  "orvik": ORVIK_ASSETS_LIST,
  "template-kineta-audio-pro": KINETA_ASSETS_LIST,
  "template-kineta-audio": KINETA_ASSETS_LIST,
  "kineta-audio": KINETA_ASSETS_LIST,
  "kineta": KINETA_ASSETS_LIST,
  "template-verron-cloud-pro": VERRON_ASSETS_LIST,
  "template-verron-cloud": VERRON_ASSETS_LIST,
  "verron-cloud": VERRON_ASSETS_LIST,
  "verron": VERRON_ASSETS_LIST,
  "template-helion-studio-pro": HELION_ASSETS_LIST,
  "template-helion-studio": HELION_ASSETS_LIST,
  "helion-studio": HELION_ASSETS_LIST,
  "helion": HELION_ASSETS_LIST,
  "template-timberline-cabin-pro": TIMBERLINE_ASSETS_LIST,
  "template-timberline-cabin": TIMBERLINE_ASSETS_LIST,
  "timberline-cabin": TIMBERLINE_ASSETS_LIST,
  "timberline": TIMBERLINE_ASSETS_LIST,
  "template-machina-65-pro": MACHINA65_ASSETS_LIST,
  "machina-65": MACHINA65_ASSETS_LIST,
  "machina65": MACHINA65_ASSETS_LIST,
  "template-solecraft-pro": SOLECRAFT_ASSETS_LIST,
  "solecraft-run89": SOLECRAFT_ASSETS_LIST,
  "solecraft": SOLECRAFT_ASSETS_LIST,
  "template-fizzwick-soda-pro": FIZZWICK_ASSETS_LIST,
  "fizzwick-soda": FIZZWICK_ASSETS_LIST,
  "fizzwick": FIZZWICK_ASSETS_LIST,
  "template-toyberry-store-pro": TOYBERRY_ASSETS_LIST,
  "toyberry-store": TOYBERRY_ASSETS_LIST,
  "toyberry": TOYBERRY_ASSETS_LIST,
  "template-karmin-film-pro": KARMIN_ASSETS_LIST,
  "karmin-film": KARMIN_ASSETS_LIST,
  "karmin": KARMIN_ASSETS_LIST,
  "template-nexore-tee-pro": [
    "/templates/nexore-tee/nexore-tee-01-box-closed.jpg",
    "/templates/nexore-tee/nexore-tee-02-box-open.jpg",
    "/templates/nexore-tee/nexore-tee-03-tee-white.jpg",
    "/templates/nexore-tee/nexore-tee-04-patch-sheet.jpg",
    "/templates/nexore-tee/nexore-tee-04-patches-sheet.jpg",
    "/templates/nexore-tee/nexore-tee-05-letters-tray.jpg",
    "/templates/nexore-tee/nexore-tee-06-paper-texture.jpg",
    "/templates/nexore-tee/nexore-tee-07-sealed-bag.jpg",
    "/templates/nexore-tee/nexore-tee-08-press-pad.jpg",
  ],
  "nexore-tee": [
    "/templates/nexore-tee/nexore-tee-01-box-closed.jpg",
    "/templates/nexore-tee/nexore-tee-02-box-open.jpg",
    "/templates/nexore-tee/nexore-tee-03-tee-white.jpg",
    "/templates/nexore-tee/nexore-tee-04-patch-sheet.jpg",
    "/templates/nexore-tee/nexore-tee-04-patches-sheet.jpg",
    "/templates/nexore-tee/nexore-tee-05-letters-tray.jpg",
    "/templates/nexore-tee/nexore-tee-06-paper-texture.jpg",
    "/templates/nexore-tee/nexore-tee-07-sealed-bag.jpg",
    "/templates/nexore-tee/nexore-tee-08-press-pad.jpg",
  ],
  "template-nexore-case-pro": [
    "/templates/nexore-case/nexore-01-box-closed.jpg",
    "/templates/nexore-case/nexore-02-box-open.jpg",
    "/templates/nexore-case/nexore-03-case-white.jpg",
    "/templates/nexore-case/nexore-04-charms-sheet.jpg",
    "/templates/nexore-case/nexore-05-stars-tray.jpg",
    "/templates/nexore-case/nexore-06-paper-texture.jpg",
    "/templates/nexore-case/nexore-07-seal-pad.jpg",
  ],
  "nexore-case": [
    "/templates/nexore-case/nexore-01-box-closed.jpg",
    "/templates/nexore-case/nexore-02-box-open.jpg",
    "/templates/nexore-case/nexore-03-case-white.jpg",
    "/templates/nexore-case/nexore-04-charms-sheet.jpg",
    "/templates/nexore-case/nexore-05-stars-tray.jpg",
    "/templates/nexore-case/nexore-06-paper-texture.jpg",
    "/templates/nexore-case/nexore-07-seal-pad.jpg",
  ],
  "template-vesuvio-pizza-pro": [
    "/templates/vesuvio-pizza/scene/counter.jpg",
    "/templates/vesuvio-pizza/scene/box-closed.webp",
    "/templates/vesuvio-pizza/scene/box-base.webp",
    "/templates/vesuvio-pizza/scene/box-ajar.webp",
    "/templates/vesuvio-pizza/scene/timer.webp",
    "/templates/vesuvio-pizza/pizza/dough.webp",
    "/templates/vesuvio-pizza/pizza/sauce.webp",
    "/templates/vesuvio-pizza/pizza/crust-baked.webp",
    "/templates/vesuvio-pizza/pizza/pizza-baked-full.webp",
    "/templates/vesuvio-pizza/toppings/mozzarella-1.webp",
    "/templates/vesuvio-pizza/toppings/mozzarella-2.webp",
    "/templates/vesuvio-pizza/toppings/pepperoni-1.webp",
    "/templates/vesuvio-pizza/toppings/pepperoni-2.webp",
    "/templates/vesuvio-pizza/toppings/mushroom-1.webp",
    "/templates/vesuvio-pizza/toppings/mushroom-2.webp",
    "/templates/vesuvio-pizza/toppings/basil-1.webp",
    "/templates/vesuvio-pizza/toppings/basil-2.webp",
    "/templates/vesuvio-pizza/toppings/basil-3.webp",
    "/templates/vesuvio-pizza/toppings/olive-1.webp",
    "/templates/vesuvio-pizza/toppings/onion-1.webp",
    "/templates/vesuvio-pizza/toppings/onion-2.webp",
    "/templates/vesuvio-pizza/trays/tray-mozzarella.webp",
    "/templates/vesuvio-pizza/trays/tray-pepperoni.webp",
    "/templates/vesuvio-pizza/trays/tray-mushrooms.webp",
    "/templates/vesuvio-pizza/trays/tray-basil.webp",
    "/templates/vesuvio-pizza/trays/tray-olives.webp",
    "/templates/vesuvio-pizza/trays/tray-onion.webp",
    "/templates/vesuvio-pizza/hands/hand-open.webp",
    "/templates/vesuvio-pizza/hands/hand-pinch.webp",
    "/templates/vesuvio-pizza/hands/hand-ok.webp",
    "/templates/vesuvio-pizza/hands/hand-point.webp"
  ],
  "vesuvio-pizza": [
    "/templates/vesuvio-pizza/scene/counter.jpg",
    "/templates/vesuvio-pizza/scene/box-closed.webp",
    "/templates/vesuvio-pizza/scene/box-base.webp",
    "/templates/vesuvio-pizza/scene/box-ajar.webp",
    "/templates/vesuvio-pizza/scene/timer.webp",
    "/templates/vesuvio-pizza/pizza/dough.webp",
    "/templates/vesuvio-pizza/pizza/sauce.webp",
    "/templates/vesuvio-pizza/pizza/crust-baked.webp",
    "/templates/vesuvio-pizza/pizza/pizza-baked-full.webp",
    "/templates/vesuvio-pizza/toppings/mozzarella-1.webp",
    "/templates/vesuvio-pizza/toppings/mozzarella-2.webp",
    "/templates/vesuvio-pizza/toppings/pepperoni-1.webp",
    "/templates/vesuvio-pizza/toppings/pepperoni-2.webp",
    "/templates/vesuvio-pizza/toppings/mushroom-1.webp",
    "/templates/vesuvio-pizza/toppings/mushroom-2.webp",
    "/templates/vesuvio-pizza/toppings/basil-1.webp",
    "/templates/vesuvio-pizza/toppings/basil-2.webp",
    "/templates/vesuvio-pizza/toppings/basil-3.webp",
    "/templates/vesuvio-pizza/toppings/olive-1.webp",
    "/templates/vesuvio-pizza/toppings/onion-1.webp",
    "/templates/vesuvio-pizza/toppings/onion-2.webp",
    "/templates/vesuvio-pizza/trays/tray-mozzarella.webp",
    "/templates/vesuvio-pizza/trays/tray-pepperoni.webp",
    "/templates/vesuvio-pizza/trays/tray-mushrooms.webp",
    "/templates/vesuvio-pizza/trays/tray-basil.webp",
    "/templates/vesuvio-pizza/trays/tray-olives.webp",
    "/templates/vesuvio-pizza/trays/tray-onion.webp",
    "/templates/vesuvio-pizza/hands/hand-open.webp",
    "/templates/vesuvio-pizza/hands/hand-pinch.webp",
    "/templates/vesuvio-pizza/hands/hand-ok.webp",
    "/templates/vesuvio-pizza/hands/hand-point.webp"
  ],
  'template-dustline-dawn-pro': ['/templates/dustline-dawn/ride.mp4', '/templates/dustline-dawn/poster.webp', '/templates/dustline-dawn/p1.webp', '/templates/dustline-dawn/p2.webp', '/templates/dustline-dawn/p3.webp', '/templates/dustline-dawn/p4.webp', '/templates/dustline-dawn/p5.webp'],
  'template-pull-noodle-pro': ['/videos/pull-noodle.mp4'],
  'template-ferrari-nocturne': ['/videos/ferrari-nocturne.mp4'],
  'template-rose-nocturne': ['/videos/rose-nocturne-atelier.mp4'],
  'template-psyche-obsidian': ['/videos/psyche-obsidian-atelier.mp4'],
  'template-vortex-apex-pro': ['/videos/vortex-apex-obsidian.mp4'],
  'template-aerovoid-obsidian-pro': ['/videos/aerovoid-obsidian-parka.mp4'],
  'template-amarena-royale-pro': ['/videos/amarena-royale-cupcake.mp4'],
  'template-monolith-cacao-pro': ['/videos/monolith-cacao-glaze.mp4'],
  'template-levitas-cryo-pro': ['/videos/levitas-cryo-spheres.mp4'],
  'template-aura-obsidian-pro': ['/videos/aura-obsidian-botanica.mp4'],
  'template-aura-nocturne-pro': ['/videos/aura-nocturne-perfume.mp4'],
  'template-velvet-gelato-pro': ['/videos/velvet-cryo-gelato.mp4'],
  'template-zenith-elixir-pro': ['/videos/zenith-tea-elixir.mp4'],
  'template-chrono-x-pro': ['/videos/chrono-scrub.mp4'],
  'template-aura-sound-pro': ['/videos/headphones-scrub.mp4'],
};

export const PRO_TEMPLATES: Array<{ id: string; slug: string; title: string }> = [
  { id: 'template-orvik-quant-pro', slug: 'orvik-quant', title: 'ORVIK - Institutional Execution & Colocation' },
  { id: 'template-kineta-audio-pro', slug: 'kineta-audio', title: 'KINETA - Sculptural Reference Audio & Acoustic Lab' },
  { id: 'template-verron-cloud-pro', slug: 'verron-cloud', title: 'VERRON - Edge Compute & Isolate Runtime' },
  { id: 'template-helion-studio-pro', slug: 'helion-studio', title: 'HELION - Design & Engineering Studio' },
  { id: 'template-timberline-cabin-pro', slug: 'timberline-cabin', title: 'TIMBERLINE — Modular CLT Cabin & Architectural Studio' },
  { id: 'template-machina-65-pro', slug: 'machina-65', title: 'MACHINA 65 CNC Mechanical Keyboard & Acoustic Studio' },
  { id: 'template-solecraft-pro', slug: 'solecraft', title: 'SOLECRAFT — Run-89 Footwear Atelier & Box Studio' },
  { id: 'template-fizzwick-soda-pro', slug: 'fizzwick-soda', title: 'FIZZWICK — 3D WebGL Soda Can & 3-Pack Studio' },
  { id: 'template-toyberry-store-pro', slug: 'toyberry-store', title: 'TOYBERRY — Interactive 3D Toy Store & Self-Checkout Journey' },
  { id: 'template-karmin-film-pro', slug: 'karmin-film', title: 'KARMIN — 3-Film Scroll Cinema & Pigment Study' },
  { id: 'template-nexore-tee-pro', slug: 'nexore-tee', title: 'NEXORE TEE — Custom Animated T-Shirt Studio' },
  { id: 'template-nexore-case-pro', slug: 'nexore-case', title: 'NEXORE CASE — Custom Phone Case Builder' },
  { id: 'template-vesuvio-pizza-pro', slug: 'vesuvio-pizza', title: 'VESUVIO — Woodfired Artisanal Pizza Studio' },
  { id: 'template-dustline-dawn-pro', slug: 'dustline-dawn', title: 'DUSTLINE — Dawn Horseback Rides' },
  { id: 'template-pull-noodle-pro', slug: 'pull-noodle', title: 'PULL — Hand-Pulled Noodle Bar' },
  { id: 'template-flip-skate-pro', slug: 'flip-skate', title: 'FLIP — Skate Shop & Hardware Studio' },
  { id: 'template-panda-bakery-pro', slug: 'panda-bakery', title: 'PANDA — Artisanal Mochi & Pastry Bakery' },
  { id: 'template-capy-spa-pro', slug: 'capy-spa', title: 'CAPY — Yuzu Onsen & Botanical Bathhouse' },
  { id: 'template-bear-lift-pro', slug: 'bear-lift', title: 'BEAR LIFT — Heavy Strength & Barbell Club' },
  { id: 'template-burlit-coffee-pro', slug: 'burlit-coffee', title: 'BURLIT — Specialty Espresso Roastery' },
  { id: 'template-ironpaw-tools-pro', slug: 'ironpaw-tools', title: 'IRONPAW — Heavy-Duty Workshop Tools' },
  { id: 'template-lamborghini-revuelto-pro', slug: 'lamborghini-revuelto', title: 'Lamborghini Revuelto — V12 Hybrid Configurator' },
  { id: 'template-stayline-pro', slug: 'stayline', title: 'STAYLINE — Architectural Hospitality & Stays' },
  { id: 'template-aerovoid-obsidian-pro', slug: 'aerovoid-obsidian', title: 'Aerovoid Obsidian Technical Parka' },
  { id: 'template-vortex-apex-pro', slug: 'vortex-apex', title: 'Vortex Apex Corse Telemetry' },
  { id: 'template-chrono-x-pro', slug: 'chrono-x', title: 'Chrono X Titanium Horology' },
  { id: 'template-ferrari-nocturne', slug: 'ferrari-nocturne', title: 'Ferrari Nocturne Atelier' },
  { id: 'template-aura-sound-pro', slug: 'aura-sound', title: 'Aura Sound Pro Acoustic Studio' },
  { id: 'template-aura-nocturne-pro', slug: 'aura-nocturne', title: 'Aura Nocturne Parfum' },
  { id: 'template-aura-obsidian-pro', slug: 'aura-obsidian', title: 'Aura Obsidian Botanica' },
  { id: 'template-velvet-gelato-pro', slug: 'velvet-gelato', title: 'Velvet Cryo Gelato' },
  { id: 'template-zenith-elixir-pro', slug: 'zenith-elixir', title: 'Zenith Botanical Elixir' },
  { id: 'template-monolith-cacao-pro', slug: 'monolith-cacao', title: 'Monolith Obsidian Cacao' },
  { id: 'template-amarena-royale-pro', slug: 'amarena-royale', title: 'Amarena Royale Patisserie' },
  { id: 'template-levitas-cryo-pro', slug: 'levitas-cryo', title: 'Levitas Cryo Atelier' },
  { id: 'template-rose-nocturne', slug: 'rose-nocturne', title: 'Rose Nocturne Atelier' },
  { id: 'template-psyche-obsidian', slug: 'psyche-obsidian', title: 'Psyche Obsidian Atelier' },
  { id: 'template-vapor-obsidian', slug: 'vapor-obsidian', title: 'Vapor Obsidian Atelier' },
  { id: 'template-vantr-particle', slug: 'vantr-particle', title: 'Vantr Particle Reveal' },
  { id: 'template-portfolio-pro', slug: 'portfolio', title: 'NexFolio Portfolio Pro' },
  { id: 'template-ecommerce-pro', slug: 'ecommerce', title: 'NexStore E-Commerce Pro' },
  { id: 'template-nexcore-admin-pro', slug: 'nexcore-admin', title: 'NexCore Admin Pro' },
  { id: 'template-users-table-pro', slug: 'users-table', title: 'NexUsers Table Pro' },
  { id: 'template-auth-pro', slug: 'auth', title: 'NexAuth Identity Pro' },
  { id: 'template-ai-chat-interface', slug: 'ai-chat-interface', title: 'AI Chat Interface Pro' },
  { id: 'template-swagger-form-builder', slug: 'swagger-form-builder', title: 'Swagger Form Builder Pro' },
];

const KNOWN_PRO_TEMPLATE_NAMES = new Set<string>(
  PRO_TEMPLATES.flatMap((t) => [t.id, t.slug, `template-${t.slug}`, `${t.slug}-pro`])
);

export interface AddOptions {
  yes?: boolean;
  all?: boolean;
  overwrite?: boolean;
  pm?: PackageManager;
}

export async function addCommand(components: string[], options: AddOptions = {}): Promise<string[]> {
  const allRegistryKeys = Object.keys(canonicalRegistry);

  let targetComponents = components
    .flatMap((c) => c.split(','))
    .map((c) => c.trim())
    .filter(Boolean);
  if (options.all || targetComponents.includes('--all')) {
    targetComponents = allRegistryKeys;
    console.log(`\n\x1b[36mAdding all ${targetComponents.length} components from NexoreUI registry...\x1b[0m`);
  }

  if (targetComponents.length === 0) {
    console.error('\x1b[31mError: Please specify components to add or use --all.\x1b[0m');
    console.log('Example: npx nexoreui add button dialog table --all');
    return [];
  }

  let project = detectProject(process.cwd());
  const effectivePm = options.pm || project.packageManager;
  const hasPackageJson = fs.existsSync(path.join(project.baseDir, 'package.json'));

  if (!hasPackageJson) {
    try {
      const entries = fs.readdirSync(process.cwd(), { withFileTypes: true });
      const candidates = entries
        .filter((d) => d.isDirectory() && !d.name.startsWith('.') && d.name !== 'node_modules')
        .map((d) => d.name)
        .filter((dirName) => {
          const subPath = path.join(process.cwd(), dirName);
          return fs.existsSync(path.join(subPath, 'nexore.json')) || fs.existsSync(path.join(subPath, 'package.json'));
        });

      if (candidates.length > 0) {
        const targetCandidate = candidates[0];
        console.warn(`\n\x1b[33m\x1b[1mNotice: No package.json found in current directory (${process.cwd()}).\x1b[0m`);
        console.log(`Found a project in subdirectory: \x1b[36m\x1b[1m./${targetCandidate}\x1b[0m\n`);

        let shouldNavigate = options.yes;
        if (!options.yes) {
          const ans = await askQuestion(`Would you like to install components inside ./${targetCandidate}? (Y/n): `);
          shouldNavigate = !ans.trim() || ans.trim().toLowerCase() === 'y' || ans.trim().toLowerCase() === 'yes';
        }

        if (shouldNavigate) {
          console.log(`\x1b[32mOK Switching working directory to ./${targetCandidate}...\x1b[0m\n`);
          process.chdir(path.join(process.cwd(), targetCandidate));
          return addCommand(components, options);
        } else {
          console.error(`\x1b[31mInstallation cancelled. Please change into your project folder first:\x1b[0m`);
          console.log(`  \x1b[36mcd ${targetCandidate}\x1b[0m`);
          console.log(`  \x1b[36mnpx nexoreui add ${components.join(' ')}\x1b[0m\n`);
          return [];
        }
      }
    } catch {
    }

    console.error(`\x1b[31m\x1b[1mError: No React project (package.json) found in ${process.cwd()}.\x1b[0m`);
    console.error(`Please make sure you are inside your project folder before running \x1b[36mnpx nexoreui add\x1b[0m.\n`);
    return [];
  }

  console.log(`\n\x1b[34mDetected project type:\x1b[0m ${project.projectType.toUpperCase()}`);
  console.log(`\x1b[34mDetected package manager:\x1b[0m ${effectivePm}\n`);

  let customComponentsDir: string | undefined;
  let customUtilsFile: string | undefined;
  const resolveAliasPath = (aliasValue: string): string => {
    if (aliasValue.startsWith('~/')) {
      return aliasValue.replace(/^~\//, 'app/');
    }
    if (aliasValue.startsWith('@/')) {
      return aliasValue.replace(/^@\//, project.hasSrcDir ? 'src/' : '');
    }
    return aliasValue;
  };
  try {
    const configPath = path.join(project.baseDir, 'nexore.json');
    if (fs.existsSync(configPath)) {
      const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (cfg.aliases?.components) {
        customComponentsDir = resolveAliasPath(cfg.aliases.components);
      }
      if (cfg.aliases?.utils) {
        const utilBase = resolveAliasPath(cfg.aliases.utils);
        customUtilsFile = utilBase.endsWith('.ts') || utilBase.endsWith('.js') ? utilBase : `${utilBase}.ts`;
      }
    }
  } catch {
  }

  const componentsToInstall = new Set<string>();
  const templatesToInstall = new Set<string>();
  const invalidComponents: string[] = [];

  const queue = [...targetComponents.filter((c) => c !== '--all')];
  while (queue.length > 0) {
    const compName = queue.shift()!;
    const regItem = registry[compName];
    if (regItem) {
      const canonicalName = regItem.name;
      if (!componentsToInstall.has(canonicalName)) {
        componentsToInstall.add(canonicalName);
        if (regItem.componentsDependencies) {
          for (const dep of regItem.componentsDependencies) {
            queue.push(dep);
          }
        }
      }
    } else if (
      compName.startsWith('template-') ||
      compName.endsWith('-pro') ||
      KNOWN_PRO_TEMPLATE_NAMES.has(compName) ||
      TEMPLATE_MEDIA_ASSETS[compName] ||
      TEMPLATE_MEDIA_ASSETS[`template-${compName}`] ||
      TEMPLATE_MEDIA_ASSETS[`template-${compName}-pro`]
    ) {
      templatesToInstall.add(compName);
    } else {
      invalidComponents.push(compName);
    }
  }

  if (invalidComponents.length > 0) {
    console.error(`\x1b[31mError: Component(s) not found in registry: ${invalidComponents.join(', ')}\x1b[0m`);
    console.log('Run \x1b[32mnpx nexoreui list\x1b[0m to see all available components.');
    return [];
  }

  const fetchedTemplates: Array<{
    name: string;
    slug: string;
    fileName: string;
    content: string;
    dependencies: string[];
    assets: string[];
  }> = [];

  if (templatesToInstall.size > 0) {
    const config = readStoredConfig();
    const licenseKey = config.licenseKey;

    if (!licenseKey) {
      console.error('\n\x1b[31m\x1b[1mError: NexoreUI Pro license required\x1b[0m');
      console.error(
        `The following item(s) are Pro templates:\n  ${Array.from(templatesToInstall).map((t) => `\x1b[33m${t}\x1b[0m`).join(', ')}`
      );
      console.log('\nTo install Pro templates, authenticate with your Pro license key:');
      console.log('  \x1b[36mnpx nexoreui auth <your-license-key>\x1b[0m');
      console.log('\nNeed a Pro license? Get lifetime access at:');
      console.log('  \x1b[36mhttps://www.nexoreui.com/pricing\x1b[0m\n');
      return [];
    }

    const verifyRes = await verifyRemoteLicense(licenseKey);
    if (!verifyRes.valid) {
      console.error(`\n\x1b[31m\x1b[1mError: ${verifyRes.error || 'Invalid or revoked Pro license key'}\x1b[0m\n`);
      return [];
    }

    console.log(`\x1b[32mOK Verified Pro license for ${verifyRes.owner || 'authorized user'}.\x1b[0m`);

    for (const tName of templatesToInstall) {
      console.log(`\x1b[36mFetching Pro template from secure registry:\x1b[0m ${tName}...`);
      const tRes = await fetchRemoteTemplate(tName, licenseKey);
      if (!tRes.valid || !tRes.content) {
        console.error(`\x1b[31mError: ${tRes.error || `Could not retrieve template '${tName}'`}\x1b[0m`);
        return [];
      }
      fetchedTemplates.push({
        name: tRes.name || tName,
        slug: tRes.slug || tName.replace(/^template-/, ''),
        fileName: tRes.fileName || `${tName}.tsx`,
        content: tRes.content,
        dependencies: tRes.dependencies || ['framer-motion', 'lucide-react', 'clsx', 'tailwind-merge'],
        assets: tRes.assets || TEMPLATE_MEDIA_ASSETS[tName] || [],
      });
    }
  }

  const defaultComponentsDir =
    customComponentsDir ||
    (project.projectType === 'remix'
      ? 'app/components/ui'
      : project.hasSrcDir
        ? 'src/components/ui'
        : 'components/ui');
  const defaultUtilsFile =
    customUtilsFile ||
    (project.projectType === 'remix'
      ? 'app/lib/utils.ts'
      : project.hasSrcDir
        ? 'src/lib/utils.ts'
        : 'lib/utils.ts');

  let componentsDirInput = defaultComponentsDir;
  let utilsFileInput = defaultUtilsFile;

  if (!options.yes && !customComponentsDir) {
    const compPrompt = await askQuestion(`Where would you like to install the components? (default: ${defaultComponentsDir}): `);
    componentsDirInput = compPrompt.trim() || defaultComponentsDir;

    const utilsPrompt = await askQuestion(`Where should we create the utilities file (cn helper)? (default: ${defaultUtilsFile}): `);
    utilsFileInput = utilsPrompt.trim() || defaultUtilsFile;
  }

  const absoluteComponentsDir = path.resolve(project.baseDir, componentsDirInput);
  const absoluteUtilsFile = path.resolve(project.baseDir, utilsFileInput);

  console.log(`\x1b[33mInstalling components to:\x1b[0m ${absoluteComponentsDir}`);
  console.log(`\x1b[33mUsing cn helper from:\x1b[0m ${absoluteUtilsFile}\n`);

  ensureDir(absoluteComponentsDir);

  const didCreateCn = ensureCnUtil(absoluteUtilsFile);
  if (didCreateCn) {
    console.log(`\x1b[32mOK Created utilities file (cn helper) at:\x1b[0m ${utilsFileInput}`);
  }

  const npmDependencies = new Set<string>();
  npmDependencies.add('clsx');
  npmDependencies.add('tailwind-merge');
  npmDependencies.add('lucide-react');
  npmDependencies.add('framer-motion');
  npmDependencies.add('class-variance-authority');

  for (const compName of componentsToInstall) {
    const registryItem = registry[compName];
    const targetPath = path.join(absoluteComponentsDir, registryItem.fileName);

    copyComponentFile(registryItem.content, targetPath, absoluteUtilsFile);
    const displayRelPath = path.relative(project.baseDir, targetPath).replace(/\\/g, '/');
    console.log(`\x1b[32mOK Added component:\x1b[0m ${compName} -> ${displayRelPath}`);

    registryItem.dependencies.forEach((dep) => npmDependencies.add(dep));
  }

  for (const template of fetchedTemplates) {
    const targetDir = path.resolve(project.baseDir, project.hasSrcDir ? 'src/templates' : 'templates');
    ensureDir(targetDir);
    const targetPath = path.join(targetDir, template.fileName);

    copyComponentFile(template.content, targetPath, absoluteUtilsFile);
    const displayRelPath = path.relative(project.baseDir, targetPath).replace(/\\/g, '/');
    console.log(`\x1b[32mOK Added Pro template:\x1b[0m ${template.name} -> ${displayRelPath}`);

    if (template.assets && template.assets.length > 0) {
      for (const assetPath of template.assets) {
        const destPath = path.join(project.baseDir, 'public', assetPath.replace(/^\//, ''));
        if (!fs.existsSync(destPath)) {
          try {
            ensureDir(path.dirname(destPath));
            const assetUrl = `https://www.nexoreui.com${assetPath}`;
            console.log(`\x1b[36mDownloading media asset:\x1b[0m ${assetPath}...`);
            const res = await fetch(assetUrl);
            if (res.ok) {
              const arrayBuffer = await res.arrayBuffer();
              fs.writeFileSync(destPath, Buffer.from(arrayBuffer));
              console.log(`\x1b[32mOK Downloaded asset:\x1b[0m public${assetPath}`);
            }
          } catch {
          }
        }
      }
    }

    template.dependencies.forEach((dep) => npmDependencies.add(dep));
  }

  const depsArray = Array.from(npmDependencies);
  let depsToInstall = [...depsArray];
  try {
    const packageJsonPath = path.join(project.baseDir, 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const existingDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };
      depsToInstall = depsArray.filter((dep) => !existingDeps[dep]);
    }
  } catch {
  }

  if (depsToInstall.length > 0) {
    console.log(`\n\x1b[33mInstalling external dependencies:\x1b[0m ${depsToInstall.join(', ')}...`);
    let installCmd = 'npm install --legacy-peer-deps';
    if (effectivePm === 'pnpm') installCmd = 'pnpm add';
    else if (effectivePm === 'yarn') installCmd = 'yarn add';
    else if (effectivePm === 'bun') installCmd = 'bun add';

    try {
      execSync(`${installCmd} ${depsToInstall.join(' ')}`, {
        stdio: 'inherit',
        cwd: project.baseDir,
      });
      console.log('\x1b[32mOK Dependencies installed successfully.\x1b[0m');
    } catch {
      console.error('\x1b[31mFailed to install dependencies automatically. Please run:\x1b[0m');
      console.log(`  ${installCmd} ${depsToInstall.join(' ')}`);
    }
  }

  const totalCount = componentsToInstall.size + fetchedTemplates.length;
  console.log(`\n\x1b[32m\x1b[1mDone. ${totalCount} NexoreUI item(s) installed.\x1b[0m\n`);
  return Array.from(componentsToInstall);
}
