CREATE TABLE IF NOT EXISTS public_smart_links (path TEXT PRIMARY KEY,value TEXT NOT NULL CHECK(json_valid(value)));
