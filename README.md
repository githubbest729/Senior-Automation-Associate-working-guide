# Senior Automation Associate Working Guide (PWA)
React + TypeScript + Vite. Static, offline-capable, data stored locally (localStorage). Export/import JSON in Settings.

## Run
`npm install` then `npm run dev` (local) or `npm run build && npm run preview`.

## Deploy to GitHub Pages
Target: https://githubbest729.github.io/Senior-Automation-Associate-working-guide/
1. Create the repo `Senior-Automation-Associate-working-guide`, unzip this project into it, push to `main`.
2. Repo Settings > Pages > Source: **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` builds and publishes.
3. Base path is set in `vite.config.ts`; routing uses hash URLs so refresh works on Pages.

## Offline
`public/sw.js` caches visited same-origin files (cache-first) with `offline.html` fallback. Open the app once online first. No credentials are cached or stored.

## PWA assets and audit (v1.1.0)
Icons (any + maskable), favicon.ico, apple-touch-icon, mstile, OG/Twitter images (1200x630), 404.html (redirects to the app), robots.txt, sitemap.xml, privacy.html, `.well-known/security.txt` (served only under the project path on Pages, so not discoverable at the domain root).
Service worker: cache name stamped per build, app shell precached, navigations network-first (so deployments update), assets cache-first, old caches deleted, in-app "new version" banner.

**Not done:** manifest screenshots. No browser was available to capture real ones, and the manifest does not reference any. To add: run the app with `npm run build && npm run preview`, capture 540x960 and 1280x720 images into `public/screenshots/`, and add `screenshots` entries with `form_factor` `narrow`/`wide`.
**Not browser-tested:** layouts, install, offline and update flows were verified by build and file checks only. Check in Chrome DevTools > Application after deploying.

## Limitations
Plain CSS instead of Tailwind; text labels instead of Lucide icons; localStorage instead of IndexedDB; the planner is step-based, not drag-and-drop; the request builder previews only. Lesson content is a compact starter set meant to be extended in `src/data.ts`.
