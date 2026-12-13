CREATE TABLE IF NOT EXISTS smart_edit_credentials (
 path TEXT PRIMARY KEY REFERENCES public_smart_links(path) ON DELETE CASCADE,
 edit_hash TEXT NOT NULL CHECK(length(edit_hash)=64)
);
CREATE TABLE IF NOT EXISTS smart_rate (
 bucket TEXT PRIMARY KEY, n INTEGER NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS smart_rate_expiry ON smart_rate(expires);
