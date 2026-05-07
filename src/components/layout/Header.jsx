import React from "react";
import { useAuth } from "../../App";
import { Bell, User, Search } from "lucide-react";
import { formatCurrency } from "../../lib/utils";

export default function Header() {
  const { profile } = useAuth();

  return (
    <header className="h-16 border-b border-[#1e2329] bg-[#0b0e11] flex items-center justify-between px-6 z-10">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-md w-full hidden sm:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#707a8a]" />
          <input
            type="text"
            placeholder="Search coin..."
            className="w-full bg-[#1e2329] rounded-md h-10 pl-10 pr-4 text-sm focus:outline-none border border-transparent focus:border-[#fcd535] transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden lg:flex flex-col items-end">
          <span className="text-[10px] text-[#707a8a] uppercase tracking-wider font-bold">
            Total Balance
          </span>
          <span className="text-[#fcd535] font-mono font-medium">
            {profile ? formatCurrency(profile.usdtBalance) : "--"}
          </span>
        </div>

        <div className="flex items-center gap-3 border-l border-[#1e2329] pl-6">
          <button className="text-[#707a8a] hover:text-[#eaecef] transition-colors relative">
            <Bell className="h-5 w-5" />
            <span className="absolute -top-1 -right-1 h-2 w-2 bg-red-500 rounded-full" />
          </button>

          <div className="flex items-center gap-2 cursor-pointer group">
            <div className="h-8 w-8 bg-[#2b2f36] rounded-full flex items-center justify-center text-[#eaecef] group-hover:bg-[#fcd535] group-hover:text-black transition-all">
              <User className="h-4 w-4" />
            </div>
            <span className="text-sm font-medium hidden sm:block">
              {profile?.email?.split("@")[0]}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
