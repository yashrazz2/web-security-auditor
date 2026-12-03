# Frontend XSS, Headers, Secrets & Safe Uploads

## 1. Prevent XSS (Cross-Site Scripting)
- **Never use raw `innerHTML`** or React `dangerouslySetInnerHTML` with user-supplied, URL-param, or database-fetched strings.
- Use `element.textContent = value` or build DOM nodes via `document.createElement()`.
- When HTML interpolation is unavoidable, sanitize with DOMPurify or a strict `escapeHTML()` helper (`&`, `<`, `>`, `"`, `'`).
- Never use `eval()`, `new Function()`, or `javascript:` URLs in `href` attributes.

## 2. Zero Client-Side Secrets
- Only public keys (such as Firebase client config or Supabase `anon` key protected by RLS) belong in browser code.
- Never place `SUPABASE_SERVICE_ROLE`, `FIREBASE_ADMIN_SDK`, `RAZORPAY_SECRET`, `STRIPE_SECRET`, or LLM API keys inside `public/`, `src/`, or public env prefixes (`NEXT_PUBLIC_`, `VITE_`, `REACT_APP_`).

## 3. HTTP Security Headers (`assets/firebase-headers.json` / `helmet`)
- **`Content-Security-Policy` (CSP):** Restrict `default-src 'self'` and explicitly allowlist trusted scripts, styles, fonts, and API endpoints.
- **`X-Content-Type-Options: nosniff`** — Prevents MIME-sniffing attacks.
- **`X-Frame-Options: DENY`** (or `frame-ancestors 'none'` in CSP) — Blocks clickjacking.
- **`Referrer-Policy: strict-origin-when-cross-origin`** — Avoids leaking URL tokens in referrers.

## 4. Safe File Uploads
- Never allow `.svg`, `.html`, `.js`, or executable uploads into public buckets (`.svg` files can execute embedded JavaScript—stored XSS).
- Allow only `image/webp`, `image/png`, and `image/jpeg`, verify file size (`<= 2MB–5MB`), and generate random UUID filenames on upload.