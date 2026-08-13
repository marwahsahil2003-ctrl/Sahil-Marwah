const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const config = require("./config");
const { requireAuth } = require("./auth");
const authRoutes = require("./routes/auth");
const summaryRoutes = require("./routes/summary");
const { createEntityRouter } = require("./routes/entity");

for (const [name, fallback] of [
  ["GOOGLE_CLIENT_ID", config.googleClientId],
  ["SESSION_SECRET", config.sessionSecret],
  ["GOOGLE_SHEET_ID", config.sheetId],
]) {
  if (!fallback) console.warn(`[config] Warning: ${name} is not set — see server/.env.example`);
}

const app = express();
app.use(cors({ origin: config.clientOrigin, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);

// Everything below requires the authenticated, allow-listed session.
app.use("/api", requireAuth);
app.use("/api/summary", summaryRoutes);
app.use("/api/customers", createEntityRouter("customers"));
app.use("/api/suppliers", createEntityRouter("suppliers"));
app.use("/api/products", createEntityRouter("products"));
app.use("/api/orders", createEntityRouter("orders"));
app.use("/api/quotations", createEntityRouter("quotations"));
app.use("/api/quality", createEntityRouter("quality"));
app.use("/api/monthly", createEntityRouter("monthly"));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || "Internal server error" });
});

app.listen(config.port, () => {
  console.log(`Trade Desk API listening on http://localhost:${config.port}`);
});
