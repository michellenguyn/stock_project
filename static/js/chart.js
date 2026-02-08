// Instances
let charts = { candle: null, area: null, line: null };
let series = { candle: null, area: null, line: null, volume: null, sma: null, rsi: null };

function createSingleChart(id, type) {
    const container = document.getElementById(id);
    if (!container) return null;

    const chart = LightweightCharts.createChart(container, {
        width: container.clientWidth,
        height: container.clientHeight,
        layout: {
            background: { type: 'solid', color: 'transparent' },
            textColor: '#94a3b8',
            fontSize: 11,
            fontFamily: 'Inter, sans-serif',
        },
        grid: {
            vertLines: { color: 'rgba(30, 41, 59, 0.1)' },
            horzLines: { color: 'rgba(30, 41, 59, 0.1)' },
        },
        timeScale: { borderColor: '#1e293b' },
        rightPriceScale: { borderColor: '#1e293b' },
    });

    console.log(`Chart created for ${type}:`, chart);

    try {
        if (type === 'candle') {
            const candlestickSeries = chart.addCandlestickSeries({
                upColor: '#10b981', downColor: '#ef4444', 
                borderVisible: false, wickUpColor: '#10b981', wickDownColor: '#ef4444'
            });
            series.candle = candlestickSeries;

            const volumeSeries = chart.addHistogramSeries({
                color: 'rgba(38, 166, 154, 0.3)',
                priceFormat: { type: 'volume' },
                priceScaleId: '',
            });
            series.volume = volumeSeries;
            volumeSeries.priceScale().applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
            
            const smaSeries = chart.addLineSeries({
                color: '#f59e0b',
                lineWidth: 2,
                title: 'SMA 20',
            });
            series.sma = smaSeries;
        } else if (type === 'area') {
            const areaSeries = chart.addAreaSeries({
                topColor: 'rgba(59, 130, 246, 0.4)',
                bottomColor: 'rgba(59, 130, 246, 0.0)',
                lineColor: '#3b82f6', lineWidth: 2,
            });
            series.area = areaSeries;
        } else if (type === 'line') {
            const lineSeries = chart.addLineSeries({
                color: '#a855f7', lineWidth: 2,
            });
            series.line = lineSeries;
            
            const rsiSeries = chart.addLineSeries({
                color: '#ec4899',
                lineWidth: 2,
                priceScaleId: 'rsi',
                title: 'RSI 14',
            });
            series.rsi = rsiSeries;
            chart.priceScale('rsi').applyOptions({
                scaleMargins: { top: 0.7, bottom: 0.1 },
                borderVisible: false,
            });
        }
    } catch (e) {
        console.error(`Error initializing series for ${type} chart:`, e);
    }

    window.addEventListener('resize', () => {
        chart.applyOptions({ width: container.clientWidth, height: container.clientHeight });
    });

    return chart;
}

function syncCharts() {
    // Sync time scales
    const chartsArr = Object.values(charts).filter(c => c !== null);
    chartsArr.forEach(chart => {
        chart.timeScale().subscribeVisibleTimeRangeChange(range => {
            if (!range || range.from === null || range.to === null) return; // Prevent "Value is null" error
            chartsArr.forEach(otherChart => {
                if (otherChart !== chart) {
                    try {
                        otherChart.timeScale().setVisibleRange(range);
                    } catch (e) {
                        console.warn('Failed to sync range:', e);
                    }
                }
            });
        });
    });
}

window.changeSymbol = async function(symbol) {
    console.log(`Loading split terminal for: ${symbol}`);
    const loader = document.getElementById('chart-loader');
    if (loader) loader.classList.remove('hidden');

    try {
        const response = await fetch(`/api/stocks/${symbol}`);
        const data = await response.json();

        if (!Array.isArray(data) || data.length === 0) {
            console.warn("No data returned for symbol:", symbol);
            return;
        }

        const sorted = data.sort((a, b) => new Date(a.time) - new Date(b.time));
        
        const candleData = [];
        const lineData = [];
        const volData = [];
        const smaData = [];
        const rsiData = [];

        sorted.forEach(d => {
            const time = d.time.includes('T') ? d.time.split('T')[0] : d.time;
            const open = parseFloat(d.open);
            const high = parseFloat(d.high);
            const low = parseFloat(d.low);
            const close = parseFloat(d.close);
            const volume = parseInt(d.volume);

            if (!isNaN(close)) {
                candleData.push({ time, open, high, low, close });
                lineData.push({ time, value: close });
                volData.push({ 
                    time, value: volume, 
                    color: close >= open ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)' 
                });
                
                if (d.sma20 !== null) {
                    smaData.push({ time, value: parseFloat(d.sma20) });
                }
                if (d.rsi14 !== null) {
                    rsiData.push({ time, value: parseFloat(d.rsi14) });
                }
            }
        });

        // Update all series
        if (series.candle) series.candle.setData(candleData);
        if (series.volume) series.volume.setData(volData);
        if (series.area) series.area.setData(lineData);
        if (series.line) series.line.setData(lineData);
        if (series.sma) series.sma.setData(smaData);
        if (series.rsi) series.rsi.setData(rsiData);

        // Update UI
        const select = document.getElementById('symbol-select');
        if (select) {
            const options = Array.from(select.options);
            if (!options.some(opt => opt.value === symbol)) {
                const newOpt = document.createElement('option');
                newOpt.value = symbol;
                newOpt.text = `${symbol} (Custom)`;
                select.add(newOpt);
            }
            select.value = symbol;
        }

        localStorage.setItem('activeSymbol', symbol);

        ['candle', 'area', 'line'].forEach(t => {
            const el = document.getElementById(`active-symbol-${t}`);
            if (el) el.innerText = symbol;
        });

        const totalVol = sorted.reduce((acc, curr) => acc + (parseInt(curr.volume) || 0), 0);
        const totalVolEl = document.getElementById('total-volume');
        if (totalVolEl) totalVolEl.textContent = totalVol.toLocaleString();

        Object.values(charts).forEach(c => {
            if (c && sorted.length > 0) {
                c.timeScale().fitContent();
            }
        });

    } catch (err) {
        console.error("Error fetching or processing data:", err);
    } finally {
        if (loader) loader.classList.add('hidden');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    charts.candle = createSingleChart('chart-candle', 'candle');
    charts.area = createSingleChart('chart-area', 'area');
    charts.line = createSingleChart('chart-line', 'line');
    
    syncCharts();
    const storedSymbol = localStorage.getItem('activeSymbol') || 'HPG';
    window.changeSymbol(storedSymbol);
});
