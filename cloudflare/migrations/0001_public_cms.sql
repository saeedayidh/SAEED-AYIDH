-- Only public CMS content belongs in this preview database.
CREATE TABLE IF NOT EXISTS public_cms (
  field TEXT PRIMARY KEY,
  value TEXT NOT NULL CHECK (json_valid(value))
);
