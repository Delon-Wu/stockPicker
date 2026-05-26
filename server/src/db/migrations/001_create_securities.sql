CREATE TABLE IF NOT EXISTS securities (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    code        TEXT NOT NULL,
    name        TEXT NOT NULL,
    market      TEXT NOT NULL,
    category    TEXT NOT NULL DEFAULT 'stock',
    is_active   INTEGER NOT NULL DEFAULT 1,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(code, market)
);
CREATE INDEX IF NOT EXISTS idx_securities_code ON securities(code);
CREATE INDEX IF NOT EXISTS idx_securities_active ON securities(is_active);
