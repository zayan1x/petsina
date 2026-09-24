CREATE TABLE IF NOT EXISTS google_nearby_usage (
  bucket TEXT PRIMARY KEY,
  requests INTEGER NOT NULL DEFAULT 0
);
