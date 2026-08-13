import React from "react";
import { SectionHeader, Th, Td, Badge, ErrorBanner, LoadingRow } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { fmt } from "../lib/format.js";

export default function Inventory() {
  const { rows, loading, error } = useEntity("products");
  return (
    <div>
      <SectionHeader title="Inventory" />
      <ErrorBanner message={error} />
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <Th>SKU</Th><Th>Product</Th><Th>Supplier</Th><Th>Available</Th><Th>Min level</Th><Th>Status</Th><Th>Inventory value</Th>
            </tr>
          </thead>
          <tbody>
            {loading && <LoadingRow colSpan={7} />}
            {!loading && rows.map((p) => {
              const low = p.stock < p.min;
              const value = (p.stock || 0) * (p.cost || 0);
              return (
                <tr key={p.sku} className="border-t border-slate-100 hover:bg-slate-50">
                  <Td mono className="text-slate-500">{p.sku}</Td>
                  <Td className="font-medium text-slate-800">{p.name}</Td>
                  <Td>{p.supplier}</Td>
                  <Td mono className={low ? "text-rose-600 font-medium" : ""}>{Number(p.stock || 0).toLocaleString("en-IN")} {p.unit}</Td>
                  <Td mono className="text-slate-500">{Number(p.min || 0).toLocaleString("en-IN")} {p.unit}</Td>
                  <Td>{low ? <Badge className="bg-rose-100 text-rose-700">Reorder now</Badge> : <Badge className="bg-teal-50 text-teal-700">Healthy</Badge>}</Td>
                  <Td mono>{fmt(value.toFixed(0))}</Td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
