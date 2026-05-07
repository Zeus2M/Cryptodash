import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../App";
import { motion } from "motion/react";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  ArrowRightLeft,
  Shield,
  Info,
} from "lucide-react";
import ChartContainer from "../components/trading/ChartContainer.jsx";
import {
  fetchTickerData,
  getBinanceTickerWS,
} from "../services/binanceService";
import { formatCurrency, formatPrice, cn } from "../lib/utils";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

export default function Trade() {
  const { pair = "BTCUSDT" } = useParams();
  const { user, profile, refreshProfile } = useAuth();
  const [ticker, setTicker] = useState(null);
  const [activeTab, setActiveTab] = useState("buy");
  const [orderType, setOrderType] = useState("market");
  const [amount, setAmount] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [trades, setTrades] = useState([]);

  useEffect(() => {
    fetchTickerData([pair]).then((data) => {
      setTicker(data[0]);
      setPrice(data[0].lastPrice);
    });

    const ws = getBinanceTickerWS([pair], (data) => {
      setTicker({
        symbol: data.s,
        lastPrice: data.c,
        priceChangePercent: data.P,
        highPrice: data.h,
        lowPrice: data.l,
        quoteVolume: data.q,
      });
      if (orderType === "market") {
        setPrice(data.c);
      }
    });

    // Listen for recent trades
    const tradesPath = "trades";
    const q = query(
      collection(db, tradesPath),
      where("userId", "==", user?.uid),
      where("pair", "==", pair),
      orderBy("timestamp", "desc"),
      limit(10),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTrades(docs);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, tradesPath);
      },
    );

    return () => {
      ws.close();
      unsubscribe();
    };
  }, [pair, user?.uid, orderType]);

  const handleTrade = async (e) => {
    e.preventDefault();
    if (!user || !profile || !ticker) return;

    const numAmount = parseFloat(amount);
    const numPrice = parseFloat(price);
    const total = numAmount * numPrice;

    if (isNaN(numAmount) || numAmount <= 0) return alert("Invalid amount");

    setLoading(true);
    try {
      if (activeTab === "buy") {
        if (profile.usdtBalance < total) {
          alert("Insufficient USDT balance");
          setLoading(false);
          return;
        }

        // Add trade record
        await addDoc(collection(db, "trades"), {
          userId: user.uid,
          pair,
          type: "buy",
          orderType,
          amount: numAmount,
          price: numPrice,
          total,
          timestamp: new Date().toISOString(),
        });

        // Update user balance
        await updateDoc(doc(db, "users", user.uid), {
          usdtBalance: profile.usdtBalance - total,
        });
      } else {
        // Logic for selling (would need an assets collection to track balances of specific coins)
        // For simplicity in this demo, we just add USDT back
        await addDoc(collection(db, "trades"), {
          userId: user.uid,
          pair,
          type: "sell",
          orderType,
          amount: numAmount,
          price: numPrice,
          total,
          timestamp: new Date().toISOString(),
        });

        await updateDoc(doc(db, "users", user.uid), {
          usdtBalance: profile.usdtBalance + total,
        });
      }

      setAmount("");
      refreshProfile();
      alert(
        `Trade successful: ${activeTab.toUpperCase()} ${numAmount} ${pair.replace("USDT", "")}`,
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "trades/users");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 h-full">
      {/* Left: Chart and Trading Info */}
      <div className="xl:col-span-9 space-y-4 flex flex-col h-full">
        {/* Market Stats Bar */}
        <div className="bg-[#1e2329] p-4 rounded-xl border border-[#2b3139] flex flex-wrap items-center gap-8">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold">
              {pair.replace("USDT", "")}/USDT
            </h1>
            <span
              className={cn(
                "text-sm font-medium",
                parseFloat(ticker?.priceChangePercent) >= 0
                  ? "text-[#2ebd85]"
                  : "text-[#f6465d]",
              )}
            >
              {ticker
                ? `${parseFloat(ticker.priceChangePercent).toFixed(2)}%`
                : "--"}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-[#707a8a] font-bold uppercase tracking-wider">
              Last Price
            </span>
            <span className="text-[#eaecef] font-mono font-medium">
              {ticker
                ? formatPrice(parseFloat(ticker.lastPrice || ticker.price))
                : "--"}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-[#707a8a] font-bold uppercase tracking-wider">
              24h High
            </span>
            <span className="text-[#eaecef] font-mono text-sm">
              {ticker ? formatPrice(parseFloat(ticker.highPrice)) : "--"}
            </span>
          </div>

          <div className="flex flex-col">
            <span className="text-[10px] text-[#707a8a] font-bold uppercase tracking-wider">
              24h Low
            </span>
            <span className="text-[#eaecef] font-mono text-sm">
              {ticker ? formatPrice(parseFloat(ticker.lowPrice)) : "--"}
            </span>
          </div>

          <div className="flex flex-col hidden sm:flex">
            <span className="text-[10px] text-[#707a8a] font-bold uppercase tracking-wider">
              24h Volume (USDT)
            </span>
            <span className="text-[#eaecef] font-mono text-sm">
              {ticker ? parseInt(ticker.quoteVolume).toLocaleString() : "--"}
            </span>
          </div>
        </div>

        {/* Chart */}
        <ChartContainer symbol={pair} />

        {/* Trade History */}
        <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] flex-1 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[#2b3139] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#707a8a]" />
              <h2 className="font-bold">Recent Orders</h2>
            </div>
          </div>
          <div className="overflow-y-auto flex-1 custom-scrollbar">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-[#1e2329] text-[#707a8a] uppercase font-bold border-b border-[#2b3139]">
                <tr>
                  <th className="px-4 py-3 text-left">Pair</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3 text-right">Side</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2b3139]/50">
                {trades.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[#707a8a]"
                    >
                      No trade history found
                    </td>
                  </tr>
                ) : (
                  trades.map((t) => (
                    <tr
                      key={t.id}
                      className="hover:bg-[#2b3139] transition-colors"
                    >
                      <td className="px-4 py-3 font-bold">
                        {t.pair.replace("USDT", "")}/USDT
                      </td>
                      <td className="px-4 py-3 text-[#707a8a] capitalize">
                        {t.orderType}
                      </td>
                      <td
                        className={cn(
                          "px-4 py-3 font-bold text-right uppercase",
                          t.type === "buy"
                            ? "text-[#2ebd85]"
                            : "text-[#f6465d]",
                        )}
                      >
                        {t.type}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {formatPrice(t.price)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {t.amount}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        {formatPrice(t.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Right: Trading Form and Order Book */}
      <div className="xl:col-span-3 space-y-4">
        {/* Trade Card */}
        <div className="bg-[#1e2329] rounded-xl border border-[#2b3139] overflow-hidden">
          <div className="flex">
            <button
              onClick={() => setActiveTab("buy")}
              className={cn(
                "flex-1 py-4 font-bold text-sm transition-all border-b-2",
                activeTab === "buy"
                  ? "bg-[#2ebd85]/10 text-[#2ebd85] border-[#2ebd85]"
                  : "bg-transparent text-[#707a8a] border-transparent",
              )}
            >
              BUY
            </button>
            <button
              onClick={() => setActiveTab("sell")}
              className={cn(
                "flex-1 py-4 font-bold text-sm transition-all border-b-2",
                activeTab === "sell"
                  ? "bg-[#f6465d]/10 text-[#f6465d] border-[#f6465d]"
                  : "bg-transparent text-[#707a8a] border-transparent",
              )}
            >
              SELL
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div className="flex bg-[#0b0e11] p-1 rounded-md">
              <button
                onClick={() => setOrderType("market")}
                className={cn(
                  "flex-1 py-1.5 text-xs font-bold rounded",
                  orderType === "market"
                    ? "bg-[#474d57] text-[#eaecef]"
                    : "text-[#707a8a]",
                )}
              >
                Market
              </button>
              <button
                onClick={() => setOrderType("limit")}
                className={cn(
                  "flex-1 py-1.5 text-xs font-bold rounded",
                  orderType === "limit"
                    ? "bg-[#474d57] text-[#eaecef]"
                    : "text-[#707a8a]",
                )}
              >
                Limit
              </button>
            </div>

            <form onSubmit={handleTrade} className="space-y-4">
              {orderType === "limit" && (
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-[#707a8a] mb-1.5">
                    Price (USDT)
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-[#0b0e11] border border-[#474d57] rounded-md h-10 px-3 text-sm focus:border-[#fcd535] outline-none font-mono"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-bold text-[#707a8a] mb-1.5">
                  Amount ({pair.replace("USDT", "")})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-[#0b0e11] border border-[#474d57] rounded-md h-10 px-3 text-sm focus:border-[#fcd535] outline-none font-mono"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="pt-2">
                <div className="flex justify-between text-[11px] mb-2 font-medium">
                  <span className="text-[#707a8a]">Avbl</span>
                  <span className="text-[#eaecef]">
                    {profile ? formatCurrency(profile.usdtBalance) : "--"}
                  </span>
                </div>

                <div className="flex justify-between text-[11px] mb-4 font-medium border-t border-[#2b3139] pt-2">
                  <span className="text-[#707a8a]">Est. Total</span>
                  <span className="text-[#eaecef] font-bold">
                    {formatPrice(
                      parseFloat(amount || "0") * parseFloat(price || "0"),
                    )}{" "}
                    USDT
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading || !ticker}
                  className={cn(
                    "w-full h-11 rounded-md font-bold text-black transition-all disabled:opacity-50",
                    activeTab === "buy"
                      ? "bg-[#2ebd85] hover:bg-[#259b6d]"
                      : "bg-[#f6465d] hover:bg-[#d43d50]",
                  )}
                >
                  {loading
                    ? "Processing..."
                    : `${activeTab.toUpperCase()} ${pair.replace("USDT", "")}`}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Security / Info */}
        <div className="bg-[#1e2329] p-4 rounded-xl border border-[#2b3139] space-y-3">
          <div className="flex items-center gap-2 text-[#fcd535]">
            <Shield className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider text-[#eaecef]">
              Trading Security
            </span>
          </div>
          <p className="text-[11px] text-[#707a8a] leading-relaxed">
            Trades are executed in demo mode. No real assets are moved. Your
            account is protected by industry-standard encryption.
          </p>
          <div className="flex items-center gap-2 text-[#707a8a] text-[10px]">
            <Info className="h-4 w-4" />
            <span>Mock trading environment active.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
