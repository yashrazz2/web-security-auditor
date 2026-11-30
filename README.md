# web-security-auditor

An all-in-one full-stack security skill, starter rule pack, and CLI scanner that stops AI "vibe coding" tools from shipping XSS holes, leaked secrets, open Supabase RLS / Firestore rules, IDOR, mass assignment, brute-forceable OTP/login routes, and unverified payment webhooks.

## Install

    npx skills add yashrazz2/web-security-auditor

Or copy `SKILL.md`, `references/`, `assets/`, and `scripts/` into your local `.claude/skills/web-security-auditor/` directory.

## What It Protects

| Layer | Vulnerabilities Blocked |
| :--- | :--- |
| **Frontend & Hosting** | Raw `innerHTML` XSS, client-side secret leaks, SVG upload XSS & missing CSP/frame headers |
| **Database & Storage** | Missing Supabase RLS, `allow read, write: if true`, IDOR & sequential ID scraping |
| **API & Auth** | Login/OTP/coupon brute-force, account enumeration, mass assignment, wildcard CORS & raw stack-trace leaks |
| **Payments** | Unverified Razorpay/Stripe client callbacks & duplicate order race conditions |

## Run the Security Scanner

    node scripts/check-security.mjs ./

## Structure

    web-security-auditor/
    ├── SKILL.md
    ├── README.md
    ├── LICENSE
    ├── .gitignore
    ├── assets/
    │   ├── firebase-headers.json
    │   ├── firestore.rules
    │   └── supabase-rls.sql
    ├── references/
    │   ├── api-brute-force-and-auth.md
    │   ├── database-rls-and-rules.md
    │   └── frontend-and-headers.md
    └── scripts/
        └── check-security.mjs

## License

MIT — built by [@yashrazz.dev](https://yashrazz-dev.web.app)