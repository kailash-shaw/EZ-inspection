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
CREATE TABLE IF NOT EXISTS inspection_type (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  admin_id TEXT,
  del_flag TEXT,
  type_id TEXT,
  type_name TEXT
);
CREATE TABLE IF NOT EXISTS all_question (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  questions TEXT
);
CREATE TABLE IF NOT EXISTS post_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  case_id TEXT NOT NULL,
  inspec_id TEXT NOT NULL,
  questions_id TEXT NOT NULL,
  genrans TEXT,
  val TEXT
);
CREATE TABLE IF NOT EXISTS post_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  case_id TEXT NOT NULL,
  inspec_id TEXT NOT NULL,
  questions_id TEXT NOT NULL,
  images TEXT
);
CREATE TABLE IF NOT EXISTS delete_images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  case_id TEXT NOT NULL,
  inspec_id TEXT NOT NULL,
  questions_id TEXT NOT NULL,
  timestamp TEXT NOT NULL
);
CREATE UNIQUE INDEX idx_post_data_questions_id ON post_data (questions_id);
CREATE UNIQUE INDEX idx_post_images_questions_id ON post_images (questions_id);
CREATE UNIQUE INDEX idx_delete_images_timestamp ON delete_images (timestamp);