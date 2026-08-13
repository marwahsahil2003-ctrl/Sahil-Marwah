import React, { useState } from "react";
import { Plus, Search, Pencil, Trash2 } from "lucide-react";
import { SectionHeader, Th, Td, EntityFormModal, ErrorBanner, LoadingRow } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { fmt } from "../lib/format.js";

const FIELDS = [
  { key: "id", label: "Customer ID", required: true },
  { key: "name", label: "Name", required: true, wide: true },
  { key: "type", label: "Type" },
  { key: "city", label: "City" },
  { key: "gst", label: "GST number" },
  { key: "exec", label: "Account exec" },
  { key: "credit", label: "Credit limit", type: "number" },
  { key: "outstanding", label: "Outstanding", type: "number" },
  { key: "aov", label: "Avg order value", type: "number" },
  { key: "lastOrder", label: "Last order (YYYY-MM-DD)" },
  { key: "totalSales", label: "Total sales", type: "number" },
  { key: "gp", label: "Gross profit", type: "number" },
];

export default function Customers() {
  const { rows, loading, error, create, update, remove } = useEntity("customers");
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(null); // null | { mode: "create" } | { mode: "edit", row }

  const filtered = rows.filter(
    (c) => c.name.toLowerCase().includes(q.toLowerCase()) || (c.type || "").toLowerCase().includes(q.toLowerCase())
  );

  const closeModal = () => setModal(null);

  return (
    <div>
      <SectionHeader
        title="Customers"
        action={
          <div className="flex gap-2">
            <div className="relative">
              <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers" className="pl-8 pr-3 py-1.5 text-sm border border-slate-200 rounded-md w-48 outline-none focus:border-slate-400" />
            </div>
            <button onClick={() => setModal({ mode: "create" })} className="flex items-center gap-1 text-sm px-3 py-1.5 bg-[#12181F] text-white rounded-md font-medium">
              <Plus size={14} />New customer
            </button>
          </div>
        }
      />
      <ErrorBanner message={error} />
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <Th>Customer</Th><Th>Type</Th><Th>City</Th><Th>Exec</Th><Th>Credit limit</Th><Th>Outstanding</Th><Th>Total sales</Th><Th>GP</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {loading && <LoadingRow colSpan={9} />}
            {!loading && filtered.map((c) => (
              <tr key={c.id} className="border-t border-slate-100 hover:bg-slate-50">
                <Td className="font-medium text-slate-800">{c.name}<div className="text-xs text-slate-400 font-mono">{c.gst}</div></Td>
                <Td>{c.type}</Td>
                <Td>{c.city}</Td>
                <Td>{c.exec}</Td>
                <Td mono>{fmt(c.credit)}</Td>
                <Td mono className={c.outstanding > 100000 ? "text-rose-600 font-medium" : ""}>{fmt(c.outstanding)}</Td>
                <Td mono>{fmt(c.totalSales)}</Td>
                <Td mono className="text-teal-700 font-medium">{fmt(c.gp)}</Td>
                <Td>
                  <div className="flex gap-2">
                    <button onClick={() => setModal({ mode: "edit", row: c })} className="text-slate-400 hover:text-slate-700"><Pencil size={14} /></button>
                    <button onClick={() => confirm(`Delete ${c.name}?`) && remove(c.id)} className="text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <EntityFormModal
          title={modal.mode === "create" ? "New customer" : `Edit ${modal.row.name}`}
          fields={modal.mode === "edit" ? FIELDS.map((f) => (f.key === "id" ? { ...f, disabled: true } : f)) : FIELDS}
          initialValues={modal.row}
          onCancel={closeModal}
          onSubmit={async (values) => {
            if (modal.mode === "create") await create(values);
            else await update(modal.row.id, values);
            closeModal();
          }}
        />
      )}
    </div>
  );
}
