export const BINANCE_PAIRS = ['BTCUSDT', 'ETHUSDT', 'BNBUSDT', 'SOLUSDT', 'ADAUSDT', 'XRPUSDT', 'DOTUSDT', 'DOGEUSDT'];

export function getBinanceTickerWS(symbols, onMessage) {
  const streams = symbols.map((s) => `${s.toLowerCase()}@ticker`).join('/');
  const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${streams}`);

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    onMessage(data);
  };

  return ws;
}

export function getBinanceKlinesWS(symbol, interval, onMessage) {
  const ws = new WebSocket(`wss://stream.binance.com:9443/ws/${symbol.toLowerCase()}@kline_${interval}`);

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    onMessage(data);
  };

  return ws;
}

export async function fetchTickerData(symbols) {
  const responses = await Promise.all(
    symbols.map((s) => fetch(`https://api.binance.com/api/v3/ticker/24hr?symbol=${s}`).then((res) => res.json()))
  );
  return responses;
}

export async function fetchKlines(symbol, interval, limit = 100) {
  const response = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`);
  return response.json();
}
