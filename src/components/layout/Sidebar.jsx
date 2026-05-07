import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CandlestickChart,
  Wallet,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { cn } from "../../lib/utils";
import { motion, AnimatePresence } from "motion/react";

export default function Sidebar() {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Trade", path: "/trade/BTCUSDT", icon: CandlestickChart },
    { name: "Wallet", path: "/wallet", icon: Wallet },
  ];

  const NavContent = () => (
    <>
      <div className="flex items-center gap-3 px-2 py-6 mb-4">
        <div className="h-8 w-8 bg-[#fcd535] rounded-md flex items-center justify-center text-black font-bold text-xl">
          C
        </div>
        <span className="text-xl font-bold tracking-tight text-[#eaecef]">
          CryptoDash
        </span>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-3 rounded-lg transition-colors group",
                isActive
                  ? "bg-[#2b2f36] text-[#fcd535]"
                  : "text-[#707a8a] hover:bg-[#2b2f36] hover:text-[#eaecef]",
              )
            }
          >
            <item.icon className="h-5 w-5" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 px-3 py-3 rounded-lg text-[#707a8a] hover:bg-[#2b2f36] hover:text-red-400 transition-colors mt-auto mb-6"
      >
        <LogOut className="h-5 w-5" />
        <span className="font-medium">Logout</span>
      </button>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-[#1e2329] bg-[#0b0e11] px-4">
        <NavContent />
      </aside>

      {/* Mobile Drawer */}
      <div className="md:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="fixed bottom-6 right-6 z-50 h-14 w-14 bg-[#fcd535] rounded-full flex items-center justify-center text-black shadow-lg"
        >
          {isOpen ? <X /> : <Menu />}
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 20 }}
              className="fixed inset-0 z-40 bg-[#0b0e11] px-6 flex flex-col"
            >
              <NavContent />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
