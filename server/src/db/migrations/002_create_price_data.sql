CREATE TABLE IF NOT EXISTS price_data (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    security_id INTEGER NOT NULL,
    trade_date  TEXT NOT NULL,
    open        REAL,
    close       REAL,
    high        REAL,
    low         REAL,
    volume      REAL,
    amount      REAL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (security_id) REFERENCES securities(id) ON DELETE CASCADE,
    UNIQUE(security_id, trade_date)
);
CREATE INDEX IF NOT EXISTS idx_price_data_sid_date ON price_data(security_id, trade_date);
