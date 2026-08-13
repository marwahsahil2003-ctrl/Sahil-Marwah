const { getSheetsClient, spreadsheetId } = require("./googleSheetsClient");
const { SCHEMA } = require("./sheetsSchema");

function schemaFor(entityKey) {
  const schema = SCHEMA[entityKey];
  if (!schema) throw Object.assign(new Error(`Unknown entity "${entityKey}"`), { status: 404 });
  return schema;
}

function coerce(schema, row) {
  const out = {};
  for (const col of schema.columns) {
    let v = row[col] ?? "";
    if (schema.numeric.includes(col)) {
      v = v === "" || v === null || v === undefined ? null : Number(v);
      if (Number.isNaN(v)) v = null;
    }
    out[col] = v;
  }
  return out;
}

let sheetIdCache = null;
async function getSheetIdMap() {
  if (sheetIdCache) return sheetIdCache;
  const sheets = await getSheetsClient();
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  sheetIdCache = {};
  for (const s of meta.data.sheets) {
    sheetIdCache[s.properties.title] = s.properties.sheetId;
  }
  return sheetIdCache;
}

async function listRows(entityKey) {
  const schema = schemaFor(entityKey);
  const sheets = await getSheetsClient();
  const range = `${schema.sheetTitle}!A1:${colLetter(schema.columns.length)}`;
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
  const values = res.data.values || [];
  if (values.length === 0) return [];
  const [header, ...rows] = values;
  return rows
    .filter((r) => r.some((cell) => cell !== undefined && cell !== ""))
    .map((r) => {
      const obj = {};
      header.forEach((h, i) => (obj[h] = r[i] ?? ""));
      return coerce(schema, obj);
    });
}

async function findRowNumber(schema, id) {
  const sheets = await getSheetsClient();
  const idCol = schema.columns[0];
  const range = `${schema.sheetTitle}!A2:A`;
  const res = await sheets.spreadsheets.values.get({ spreadsheetId, range });
  const values = res.data.values || [];
  const idx = values.findIndex((r) => String(r[0]) === String(id));
  if (idx === -1) return null;
  return idx + 2; // +2: header row + 1-indexing
}

async function createRow(entityKey, data) {
  const schema = schemaFor(entityKey);
  const idCol = schema.columns[0];
  if (!data[idCol]) throw Object.assign(new Error(`"${idCol}" is required`), { status: 400 });
  const existing = await findRowNumber(schema, data[idCol]);
  if (existing) throw Object.assign(new Error(`${idCol} "${data[idCol]}" already exists`), { status: 409 });

  const sheets = await getSheetsClient();
  const row = coerce(schema, data);
  const values = [schema.columns.map((c) => row[c] ?? "")];
  await sheets.spreadsheets.values.append({
    spreadsheetId,
    range: `${schema.sheetTitle}!A1`,
    valueInputOption: "USER_ENTERED",
    insertDataOption: "INSERT_ROWS",
    requestBody: { values },
  });
  return row;
}

async function updateRow(entityKey, id, data) {
  const schema = schemaFor(entityKey);
  const rowNumber = await findRowNumber(schema, id);
  if (!rowNumber) throw Object.assign(new Error(`${schema.columns[0]} "${id}" not found`), { status: 404 });

  const sheets = await getSheetsClient();
  const merged = coerce(schema, { ...data, [schema.columns[0]]: id });
  const values = [schema.columns.map((c) => merged[c] ?? "")];
  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `${schema.sheetTitle}!A${rowNumber}:${colLetter(schema.columns.length)}${rowNumber}`,
    valueInputOption: "USER_ENTERED",
    requestBody: { values },
  });
  return merged;
}

async function deleteRow(entityKey, id) {
  const schema = schemaFor(entityKey);
  const rowNumber = await findRowNumber(schema, id);
  if (!rowNumber) throw Object.assign(new Error(`${schema.columns[0]} "${id}" not found`), { status: 404 });

  const sheets = await getSheetsClient();
  const sheetIdMap = await getSheetIdMap();
  const gid = sheetIdMap[schema.sheetTitle];
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: [
        {
          deleteDimension: {
            range: {
              sheetId: gid,
              dimension: "ROWS",
              startIndex: rowNumber - 1,
              endIndex: rowNumber,
            },
          },
        },
      ],
    },
  });
}

function colLetter(n) {
  let s = "";
  while (n > 0) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

module.exports = { listRows, createRow, updateRow, deleteRow, schemaFor };
