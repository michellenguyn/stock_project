import pandas as pd
import numpy as np

def calculate_sma(df, period=20):
    return df['close'].rolling(window=period).mean()

def calculate_rsi(df, period=14):
    delta = df['close'].diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
    
    rs = gain / loss
    rsi = 100 - (100 / (1+rs))
    return rsi

def calculate_indicators(data):
    if not data:
        return []
    
    df = pd.DataFrame(data)
    # Convert 'time' column to datetime if it's not already
    df['time'] = pd.to_datetime(df['time'])
    df = df.sort_values('time')
    
    df['sma20'] = calculate_sma(df, 20)
    df['rsi14'] = calculate_rsi(df, 14)
    
    # Replace NaN with None for JSON serialization
    df = df.replace({np.nan: None})
    
    # Convert 'time' back to string for JSON serialization
    df['time'] = df['time'].dt.strftime('%Y-%m-%d')
    
    return df.to_dict('records')
