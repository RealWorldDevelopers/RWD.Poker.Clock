# RWD.Poker.Clock — Developer Guide

Welcome to **RWD.Poker.Clock**, an offline-first, cross-platform Texas Hold'em tournament clock application built with React, TypeScript, and modern web standards.

---

## 1. Quick Start & Makefile Commands

This repository provides a root `Makefile` to streamline common development tasks.

```bash
# Display all available targets with descriptions
make help

# Install dependencies cleanly
make install

# Start the Vite local development server
make dev

# Run strict TypeScript checks
make lint

# Run headless unit tests (Vitest)
make test

# Run unit tests in interactive watch mode
make test-watch

# Typecheck and build production application bundle
make build

# Preview production build locally
make preview

# Run Lighthouse performance and quality audit
make audit

# Clean build artifacts and caches
make clean
```

---

## 2. Technical Stack

| Component | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | **React 19** | Modern functional components, custom hooks, and reactive UI state. |
| **Language** | **TypeScript 5.7+** | Strict type safety across domain models and components. |
| **Bundler** | **Vite 6** | Ultra-fast HMR and optimized production bundling. |
| **Styling** | **Tailwind CSS v4** | Utility-first responsive styling with custom viewport sizing for distance legibility. |
| **Icons** | **Lucide React** | Crisp, lightweight icons for controls and navigation. |
| **Persistence** | **Dexie.js (IndexedDB)** | Structured client-side storage for tournament presets and runtime state. |
| **Audio Alerts** | **Web Audio API** | Synthesizes chime and bell tones client-side without external media assets. |
| **Screen Control** | **Screen Wake Lock API** | Keeps display awake during active tournament levels. |
| **Test Suite** | **Vitest** | Native Vite test runner for high-speed unit and integration testing. |

---

## 3. Architecture & Directory Layout

The codebase strictly enforces the separation of concerns: domain logic has zero dependencies on React or browser DOM APIs.

```
RWD.Poker.Clock/
├── .agents/                 # AI memory files (PROJECT_CONTEXT.md, AI_HANDOFF.md)
├── .github/                 # GitHub Actions workflows, CODEOWNERS, PR & issue templates
├── public/                  # Public web assets, icons, robots.txt, and edge _headers
├── src/
│   ├── domain/              # Pure domain logic (Zero React / DOM dependencies)
│   │   ├── models/          # TypeScript models (TournamentConfig, TournamentLevel, ChipDenomination, TimerState)
│   │   ├── engine/          # Pure delta-time arithmetic engine (timer-engine.ts)
│   │   ├── presets/         # Built-in tournament presets and chip configurations
│   │   └── validation/      # JSON import/export validation and schema verification
│   ├── storage/             # Persistence layer (Dexie IndexedDB repositories)
│   ├── services/            # Hardware APIs (Web Audio synth, Screen Wake Lock)
│   ├── hooks/               # Custom React hooks bridging UI to domain and services
│   ├── components/          # Feature components (Clock, Editor, Chips, Settings, Help)
│   ├── App.tsx              # Main layout and top-level view orchestration
│   ├── main.tsx             # React DOM entry point
│   └── index.css            # Global Tailwind CSS styles
├── tests/                   # Automated Vitest test suite
│   ├── domain/              # Pure domain tests (timer arithmetic, import/export validation)
│   ├── services/            # Service tests (audio-service)
│   └── smoke.test.ts        # Baseline smoke test
├── Makefile                 # Developer convenience commands
├── package.json             # Project dependencies and npm scripts
├── release-please-config.json # Automated versioning configuration
└── tsconfig.json            # TypeScript configuration
```

---

## 4. The Wall-Clock Timing Engine

Standard JavaScript `setInterval` drifts significantly when devices sleep, tabs lose focus, or browsers throttle background timers. To guarantee exact tournament timing:

- **Target Timestamp Arithmetic:** The timer calculates end times using wall-clock epoch milliseconds:
  $$\text{targetEndTimeMs} = \text{nowMs} + (\text{remainingSeconds} \times 1000)$$
- **Instant Catch-up:** Each tick calculates remaining time from current wall-clock delta:
  $$\text{remainingSeconds} = \max\left(0, \left\lceil \frac{\text{targetEndTimeMs} - \text{nowMs}}{1000} \right\rceil\right)$$
- **Drift-Free Pause/Resume:** Pausing freezes remaining seconds. Resuming recomputes a new `targetEndTimeMs` starting from the exact moment resume is pressed.

---

## 5. Development Standards & Conventions

### Plain-Language Comments
All code comments must follow project standards:
- Short, simple sentences that anyone can read.
- One idea per sentence.
- Plain words instead of jargon.
- Explain the *why* (intent) rather than restating the code.

### Continuous Documentation Synchronization
Whenever domain models, tournament rules, UI views, or developer workflows change:
1. Update this `README.md` developer guide.
2. Update the in-app Human User Help modal (`src/components/help/HelpModal.tsx`).
3. Update project memory files (`.agents/memory/PROJECT_CONTEXT.md` and `.agents/memory/AI_HANDOFF.md`).

---

## 6. User Operations & Keyboard Shortcuts

The application provides an accessible in-app Help Guide (`?` or Help button) covering:

