import React from "react";
import { Wallet } from "lucide-react";
import { SectionHeader, KPI, Th, Td, Badge, ErrorBanner, LoadingRow } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { fmt } from "../lib/format.js";

export default function Payments() {
  const { rows: customers, loading: cLoading, error: cError } = useEntity("customers");
  const { rows: suppliers, loading: sLoading, error: sError } = useEntity("suppliers");

  const receivable = customers.reduce((s, c) => s + (c.outstanding || 0), 0);
  const payable = suppliers.reduce((s, sup) => s + (sup.outstanding || 0), 0);
  const owing = [...customers].filter((c) => c.outstanding > 0).sort((a, b) => b.outstanding - a.outstanding);

  return (
    <div className="space-y-5">
      <SectionHeader title="Payments & credit control" />
      <ErrorBanner message={cError || sError} />
      <div className="grid grid-cols-2 gap-3">
        <KPI label="Total receivables" value={fmt(receivable)} icon={Wallet} />
        <KPI label="Total payables" value={fmt(payable)} icon={Wallet} />
      </div>
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50"><tr><Th>Customer</Th><Th>Outstanding</Th><Th>Credit limit</Th><Th>Risk</Th></tr></thead>
          <tbody>
            {cLoading && <LoadingRow colSpan={4} />}
            {!cLoading && owing.map((c) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                <Td className="font-medium text-slate-800">{c.name}</Td>
                <Td mono className="text-rose-600 font-medium">{fmt(c.outstanding)}</Td>
                <Td mono>{fmt(c.credit)}</Td>
                <Td>{c.outstanding > c.credit * 0.5 ? <Badge className="bg-rose-100 text-rose-700">High</Badge> : <Badge className="bg-amber-100 text-amber-800">Moderate</Badge>}</Td>
              </tr>
            ))}
            {!cLoading && owing.length === 0 && (
              <tr><Td className="text-slate-400" colSpan={4}>No outstanding receivables.</Td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
