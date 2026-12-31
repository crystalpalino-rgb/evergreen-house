#!/usr/bin/env bash
# Produce a Vercel Build Output API bundle (.vercel/output) for this site, then
# deploy it with:  bunx vercel deploy --prebuilt
#
# Why Build Output API instead of Vercel's Vite/framework detection:
#  - TanStack Start emits a host-agnostic fetch handler (dist/server/server.js)
#    that dynamic-imports its own ./assets chunks and externalizes node deps.
#    Letting Vercel trace/detect that is fragile.
#  - Bundling it into one self-contained file (deps + dynamic chunks inlined) in a
#    single render.func removes all tracing/detection risk. vercel-entry.ts adapts
#    the Node (req,res) launcher to the web fetch handler.
set -euo pipefail
cd "$(dirname "$0")"
umask 002

echo "[1/5] generate sitemaps from database"
# Load env vars for DB access - Bun auto-loads .env but we need it for the generation script.
# .env is gitignored, so it is absent on Vercel build machines (there the vars come
# from the project environment); the guard keeps "set -e" from aborting the build.
if [ -f .env ]; then
  set -a; source .env; set +a
fi
bun run scripts/generate-sitemaps.ts || echo "⚠ sitemap generation skipped (DB may not be available)"
echo "[2/5] merchant feed is served from the database at request time (no static file)"
echo "[3/5] vite build (light - safe under the sandbox memory cap)"
# The workspace starts as sources only (deps live with the image's pre-built
# placeholder copy); no-op once node_modules is current.
bun install
bun run build

echo "[4/5] assemble .vercel/output (Build Output API v3)"
rm -rf .vercel/output
mkdir -p .vercel/output/functions/render.func
cp -R dist/client .vercel/output/static
rm -f .vercel/output/static/index.html   # SSR owns "/", not a static shell

echo "[5/5] bundle SSR handler + deps into the render function"
bun build vercel-entry.ts --target node \
  --outfile .vercel/output/functions/render.func/index.mjs

