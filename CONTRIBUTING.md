# Contributing to RWD.Poker.Clock

Thank you for your interest in contributing to **RWD.Poker.Clock**!

## Ways to Contribute

- **Report a bug:** Open an issue using the Bug Report template.
- **Suggest an enhancement:** Open an issue using the Feature Request template.
- **Submit a pull request:** Fork the repository, create a branch, and open a PR for review.

All communication with maintainers happens through GitHub Issues, Pull Requests, and Security Advisories.

---

## Local Development Setup

```bash
# Install dependencies
make install

# Start local Vite dev server
make dev
```

Before opening a pull request, verify all checks pass locally:

```bash
make lint
make test
make build
```

---

## Project Conventions

1. **Architecture Separation:** Keep `src/domain/` pure TypeScript with zero React or browser DOM dependencies.
2. **Plain-Language Comments:** Write short, clear comments explaining *why* rather than restating code.
3. **Testing:** Add or update Vitest unit tests in `tests/` for any domain, validation, or service changes.
4. **Documentation Sync:** Update `README.md` or the in-app Help modal (`src/components/help/HelpModal.tsx`) when user-facing behavior or workflows change.

---

## Branch & Commit Guidelines

- **Never commit directly to `main`.** Always create a dedicated branch (e.g., `feat/<topic>`, `fix/<topic>`, `docs/<topic>`).
- Use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`, `refactor:`, `test:`).
- Complete the checklist in [the pull request template](.github/pull_request_template.md) when opening your PR.

---

## Code of Conduct

Please review and follow our [Code of Conduct](CODE_OF_CONDUCT.md) in all project spaces.
