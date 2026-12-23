# Security Policy

## Supported Versions

Only the latest commit on the `main` branch (deployed to GitHub Pages) is actively supported with security updates.

| Version | Supported |
| :--- | :---: |
| `2.0.x` (`main`) | Yes |
| `< 2.0.0` | No |

## Architecture & Security Controls

`iran-student-loan-index` is a static, client-side web application with no backend server, no database, no authentication, no cookies, no analytics, and no runtime network calls (`connect-src 'none'` in production builds).

- Production Content Security Policy (`default-src 'self'`, `script-src 'self'`, `connect-src 'none'`, `object-src 'none'`, `form-action 'none'`) is injected at build time.
- Query-string state parameters are strictly allowlisted before use.
- Source metadata rendered from `data/sources.json` is HTML-escaped and restricted to `https://` URLs.
- GitHub Actions workflows enforce least-privilege `permissions` and pin third-party actions to full commit SHAs.
- GitHub Secret Scanning, Push Protection, and Dependabot Security Updates are enabled on this repository.

## Reporting a Vulnerability

If you discover a security issue (e.g., XSS, supply-chain risk, malicious data entry, or workflow misconfiguration):

1. Please **do not** open a public issue with exploit details.
2. Submit a private report via GitHub Security Advisories:
   `https://github.com/MoeinEMB/iran-student-loan-index/security/advisories/new`
   (or contact the maintainer via GitHub profile `MoeinEMB` if private reporting is unavailable).
3. Include a brief description, affected file or commit, and minimal steps to reproduce.

We aim to acknowledge reports within 72 hours and ship a fix promptly once verified.