cat > .vercel/output/functions/render.func/.vc-config.json <<'JSON'
{ "runtime": "nodejs22.x", "handler": "index.mjs", "launcherType": "Nodejs", "supportsResponseStreaming": true, "maxDuration": 60 }
JSON
cat > .vercel/output/config.json <<'JSON'
{
  "version": 3,
  "crons": [
    {
      "path": "/api/cron/refresh-prices",
      "schedule": "0 9 * * *"
    }
  ],
  "redirects": [
    {
      "source": "/styles",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/organic-modern",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/minimalist",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/farmhouse",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/coastal",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/cozy",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/modern",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/boho",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/glam",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/style/traditional",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/collection/organic-modern",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/collection/minimalist",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/collection/farmhouse",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/collection/coastal",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/collection/cozy",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/collection/outdoor",
      "destination": "/room/patio",
      "statusCode": 301
    },
    {
      "source": "/room/outdoor",
      "destination": "/room/patio",
      "statusCode": 301
    },
    {
      "source": "/collections/moody-tablescape-edit",
      "destination": "/collections/moody-thanksgiving-edit",
      "permanent": true
    },
    {
      "source": "/collections/luxe-christmas-tree",
      "destination": "/collections/luxe-christmas-tree-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/cozy-christmas-bedroom",
      "destination": "/collections/cozy-christmas-bedroom-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/heritage-christmas",
      "destination": "/collections/heritage-christmas-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/holiday-hosting",
      "destination": "/collections/holiday-hosting-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/thanksgiving-table",
      "destination": "/collections/thanksgiving-table-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/moody-thanksgiving",
      "destination": "/collections/moody-thanksgiving-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/thanksgiving-hosting",
      "destination": "/collections/thanksgiving-hosting-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/thanksgiving-welcome",
      "destination": "/room/entryway",
      "statusCode": 301
    },
    {
      "source": "/collections/thanksgiving-welcome-edit",
      "destination": "/room/entryway",
      "statusCode": 301
    },
    {
      "source": "/collections/kitchen-organization",
      "destination": "/collections/kitchen-organization-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/cozy-bedroom",
      "destination": "/collections/cozy-bedroom-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/entryway",
      "destination": "/collections/entryway-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/timeless-bedroom",
      "destination": "/collections/timeless-bedroom-edit",
      "statusCode": 301
    },
    {
      "source": "/collections/vintage-christmas",
      "destination": "/collections/vintage-christmas-edit",
      "statusCode": 301
    },
    {
      "source": "/collection/bedroom",
      "destination": "/room/bedroom",
      "statusCode": 301
    },
    {
      "source": "/collection/bathroom",
      "destination": "/room/bathroom",
      "statusCode": 301
    },
    {
      "source": "/collection/kitchen",
      "destination": "/room/kitchen",
      "statusCode": 301
    },
    {
      "source": "/collection/dining-room",
      "destination": "/room/dining-room",
      "statusCode": 301
    },
    {
      "source": "/collection/living-room",
      "destination": "/room/living-room",
      "statusCode": 301
    },
    {
      "source": "/collection/office",
      "destination": "/room/office",
      "statusCode": 301
    },
    {
      "source": "/collection/patio",
      "destination": "/room/patio",
      "statusCode": 301
    },
    {
      "source": "/collection/entryway",
      "destination": "/room/entryway",
      "statusCode": 301
    },
    {
      "source": "/collection/nursery",
      "destination": "/room/nursery",
      "statusCode": 301
    },
    {
      "source": "/room/holiday",
      "destination": "/collection/holiday",
      "statusCode": 301
    },
    {
      "source": "/evergreen-house/privacy",
      "destination": "/privacy",
      "permanent": true
    },
    {
      "source": "/privacy-policy",
      "destination": "/privacy",
      "permanent": true
    },
    {
      "source": "/product/dwllza-kitchen-cereal-containers-storage-organization",
      "destination": "/product/dwllza-kitchen-cereal-containers-storage",
      "statusCode": 301
    },
    {
      "source": "/product/idesign-clear-plastic-egg-holder-organization",
      "destination": "/product/idesign-clear-plastic-egg-holder",
      "statusCode": 301
    },
    {
      "source": "/product/bedsure-duvet-cover-oversized-queen-fall",
      "destination": "/product/bedsure-duvet-cover-oversized-queen",
      "statusCode": 301
    },
    {
      "source": "/product/hyde-lane-soft-faux-rabbit-fall",
      "destination": "/product/hyde-lane-soft-faux-rabbit",
      "statusCode": 301
    },
    {
      "source": "/product/foindtower-pack-of-2-textured-boucle-fall",
      "destination": "/product/foindtower-pack-of-2-textured-boucle-78oc",
      "statusCode": 301
    },
    {
      "source": "/product/miulee-pillow-insert-12x20-inch-decorative-fall",
      "destination": "/product/miulee-pillow-insert-12x20-inch-decorative-c2w7",
      "statusCode": 301
    },
    {
      "source": "/product/portable-mini-handheld-fan-small-rechargeable",
      "destination": "/product/portable-mini-handheld-fan-small-rechargeable-summer",
      "statusCode": 301
    },
    {
      "source": "/product/yeti-rambler-20-oz-stainless-steel-summer",
      "destination": "/product/yeti-rambler-20-oz-stainless-steel",
      "statusCode": 301
    },
    {
      "source": "/product/easter-decorations-for-home-3pcs-gold",
      "destination": "/product/easter-decorations-for-home-3pcs-gold-jqxu",
      "statusCode": 301
    },
    {
      "source": "/product/utopia-bedding-queen-comforter-duvet-insert",
      "destination": "/product/utopia-bedding-queen-comforter-duvet-insert-3d2v",
      "statusCode": 301
    },
    {
      "source": "/product/durable-flexible-easy-to-use-spill-dining-room",
      "destination": "/product/durable-flexible-easy-to-use-spill",
      "statusCode": 301
    },
    {
      "source": "/product/artificial-olive-trees-7-ft-tall",
      "destination": "/product/vivatrees-olive-trees-artificial-indoor-7ft-tall-faux-olive-tree-with-white-tall-planter",
      "statusCode": 301
    },
    {
      "source": "/product/bell-door-decor-bells-christmas-bells",
      "destination": "/product/deco-79-gold-cow-bell-4-bells-on-jute-hanging-rope",
      "statusCode": 301
    },
    {
      "source": "/journal",
      "destination": "/blog",
      "statusCode": 301
    },
    {
      "source": "/christmas-holiday",
      "destination": "/collection/holiday",
      "statusCode": 301
    },
    {
      "source": "/room/baby",
      "destination": "/kids-room-makeovers",
      "statusCode": 301
    },
    {
      "source": "/journal/pantry-organization-ideas",
      "destination": "/blog/pantry-organization-ideas",
      "statusCode": 301
    },
    {
      "source": "/blog/teen-room-ideas",
      "destination": "/blog/teen-rooms-ideas",
      "statusCode": 301
    },
    {
      "source": "/blog/the-reset-list-17-finds-for-a-home-that-runs-itself",
      "destination": "/blog/the-reset-list-17-finds",
      "statusCode": 301
    },
    {
      "source": "/january-reset",
      "destination": "/seasonal",
      "statusCode": 301
    },
    {
      "source": "/reset-list",
      "destination": "/blog/the-reset-list-17-finds",
      "statusCode": 301
    },
    {
      "source": "/products.csv",
      "destination": "/google-merchant-feed.xml",
      "statusCode": 301
    },
    {
      "source": "/feed.xml",
      "destination": "/google-merchant-feed.xml",
      "statusCode": 301
    },
    {
      "source": "/merchant-feed.xml",
      "destination": "/google-merchant-feed.xml",
      "statusCode": 301
    },
    {
      "source": "/pinterest-feed.xml",
      "destination": "/google-merchant-feed.xml",
      "statusCode": 301
    },
    {
      "source": "/pinterest-feed.csv",
      "destination": "/google-merchant-feed.xml",
      "statusCode": 301
    },
    {
      "source": "/google-merchant-feed",
      "destination": "/google-merchant-feed.xml",
      "statusCode": 301
    },
    {
      "source": "/collection/$collection",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/collection/%24collection",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/product/$slug",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/product/%24slug",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/product/geelin-3-pcs-fall-decoration-terracotta-pumpkins-outdoor-3-size-orange",
      "destination": "/room/fall",
      "statusCode": 301
    },
    {
      "source": "/product/mimorou-6-sets-glass-apothecary-jars-with-lid-scoop-candy-jars-novel",
      "destination": "/room/kitchen",
      "statusCode": 301
    },
    {
      "source": "/product/smeg-2-slice-toaster",
      "destination": "/product/smeg-2-slice-retro-toaster-champagne",
      "statusCode": 301
    },
    {
      "source": "/product/mopio-blake-entertainment-center-tv-stand-black-oak-4-units-with-hutch",
      "destination": "/room/living-room",
      "statusCode": 301
    },
    {
      "source": "/product/xph-christmas-bell-kitchen-towels-set-of-2",
      "destination": "/collection/holiday",
      "statusCode": 301
    },
    {
      "source": "/product/tempus-16-artificial-fall-wooden-beads-wreath-with-leaves-chrysanthemums-mini-pumpkins-handcrafted-harvest-decor-for-fro",
      "destination": "/room/fall",
      "statusCode": 301
    },
    {
      "source": "/product/bodyhealth-perfectamino-powder-bcaa-and-eaa-powder-for-pre-and-post-workout-amino-acid-energy-drink-for-men-and-women-to",
      "destination": "/collections",
      "statusCode": 301
    },
    {
      "source": "/product/astylish-women-2026-gingham-shirts-ruffle-tops-fall-clothes",
      "destination": "/apparel",
      "statusCode": 301
    },
    {
      "source": "/product/bedsure-100-washed-cotton-duvet-cover-fall",
      "destination": "/room/bedroom",
      "statusCode": 301
    },
    {
      "source": "/product/smeg-mini-50-s-retro-style",
      "destination": "/product/smeg-mini-50s-retro-style",
      "statusCode": 301
    },
    {
      "source": "/product/dw-llza-kitchen-cereal-containers-storage",
      "destination": "/product/dwllza-kitchen-cereal-containers-storage",
      "statusCode": 301
    },
    {
      "source": "/sitemap-collections.xml",
      "destination": "/sitemap.xml",
      "statusCode": 301
    }
  ],
  "routes": [
    { "handle": "filesystem" },
    { "src": "/(.*)", "dest": "/render" }
  ],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/(.*).js",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/(.*).css",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/images/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    },
    {
      "source": "/sitemap(.*).xml",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=86400" }
      ]
    },
    {
      "source": "/google-merchant-feed.xml",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=300, s-maxage=300" }
      ]
    },
    {
      "source": "/admin",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" },
        { "key": "Cache-Control", "value": "no-store, max-age=0" }
      ]
    },
    {
      "source": "/admin/(.*)",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" },
        { "key": "Cache-Control", "value": "no-store, max-age=0" }
      ]
    },
    {
      "source": "/marketing",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" },
        { "key": "Cache-Control", "value": "no-store, max-age=0" }
      ]
    },
    {
      "source": "/marketing/(.*)",
      "headers": [
        { "key": "X-Robots-Tag", "value": "noindex, nofollow" },
        { "key": "Cache-Control", "value": "no-store, max-age=0" }
      ]
    }
  ]
}
JSON

echo "done -> .vercel/output ready for: bunx vercel deploy --prebuilt"
