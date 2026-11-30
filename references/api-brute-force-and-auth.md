# API Hardening, Brute-Force Defense & Error Handling

## 1. Stop Brute-Force & Enumeration Attacks
- **Login & Auth:** Limit `/api/login` and `/api/signup` to **5–10 attempts per 15 minutes** per IP + email (`express-rate-limit`).
- **OTP & 2FA:** Cap verification to **3–5 wrong attempts**, expire codes in **5 minutes**, and invalidate the OTP after max failures.
- **Password Resets:** Generate tokens with `crypto.randomBytes(32).toString("hex")`, store only a hash in the DB, and rate-limit `/forgot-password` to stop inbox spamming.
- **Promo / Coupon Codes:** Rate-limit `/apply-coupon` so bots cannot brute-force discount codes.
- **Generic Auth Errors:** Always return `"Invalid email or password"`—never reveal whether an account exists.
- **Hidden Route Protection:** Block dotfiles (`/.env`, `/.git`) at the server/hosting layer, and return `404` (not `403`) on unauthorized `/admin` pages.

## 2. Input Validation & Mass Assignment Defense
- Validate every `req.body`, `req.params`, and `req.query` with **Zod**.
- Destructure only explicit whitelisted fields—never pass `req.body` directly into `.insert(req.body)` or `.update(req.body)` (blocks `{ "role": "admin" }` privilege escalation).
- Cap JSON body size (`app.use(express.json({ limit: "10kb" }))`).

## 3. CORS, Cookies & Safe Error Handling
- **Strict CORS:** Allow only your explicit frontend origin(s), never `app.use(cors())` wildcard in production APIs with credentials.
- **Session Cookies:** Set `httpOnly: true`, `secure: true`, and `sameSite: "lax"` (or `"strict"`).
- **Safe Error Responses:** Never send `err.stack` or raw SQL/DB errors to the client. Return `{ error: "Something went wrong" }` with status `500` and log details on the server only.

## 4. Payment Webhooks
- Never mark an order `"paid"` from a client-side success callback alone.
- Verify the **Razorpay (`x-razorpay-signature`)** or **Stripe (`stripe-signature`)** HMAC signature against the raw request body on the server before updating order status.