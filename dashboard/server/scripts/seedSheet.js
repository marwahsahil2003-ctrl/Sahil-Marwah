/**
 * Creates one tab per entity in the target Google Sheet (if missing), writes
 * the header row, and — only for tabs that are completely empty — writes the
 * same sample rows the original static dashboard shipped with, so you have
 * something to look at immediately. Safe to re-run: it never overwrites a
 * tab that already has data rows.
 *
 * Usage: npm run seed   (reads server/.env, same as the API server)
 */
const { getSheetsClient, spreadsheetId } = require("../src/googleSheetsClient");
const { SCHEMA } = require("../src/sheetsSchema");

const SAMPLE_ROWS = {
  customers: [
    ["C-101", "Sundar Sleep Systems", "Mattress manufacturer", "Kanpur, UP", "09AACS1234M1Z5", 1200000, 340000, 185000, "Priya Nair", "2026-07-28", 4820000, 742000],
    ["C-102", "Comfort Foam Converters", "Foam converter", "Ahmedabad, GJ", "24AAECC5566N1Z2", 800000, 96000, 92000, "Rahul Mehta", "2026-08-02", 2110000, 316000],
    ["C-103", "Regal Furnishings", "Furniture manufacturer", "Jodhpur, RJ", "08AABCR9988P1Z9", 500000, 512000, 61000, "Priya Nair", "2026-06-30", 980000, 141000],
    ["C-104", "Hotel Meridian Group", "Hotel", "Goa", "30AAJCH4321Q1Z7", 300000, 0, 210000, "Arjun Das", "2026-07-14", 1260000, 226000],
    ["C-105", "Nirmal Retail Bedding", "Retailer", "Lucknow, UP", "09AAECN7654R1Z3", 250000, 61000, 38000, "Rahul Mehta", "2026-08-01", 540000, 88000],
    ["C-106", "CareLine Hospital Supplies", "Hospital", "Pune, MH", "27AADCC2233S1Z1", 400000, 214000, 74000, "Arjun Das", "2026-05-22", 690000, 118000],
  ],
  suppliers: [
    ["S-201", "Vishnu Polymers", "PU foam, HR foam", "Kanpur, UP", "500 kg", "5-7 days", "30 days", 92, 88, 1.2, "40 MT/month", 180000, 3400000],
    ["S-202", "Ganga Spring Works", "Bonnell & pocket spring units", "Kanpur, UP", "200 units", "10-12 days", "15 days", 85, 79, 3.4, "6,000 units/month", 96000, 1180000],
    ["S-203", "Shreeji Nonwoven Textiles", "Knitted fabric, felt, non-woven", "Surat, GJ", "1,000 m", "6-8 days", "30 days", 94, 91, 0.8, "50,000 m/month", 0, 2260000],
    ["S-204", "Apex Packaging Films", "EPE foam, stretch film, bubble wrap", "Vapi, GJ", "300 kg", "4-6 days", "45 days", 89, 95, 1.9, "25 MT/month", 42000, 980000],
    ["S-205", "Rajlaxmi Latex", "Latex foam, memory foam", "Kottayam, KL", "300 kg", "12-15 days", "0 days (advance)", 96, 74, 0.6, "15 MT/month", 0, 1640000],
  ],
  products: [
    ["FM-HR35-50", "HR Foam Sheet 35D", "Mattress & Foam", "HR35", 118, 156, "kg", 4200, 1000, "Vishnu Polymers", 24.4],
    ["FM-MEM-40", "Memory Foam Sheet 40D", "Mattress & Foam", "MF40", 210, 289, "kg", 620, 800, "Rajlaxmi Latex", 27.3],
    ["SP-BON-6IN", 'Bonnell Spring Unit 6"', "Mattress & Foam", "Std", 640, 845, "unit", 310, 150, "Ganga Spring Works", 24.3],
    ["FB-KNT-220", "Mattress Knitted Fabric 220GSM", "Mattress & Foam", "A", 92, 128, "m", 5400, 2000, "Shreeji Nonwoven Textiles", 28.1],
    ["PK-EPE-2MM", "EPE Foam Roll 2mm", "Packaging", "Std", 38, 54, "kg", 210, 500, "Apex Packaging Films", 29.6],
    ["UP-PUL-1.2", "PU Leather 1.2mm", "Furniture & Upholstery", "A", 156, 214, "m", 1380, 600, "Vishnu Polymers", 27.1],
    ["MP-TPU-90", "Mattress Protector Fabric (TPU)", "Mattress & Foam", "A", 74, 108, "m", 940, 500, "Shreeji Nonwoven Textiles", 31.5],
    ["FM-REB-28", "Rebonded Foam Block 28D", "Mattress & Foam", "RB28", 62, 84, "kg", 3100, 1200, "Vishnu Polymers", 26.2],
  ],
  orders: [
    ["SO-3081", "Sundar Sleep Systems", "HR Foam Sheet 35D", "3,200 kg", 499200, "Dispatched", "Priya Nair", 24.4, 23.8, "2026-08-09"],
    ["SO-3082", "Comfort Foam Converters", "EPE Foam Roll 2mm", "1,800 kg", 97200, "Purchase order created", "Rahul Mehta", 29.6, "", "2026-08-14"],
    ["SO-3083", "Regal Furnishings", "PU Leather 1.2mm", "900 m", 192600, "Order confirmed", "Priya Nair", 27.1, "", "2026-08-16"],
    ["SO-3084", "Hotel Meridian Group", "Mattress Protector Fabric (TPU)", "2,400 m", 259200, "Payment pending", "Arjun Das", 31.5, 30.9, "2026-07-30"],
    ["SO-3085", "Nirmal Retail Bedding", "Rebonded Foam Block 28D", "1,500 kg", 126000, "Material ready", "Rahul Mehta", 26.2, "", "2026-08-12"],
    ["SO-3086", "CareLine Hospital Supplies", "Mattress Protector Fabric (TPU)", "1,100 m", 118800, "Negotiation", "Arjun Das", 31.5, "", "2026-08-20"],
    ["SO-3087", "Sundar Sleep Systems", 'Bonnell Spring Unit 6"', "480 units", 405600, "Quotation sent", "Priya Nair", 24.3, "", "2026-08-22"],
    ["SO-3088", "Regal Furnishings", "Mattress Knitted Fabric 220GSM", "2,600 m", 332800, "Completed", "Priya Nair", 28.1, 27.4, "2026-07-18"],
  ],
  quotations: [
    ["QT-5510", "Sundar Sleep Systems", 'Bonnell Spring Unit 6"', 405600, "Sent", true, "2026-08-03", "2026-08-13", "Priya Nair"],
    ["QT-5511", "CareLine Hospital Supplies", "Mattress Protector Fabric (TPU)", 118800, "Negotiation", true, "2026-07-30", "2026-08-09", "Arjun Das"],
    ["QT-5512", "Vardaan Interiors", "PU Leather 1.2mm", 84200, "Awaiting approval", false, "2026-08-05", "2026-08-15", "Rahul Mehta"],
    ["QT-5513", "Nirmal Retail Bedding", "Rebonded Foam Block 28D", 60480, "Draft", false, "2026-08-06", "2026-08-16", "Rahul Mehta"],
    ["QT-5514", "Hotel Meridian Group", "Memory Foam Sheet 40D", 231200, "Expired", true, "2026-07-10", "2026-07-24", "Arjun Das"],
    ["QT-5515", "Regal Furnishings", "Mattress Knitted Fabric 220GSM", 332800, "Accepted", true, "2026-07-05", "2026-07-19", "Priya Nair"],
  ],
  quality: [
    ["B-8801", "HR Foam Sheet 35D", "Vishnu Polymers", "2026-08-04", "Pass", "K. Suresh", ""],
    ["B-8802", 'Bonnell Spring Unit 6"', "Ganga Spring Works", "2026-08-03", "Fail", "K. Suresh", "Noise test failed — edge coil rattle above tolerance"],
    ["B-8803", "Mattress Knitted Fabric 220GSM", "Shreeji Nonwoven Textiles", "2026-08-02", "Pass", "M. Iyer", ""],
    ["B-8804", "Memory Foam Sheet 40D", "Rajlaxmi Latex", "2026-07-30", "Conditional", "M. Iyer", "Density within range, colour batch variance flagged"],
    ["B-8805", "EPE Foam Roll 2mm", "Apex Packaging Films", "2026-07-29", "Pass", "K. Suresh", ""],
  ],
  monthly: [
    ["Mar", 3.1, 2.3, 24.2],
    ["Apr", 3.6, 2.7, 24.9],
    ["May", 3.3, 2.5, 24.1],
    ["Jun", 4.0, 2.95, 26.2],
    ["Jul", 4.4, 3.2, 27.1],
    ["Aug", 1.9, 1.35, 28.6],
  ],
};

