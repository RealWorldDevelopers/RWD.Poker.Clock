# TODO

## Bugs
- [x] **Fix sound not working in between blinds** — Unlocked Web Audio on user interaction (`play`/`advance`/`unmute`), awaited `AudioContext.resume()` when suspended, and scheduled both chime notes on Web Audio time.

## Pending Tasks
- [x] **Plan and implement security for app** — Added strict production CSP (`script-src 'self'`), hardened JSON import & storage validation (1 MB cap, array/numeric bounds, control-character sanitization, prototype-pollution guards), verified `npm audit --omit=dev` (0 vulnerabilities), and confirmed Lighthouse (`97/100/100/100`, `csp-xss: 1`, 0 console errors).
- [ ] **Plan deployment options** — Evaluate hosting platforms (e.g., GitHub Pages, Cloudflare Pages, Netlify, AWS S3/CloudFront, custom domain, PWA hosting), base path configuration, and automated build/release pipelines.
- [ ] **Build a CI/CD plan** — Move repository to the `realworlddevelopers` GitHub organization before starting a pipeline, then define GitHub Actions workflows to test, lint, and publish with quality/approval gates and automated versioning.
- [x] **Run Lighthouse audit and optimize** — Achieved 97 Performance, 100 Accessibility, 100 Best Practices, and 100 SEO via modal lazy-loading, chip contrast fix, and button `aria-label` alignment.
- [x] **Add licensing files that fit in GitHub schema** — Added standard `LICENSE` (MIT License, Copyright (c) 2026 Real World Developers), `package.json` `"license": "MIT"` metadata, and README license section.
- [ ] **Set up repo for open source contribution** — Add `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`, and GitHub issue/PR templates for external contributors.
