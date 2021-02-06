CREATE TABLE IF NOT EXISTS case_list (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  address TEXT,
  admin_id TEXT,
  assigned_for TEXT,
  case_id TEXT,
  case_status TEXT,
  created_date TEXT,
  inspecter TEXT,
  name TEXT,
  schedule TEXT,
  show_gal NUMERIC,
  status TEXT,
  sync NUMERIC,
  offline NUMERIC DEFAULT 0
);