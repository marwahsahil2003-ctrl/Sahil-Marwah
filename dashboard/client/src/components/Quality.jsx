import React, { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { SectionHeader, Th, Td, Badge, EntityFormModal, ErrorBanner, LoadingRow } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { RESULT_COLOR, RESULT_OPTIONS } from "../lib/constants.js";

const FIELDS = [
  { key: "batch", label: "Batch ID", required: true },
  { key: "product", label: "Product", required: true, wide: true },
  { key: "supplier", label: "Supplier", wide: true },
  { key: "date", label: "Date (YYYY-MM-DD)" },
  { key: "inspector", label: "Inspector" },
  { key: "result", label: "Result", type: "select", options: RESULT_OPTIONS },
  { key: "note", label: "Remarks", wide: true },
];

export default function Quality() {
  const { rows, loading, error, create, update, remove } = useEntity("quality");
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);

  return (
    <div>
      <SectionHeader title="Quality checks" action={
        <button onClick={() => setModal({ mode: "create" })} className="flex items-center gap-1 text-sm px-3 py-1.5 bg-[#12181F] text-white rounded-md font-medium"><Plus size={14} />New check</button>
      } />
      <ErrorBanner message={error} />
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50"><tr><Th>Batch</Th><Th>Product</Th><Th>Supplier</Th><Th>Date</Th><Th>Inspector</Th><Th>Result</Th><Th>Remarks</Th><Th></Th></tr></thead>
          <tbody>
            {loading && <LoadingRow colSpan={8} />}
            {!loading && rows.map((q) => (
              <tr key={q.batch} className="border-t border-slate-100 hover:bg-slate-50">
                <Td mono className="font-medium text-slate-800">{q.batch}</Td>
                <Td>{q.product}</Td>
                <Td>{q.supplier}</Td>
                <Td mono className="text-slate-500">{q.date}</Td>
                <Td>{q.inspector}</Td>
                <Td><Badge className={RESULT_COLOR[q.result] || "bg-slate-200 text-slate-600"}>{q.result}</Badge></Td>
                <Td className="text-slate-500 text-xs max-w-xs">{q.note || "—"}</Td>
                <Td>
                  <div className="flex gap-2">
                    <button onClick={() => setModal({ mode: "edit", row: q })} className="text-slate-400 hover:text-slate-700"><Pencil size={14} /></button>
                    <button onClick={() => confirm(`Delete batch ${q.batch}?`) && remove(q.batch)} className="text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <EntityFormModal
          title={modal.mode === "create" ? "New quality check" : `Edit ${modal.row.batch}`}
          fields={modal.mode === "edit" ? FIELDS.map((f) => (f.key === "batch" ? { ...f, disabled: true } : f)) : FIELDS}
          initialValues={modal.row}
          onCancel={closeModal}
          onSubmit={async (values) => {
            if (modal.mode === "create") await create(values);
            else await update(modal.row.batch, values);
            closeModal();
          }}
        />
      )}
    </div>
  );
}
