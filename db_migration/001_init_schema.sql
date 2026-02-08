-- Enable TimescaleDB extension if not already enabled (Commented out if not supported)
-- CREATE EXTENSION IF NOT EXISTS timescaledb CASCADE;

-- Create table for stock prices
CREATE TABLE IF NOT EXISTS stock_prices (
    time TIMESTAMPTZ NOT NULL,
    symbol TEXT NOT NULL,
    open DOUBLE PRECISION,
    high DOUBLE PRECISION,
    low DOUBLE PRECISION,
    close DOUBLE PRECISION,
    volume BIGINT,
    PRIMARY KEY (time, symbol)
);

-- Convert to hypertable (Commented out if not supported)
-- SELECT create_hypertable('stock_prices', 'time', if_not_exists => TRUE);

-- Create index on symbol for faster lookups
CREATE INDEX IF NOT EXISTS idx_stock_prices_symbol ON stock_prices (symbol, time DESC);
