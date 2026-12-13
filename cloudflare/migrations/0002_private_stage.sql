-- Staging only. Never expose these tables through a public endpoint.
CREATE TABLE IF NOT EXISTS private_restore_files (
  filename TEXT PRIMARY KEY CHECK(filename IN ('data.json','saeed-data.json','saeed-cms.json','saeed-analytics.json','saeed-smart-links.json')),
  value TEXT NOT NULL CHECK(json_valid(value)),
  sha256 TEXT NOT NULL CHECK(length(sha256)=64)
);
CREATE TABLE IF NOT EXISTS private_smart_links (
  path TEXT PRIMARY KEY,
  value TEXT NOT NULL CHECK(json_valid(value))
);
