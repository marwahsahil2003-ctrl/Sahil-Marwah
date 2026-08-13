/**
 * One entry per Google Sheet tab. `columns[0]` is treated as the row's
 * unique id column. Row 1 of each tab must contain exactly these header
 * names, in this order — `npm run seed` creates the tabs with the right
 * headers (and sample rows) for you.
 */
const SCHEMA = {
  customers: {
    sheetTitle: "Customers",
    columns: ["id", "name", "type", "city", "gst", "credit", "outstanding", "aov", "exec", "lastOrder", "totalSales", "gp"],
    numeric: ["credit", "outstanding", "aov", "totalSales", "gp"],
  },
  suppliers: {
    sheetTitle: "Suppliers",
    columns: ["id", "name", "categories", "city", "moq", "lead", "credit", "quality", "delivery", "rejection", "capacity", "outstanding", "totalPurchase"],
    numeric: ["quality", "delivery", "rejection", "outstanding", "totalPurchase"],
  },
  products: {
    sheetTitle: "Products",
    columns: ["sku", "name", "category", "grade", "cost", "price", "unit", "stock", "min", "supplier", "margin"],
    numeric: ["cost", "price", "stock", "min", "margin"],
  },
  orders: {
    sheetTitle: "Orders",
    columns: ["id", "customer", "product", "qty", "value", "stage", "exec", "expMargin", "actMargin", "eta"],
    numeric: ["value", "expMargin", "actMargin"],
  },
  quotations: {
    sheetTitle: "Quotations",
    columns: ["id", "customer", "product", "value", "status", "viewed", "created", "expiry", "exec"],
    numeric: ["value"],
  },
  quality: {
    sheetTitle: "QualityChecks",
    columns: ["batch", "product", "supplier", "date", "result", "inspector", "note"],
    numeric: [],
  },
  monthly: {
    sheetTitle: "Monthly",
    columns: ["month", "sales", "purchase", "margin"],
    numeric: ["sales", "purchase", "margin"],
  },
};

module.exports = { SCHEMA };
