import React, { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { SectionHeader, Th, Td, Badge, EntityFormModal, ErrorBanner, LoadingRow } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { fmt } from "../lib/format.js";
import { STAGE_COLOR, ORDER_STAGES } from "../lib/constants.js";

const FIELDS = [
  { key: "id", label: "Order ID", required: true },
  { key: "customer", label: "Customer", required: true },
  { key: "product", label: "Product", required: true },
  { key: "qty", label: "Quantity" },
  { key: "value", label: "Value", type: "number" },
  { key: "stage", label: "Stage", type: "select", options: ORDER_STAGES },
  { key: "exec", label: "Account exec" },
  { key: "expMargin", label: "Expected margin %", type: "number" },
  { key: "actMargin", label: "Actual margin %", type: "number" },
  { key: "eta", label: "ETA (YYYY-MM-DD)" },
];

export default function Orders() {
  const { rows, loading, error, create, update, remove } = useEntity("orders");
  const [stage, setStage] = useState("All");
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);

  const stages = ["All", ...new Set(rows.map((o) => o.stage).filter(Boolean))];
  const filtered = stage === "All" ? rows : rows.filter((o) => o.stage === stage);

  return (
    <div>
      <SectionHeader
        title="Order management"
        action={
          <div className="flex gap-2">
            <select value={stage} onChange={(e) => setStage(e.target.value)} className="text-sm border border-slate-200 rounded-md px-2 py-1.5 outline-none">
              {stages.map((s) => <option key={s}>{s}</option>)}
            </select>
            <button onClick={() => setModal({ mode: "create" })} className="flex items-center gap-1 text-sm px-3 py-1.5 bg-[#12181F] text-white rounded-md font-medium"><Plus size={14} />New order</button>
          </div>
        }
      />
      <ErrorBanner message={error} />
      <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr>
              <Th>Order</Th><Th>Customer</Th><Th>Product</Th><Th>Qty</Th><Th>Value</Th><Th>Exp. margin</Th><Th>Act. margin</Th><Th>Stage</Th><Th>ETA</Th><Th></Th>
            </tr>
          </thead>
          <tbody>
            {loading && <LoadingRow colSpan={10} />}
            {!loading && filtered.map((o) => (
              <tr key={o.id} className="border-t border-slate-100 hover:bg-slate-50">
                <Td mono className="font-medium text-slate-800">{o.id}</Td>
                <Td>{o.customer}</Td>
                <Td>{o.product}</Td>
                <Td mono>{o.qty}</Td>
                <Td mono>{fmt(o.value)}</Td>
                <Td mono>{o.expMargin}%</Td>
                <Td mono className={o.actMargin && o.actMargin < o.expMargin ? "text-rose-600" : "text-teal-700"}>{o.actMargin ? o.actMargin + "%" : "—"}</Td>
                <Td><Badge className={STAGE_COLOR[o.stage] || "bg-slate-200 text-slate-600"}>{o.stage}</Badge></Td>
                <Td mono className="text-slate-500">{o.eta}</Td>
                <Td>
                  <div className="flex gap-2">
                    <button onClick={() => setModal({ mode: "edit", row: o })} className="text-slate-400 hover:text-slate-700"><Pencil size={14} /></button>
                    <button onClick={() => confirm(`Delete ${o.id}?`) && remove(o.id)} className="text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                  </div>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <EntityFormModal
          title={modal.mode === "create" ? "New order" : `Edit ${modal.row.id}`}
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
