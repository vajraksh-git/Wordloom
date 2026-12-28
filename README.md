# Wordloom

Wordloom is an educational AAC literacy prototype. Express offers a fixed communication board, free text and optional speech. Learning Studio, Grammar Workshop and Reading Lab offer guided practice. Educators can inspect a tab’s evidence or explore a separate fictional example.

## Run locally

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev`.

## Build and deploy

Run `npm run build` and publish the contents of `dist/` at the site root. This is a static application. The included `_redirects` file provides the single-page fallback on Netlify. On another static host, serve existing assets directly and rewrite application routes to `/index.html`. Check a direct visit and refresh at `/learn/grammar` after deployment. Run `npm run preview` to inspect the local production build.

## Evidence, privacy and credits

Wordloom’s learning effects are unvalidated. The 16 authored visual checks provide task-specific evidence. Letter & Sound Lab requires an educator to pronounce sounds and confirm delivery. Word models use local phoneme and whole-word recordings. Replaying the target sound is part of the task. Hints, narration, skips and retries stay outside independent accuracy. Preferences stay in local storage, learning records stay in session storage and communication drafts stay in memory. On shared devices, reset the session and close the tab. Some browser speech voices use a remote service.

The app bundles [Mulberry Symbols and adaptation credits](public/symbols/CREDITS.txt) under [CC BY-SA 4.0](public/symbols/LICENSE.txt), [Lucide interface icons](public/lucide-license.txt) and an original Wordloom mark. Typography uses installed system fonts. See [audio credits](public/audio/CREDITS.txt).
