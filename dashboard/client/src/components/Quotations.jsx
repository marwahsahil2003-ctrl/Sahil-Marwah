import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Send, Pencil, Trash2, Plus } from "lucide-react";
import { SectionHeader, Th, Td, Badge, Field, Row, TickingStripe, EntityFormModal, ErrorBanner, LoadingRow } from "./ui.jsx";
import { useEntity } from "../lib/useEntity.js";
import { fmt } from "../lib/format.js";
import { QUOTE_COLOR, QUOTE_STATUSES } from "../lib/constants.js";

const FIELDS = [
  { key: "id", label: "Quotation ID", required: true },
  { key: "customer", label: "Customer", required: true, wide: true },
  { key: "product", label: "Product", required: true, wide: true },
  { key: "value", label: "Value", type: "number" },
  { key: "status", label: "Status", type: "select", options: QUOTE_STATUSES },
  { key: "viewed", label: "Viewed by customer", type: "checkbox" },
  { key: "created", label: "Created (YYYY-MM-DD)" },
  { key: "expiry", label: "Expiry (YYYY-MM-DD)" },
  { key: "exec", label: "Account exec" },
];

export default function Quotations() {
  const { rows: customers } = useEntity("customers");
  const { rows: products } = useEntity("products");
  const { rows: quotations, loading, error, create, update, remove } = useEntity("quotations");
  const [modal, setModal] = useState(null);
  const closeModal = () => setModal(null);

  return (
    <div>
      <SectionHeader title="AI quotation generator" />
      {products.length > 0 && customers.length > 0 && (
        <QuoteGenerator customers={customers} products={products} onGenerate={create} existingIds={quotations.map((q) => q.id)} />
      )}

      <div className="mt-5">
        <SectionHeader title="Quotation pipeline" action={
          <button onClick={() => setModal({ mode: "create" })} className="flex items-center gap-1 text-sm px-3 py-1.5 bg-[#12181F] text-white rounded-md font-medium"><Plus size={14} />New quotation</button>
        } />
        <ErrorBanner message={error} />
        <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50"><tr><Th>Quotation</Th><Th>Customer</Th><Th>Product</Th><Th>Value</Th><Th>Status</Th><Th>Viewed</Th><Th>Expiry</Th><Th>Exec</Th><Th></Th></tr></thead>
            <tbody>
              {loading && <LoadingRow colSpan={9} />}
              {!loading && quotations.map((q) => (
                <tr key={q.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <Td mono className="font-medium text-slate-800">{q.id}</Td>
                  <Td>{q.customer}</Td>
                  <Td>{q.product}</Td>
                  <Td mono>{fmt(q.value)}</Td>
                  <Td><Badge className={QUOTE_COLOR[q.status] || "bg-slate-200 text-slate-600"}>{q.status}</Badge></Td>
                  <Td>{q.viewed === true || q.viewed === "TRUE" || q.viewed === "true" ? <CheckCircle2 size={15} className="text-teal-600" /> : <span className="text-slate-300">—</span>}</Td>
                  <Td mono className="text-slate-500">{q.expiry}</Td>
                  <Td>{q.exec}</Td>
                  <Td>
                    <div className="flex gap-2">
                      <button onClick={() => setModal({ mode: "edit", row: q })} className="text-slate-400 hover:text-slate-700"><Pencil size={14} /></button>
                      <button onClick={() => confirm(`Delete ${q.id}?`) && remove(q.id)} className="text-slate-400 hover:text-rose-600"><Trash2 size={14} /></button>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <EntityFormModal
          title={modal.mode === "create" ? "New quotation" : `Edit ${modal.row.id}`}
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

function nextQuoteId(existingIds) {
  const nums = existingIds.map((id) => Number(String(id).replace(/\D/g, ""))).filter((n) => !Number.isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 5509) + 1;
  return `QT-${next}`;
}

function QuoteGenerator({ customers, products, onGenerate, existingIds }) {
  const [form, setForm] = useState({ customer: customers[0].name, sku: products[0].sku, qty: 1000, deliveryLoc: "Kanpur, UP", targetMargin: 26 });
  const [status, setStatus] = useState(null);
  const product = products.find((p) => p.sku === form.sku) || products[0];

  const calc = useMemo(() => {
    const qty = Number(form.qty) || 0;
    const cost = Number(product.cost) || 0;
    const freightPerUnit = qty > 2000 ? cost * 0.03 : cost * 0.05;
    const landedCost = cost + freightPerUnit;
    const tgt = Number(form.targetMargin) || 0;
    const suggestedPrice = tgt < 100 ? landedCost / (1 - tgt / 100) : landedCost * 2;
    const gst = suggestedPrice * qty * 0.18;
    const subtotal = suggestedPrice * qty;
    const total = subtotal + gst;
    const gp = (suggestedPrice - landedCost) * qty;
    const marginWarning = tgt < 15;
    const stockShort = qty > Number(product.stock || 0);
    const bulkDiscount = qty >= 2000 ? 3 : qty >= 1000 ? 1.5 : 0;
    return { landedCost, suggestedPrice, gst, subtotal, total, gp, marginWarning, stockShort, bulkDiscount, freightPerUnit };
  }, [form, product]);

  const generate = async () => {
    setStatus("saving");
    const id = nextQuoteId(existingIds);
    const created = new Date().toISOString().slice(0, 10);
    const expiry = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    try {
      await onGenerate({
        id,
        customer: form.customer,
        product: product.name,
        value: Math.round(calc.total),
        status: "Draft",
        viewed: false,
        created,
        expiry,
        exec: "",
      });
      setStatus("done");
      setTimeout(() => setStatus(null), 2500);
    } catch {
      setStatus(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
      <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-4 space-y-3">
        <Field label="Customer">
          <select className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm outline-none" value={form.customer} onChange={(e) => setForm({ ...form, customer: e.target.value })}>
            {customers.map((c) => <option key={c.id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Product">
          <select className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm outline-none" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })}>
            {products.map((p) => <option key={p.sku} value={p.sku}>{p.name} ({p.sku})</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={`Quantity (${product.unit})`}>
            <input type="number" className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm outline-none" value={form.qty} onChange={(e) => setForm({ ...form, qty: e.target.value })} />
          </Field>
          <Field label="Target margin %">
            <input type="number" className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm outline-none" value={form.targetMargin} onChange={(e) => setForm({ ...form, targetMargin: e.target.value })} />
          </Field>
        </div>
        <Field label="Delivery location">
          <input className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm outline-none" value={form.deliveryLoc} onChange={(e) => setForm({ ...form, deliveryLoc: e.target.value })} />
        </Field>

        {calc.marginWarning && (
          <div className="flex items-start gap-2 text-xs bg-rose-50 text-rose-700 rounded-md p-2.5"><AlertTriangle size={14} className="shrink-0 mt-0.5" />Target margin is below the 15% approval floor — this quotation will require manager sign-off.</div>
        )}
        {calc.stockShort && (
          <div className="flex items-start gap-2 text-xs bg-amber-50 text-amber-800 rounded-md p-2.5"><AlertTriangle size={14} className="shrink-0 mt-0.5" />Requested quantity exceeds available stock ({Number(product.stock || 0).toLocaleString("en-IN")} {product.unit}). Recommend sourcing top-up from {product.supplier}.</div>
        )}
        {calc.bulkDiscount > 0 && (
          <div className="flex items-start gap-2 text-xs bg-teal-50 text-teal-700 rounded-md p-2.5"><CheckCircle2 size={14} className="shrink-0 mt-0.5" />Order qualifies for a {calc.bulkDiscount}% bulk-order discount tier.</div>
        )}
        <button onClick={generate} disabled={status === "saving"} className="w-full flex items-center justify-center gap-1.5 bg-[#12181F] text-white rounded-md py-2 text-sm font-medium mt-1 disabled:opacity-60">
          <Send size={14} />{status === "saving" ? "Saving…" : status === "done" ? "Added to pipeline" : "Generate quotation"}
        </button>
      </div>

      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-3 mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-wide text-slate-400">Quotation preview</div>
            <div className="font-semibold text-[#12181F]" style={{ fontFamily: "'Space Grotesk'" }}>{nextQuoteId(existingIds)}</div>
          </div>
          <TickingStripe />
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm mb-4">
          <div><div className="text-xs text-slate-400">Customer</div><div className="text-slate-800">{form.customer}</div></div>
          <div><div className="text-xs text-slate-400">Delivery location</div><div className="text-slate-800">{form.deliveryLoc}</div></div>
          <div><div className="text-xs text-slate-400">Product</div><div className="text-slate-800">{product.name}</div></div>
          <div><div className="text-xs text-slate-400">Quantity</div><div className="text-slate-800 font-mono">{Number(form.qty).toLocaleString("en-IN")} {product.unit}</div></div>
        </div>
        <table className="w-full text-sm">
          <tbody>
            <Row label="Purchase cost" value={`₹${Number(product.cost).toFixed(2)}/${product.unit}`} />
            <Row label="Freight (estimated)" value={`₹${calc.freightPerUnit.toFixed(2)}/${product.unit}`} />
            <Row label="Landed cost" value={`₹${calc.landedCost.toFixed(2)}/${product.unit}`} />
            <Row label="Suggested selling price" value={`₹${calc.suggestedPrice.toFixed(2)}/${product.unit}`} bold />
            <Row label="Subtotal" value={fmt(calc.subtotal.toFixed(0))} />
            <Row label="GST (18%)" value={fmt(calc.gst.toFixed(0))} />
            <Row label="Total quotation value" value={fmt(calc.total.toFixed(0))} bold />
            <Row label="Expected gross profit" value={fmt(calc.gp.toFixed(0))} accent />
          </tbody>
        </table>
      </div>
    </div>
  );
}
