# Lumen & Line — Custom Photo Zebra Blinds

A Next.js (App Router) + TypeScript + Tailwind CSS store where customers upload a picture, see it printed on a realistic zebra blind, size it, position it and order multiple custom designs.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
npm run lint
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage (hero, how it works, inspiration, benefits, FAQ) |
| `/designer` | Design Studio. Deep links: `?sample=<id>`, `?edit=<cartItemId>` |
| `/cart` | Itemised cart (edit / quantity / remove) |
| `/checkout` | Contact, addresses, shipping method, payment placeholder |
| `POST /api/checkout` | Payment stub — returns 501 until a provider is connected |

## Architecture

```
types/                      Strongly typed models (design, product, cart/pricing)
lib/config/                 Product spec (limits, presets, colours, bands) + sample art   ← PLACEHOLDER values
lib/pricing/                Pricing config + pure calculation functions                   ← PLACEHOLDER values
lib/blind-rendering/        Canvas render engine: scene layout, geometry (cover-fit, crop, PPI), textures
lib/image-processing/       Upload validation/decoding, preview downscale, ref-counted image cache
lib/storage/                IndexedDB image repository, localStorage adapter, image garbage collection
lib/validation/             Dimension, file and checkout validation
lib/checkout/               Order payload builder + payment provider client
stores/                     Zustand stores (designs, cart) persisted to localStorage
components/blind-visualizer BlindCanvas (interactive), DesignPreview, thumbnails
components/customization    Studio: photo / size / adjust / style panels, design switcher, actions
components/{cart,checkout,homepage,layout,common,image-upload}
```

### Key decisions

- **Rendering:** HTML Canvas. The image is mapped onto the full fabric with a uniform "cover" scale (never stretched), baked once into an offscreen "print" bitmap with a weave texture, then sliced into opaque bands. Sheer bands show the window behind through a translucent voile; the rear layer's printed band shows through when the blind is closed. The same renderer drives the studio, thumbnails and marketing previews.
- **Images:** the original file is stored untouched in IndexedDB (localStorage is too small); a ≤2400px preview is used on screen. Object URLs are ref-counted and revoked. Unreferenced images are garbage-collected.
- **Production data:** each cart item stores an independent design snapshot plus a normalised crop rectangle on the original image.
- **Backend-ready:** swap `lib/storage/image-store.ts` (`ImageRepository`) and `lib/storage/persist-storage.ts` (zustand `StateStorage`) for API-backed implementations; implement Stripe in `app/api/checkout/route.ts` (recompute prices server-side and upload originals).

> Manufacturing limits, band sizes and all prices are placeholders — edit `lib/config/product-config.ts` and `lib/pricing/pricing-config.ts`.
