---
name: web-security-auditor
description: Harden full-stack web applications and audit codebases for XSS, leaked secrets, open Supabase RLS or Firebase rules, IDOR, mass assignment, brute-force attacks (login, OTP, reset tokens, coupons), missing rate limits, unsafe error handling, and unverified payment webhooks. Use whenever building backend APIs, writing database rules, handling auth/payments/uploads, or auditing any website for security vulnerabilities.
---
# web-security-auditor

An all-in-one full-stack security skill and automated scanner that prevents common AI "vibe coding" vulnerabilities across the frontend, API, database, and hosting layers.

## When to Use

- Writing or reviewing backend routes (Node.js/Express, FastAPI, Next.js API routes).
- Configuring Supabase PostgreSQL RLS, Firebase `firestore.rules` / `storage.rules`, or hosting headers (`firebase.json`).
- Implementing authentication, OTP/password resets, promo codes, file uploads, or Razorpay/Stripe webhooks.
- Auditing an existing codebase for security vulnerabilities before deployment.

## Core Security Rules

1. **Frontend XSS & Zero Client Secrets:** Never inject untrusted input via `innerHTML` or `eval()`—use `textContent` or `escapeHTML()`. Never place private/admin keys (`service_role`, Razorpay secret, `JWT_SECRET`) in frontend code. Apply strict CSP and security headers (`references/frontend-and-headers.md`, `assets/firebase-headers.json`).
2. **Lock Every Database & Storage Bucket:** Enable RLS on every Supabase table (`assets/supabase-rls.sql`), expose only safe columns via public views, and never write `allow read, write: if true;` in Firestore/Storage (`assets/firestore.rules`). Prevent IDOR by enforcing `auth.uid() == user_id` on every user record (`references/database-rls-and-rules.md`).
3. **Stop Brute-Force & Enumeration:** Rate-limit `/login`, `/verify-otp`, `/forgot-password`, and `/apply-coupon` (`express-rate-limit` + cooldowns/Turnstile). Never leak whether an email exists (`"Invalid email or password"`), use `crypto.randomBytes(32)` for reset tokens, and use UUIDs instead of sequential integer IDs (`references/api-brute-force-and-auth.md`).
4. **Validate Inputs, Prevent Mass Assignment & Cap Payloads:** Validate every `POST`/`PUT`/`PATCH` body with **Zod** (whitelisting exact fields—never passing raw `req.body` into `.insert()`/`.update()`), cap JSON body sizes (`10kb–50kb`), and allow only safe raster image uploads (`webp`, `png`, `jpg`, never `.svg`/`.html`).
5. **Safe Error Handling & Tamper-Proof Webhooks:** Never return raw stack traces or SQL/DB errors to clients. Verify Razorpay/Stripe webhook HMAC signatures on the server and use idempotency keys on orders.
6. **Verify Before Shipping:** Run `node scripts/check-security.mjs <target-dir>` to catch `innerHTML`, exposed secrets, wildcard CORS, `if true` rules, and missing `.gitignore` entries.