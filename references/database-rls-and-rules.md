# Database Security, RLS & IDOR Prevention

## 1. Supabase / PostgreSQL Rules
- **RLS Everywhere:** Run `ALTER TABLE <name> ENABLE ROW LEVEL SECURITY;` on every table. Without RLS, anyone with your public `anon` key can query or modify rows.
- **Public Views Over Raw Tables:** If a `products` table holds internal fields like `cost_price` or `supplier_phone`, create a `public_products` view excluding sensitive columns and grant `anon` `SELECT` only on the view.
- **Prevent IDOR:** Policies for user-owned data (`orders`, `profiles`, `bookmarks`) must enforce `auth.uid() = user_id` on `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.
- **Atomic Transactions:** Use PostgreSQL `RPC` functions with `UNIQUE` idempotency keys for checkout/order creation so race conditions cannot double-spend or create duplicate orders.

## 2. Firebase Firestore & Storage Rules
- **Ban Wildcard Rules:** Never deploy `allow read, write: if true;` or open time-bombed test rules (`request.time < timestamp.date(...)`).
- **Role & Ownership Checks:** Verify `request.auth != null && request.auth.uid == userId`, and restrict admin collections to verified admin UIDs or custom claims.
- **Validate Incoming Writes:** Check required field types, string lengths, and allowed values inside `firestore.rules` (e.g., users cannot set `role: "admin"` or `status: "paid"` on creation).

## 3. Prevent Sequential Scraping
- Use **UUID v4** (`gen_random_uuid()`) for orders, invoices, and user resources—never sequential integers (`1, 2, 3`) that attackers can loop through.