CREATE TABLE IF NOT EXISTS eps_data (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    security_id    INTEGER NOT NULL,
    report_date    TEXT NOT NULL,
    actual_eps     REAL,
    diluted_eps    REAL,
    report_type    INTEGER,
    fiscal_year    INTEGER,
    created_at     TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (security_id) REFERENCES securities(id) ON DELETE CASCADE,
    UNIQUE(security_id, report_date)
);
CREATE INDEX IF NOT EXISTS idx_eps_data_sid_date ON eps_data(security_id, report_date);
