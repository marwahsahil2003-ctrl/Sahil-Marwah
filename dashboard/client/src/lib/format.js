export const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
export const fmtLakh = (n) => Number(n || 0).toFixed(2) + " L";
