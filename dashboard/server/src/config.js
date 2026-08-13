require("dotenv").config();

function required(name, fallback) {
  const v = process.env[name] ?? fallback;
  return v;
}

module.exports = {
  port: Number(process.env.PORT || 8787),
  allowedEmail: (required("ALLOWED_EMAIL", "marwahsahil2003@gmail.com") || "").toLowerCase(),
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  sessionSecret: process.env.SESSION_SECRET || "",
  sheetId: process.env.GOOGLE_SHEET_ID || "",
  serviceAccountJson: process.env.GOOGLE_SERVICE_ACCOUNT_JSON || "",
  serviceAccountFile: process.env.GOOGLE_SERVICE_ACCOUNT_FILE || "",
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  cookieSecure: process.env.COOKIE_SECURE === "true",
};
