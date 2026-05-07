import React, { useEffect, useState } from "react";
import { useAuth } from "../App";
import { motion } from "motion/react";
import {
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Wallet,
  History,
  Star,
} from "lucide-react";
import {
  fetchTickerData,
  BINANCE_PAIRS,
  getBinanceTickerWS,
} from "../services/binanceService";
import { formatCurrency, formatPrice, cn } from "../lib/utils";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const { profile } = useAuth();
  const [tickers, setTickers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Initial fetch
    fetchTickerData(BINANCE_PAIRS).then(setTickers);

    // WebSocket updates
    const ws = getBinanceTickerWS(BINANCE_PAIRS, (data) => {
      setTickers((prev) =>
        prev.map((t) => {
          if (t.symbol === data.s) {
            return {
              ...t,
              lastPrice: data.c,
              priceChangePercent: data.P,
              highPrice: data.h,
              lowPrice: data.l,
              quoteVolume: data.q,
            };
          }
          return t;
        }),
      );
    });

    return () => ws.close();
  }, []);

  const stats = [
    {
      name: "USDT Balance",
      value: profile ? formatCurrency(profile.usdtBalance) : "--",
      icon: Wallet,
      color: "text-[#fcd535]",
    },
    {
      name: "Estimated Value",
      value: profile ? formatCurrency(profile.usdtBalance) : "--",
      icon: Star,
      color: "text-[#fcd535]",
    },
    {
      name: "24h Change",
      value: "+5.23%",
      icon: TrendingUp,
      color: "text-[#2ebd85]",
    },
    {
      name: "Active Orders",
      value: "0",
      icon: History,
      color: "text-[#707a8a]",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-8"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#1e2329] p-6 rounded-xl border border-[#2b3139] hover:border-[#474d57] transition-all"
          >
            <div className="flex items-center justify-between mb-2">
              <stat.icon className={cn("h-5 w-5", stat.color)} />
              <div className="text-[10px] uppercase tracking-wider font-bold text-[#707a8a]">
                Live
              </div>
            </div>
            <div className="text-[#707a8a] text-sm font-medium">
              {stat.name}
            </div>
            <div className="text-xl font-bold mt-1 tracking-tight">
              {stat.value}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Market Overview */}
      <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] overflow-hidden">
        <div className="p-6 border-b border-[#2b3139] flex items-center justify-between">
          <h2 className="text-lg font-bold">Market Overview</h2>
          <button className="text-sm text-[#fcd535] hover:underline font-medium">
            View All Markets
          </button>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[#707a8a] text-xs uppercase font-bold bg-[#191e24]">
                <th className="px-6 py-4">Symbol</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">24h Change</th>
                <th className="px-6 py-4">24h High/Low</th>
                <th className="px-6 py-4">24h Volume</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2b3139]">
              {tickers.map((coin) => {
                const isPositive = parseFloat(coin.priceChangePercent) >= 0;
                return (
                  <tr
                    key={coin.symbol}
                    className="hover:bg-[#2b3139] transition-colors cursor-pointer group"
                    onClick={() => navigate(`/trade/${coin.symbol}`)}
                  >
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 bg-[#2b2f36] rounded-full flex items-center justify-center text-xs font-bold">
                          {coin.symbol.replace("USDT", "")[0]}
                        </div>
                        <div>
                          <div className="font-bold">
                            {coin.symbol.replace("USDT", "")}
                          </div>
                          <div className="text-[10px] text-[#707a8a]">USDT</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 font-mono font-medium">
                      {formatPrice(parseFloat(coin.lastPrice || coin.price))}
                    </td>
                    <td
                      className={cn(
                        "px-6 py-5 font-medium",
                        isPositive ? "text-[#2ebd85]" : "text-[#f6465d]",
                      )}
                    >
                      <div className="flex items-center gap-1">
                        {isPositive ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {parseFloat(coin.priceChangePercent || "0").toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm text-[#707a8a]">
                      <div className="flex flex-col">
                        <span className="text-[#2ebd85]">
                          {formatPrice(parseFloat(coin.highPrice))}
                        </span>
                        <span className="text-[#f6465d]">
                          {formatPrice(parseFloat(coin.lowPrice))}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-sm font-mono text-[#eaecef]">
                      {parseInt(coin.quoteVolume).toLocaleString()}{" "}
                      <span className="text-[10px] text-[#707a8a]">USDT</span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <button className="h-8 px-4 bg-[#2b2f36] text-[#eaecef] rounded-md text-xs font-bold hover:bg-[#fcd535] hover:text-black transition-all">
                        Trade
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  );
}
