# TODO

## Bugs
- [x] **Fix sound not working in between blinds** — Unlocked Web Audio on user interaction (`play`/`advance`/`unmute`), awaited `AudioContext.resume()` when suspended, and scheduled both chime notes on Web Audio time.

## Pending Tasks
- [ ] **Plan and implement security for app** — Define Content Security Policy (CSP) meta/headers for the standalone PWA, review and strengthen input sanitization on imported JSON and user text inputs, and assess client-side storage hygiene and the offline threat model.
- [ ] **Plan deployment options** — Evaluate hosting platforms (e.g., GitHub Pages, Cloudflare Pages, Netlify, AWS S3/CloudFront, custom domain, PWA hosting), base path configuration, and automated build/release pipelines.
- [ ] **Build a CI/CD plan** — Define GitHub Actions workflows to test, lint, and publish, including quality/approval gates and automated versioning.
- [ ] **Run Lighthouse audit and optimize** — Run the app against Lighthouse and adjust for the best reasonable scores across Performance, Accessibility, Best Practices, and SEO.