async function main() {
  if (!spreadsheetId) throw new Error("Set GOOGLE_SHEET_ID in server/.env before seeding.");
  const sheets = await getSheetsClient();
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const existingTitles = new Set(meta.data.sheets.map((s) => s.properties.title));

  const toCreate = Object.values(SCHEMA)
    .map((s) => s.sheetTitle)
    .filter((title) => !existingTitles.has(title));

  if (toCreate.length) {
    console.log("Creating tabs:", toCreate.join(", "));
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: { requests: toCreate.map((title) => ({ addSheet: { properties: { title } } })) },
    });
  }

  for (const [key, schema] of Object.entries(SCHEMA)) {
    const existing = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `${schema.sheetTitle}!A1:A2`,
    });
    const hasHeader = (existing.data.values || []).length > 0;
    const hasDataRow = (existing.data.values || []).length > 1;

    if (!hasHeader) {
      console.log(`Writing header for ${schema.sheetTitle}`);
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${schema.sheetTitle}!A1`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: [schema.columns] },
      });
    }

    if (!hasDataRow && SAMPLE_ROWS[key]) {
      console.log(`Writing ${SAMPLE_ROWS[key].length} sample rows into ${schema.sheetTitle}`);
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `${schema.sheetTitle}!A2`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values: SAMPLE_ROWS[key] },
      });
    } else if (hasDataRow) {
      console.log(`${schema.sheetTitle} already has data — leaving it alone`);
    }
  }

  console.log("Done. Your sheet is ready.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
