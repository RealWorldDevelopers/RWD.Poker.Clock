# Security Policy

## Supported Versions

Security fixes are applied to the latest state on the `main` branch and included in the next release.

| Version | Supported          |
| ------- | ------------------ |
| `main`  | :white_check_mark: |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them privately using **GitHub Security Advisories** (the **Security** tab -> **Report a vulnerability** on this repository).

When submitting a report, please include:
- A clear description of the issue and potential impact
- Steps to reproduce or a minimal proof of concept (for example, a sample JSON file or browser console reproduction)
- Any suggested fix or mitigation if known

You can expect an initial response through the GitHub advisory thread.

---

## Security Scope

**RWD.Poker.Clock** is a 100% client-side, offline-first Progressive Web App with no backend server, authentication, or PII storage. Relevant security boundaries include:
- Content Security Policy (CSP) and edge response headers
- JSON tournament import parsing and input sanitization
- Client-side IndexedDB and `localStorage` session validation
