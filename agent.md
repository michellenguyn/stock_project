# Project: StockPro Terminal

## Overview
A professional-grade, single-page multi-chart terminal for visualizing historical stock data. It features synchronized charting modes (Candlestick, Area, Line) and a multi-symbol ingestion engine.

## Current Tech Stack
- **Backend:** Python (Flask) - Serverless ready for Vercel.
- **Frontend:** HTML5, Tailwind CSS (Styling), Lucide Icons.
- **Charts:** Lightweight Charts (TradingView) - 3 synchronized instances.
- **Database:** Supabase PostgreSQL.
- **Data Source:** VNStock (Python library).

## Architecture & Data Flow
1. **Ingestion Layer (`crawler/main.py`):** 
   - Fetches 365 days of OHLCV data using `vnstock`.
   - Supports multiple symbols: `VNM`, `FPT`, `VIC`, `HPG`, `MSN`.
   - Uses `upsert` logic to prevent duplicate records.
2. **API Layer (`api/routes.py`):**
   - `GET /api/stocks/<symbol>`: Returns sorted historical JSON data from Supabase.
3. **Frontend Layer (`static/js/chart.js`):**
   - Initializes 3 synchronized charts (Candle, Area, Line).
   - Implements `syncCharts()` to link time-scale panning and zooming across all instances.
   - Global `changeSymbol(symbol)` handles unified data updates.

## Database Schema (`db_migration/001_init_schema.sql`)
- **Table:** `stock_prices`
- **Columns:** `time` (TIMESTAMPTZ), `symbol` (TEXT), `open`, `high`, `low`, `close` (DOUBLE PRECISION), `volume` (BIGINT).
- **Primary Key:** `(time, symbol)`.
- **Note:** TimescaleDB/Hypertables are currently disabled in the SQL script to ensure compatibility with standard Supabase/Postgres instances.

## Setup & Execution
### 1. Environment
Ensure `.env` contains:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_DB_PASSWORD` (Required for migration script)

### 2. Database Migration
Run the utility script to initialize the table:
```bash
.\.venv\Scripts\python.exe run_migration.py
```

### 3. Data Ingestion
Seed the database with one year of history:
```bash
.\.venv\Scripts\python.exe crawler/main.py
```

### 4. Running the App
Start the Flask development server:
```bash
.\.venv\Scripts\python.exe -m flask --app api.index run --debug
```

## Project Structure
```
dashboard-app/
├── api/
│   ├── index.py           # Flask entry point
│   ├── routes.py          # API Endpoints
│   ├── db.py              # Supabase Client
│   └── services/
│       └── indicators.py  # Technical indicator calculations
├── crawler/
│   ├── main.py            # Multi-symbol crawler
│   └── vnstock_client.py  # Library wrapper
├── static/
│   └── js/
│       └── chart.js       # Synchronized multi-chart logic
├── templates/
│   └── index.html         # Grid-based Terminal UI
├── db_migration/
│   └── 001_init_schema.sql
├── run_migration.py       # DB Initialization utility
└── agent.md               # You are here
```