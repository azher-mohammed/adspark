# AdSpark — Free MVP

Turn any product link into ready-to-post image ads. **$0 to run:** no paid AI
APIs, no server, no account, no subscriptions.

## What v1 does (free)

- Paste a product URL (any Shopify product link, e.g. `gadgetsnaps.store`)
  — AdSpark reads the title, price and photos from the store's free `.js`
  JSON endpoint, falling back to Open Graph / JSON-LD for other pages.
- Generates **4 image ad variations** client-side from the product's own
  photos: Lifestyle, Product, Social and Offer — headline + price badge + CTA
  overlaid on the photo. No AI image API involved.
- **Download / share** the ads as PNGs (canvas render on web, view-shot
  capture on native; save to Photos on iOS/Android).
- Recent products + Library stored locally on the device (AsyncStorage).
- A built-in demo product (Galaxy Projector) so the flow works even when a
  pasted link cannot be loaded.
- Dark theme with orange accents, matching the approved mockup.

## Run it

```bash
npm install
npm run web        # web preview at http://localhost:8081
npm run ios        # dev build on iOS (needs a development build)
npm run android    # dev build on Android
npm run typecheck  # tsc --noEmit
npm run lint       # expo lint
npm run export:web # static web export into dist/
```

## iOS build (TestFlight) — one-time setup

The `.github/workflows/ios-build.yml` workflow runs an EAS production build
on demand (`workflow_dispatch`). Before the first run:

1. `npx eas-cli@latest login` (Expo account) and `npx eas-cli@latest init`
   to link this project — this writes the `projectId` into `app.json`.
2. Add the repo secret `EXPO_TOKEN` (an Expo access token).
3. Run the workflow from GitHub → Actions → "iOS Build (AdSpark)".
4. Submit the build to TestFlight with `eas submit` — only on the owner's word.

No build is submitted to TestFlight or the App Store automatically.

## Phase 2 (NOT in v1 — needs the owner's word + API keys)

- AI video ads (avatar / product-in-action) via HeyGen / Veo
- AI image generation from a text prompt (OpenAI image API)
- One-tap launch to Facebook & Instagram ads (Meta Marketing API)
- Ad credits & subscriptions (Stripe / in-app purchases)

## Tech

Expo SDK 58 + React Native + TypeScript + Expo Router. Same stack and
patterns as the Noel Chauffer driver app.
