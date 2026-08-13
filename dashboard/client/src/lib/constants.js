export const STAGE_COLOR = {
  "New enquiry": "bg-slate-200 text-slate-700",
  "Quotation sent": "bg-blue-100 text-blue-700",
  Negotiation: "bg-amber-100 text-amber-800",
  "Order confirmed": "bg-indigo-100 text-indigo-700",
  "Purchase order created": "bg-indigo-100 text-indigo-700",
  "Material ready": "bg-teal-100 text-teal-700",
  Dispatched: "bg-cyan-100 text-cyan-700",
  Delivered: "bg-emerald-100 text-emerald-700",
  "Payment pending": "bg-rose-100 text-rose-700",
  Completed: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-slate-200 text-slate-500",
};

export const ORDER_STAGES = Object.keys(STAGE_COLOR);

export const QUOTE_COLOR = {
  Draft: "bg-slate-200 text-slate-600",
  "Awaiting approval": "bg-amber-100 text-amber-800",
  Sent: "bg-blue-100 text-blue-700",
  Viewed: "bg-cyan-100 text-cyan-700",
  Negotiation: "bg-amber-100 text-amber-800",
  Accepted: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-rose-100 text-rose-700",
  Expired: "bg-slate-200 text-slate-500",
};

export const QUOTE_STATUSES = Object.keys(QUOTE_COLOR);

export const RESULT_COLOR = {
  Pass: "bg-teal-50 text-teal-700",
  Fail: "bg-rose-100 text-rose-700",
  Conditional: "bg-amber-100 text-amber-800",
};
export const RESULT_OPTIONS = Object.keys(RESULT_COLOR);