| Key / Action | Function |
| :--- | :--- |
| `Space` | Play / Pause the tournament clock |
| `→` (Right Arrow) | Advance to the next level |
| `←` (Left Arrow) | Rewind to previous level / restart current round |
| `↑` (Up Arrow) | Add 1 minute (+1m) to remaining time |
| `↓` (Down Arrow) | Subtract 1 minute (-1m) from remaining time |
| `F` | Toggle fullscreen table kiosk mode |
| `M` | Mute / unmute audio chimes |
| `?` or `H` | Open in-app User Help modal |
| **Chips** | Click chip legend to configure colors and custom denominations |
| **Structure** | Click Structure to edit blind schedules and insert breaks |
| **Backup** | Click Settings > Backup & Share to export/import tournament JSON files |

---

## 7. Lighthouse Audit & PWA Standards

The production application is verified with Google Lighthouse and adheres to all Progressive Web App criteria:

- **Performance:** **97 / 100**
- **Accessibility:** **100 / 100** (High-contrast WCAG-compliant chip colors, ARIA attributes, semantic HTML)
- **Best Practices:** **100 / 100** (Strict production CSP via `vite.config.ts`, zero console errors)
- **SEO:** **100 / 100** (Meta descriptions, valid `robots.txt`, mobile-friendly viewport)
- **Offline & PWA Installability:**
  - Complete precaching via Workbox service worker (`sw.js`).
  - Web App Manifest with standalone display mode, maskable and standard PNG icons (192x192, 512x512).
  - Apple touch icon and meta tags for iOS Safari home screen installation.
  - Native browser install prompt integration (`usePwaInstall`).

### Production PWA Installation & User Experience

When the application is published to any HTTPS hosting environment, users can install the poker clock directly onto their devices as a native application:

1. **Desktop (Google Chrome, Microsoft Edge, Brave):**
   - An **"Install" icon** (computer monitor with a down arrow) automatically appears on the right side of the browser's address bar.
   - The in-app **"Install"** button in the header bar and **Settings** dialog will activate.
   - Clicking install adds the clock to the system application launcher (macOS Applications, Windows Start Menu/Taskbar, or Linux launcher), running in a clean, standalone window without browser tabs or address bars.

2. **Android (Chrome & Samsung Internet):**
   - A native "Add to Home screen" / "Install App" prompt appears at the bottom of the screen, or the user can tap the in-app **"Install"** button.
   - The application installs directly into the app drawer and home screen with the official Real World Developers icon.

3. **iOS & iPadOS (Apple Safari):**
   - Users tap the **Share** button in Safari and select **"Add to Home Screen"**.
   - Due to the configured Apple touch meta tags and icon, the clock launches full-screen in kiosk mode with zero Safari navigation bars.

4. **100% Offline Capability:**
   - After installation (or upon the first visit in any modern browser), all application code, styles, sound synthesizers, and database storage are permanently cached on the client device.
   - Tournaments can be run entirely without an internet connection (e.g. in basements, community halls, or flight mode).

---

## 8. Deployment (Cloudflare Pages)

Production builds are static PWA bundles (`dist/`) hosted on **Cloudflare Pages** (project `rwd-poker-clock`) at **`https://poker.rwdevs.com`**:

- **Hosting Platform:** Cloudflare Pages (Direct Upload via GitHub Actions so deploys are release-only, not per-commit).
- **Custom Domain:** `poker.rwdevs.com` (`CNAME` in `rwdevs.com` DNS; root `/` paths in `vite.config.ts` and `index.html`).
- **Edge Security Headers:** [`public/_headers`](public/_headers) is copied to `dist/_headers` during `make build` to enforce `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, `frame-ancestors 'none'`, and `no-cache` on `/sw.js`.
- **Release Cadence:** Production deploys run **on releases only** (via GitHub Actions and `wrangler pages deploy`).

---

## 9. CI/CD & Releases

Automation in `realworlddevelopers/RWD.Poker.Clock` uses three GitHub Actions workflows:

- **CI Quality Gates ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)):** Runs on all PRs and pushes to `main`, enforcing `npm ci`, `npm audit --audit-level=high`, `npm run lint` (`tsc --noEmit`), `npm run test` (`vitest run`), and `npm run build` (`tsc -b && vite build`). Required by `main` branch protection before merging.
- **Automated Versioning ([`.github/workflows/release.yml`](.github/workflows/release.yml)):** Runs `release-please` on `main` ([`release-please-config.json`](release-please-config.json) + [`.release-please-manifest.json`](.release-please-manifest.json)) to manage Release PRs (`package.json` + `CHANGELOG.md`) and invokes `publish.yml` when `release_created == 'true'`.
- **Release-Only Publish ([`.github/workflows/publish.yml`](.github/workflows/publish.yml)):** Triggered via `workflow_call` from `release.yml` (or manually via `workflow_dispatch`), re-runs lint, unit tests, and build on the release tag, requires GitHub `production` environment approval, and deploys `dist/` to Cloudflare Pages via `cloudflare/wrangler-action@v3`.

---

## 10. Contributing

Contributions are welcome via GitHub Issues and Pull Requests! Before getting started, please review:
- [Contributing Guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security Policy](SECURITY.md)

---

## 11. License
This project is licensed under the [MIT License](LICENSE).

