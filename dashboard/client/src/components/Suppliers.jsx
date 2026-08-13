import React, { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { SectionHeader, Th, Td, EntityFormModal, ErrorBanner, LoadingRow } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { fmt } from "../lib/format.js";

const FIELDS = [
  { key: "id", label: "Supplier ID", required: true },
  { key: "name", label: "Name", required: true, wide: true },
  { key: "categories", label: "Categories", wide: true },
  { key: "city", label: "City" },
  { key: "moq", label: "MOQ" },
  { key: "lead", label: "Lead time" },
  { key: "credit", label: "Credit terms" },
  { key: "quality", label: "Quality score", type: "number" },
  { key: "delivery", label: "Delivery score", type: "number" },
  { key: "rejection", label: "Rejection %", type: "number" },
  { key: "capacity", label: "Capacity" },
  { key: "outstanding", label: "Outstanding", type: "number" },
  { key: "totalPurchase", label: "Total purchase", type: "number" },
];

export default function Suppliers() {
  const { rows, loading, error, create, update, remove } = useEntity("suppliers");
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);

  return (
    <div>
      <SectionHeader title="Suppliers" action={
        <button onClick={() => setModal({ mode: "create" })} className="flex items-center gap-1 text-sm px-3 py-1.5 bg-[#12181F] text-white rounded-md font-medium"><Plus size={14} />New supplier</button>
      } />
      <ErrorBanner message={error} />
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <Th>Supplier</Th><Th>Categories</Th><Th>City</Th><Th>Lead time</Th><Th>Credit terms</Th><Th>Quality score</Th><Th>Delivery score</Th><Th>Rejection %</Th><Th>Outstanding</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {loading && <LoadingRow colSpan={10} />}
            {!loading && rows.map((s) => (
              <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                <Td className="font-medium text-slate-800">{s.name}</Td>
                <Td>{s.categories}</Td>
                <Td>{s.city}</Td>
                <Td>{s.lead}</Td>
                <Td>{s.credit}</Td>
                <Td><span className={`font-medium ${s.quality >= 90 ? "text-teal-700" : s.quality >= 80 ? "text-amber-700" : "text-rose-600"}`}>{s.quality}</span></Td>
                <Td>{s.delivery}</Td>
                <Td className={s.rejection > 2.5 ? "text-rose-600 font-medium" : ""}>{s.rejection}%</Td>
                <Td mono>{fmt(s.outstanding)}</Td>
                <Td>
                  <div className="flex gap-2">
                    <button onClick={() => setModal({ mode: "edit", row: s })} className="text-slate-400 hover:text-slate-700"><Pencil size={14} /></button>
                    <button onClick={() => confirm(`Delete ${s.name}?`) && remove(s.id)} className="text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <EntityFormModal
          title={modal.mode === "create" ? "New supplier" : `Edit ${modal.row.name}`}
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
