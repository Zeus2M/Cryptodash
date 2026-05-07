import React, { useState, useEffect } from "react";
import { useAuth } from "../App";
import { motion } from "motion/react";
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  Search,
  CreditCard,
  Landmark,
  Coins,
  CheckCircle2,
} from "lucide-react";
import { formatCurrency, cn } from "../lib/utils";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

export default function Wallet() {
  const { profile, user, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("balance");
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;

    const path = "transactions";
    const q = query(
      collection(db, path),
      where("userId", "==", user.uid),
      orderBy("timestamp", "desc"),
      limit(20),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setTransactions(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );

    return unsubscribe;
  }, [user]);

  const handleTransaction = async (type) => {
    if (!user || !profile || !amount) return;
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return alert("Invalid amount");

    if (type === "withdrawal" && profile.usdtBalance < numAmount) {
      return alert("Insufficient balance");
    }

    setLoading(true);
    try {
      await addDoc(collection(db, "transactions"), {
        userId: user.uid,
        type,
        amount: numAmount,
        asset: "USDT",
        status: "completed",
        timestamp: new Date().toISOString(),
      });

      const newBalance =
        type === "deposit"
          ? profile.usdtBalance + numAmount
          : profile.usdtBalance - numAmount;

      await updateDoc(doc(db, "users", user.uid), {
        usdtBalance: newBalance,
      });

      setAmount("");
      setActiveTab("balance");
      refreshProfile();
      alert(`${type.charAt(0).toUpperCase() + type.slice(1)} successful!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "transactions/users");
    } finally {
      setLoading(false);
    }
  };

  const assets = [
    {
      name: "Tether",
      symbol: "USDT",
      balance: profile?.usdtBalance || 0,
      price: "1.00",
      change: "0.00%",
      icon: Coins,
    },
    {
      name: "Bitcoin",
      symbol: "BTC",
      balance: 0,
      price: "64,120.40",
      change: "+2.1%",
      icon: Coins,
    },
    {
      name: "Ethereum",
      symbol: "ETH",
      balance: 0,
      price: "3,450.12",
      change: "-1.4%",
      icon: Coins,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-6xl mx-auto space-y-6"
    >
      <div className="flex flex-col md:flex-row gap-6">
        {/* Main Wallet View */}
        <div className="flex-1 space-y-6">
          <div className="bg-[#1e2329] p-8 rounded-2xl border border-[#2b3139] relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <WalletIcon size={120} />
            </div>

            <div className="relative z-10">
              <span className="text-[#707a8a] text-sm font-bold uppercase tracking-wider">
                Estimated Balance
              </span>
              <h1 className="text-4xl font-bold mt-2 tracking-tight">
                {profile ? formatCurrency(profile.usdtBalance) : "--"}
              </h1>
              <div className="flex items-center gap-2 mt-4 text-[#2ebd85] font-medium">
                <ArrowUpRight className="h-4 w-4" />
                <span>+0.00% Today</span>
              </div>

              <div className="flex flex-wrap gap-3 mt-8">
                <button
                  onClick={() => setActiveTab("deposit")}
                  className="bg-[#fcd535] text-black px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-[#e6c229] transition-all"
                >
                  <ArrowDownLeft className="h-4 w-4" /> Deposit
                </button>
                <button
                  onClick={() => setActiveTab("withdraw")}
                  className="bg-[#2b3139] text-[#eaecef] px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 hover:bg-[#474d57] transition-all border border-[#474d57]"
                >
                  <ArrowUpRight className="h-4 w-4" /> Withdraw
                </button>
              </div>
            </div>
          </div>

          {/* Transaction Tabs */}
          <div className="bg-[#1e2329] rounded-2xl border border-[#2b3139] overflow-hidden">
            <div className="flex border-b border-[#2b3139]">
              {["balance", "deposit", "withdraw"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "px-6 py-4 font-bold text-sm capitalize transition-all border-b-2",
                    activeTab === tab
                      ? "text-[#fcd535] border-[#fcd535]"
                      : "text-[#707a8a] border-transparent",
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="p-6">
              {activeTab === "balance" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-[#707a8a] text-xs font-bold uppercase tracking-wider mb-2">
                    <span>Asset</span>
                    <span>Balance</span>
                  </div>
                  {assets.map((asset) => (
                    <div
                      key={asset.symbol}
                      className="flex items-center justify-between p-4 bg-[#0b0e11] rounded-xl hover:bg-[#2b3139] transition-colors group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 bg-[#1e2329] rounded-full flex items-center justify-center text-[#fcd535]">
                          <asset.icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-bold flex items-center gap-2">
                            {asset.name}
                            <span className="text-xs text-[#707a8a] font-normal">
                              {asset.symbol}
                            </span>
                          </div>
                          <div className="text-xs text-[#707a8a]">
                            {asset.price} USDT
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-bold font-mono tracking-tighter">
                          {asset.balance.toLocaleString()}
                        </div>
                        <div className="text-xs text-[#707a8a]">
                          ≈ {formatCurrency(asset.balance)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {(activeTab === "deposit" || activeTab === "withdraw") && (
                <div className="max-w-md mx-auto space-y-6 pt-4">
                  <div className="bg-[#0b0e11] p-6 rounded-2xl border border-[#2b3139] text-center">
                    <p className="text-sm text-[#707a8a] mb-4 italic">
                      {activeTab === "deposit"
                        ? "Simulate a deposit to your wallet."
                        : "Simulate a withdrawal from your wallet."}
                    </p>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-left text-xs font-bold text-[#707a8a] uppercase mb-2">
                          Amount (USDT)
                        </label>
                        <input
                          type="number"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          placeholder="e.g. 500"
                          className="w-full h-12 bg-[#1e2329] border border-[#474d57] rounded-xl px-4 font-mono focus:border-[#fcd535] outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3 pb-2 text-[10px] font-bold">
                        <div className="bg-[#1e2329] p-3 rounded-lg flex items-center gap-2 text-[#707a8a]">
                          <CreditCard className="h-4 w-4" /> VISA/Mastercard
                        </div>
                        <div className="bg-[#1e2329] p-3 rounded-lg flex items-center gap-2 text-[#707a8a]">
                          <Landmark className="h-4 w-4" /> Bank Transfer
                        </div>
                      </div>

                      <button
                        onClick={() => handleTransaction(activeTab)}
                        disabled={loading}
                        className={cn(
                          "w-full h-12 rounded-xl font-bold text-black transition-all disabled:opacity-50",
                          activeTab === "deposit"
                            ? "bg-[#2ebd85]"
                            : "bg-[#fcd535]",
                        )}
                      >
                        {loading
                          ? "Processing..."
                          : `Confirm ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar: History */}
        <div className="w-full md:w-80 space-y-6">
          <div className="bg-[#1e2329] rounded-2xl border border-[#2b3139] overflow-hidden">
            <div className="p-4 border-b border-[#2b3139] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="h-4 w-4 text-[#707a8a]" />
                <h2 className="font-bold text-sm">Recent Activity</h2>
              </div>
            </div>

            <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
              {transactions.length === 0 ? (
                <div className="p-12 text-center text-[#707a8a] text-xs">
                  No transaction history
                </div>
              ) : (
                transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="p-4 border-b border-[#2b3139]/50 hover:bg-[#2b3139] transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "h-6 w-6 rounded-full flex items-center justify-center",
                            tx.type === "deposit"
                              ? "bg-[#2ebd85]/20 text-[#2ebd85]"
                              : "bg-[#fcd535]/20 text-[#fcd535]",
                          )}
                        >
                          {tx.type === "deposit" ? (
                            <ArrowDownLeft size={12} />
                          ) : (
                            <ArrowUpRight size={12} />
                          )}
                        </div>
                        <span className="text-xs font-bold capitalize">
                          {tx.type}
                        </span>
                      </div>
                      <span className="text-xs font-mono font-bold">
                        {tx.type === "deposit" ? "+" : "-"}
                        {tx.amount} USDT
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-[#707a8a]">
                        {new Date(tx.timestamp).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-1 text-[10px] text-[#2ebd85]">
                        <CheckCircle2 className="h-3 w-3" /> Completed
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
