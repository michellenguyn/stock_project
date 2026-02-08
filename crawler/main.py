import os
import sys
from datetime import datetime, timedelta
import pandas as pd
from vnstock_client import VNStockClient

# Add parent directory to path to import api.db
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
try:
    from api.db import get_db
except ImportError:
    # Fallback for some environments
    from db import get_db

def crawl_data():
    symbols = ["VNM", "FPT", "VIC", "HPG", "MSN"]
    client = VNStockClient()
    db = get_db()
    
    end_date = datetime.now().strftime("%Y-%m-%d")
    start_date = (datetime.now() - timedelta(days=365)).strftime("%Y-%m-%d")
    
    for symbol in symbols:
        print(f"Crawling data for {symbol}...")
        df = client.get_history(symbol, start_date, end_date)
        
        if df is not None and not df.empty:
            records = []
            for _, row in df.iterrows():
                record = {
                    "time": row['time'].isoformat() if hasattr(row['time'], 'isoformat') else str(row['time']),
                    "symbol": row['ticker'],
                    "open": float(row['open']),
                    "high": float(row['high']),
                    "low": float(row['low']),
                    "close": float(row['close']),
                    "volume": int(row['volume'])
                }
                records.append(record)

            try:
                db.table("stock_prices").upsert(records).execute()
                print(f"Successfully saved {len(records)} records for {symbol}.")
            except Exception as e:
                print(f"Error saving {symbol} to database: {e}")
        else:
            print(f"No data found for {symbol}.")

if __name__ == "__main__":
    crawl_data()
