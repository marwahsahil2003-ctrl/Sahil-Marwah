import React, { useState } from "react";
import {
  LayoutGrid, Users, Truck, BookOpen, FileText, ShoppingCart, Boxes,
  ShieldCheck, Calculator, Wallet, Bot, Search, Bell, LogOut,
} from "lucide-react";
import { useAuth } from "./auth/AuthContext.jsx";
import Login from "./auth/Login.jsx";
import { TickingStripe } from "./components/ui.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Customers from "./components/Customers.jsx";
import Suppliers from "./components/Suppliers.jsx";
import Catalogue from "./components/Catalogue.jsx";
import Quotations from "./components/Quotations.jsx";
import Orders from "./components/Orders.jsx";
import Inventory from "./components/Inventory.jsx";
import Quality from "./components/Quality.jsx";
import MarginCalculator from "./components/MarginCalculator.jsx";
import Payments from "./components/Payments.jsx";
import AIAssistant from "./components/AIAssistant.jsx";

const NAV = [
  { key: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { key: "customers", label: "Customers", icon: Users },
  { key: "suppliers", label: "Suppliers", icon: Truck },
  { key: "catalogue", label: "Catalogue", icon: BookOpen },
  { key: "quotations", label: "Quotations", icon: FileText },
  { key: "orders", label: "Orders", icon: ShoppingCart },
  { key: "inventory", label: "Inventory", icon: Boxes },
  { key: "quality", label: "Quality checks", icon: ShieldCheck },
  { key: "margin", label: "Margin calculator", icon: Calculator },
  { key: "payments", label: "Payments", icon: Wallet },
  { key: "ai", label: "AI assistant", icon: Bot },
];

export default function App() {
  const { user, status, logout } = useAuth();
  const [tab, setTab] = useState("dashboard");

  if (status === "loading") {
    return <div className="min-h-screen bg-[#ECEEF1] flex items-center justify-center text-sm text-slate-400">Loading…</div>;
  }
  if (status === "signed-out") {
    return <Login />;
  }

  const render = () => {
    switch (tab) {
      case "dashboard": return <Dashboard />;
      case "customers": return <Customers />;
      case "suppliers": return <Suppliers />;
      case "catalogue": return <Catalogue />;
      case "quotations": return <Quotations />;
      case "orders": return <Orders />;
      case "inventory": return <Inventory />;
      case "quality": return <Quality />;
      case "margin": return <MarginCalculator />;
      case "payments": return <Payments />;
      case "ai": return <AIAssistant />;
      default: return null;
    }
  };

  const initials = (user.name || user.email || "?").split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }} className="min-h-screen bg-[#ECEEF1] flex text-slate-800">
      <aside className="w-56 bg-[#12181F] text-white flex flex-col shrink-0 hidden md:flex">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <TickingStripe />
            <span className="font-semibold text-sm tracking-wide" style={{ fontFamily: "'Space Grotesk'" }}>TRADE DESK</span>
          </div>
          <div className="text-[11px] text-white/40 mt-1">Foam · Mattress · Upholstery</div>
        </div>
        <nav className="flex-1 py-2 overflow-y-auto">
          {NAV.map((n) => (
            <button key={n.key} onClick={() => setTab(n.key)}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-left transition-colors ${tab === n.key ? "bg-white/10 text-white border-r-2 border-[#C1861F]" : "text-white/60 hover:text-white hover:bg-white/5"}`}>
              <n.icon size={16} />{n.label}
            </button>
          ))}
        </nav>
        <button onClick={logout} className="p-4 border-t border-white/10 text-xs text-white/50 hover:text-white flex items-center gap-2">
          <LogOut size={13} />Sign out ({user.email})
        </button>
      </aside>

      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-[#12181F] flex overflow-x-auto z-10 border-t border-white/10">
        {NAV.map((n) => (
          <button key={n.key} onClick={() => setTab(n.key)} className={`flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] shrink-0 ${tab === n.key ? "text-[#C1861F]" : "text-white/50"}`}>
            <n.icon size={16} />{n.label.split(" ")[0]}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-5 py-3 flex items-center justify-between">
          <div className="relative w-72 hidden sm:block">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
            <input placeholder="Search orders, customers, products…" className="w-full pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-md outline-none focus:border-slate-400" />
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <Bell size={17} className="text-slate-500" />
            {user.picture ? (
              <img src={user.picture} alt="" className="w-7 h-7 rounded-full" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[#C1861F] text-white text-xs font-semibold flex items-center justify-center">{initials}</div>
            )}
          </div>
        </header>
        <main className="p-5 pb-20 md:pb-5 overflow-y-auto">{render()}</main>
      </div>
    </div>
  );
}
