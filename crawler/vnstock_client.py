from vnstock import stock_historical_data

class VNStockClient:
    def __init__(self):
        pass

    def get_history(self, symbol, start_date, end_date):
        """
        Fetches historical data for a given symbol.
        """
        try:
            df = stock_historical_data(symbol, start_date, end_date, "1D", 'stock')
            return df
        except Exception as e:
            print(f"Error fetching data for {symbol}: {e}")
            return None
