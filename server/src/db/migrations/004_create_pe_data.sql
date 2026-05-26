CREATE TABLE IF NOT EXISTS pe_data (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    security_id    INTEGER NOT NULL,
    trade_date     TEXT NOT NULL,
    pe_ttm         REAL,
    pe_static      REAL,
    pb             REAL,
    close_price    REAL,
    calculated     INTEGER NOT NULL DEFAULT 1,
    created_at     TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (security_id) REFERENCES securities(id) ON DELETE CASCADE,
    UNIQUE(security_id, trade_date)
);
CREATE INDEX IF NOT EXISTS idx_pe_data_sid_date ON pe_data(security_id, trade_date);
