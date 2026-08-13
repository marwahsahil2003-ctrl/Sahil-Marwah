import React, { useState } from "react";
import { Bot, Send } from "lucide-react";
import { SectionHeader } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { fmt } from "../lib/format.js";

export default function AIAssistant() {
  const { rows: customers } = useEntity("customers");
  const { rows: products } = useEntity("products");
  const { rows: suppliers } = useEntity("suppliers");
  const { rows: quotations } = useEntity("quotations");

  const [messages, setMessages] = useState([
    { role: "ai", text: "Ask me about margins, overdue payments, follow-ups, stock, or suppliers — I answer only from what's in your Google Sheet." },
  ]);
  const [input, setInput] = useState("");

  const answer = (q) => {
    const lower = q.toLowerCase();
    if (lower.includes("margin") && lower.includes("month")) {
      if (!products.length) return "No product data yet.";
      const top = [...products].sort((a, b) => (b.margin || 0) - (a.margin || 0))[0];
      return `${top.name} (${top.sku}) has the highest margin this month at ${Number(top.margin).toFixed(1)}%, supplied by ${top.supplier}.`;
    }
    if (lower.includes("overdue") || lower.includes("payment")) {
      const list = customers.filter((c) => c.outstanding > 100000).map((c) => `${c.name} (${fmt(c.outstanding)})`);
      return list.length ? `Customers with significant overdue balances: ${list.join(", ")}.` : "No customers currently have significant overdue balances.";
    }
    if (lower.includes("follow") || lower.includes("today")) {
      const list = quotations.filter((q2) => ["Sent", "Negotiation", "Awaiting approval"].includes(q2.status)).map((q2) => `${q2.id} (${q2.customer})`);
      return list.length ? `Quotations needing follow-up: ${list.join(", ")}.` : "No quotations currently need follow-up.";
    }
    if (lower.includes("low") || lower.includes("stock")) {
      const list = products.filter((p) => p.stock < p.min).map((p) => `${p.name} (${p.stock} ${p.unit} left)`);
      return list.length ? `Running low: ${list.join(", ")}.` : "All products are above their minimum stock level.";
    }
    if (lower.includes("supplier") && lower.includes("rejection")) {
      if (!suppliers.length) return "No supplier data yet.";
      const top = [...suppliers].sort((a, b) => (b.rejection || 0) - (a.rejection || 0))[0];
      return `${top.name} has the highest rejection rate at ${top.rejection}%.`;
    }
    if (lower.includes("cross-sell") || lower.includes("cross sell")) {
      return "For a mattress manufacturer already buying HR foam, consider cross-selling Mattress Knitted Fabric and Bonnell Spring Units to complete the bill of materials.";
    }
    return "I can answer questions about margins, overdue payments, quotation follow-ups, low stock, and supplier performance based on your current Google Sheet data.";
  };

  const send = (text) => {
    const q = text ?? input;
    if (!q.trim()) return;
    setMessages((m) => [...m, { role: "user", text: q }, { role: "ai", text: answer(q) }]);
    setInput("");
  };

  const suggestions = [
    "Which products generated the highest margin this month?",
    "Which customers have overdue payments?",
    "Which quotations require follow-up today?",
    "Which products are running low?",
  ];

  return (
    <div>
      <SectionHeader title="AI assistant" />
      <div className="bg-white border border-slate-200 rounded-lg p-4 max-w-2xl">
        <div className="space-y-3 mb-4 max-h-80 overflow-y-auto">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${m.role === "user" ? "bg-[#12181F] text-white" : "bg-slate-100 text-slate-700"}`}>
                {m.role === "ai" && <Bot size={13} className="inline mr-1.5 -mt-0.5 text-[#C1861F]" />}
                {m.text}
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {suggestions.map((s) => (
            <button key={s} onClick={() => send(s)} className="text-xs px-2.5 py-1 rounded-full border border-slate-200 text-slate-600 hover:border-slate-400">{s}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask about your business…" className="flex-1 border border-slate-200 rounded-md px-3 py-2 text-sm outline-none focus:border-slate-400" />
          <button onClick={() => send()} className="bg-[#12181F] text-white rounded-md px-3 py-2"><Send size={15} /></button>
        </div>
      </div>
    </div>
  );
}
