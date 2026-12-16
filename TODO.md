# TODO

## Bugs
- [x] **Fix sound not working in between blinds** — Unlocked Web Audio on user interaction (`play`/`advance`/`unmute`), awaited `AudioContext.resume()` when suspended, and scheduled both chime notes on Web Audio time.

## Pending Tasks
- [x] **Plan and implement security for app** — Added strict production CSP (`script-src 'self'`), hardened JSON import & storage validation (1 MB cap, array/numeric bounds, control-character sanitization, prototype-pollution guards), verified `npm audit --omit=dev` (0 vulnerabilities), and confirmed Lighthouse (`97/100/100/100`, `csp-xss: 1`, 0 console errors).
- [x] **Plan deployment options** — Selected Cloudflare Pages (free tier, multi-app & GitHub Org compatible) with custom domain `poker.rwdevs.com`, release-only production deploys, `public/_headers` edge security headers, and documented the plan in `README.md`.
- [x] **Implement Cloudflare Pages deployment** — Created the `rwd-poker-clock` Cloudflare Pages project, attached `poker.rwdevs.com` in `rwdevs.com` DNS, configured `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` GitHub secrets, and verified live edge security headers, CSP, `/sw.js`, and `/manifest.webmanifest` at `https://poker.rwdevs.com`.
- [x] **Build a CI/CD plan** — Planned `ci.yml`, `release.yml`, and `publish.yml` aligned with `RWD.Infrastructure.Diagram` (`npm audit`, `lint`, `build`, `test` gates, `release-please` automated versioning, `production` approval, and release-only Cloudflare Pages deploys).
- [x] **Implement CI/CD workflows** — Added `.github/workflows/ci.yml`, `release.yml`, `publish.yml`, `release-please-config.json`, and `.release-please-manifest.json` with `production` environment deployment target; configure branch protection and `production` required reviewers in GitHub Settings after merging to `main`.
- [x] **Run Lighthouse audit and optimize** — Achieved 97 Performance, 100 Accessibility, 100 Best Practices, and 100 SEO via modal lazy-loading, chip contrast fix, and button `aria-label` alignment.
- [x] **Add licensing files that fit in GitHub schema** — Added standard `LICENSE` (MIT License, Copyright (c) 2026 Real World Developers), `package.json` `"license": "MIT"` metadata, and README license section.
- [x] **Set up repo for open source contribution** — Added `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` (Contributor Covenant v2.1), `SECURITY.md`, and `.github/ISSUE_TEMPLATE/` (`bug_report.yml`, `feature_request.yml`, `config.yml`), plus linked them in `README.md`.
