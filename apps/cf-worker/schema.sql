CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  password_plain TEXT NOT NULL,
  organization_id TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  code TEXT,
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  vehicle_plate TEXT,
  tax_code TEXT,
  trader_type TEXT DEFAULT 'TRADER',
  status TEXT DEFAULT 'ACTIVE',
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  code TEXT,
  name TEXT NOT NULL,
  tax_code TEXT,
  phone TEXT,
  address TEXT,
  status TEXT DEFAULT 'ACTIVE',
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS production_batches (
  id TEXT PRIMARY KEY,
  batch_code TEXT NOT NULL,
  batch_date TEXT NOT NULL,
  supplier_name TEXT,
  raw_material_kg REAL DEFAULT 0,
  crude_oil_kg REAL DEFAULT 0,
  byproduct_kg REAL DEFAULT 0,
  oil_yield_rate REAL DEFAULT 0,
  unit_cost_per_kg REAL DEFAULT 0,
  status TEXT DEFAULT 'COMPLETED',
  notes TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS vouchers (
  id TEXT PRIMARY KEY,
  voucher_no TEXT NOT NULL,
  voucher_type TEXT NOT NULL,
  voucher_date TEXT NOT NULL,
  doc_type TEXT,
  cost_category TEXT,
  process_stage TEXT,
  allocation_mode TEXT,
  payment_channel TEXT,
  payment_status TEXT DEFAULT 'UNPAID',
  payment_term_days INTEGER DEFAULT 15,
  due_date TEXT,
  supplier_name TEXT,
  counterparty_name TEXT,
  counterparty_tax_code TEXT,
  counterparty_id_no TEXT,
  counterparty_address TEXT,
  vehicle_plate TEXT,
  net_weight_kg REAL DEFAULT 0,
  unit_price REAL DEFAULT 0,
  handling_fee REAL DEFAULT 0,
  product_type TEXT,
  quantity REAL DEFAULT 0,
  subtotal REAL DEFAULT 0,
  vat_rate REAL DEFAULT 0,
  vat_amount REAL DEFAULT 0,
  total_amount REAL DEFAULT 0,
  paid_amount REAL DEFAULT 0,
  invoice_template TEXT,
  invoice_series TEXT,
  tax_authority_code TEXT,
  payment_method_label TEXT,
  description TEXT,
  created_at TEXT
);

CREATE TABLE IF NOT EXISTS fixed_assets (
  id TEXT PRIMARY KEY,
  code TEXT,
  name TEXT NOT NULL,
  category TEXT,
  purchase_date TEXT,
  original_cost REAL DEFAULT 0,
  useful_life_months INTEGER DEFAULT 60,
  monthly_depreciation REAL DEFAULT 0,
  status TEXT DEFAULT 'IN_USE'
);

CREATE TABLE IF NOT EXISTS kv_store (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT,
  actor_name TEXT NOT NULL,
  actor_role TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  entity_label TEXT,
  summary TEXT NOT NULL,
  changes_json TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_vouchers_type_date ON vouchers(voucher_type, voucher_date);
CREATE INDEX IF NOT EXISTS idx_batches_date ON production_batches(batch_date);
CREATE INDEX IF NOT EXISTS idx_activity_entity ON activity_logs(entity_type, entity_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);
