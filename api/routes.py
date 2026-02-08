from flask import Blueprint, render_template, jsonify
from .db import get_db
from .services.indicators import calculate_indicators

bp = Blueprint('main', __name__)

@bp.route('/')
def index():
    return render_template('index.html')

@bp.route('/api/health')
def health():
    return jsonify({"status": "ok", "service": "stocks-dashboard"})

@bp.route('/api/stocks/<symbol>')
def get_stock_data(symbol):
    try:
        db = get_db()
        symbol = symbol.upper()
        # Query stock prices for the symbol, ordered by time
        response = db.table('stock_prices') \
            .select('*') \
            .eq('symbol', symbol) \
            .order('time', desc=False) \
            .execute()
        
        data = response.data
        
        # If no data, try to crawl it on the fly
        if not data:
            print(f"No data for {symbol}, attempting to crawl...")
            from crawler.vnstock_client import VNStockClient
            from datetime import datetime, timedelta
            
            client = VNStockClient()
            end_date = datetime.now().strftime("%Y-%m-%d")
            start_date = (datetime.now() - timedelta(days=365)).strftime("%Y-%m-%d")
            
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
                
                db.table("stock_prices").upsert(records).execute()
                data = records
        
        data_with_indicators = calculate_indicators(data)
        return jsonify(data_with_indicators)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
