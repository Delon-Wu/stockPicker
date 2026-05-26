CREATE TABLE IF NOT EXISTS fetch_log (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    security_id     INTEGER,
    source          TEXT NOT NULL,
    operation       TEXT NOT NULL,
    records_fetched INTEGER DEFAULT 0,
    status          TEXT NOT NULL DEFAULT 'success',
    error_message   TEXT,
    started_at      TEXT NOT NULL,
    finished_at     TEXT,
    FOREIGN KEY (security_id) REFERENCES securities(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS idx_fetch_log_time ON fetch_log(started_at);
