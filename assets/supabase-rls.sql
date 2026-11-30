-- 1. Always enable Row Level Security on every table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- 2. User-owned read/write policies (prevents IDOR)
CREATE POLICY "Users read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users read own orders"
  ON orders FOR SELECT
  USING (auth.uid() = user_id);

-- 3. Public catalog view hiding sensitive internal columns (e.g. cost_price)
CREATE OR REPLACE VIEW public_products AS
  SELECT id, name, slug, price, image_url, in_stock
  FROM products
  WHERE is_active = true;

GRANT SELECT ON public_products TO anon, authenticated;