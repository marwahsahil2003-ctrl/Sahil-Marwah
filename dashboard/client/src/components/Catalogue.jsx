import React, { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { SectionHeader, Badge, EntityFormModal, ErrorBanner } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";

const FIELDS = [
  { key: "sku", label: "SKU", required: true },
  { key: "name", label: "Name", required: true, wide: true },
  { key: "category", label: "Category" },
  { key: "grade", label: "Grade" },
  { key: "cost", label: "Cost", type: "number" },
  { key: "price", label: "Selling price", type: "number" },
  { key: "unit", label: "Unit" },
  { key: "stock", label: "Available stock", type: "number" },
  { key: "min", label: "Min stock level", type: "number" },
  { key: "supplier", label: "Supplier", wide: true },
  { key: "margin", label: "Margin %", type: "number" },
];

export default function Catalogue() {
  const { rows, loading, error, create, update, remove } = useEntity("products");
  const [cat, setCat] = useState("All");
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);

  const cats = ["All", ...new Set(rows.map((p) => p.category).filter(Boolean))];
  const filtered = cat === "All" ? rows : rows.filter((p) => p.category === cat);

  return (
    <div>
      <SectionHeader
        title="Product catalogue"
        action={
          <div className="flex flex-wrap gap-1.5 items-center">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)} className={`text-xs px-2.5 py-1 rounded-full font-medium border ${cat === c ? "bg-[#12181F] text-white border-[#12181F]" : "border-slate-200 text-slate-600"}`}>{c}</button>
            ))}
            <button onClick={() => setModal({ mode: "create" })} className="flex items-center gap-1 text-sm px-3 py-1.5 bg-[#12181F] text-white rounded-md font-medium ml-1"><Plus size={14} />New product</button>
          </div>
        }
      />
      <ErrorBanner message={error} />
      {loading && <div className="text-sm text-slate-400">Loading…</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {!loading && filtered.map((p) => (
          <div key={p.sku} className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col gap-2">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-semibold text-slate-800 text-sm" style={{ fontFamily: "'Space Grotesk'" }}>{p.name}</div>
                <div className="text-[11px] text-slate-400 font-mono">{p.sku} · Grade {p.grade}</div>
              </div>
              <Badge className="bg-teal-50 text-teal-700">{Number(p.margin || 0).toFixed(1)}% margin</Badge>
            </div>
            <div className="text-xs text-slate-500">{p.category}</div>
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-100 mt-1">
              <div><div className="text-slate-400">Selling price</div><div className="font-mono text-slate-800">₹{p.price}/{p.unit}</div></div>
              <div><div className="text-slate-400">Available stock</div><div className={`font-mono ${p.stock < p.min ? "text-rose-600" : "text-slate-800"}`}>{Number(p.stock || 0).toLocaleString("en-IN")} {p.unit}</div></div>
              <div className="col-span-2"><div className="text-slate-400">Supplier</div><div className="text-slate-700">{p.supplier}</div></div>
            </div>
            <div className="flex gap-2 pt-2 border-t border-slate-100 mt-1">
              <button onClick={() => setModal({ mode: "edit", row: p })} className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800"><Pencil size={12} />Edit</button>
              <button onClick={() => confirm(`Delete ${p.name}?`) && remove(p.sku)} className="flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600"><Trash2 size={12} />Delete</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <EntityFormModal
          title={modal.mode === "create" ? "New product" : `Edit ${modal.row.name}`}
          fields={modal.mode === "edit" ? FIELDS.map((f) => (f.key === "sku" ? { ...f, disabled: true } : f)) : FIELDS}
          initialValues={modal.row}
          onCancel={closeModal}
          onSubmit={async (values) => {
            if (modal.mode === "create") await create(values);
            else await update(modal.row.sku, values);
            closeModal();
          }}
        />
      )}
    </div>
  );
}
