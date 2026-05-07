import React, { useEffect, useRef } from "react";
import {
   createChart,
   ColorType,
} from "lightweight-charts";
import { 
   fetchKlines,
   getBinanceKlinesWS,
   } from "../../services/binanceService";

export default function ChartContainer({ symbol }) {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "#161a1e" },
        textColor: "#707a8a",
      },
      grid: {
        vertLines: { color: "rgba(71, 77, 87, 0.1)" },
        horzLines: { color: "rgba(71, 77, 87, 0.1)" },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
      timeScale: {
        borderColor: "#2b3139",
        timeVisible: true,
        secondsVisible: false,
      },
    });

    const candleSeries = chart.addCandlestickSeries({
      upColor: "#2ebd85",
      downColor: "#f6465d",
      wickUpColor: "#2ebd85",
      wickDownColor: "#f6465d",
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;

    // Fetch historical data
    fetchKlines(symbol, "1h", 200).then((data) => {
      const formattedData = data.map((d) => ({
        time: d[0] / 1000,
        open: parseFloat(d[1]),
        high: parseFloat(d[2]),
        low: parseFloat(d[3]),
        close: parseFloat(d[4]),
      }));
      candleSeries.setData(formattedData);
    });

    // WebSocket for real-time updates
    const ws = getBinanceKlinesWS(symbol, "1h", (data) => {
      const k = data.k;
      candleSeries.update({
        time: k.t / 1000,
        open: parseFloat(k.o),
        high: parseFloat(k.h),
        low: parseFloat(k.l),
        close: parseFloat(k.c),
      });
    });

    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
      ws.close();
    };
  }, [symbol]);

  return (
    <div className="relative bg-[#161a1e] rounded-xl overflow-hidden border border-[#2b3139]">
      <div className="absolute top-4 left-4 z-10 flex items-center gap-4">
        <div className="text-xl font-bold">
          {symbol.replace("USDT", "")}/USDT
        </div>
        <div className="text-sm px-2 py-0.5 bg-[#2b2f36] rounded text-[#707a8a]">
          1h
        </div>
      </div>
      <div ref={chartContainerRef} className="w-full" />
    </div>
  );
}
