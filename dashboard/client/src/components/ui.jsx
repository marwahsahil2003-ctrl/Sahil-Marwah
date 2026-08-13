import React, { useState } from "react";
import { ArrowUpRight, ArrowDownRight, X } from "lucide-react";

export function TickingStripe({ className = "" }) {
  return (
    <div className={`flex items-center gap-[3px] ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div key={i} className="w-[2px] h-3" style={{ background: i % 2 === 0 ? "#C1861F" : "#12181F22" }} />
      ))}
    </div>
  );
}

export function KPI({ label, value, delta, positive, icon: Icon, sub }) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col gap-2 min-w-0">
      <div className="flex items-center justify-between">
        <span className="text-[11px] uppercase tracking-wide text-slate-500 font-medium">{label}</span>
        {Icon && <Icon size={15} className="text-slate-400" />}
      </div>
      <div className="text-2xl font-semibold text-[#12181F]" style={{ fontFamily: "'Space Grotesk'" }}>{value}</div>
      {(delta || sub) && (
        <div className="flex items-center gap-1 text-xs">
          {delta && (
            <span className={`flex items-center gap-0.5 font-medium ${positive ? "text-teal-700" : "text-rose-600"}`}>
              {positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {delta}
            </span>
          )}
          {sub && <span className="text-slate-400">{sub}</span>}
        </div>
      )}
    </div>
  );
}

export function SectionHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
      <div className="flex items-center gap-2.5">
        <TickingStripe />
        <h2 className="text-base font-semibold text-[#12181F]" style={{ fontFamily: "'Space Grotesk'" }}>{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, className }) {
  return <span className={`px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${className}`}>{children}</span>;
}

export function Th({ children }) {
  return <th className="text-left text-[11px] uppercase tracking-wide text-slate-500 font-medium px-3 py-2 whitespace-nowrap">{children}</th>;
}
export function Td({ children, mono, className = "" }) {
  return <td className={`px-3 py-2.5 text-sm text-slate-700 ${mono ? "font-mono text-[13px]" : ""} ${className}`}>{children}</td>;
}

export function Field({ label, children }) {
  return (
    <div>
      <label className="text-xs text-slate-500 font-medium block mb-1">{label}</label>
      {children}
    </div>
  );
}

export function Row({ label, value, bold, accent }) {
  return (
    <tr className="border-t border-slate-100 first:border-0">
      <td className="py-1.5 text-slate-500">{label}</td>
      <td className={`py-1.5 text-right font-mono ${bold ? "font-semibold text-slate-900" : "text-slate-700"} ${accent ? "text-teal-700 font-semibold" : ""}`}>{value}</td>
    </tr>
  );
}

export function ErrorBanner({ message }) {
  if (!message) return null;
  return <div className="text-xs text-rose-700 bg-rose-50 border border-rose-100 rounded-md p-2.5 mb-3">{message}</div>;
}

export function LoadingRow({ colSpan }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-3 py-6 text-sm text-slate-400 text-center">Loading…</td>
    </tr>
  );
}

/**
 * Schema-driven add/edit form used across every entity page, so each page
 * only needs to describe its fields instead of hand-rolling a form.
 * fields: [{ key, label, type: "text"|"number"|"select"|"checkbox", options?, disabled? }]
 */
export function EntityFormModal({ title, fields, initialValues, onCancel, onSubmit, submitLabel = "Save" }) {
  const [values, setValues] = useState(() => {
    const v = {};
    for (const f of fields) v[f.key] = initialValues?.[f.key] ?? (f.type === "checkbox" ? false : "");
    return v;
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (key) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setValues((v) => ({ ...v, [key]: val }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message || "Something went wrong");
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-lg border border-slate-200 w-full max-w-lg max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
          <h3 className="font-semibold text-[#12181F]" style={{ fontFamily: "'Space Grotesk'" }}>{title}</h3>
          <button type="button" onClick={onCancel} className="text-slate-400 hover:text-slate-700"><X size={18} /></button>
        </div>
        <div className="p-5 grid grid-cols-2 gap-3">
          {fields.map((f) => (
            <div key={f.key} className={f.wide ? "col-span-2" : ""}>
              <Field label={f.label}>
                {f.type === "select" ? (
                  <select className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm outline-none" value={values[f.key]} onChange={set(f.key)} disabled={f.disabled}>
                    {f.options.map((o) => <option key={o} value={o}>{o}</option>)}
                  </select>
                ) : f.type === "checkbox" ? (
                  <input type="checkbox" checked={!!values[f.key]} onChange={set(f.key)} className="w-4 h-4" />
                ) : (
                  <input
                    type={f.type === "number" ? "number" : "text"}
                    step={f.type === "number" ? "any" : undefined}
                    className="w-full border border-slate-200 rounded-md px-2 py-1.5 text-sm outline-none disabled:bg-slate-50 disabled:text-slate-400"
                    value={values[f.key]}
                    onChange={set(f.key)}
                    disabled={f.disabled}
                    required={f.required}
                  />
                )}
              </Field>
            </div>
          ))}
        </div>
        {error && <div className="mx-5 mb-3 text-xs text-rose-700 bg-rose-50 rounded-md p-2.5">{error}</div>}
        <div className="flex justify-end gap-2 px-5 py-3 border-t border-slate-100">
          <button type="button" onClick={onCancel} className="text-sm px-3 py-1.5 rounded-md border border-slate-200 text-slate-600">Cancel</button>
          <button type="submit" disabled={saving} className="text-sm px-3 py-1.5 rounded-md bg-[#12181F] text-white font-medium disabled:opacity-60">
            {saving ? "Saving…" : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
