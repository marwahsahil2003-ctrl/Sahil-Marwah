import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { SectionHeader, Row } from "./ui.jsx";

export default function MarginCalculator() {
  const [i, setI] = useState({ cost: 118, processing: 4, packaging: 3, freight: 6, loading: 1.5, warehousing: 2, commission: 2, finance: 1.5, gst: 18, discount: 2, damage: 1 });
  const set = (k) => (e) => setI({ ...i, [k]: Number(e.target.value) });

  const landed = i.cost + i.processing + i.packaging + i.freight + i.loading + i.warehousing;
  const financeCost = landed * (i.finance / 100);
  const damageAllowance = landed * (i.damage / 100);
  const fullyLoaded = landed + financeCost + damageAllowance;
  const breakeven = fullyLoaded / (1 - i.commission / 100 - i.discount / 100);
  const recommended = breakeven * 1.24;
  const gp = recommended - fullyLoaded;
  const margin = (gp / recommended) * 100;

  const rows = [
    ["Purchase cost", "cost"], ["Processing cost", "processing"], ["Packaging cost", "packaging"],
    ["Freight", "freight"], ["Loading & unloading", "loading"], ["Warehousing", "warehousing"],
    ["Sales commission %", "commission"], ["Finance cost %", "finance"], ["Discount %", "discount"], ["Damage allowance %", "damage"],
  ];

  return (
    <div>
      <SectionHeader title="Margin calculator" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-2.5">
          {rows.map(([label, key]) => (
            <div key={key} className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600">{label}</span>
              <input type="number" value={i[key]} onChange={set(key)} className="w-24 border border-slate-200 rounded-md px-2 py-1 text-sm text-right font-mono outline-none" />
            </div>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <table className="w-full text-sm">
            <tbody>
              <Row label="Landed cost" value={"₹" + landed.toFixed(2)} />
              <Row label="Finance cost" value={"₹" + financeCost.toFixed(2)} />
              <Row label="Damage allowance" value={"₹" + damageAllowance.toFixed(2)} />
              <Row label="Fully loaded cost" value={"₹" + fullyLoaded.toFixed(2)} bold />
              <Row label="Break-even selling price" value={"₹" + breakeven.toFixed(2)} />
              <Row label="Minimum acceptable price" value={"₹" + (breakeven * 1.08).toFixed(2)} />
              <Row label="Recommended selling price" value={"₹" + recommended.toFixed(2)} bold />
              <Row label="Gross profit / unit" value={"₹" + gp.toFixed(2)} accent />
              <Row label="Gross margin" value={margin.toFixed(1) + "%"} accent />
            </tbody>
          </table>
          {margin < 15 && (
            <div className="flex items-start gap-2 text-xs bg-rose-50 text-rose-700 rounded-md p-2.5 mt-3"><AlertTriangle size={14} className="shrink-0 mt-0.5" />Margin below 15% approval floor — requires manager sign-off before quoting.</div>
          )}
        </div>
      </div>
    </div>
  );
}
