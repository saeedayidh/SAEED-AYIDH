CREATE TABLE IF NOT EXISTS visitor_stats (id INTEGER PRIMARY KEY CHECK(id=1), visits INTEGER NOT NULL CHECK(visits>=0), imported INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO visitor_stats(id,visits) VALUES(1,0);
CREATE TABLE IF NOT EXISTS active_visitors (id TEXT PRIMARY KEY, seen INTEGER NOT NULL, visit INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS active_visitors_seen ON active_visitors(seen);
CREATE TRIGGER IF NOT EXISTS count_new_visit AFTER INSERT ON active_visitors WHEN NEW.visit=1 BEGIN
 UPDATE visitor_stats SET visits=visits+1 WHERE id=1;
END;
CREATE TRIGGER IF NOT EXISTS count_return_visit AFTER UPDATE ON active_visitors WHEN NEW.visit=1 AND OLD.seen<NEW.seen-120000 BEGIN
 UPDATE visitor_stats SET visits=visits+1 WHERE id=1;
END;
CREATE TABLE IF NOT EXISTS prompt_copy_counts (prompt TEXT PRIMARY KEY,n INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS prompt_copy_visitors (prompt TEXT NOT NULL,visitor TEXT NOT NULL,PRIMARY KEY(prompt,visitor));
CREATE TRIGGER IF NOT EXISTS count_prompt_copy AFTER INSERT ON prompt_copy_visitors BEGIN
 INSERT INTO prompt_copy_counts(prompt,n) VALUES(NEW.prompt,1) ON CONFLICT(prompt) DO UPDATE SET n=n+1;
END;
CREATE TABLE IF NOT EXISTS metrics_secret (id INTEGER PRIMARY KEY CHECK(id=1),secret TEXT NOT NULL);
INSERT OR IGNORE INTO metrics_secret(id,secret) VALUES(1,lower(hex(randomblob(32))));
CREATE TABLE IF NOT EXISTS metric_limits (bucket TEXT PRIMARY KEY,n INTEGER NOT NULL,expires INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS metric_limits_expiry ON metric_limits(expires);
