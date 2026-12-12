const fs = require("fs");
const path = require("path");
const { createPool } = require(path.join(__dirname, "../apps/docs/node_modules/@vercel/postgres"));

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

const TEMPLATE_MEDIA_ASSETS = {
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
  "timberline-cabin": TIMBERLINE_ASSETS_LIST,
  "timberline": TIMBERLINE_ASSETS_LIST,
  "template-machina-65-pro": MACHINA65_ASSETS_LIST,
  "machina-65": MACHINA65_ASSETS_LIST,
  "machina65": MACHINA65_ASSETS_LIST,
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
  "template-dustline-dawn-pro": ["/templates/dustline-dawn/ride.mp4", "/templates/dustline-dawn/poster.webp", "/templates/dustline-dawn/p1.webp", "/templates/dustline-dawn/p2.webp", "/templates/dustline-dawn/p3.webp", "/templates/dustline-dawn/p4.webp", "/templates/dustline-dawn/p5.webp"],
  "dustline-dawn": ["/templates/dustline-dawn/ride.mp4", "/templates/dustline-dawn/poster.webp", "/templates/dustline-dawn/p1.webp", "/templates/dustline-dawn/p2.webp", "/templates/dustline-dawn/p3.webp", "/templates/dustline-dawn/p4.webp", "/templates/dustline-dawn/p5.webp"],
  "template-pull-noodle-pro": ["/videos/pull-noodle.mp4"],
  "pull-noodle-pro": ["/videos/pull-noodle.mp4"],
  "template-ferrari-nocturne": ["/videos/ferrari-nocturne.mp4"],
  "ferrari-nocturne": ["/videos/ferrari-nocturne.mp4"],
  "template-rose-nocturne": ["/videos/rose-nocturne-atelier.mp4"],
  "rose-nocturne": ["/videos/rose-nocturne-atelier.mp4"],
  "template-psyche-obsidian": ["/videos/psyche-obsidian-atelier.mp4"],
  "psyche-obsidian": ["/videos/psyche-obsidian-atelier.mp4"],
  "template-vortex-apex-pro": ["/videos/vortex-apex-obsidian.mp4"],
  "vortex-apex-pro": ["/videos/vortex-apex-obsidian.mp4"],
  "template-aerovoid-obsidian-pro": ["/videos/aerovoid-obsidian-parka.mp4"],
  "aerovoid-obsidian-pro": ["/videos/aerovoid-obsidian-parka.mp4"],
  "template-amarena-royale-pro": ["/videos/amarena-royale-cupcake.mp4"],
  "amarena-royale-pro": ["/videos/amarena-royale-cupcake.mp4"],
  "template-monolith-cacao-pro": ["/videos/monolith-cacao-glaze.mp4"],
  "monolith-cacao-pro": ["/videos/monolith-cacao-glaze.mp4"],
  "template-levitas-cryo-pro": ["/videos/levitas-cryo-spheres.mp4"],
  "levitas-cryo-pro": ["/videos/levitas-cryo-spheres.mp4"],
  "template-aura-obsidian-pro": ["/videos/aura-obsidian-botanica.mp4"],
  "aura-obsidian-pro": ["/videos/aura-obsidian-botanica.mp4"],
  "template-aura-nocturne-pro": ["/videos/aura-nocturne-perfume.mp4"],
  "aura-nocturne-pro": ["/videos/aura-nocturne-perfume.mp4"],
  "template-velvet-gelato-pro": ["/videos/velvet-cryo-gelato.mp4"],
  "velvet-gelato-pro": ["/videos/velvet-cryo-gelato.mp4"],
  "template-zenith-elixir-pro": ["/videos/zenith-tea-elixir.mp4"],
  "zenith-elixir-pro": ["/videos/zenith-tea-elixir.mp4"],
  "template-chrono-x-pro": ["/videos/chrono-scrub.mp4"],
  "chrono-x-pro": ["/videos/chrono-scrub.mp4"],
  "template-aura-sound-pro": ["/videos/headphones-scrub.mp4"],
  "aura-sound-pro": ["/videos/headphones-scrub.mp4"],
};

async function main() {
  const url = process.env.POSTGRES_URL || process.env.DATABASE_URL;
  if (!url) {
    console.error("Error: POSTGRES_URL or DATABASE_URL environment variable is missing.");
    process.exit(1);
  }

  const pool = createPool({ connectionString: url });
  console.log("Connected to Neon PostgreSQL.");

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pro_templates (
      id VARCHAR(100) PRIMARY KEY,
      slug VARCHAR(100) NOT NULL,
      name VARCHAR(200) NOT NULL,
      content TEXT NOT NULL,
      dependencies JSONB,
      assets JSONB,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  console.log("Verified table: pro_templates");

  const registryDir = path.join(__dirname, "../packages/cli/src/registry");
  const files = fs.readdirSync(registryDir).filter((f) => f.startsWith("template-") && f.endsWith(".ts"));

  console.log(`Found ${files.length} template registry files.`);

  for (const file of files) {
    const filePath = path.join(registryDir, file);
    const raw = fs.readFileSync(filePath, "utf-8");

    const id = file.replace(/\.ts$/, "");
    const slug = id.replace(/^template-/, "").replace(/-pro$/, "");

    let name = id;
    let dependencies = ["framer-motion", "lucide-react", "clsx", "tailwind-merge"];
    let content = "";

    const nameMatch = raw.match(/name:\s*["']([^"']+)["']/);
    if (nameMatch) name = nameMatch[1];

    const depsMatch = raw.match(/dependencies:\s*(\[[^\]]+\])/);
    if (depsMatch) {
      try {
        dependencies = JSON.parse(depsMatch[1].replace(/'/g, '"'));
      } catch {}
    }

    const contentMarker = 'content: `';
    const contentIdx = raw.indexOf(contentMarker);
    if (contentIdx !== -1) {
      const start = contentIdx + contentMarker.length;
      const end = raw.lastIndexOf('`');
      if (end > start) {
        content = raw.slice(start, end);
      }
    } else {
      const doubleQuoteMarker = 'content: "';
      const dqIdx = raw.indexOf(doubleQuoteMarker);
      if (dqIdx !== -1) {
        const start = dqIdx + doubleQuoteMarker.length;
        const end = raw.lastIndexOf('"');
        if (end > start) {
          content = raw.slice(start, end);
        }
      }
    }

    if (!content) {
      console.warn(`Warning: Could not extract content for ${file}`);
      continue;
    }

    const assets = TEMPLATE_MEDIA_ASSETS[id] || TEMPLATE_MEDIA_ASSETS[slug] || [];

    await pool.query(
      `INSERT INTO pro_templates (id, slug, name, content, dependencies, assets, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP)
       ON CONFLICT (id) DO UPDATE SET
         slug = EXCLUDED.slug,
         name = EXCLUDED.name,
         content = EXCLUDED.content,
         dependencies = EXCLUDED.dependencies,
         assets = EXCLUDED.assets,
         updated_at = CURRENT_TIMESTAMP`,
      [id, slug, name, content, JSON.stringify(dependencies), JSON.stringify(assets)]
    );

    console.log(`+ Seeded pro template: ${id} (slug: ${slug}, ${content.length} chars)`);
  }

  const { rows } = await pool.query("SELECT COUNT(*) AS count FROM pro_templates");
  console.log(`Successfully verified ${rows[0].count} pro templates stored in Neon PostgreSQL.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("Fatal seeding error:", err);
  process.exit(1);
});
