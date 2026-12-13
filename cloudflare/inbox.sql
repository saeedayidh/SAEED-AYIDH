CREATE TABLE IF NOT EXISTS inbox (id TEXT PRIMARY KEY, type TEXT NOT NULL CHECK(type IN ('newsletter','contact','suggestion','complaint')), email TEXT NOT NULL, value TEXT NOT NULL CHECK(json_valid(value)), created INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS inbox_newsletter_email ON inbox(email) WHERE type='newsletter';
CREATE TABLE IF NOT EXISTS inbox_limits (bucket TEXT PRIMARY KEY,n INTEGER NOT NULL,expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS inbox_limits_expiry ON inbox_limits(expires);
