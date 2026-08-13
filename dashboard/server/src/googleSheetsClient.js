const { google } = require("googleapis");
const config = require("./config");

const SCOPES = ["https://www.googleapis.com/auth/spreadsheets"];

function loadCredentials() {
  if (config.serviceAccountJson) {
    try {
      return JSON.parse(config.serviceAccountJson);
    } catch (err) {
      throw new Error(
        "GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON. Paste the full contents of the service account key file on one line."
      );
    }
  }
  if (config.serviceAccountFile) {
    return require("path").resolve(config.serviceAccountFile);
  }
  throw new Error(
    "No Google service account configured. Set GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_SERVICE_ACCOUNT_FILE in server/.env"
  );
}

let sheetsClientPromise = null;

async function getSheetsClient() {
  if (!sheetsClientPromise) {
    const creds = loadCredentials();
    const authOptions = { scopes: SCOPES };
    if (typeof creds === "string") {
      authOptions.keyFile = creds;
    } else {
      authOptions.credentials = creds;
    }
    const auth = new google.auth.GoogleAuth(authOptions);
    sheetsClientPromise = auth.getClient().then((client) => google.sheets({ version: "v4", auth: client }));
  }
  return sheetsClientPromise;
}

module.exports = { getSheetsClient, spreadsheetId: config.sheetId };
