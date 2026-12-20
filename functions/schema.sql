CREATE TABLE IF NOT EXISTS signups (
  email TEXT PRIMARY KEY,
  source TEXT NOT NULL DEFAULT 'landing',
  created_at TEXT NOT NULL
);
