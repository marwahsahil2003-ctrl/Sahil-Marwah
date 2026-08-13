import React, { useEffect, useState } from "react";
import {
  TrendingUp, Truck, Calculator, FileText, ShoppingCart, Package, AlertTriangle, Clock, XCircle,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { SectionHeader, KPI, Td, ErrorBanner } from "./ui.jsx";
import { api } from "../lib/api.js";
import { fmt, fmtLakh } from "../lib/format.js";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.summary().then(setSummary).catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorBanner message={error} />;
  if (!summary) return <div className="text-sm text-slate-400">Loading…</div>;

  const totalSalesLakh = summary.totalSales / 100000;
  const totalPurchaseLakh = summary.totalPurchase / 100000;
  const gpLakh = summary.grossProfit / 100000;

  return (
    <div className="space-y-5">
      <SectionHeader title="Operating overview" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Total sales" value={fmtLakh(totalSalesLakh)} icon={TrendingUp} />
        <KPI label="Total purchase value" value={fmtLakh(totalPurchaseLakh)} icon={Truck} />
        <KPI label="Gross profit" value={fmtLakh(gpLakh)} icon={TrendingUp} />
        <KPI label="Gross margin %" value={summary.grossMarginPct.toFixed(1) + "%"} icon={Calculator} />
        <KPI label="Pending quotations" value={summary.pendingQuoteCount} icon={FileText} sub="need follow-up" />
        <KPI label="Confirmed orders" value={summary.openOrderCount} icon={ShoppingCart} />
        <KPI label="Pending dispatches" value={summary.pendingDispatchCount} icon={Package} />
        <KPI label="Low-stock products" value={summary.lowStock.length} icon={AlertTriangle} sub={summary.lowStock.length ? "reorder now" : "all healthy"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 p-4">
          <SectionHeader title="Sales vs purchase trend (₹ Lakh)" />
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={summary.monthly}>
              <CartesianGrid stroke="#EEF0F2" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, fontFamily: "Inter" }} />
              <Line type="monotone" dataKey="sales" stroke="#12181F" strokeWidth={2.4} dot={false} name="Sales" />
              <Line type="monotone" dataKey="purchase" stroke="#C1861F" strokeWidth={2.4} dot={false} name="Purchase" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <SectionHeader title="Needs attention" />
          <div className="space-y-2.5">
            {summary.lowStock.slice(0, 3).map((p) => (
              <div key={p.sku} className="flex items-start gap-2 text-sm">
                <AlertTriangle size={14} className="text-amber-600 mt-0.5 shrink-0" />
                <span className="text-slate-600"><span className="font-medium text-slate-800">{p.name}</span> below reorder level ({p.stock} {p.unit})</span>
              </div>
            ))}
            {summary.overdueCustomers.slice(0, 2).map((c) => (
              <div key={c.id} className="flex items-start gap-2 text-sm">
                <Clock size={14} className="text-rose-600 mt-0.5 shrink-0" />
                <span className="text-slate-600"><span className="font-medium text-slate-800">{c.name}</span> overdue {fmt(c.outstanding)}</span>
              </div>
            ))}
            {summary.failedQuality.slice(0, 2).map((q) => (
              <div key={q.batch} className="flex items-start gap-2 text-sm">
                <XCircle size={14} className="text-rose-600 mt-0.5 shrink-0" />
                <span className="text-slate-600">Batch {q.batch} ({q.supplier}) failed quality check</span>
              </div>
            ))}
            {summary.lowStock.length === 0 && summary.overdueCustomers.length === 0 && summary.failedQuality.length === 0 && (
              <div className="text-sm text-slate-400">Nothing needs attention right now.</div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <SectionHeader title="Top customers by gross profit" />
          <table className="w-full">
            <tbody>
              {summary.topCustomersByGP.map((c) => (
                <tr key={c.id} className="border-t border-slate-100 first:border-0">
                  <Td className="font-medium text-slate-800">{c.name}</Td>
                  <Td>{c.type}</Td>
                  <Td mono className="text-right">{fmt(c.gp)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4">
          <SectionHeader title="Highest-margin products" />
          <table className="w-full">
            <tbody>
              {summary.topProductsByMargin.map((p) => (
                <tr key={p.sku} className="border-t border-slate-100 first:border-0">
                  <Td className="font-medium text-slate-800">{p.name}</Td>
                  <Td mono className="text-slate-500">{p.sku}</Td>
                  <Td mono className="text-right text-teal-700 font-medium">{Number(p.margin).toFixed(1)}%</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
