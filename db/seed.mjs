import { readFile } from "node:fs/promises";
import { Pool } from "@neondatabase/serverless";

const order = JSON.parse(
  await readFile(new URL("../materials/order.json", import.meta.url), "utf8"),
);
const payer = order.payer;
const invoice = order.invoice;
const payerId = `payer-${order.number}`;
const statements = [];
function insert(table, columns, values, conflict) {
  const placeholders = values.map((_, index) => `$${index + 1}`);
  statements.push({
    sql: `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${placeholders.join(", ")}) ON CONFLICT (${conflict}) DO NOTHING`,
    values,
  });
}
insert(
  "payers",
  ["id", "name", "inn", "kpp", "address", "email", "is_fictional", "note"],
  [
    payerId,
    payer.name,
    payer.inn,
    payer.kpp,
    payer.address,
    payer.email,
    payer.isFictional,
    payer.note,
  ],
  "id",
);
insert(
  "orders",
  [
    "number",
    "payer_id",
    "currency",
    "processing_status",
    "payment_status",
    "invoice_number",
    "invoice_filename",
    "invoice_url",
    "invoice_training",
    "invoice_note",
    "processing_note",
  ],
  [
    order.number,
    payerId,
    order.currency,
    "matching",
    "awaiting_payment",
    invoice.number,
    invoice.filename,
    invoice.url,
    invoice.isTraining,
    invoice.note,
    order.processingNote,
  ],
  "number",
);
for (const item of order.items) {
  insert(
    "order_items",
    [
      "order_number",
      "id",
      "client_name",
      "supplier_name",
      "supplier_sku",
      "quantity",
      "unit",
      "unit_price_kopecks",
      "line_total_kopecks",
      "shipping_eta",
      "status",
    ],
    [
      order.number,
      item.id,
      item.clientName,
      item.supplierName,
      item.supplierSku,
      item.quantity,
      item.unit,
      item.unitPriceKopecks,
      item.lineTotalKopecks,
      item.shippingEta,
      item.status,
    ],
    "order_number, id",
  );
}
const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required");
const pool = new Pool({ connectionString });
try {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const statement of statements)
      await client.query(statement.sql, statement.values);
    await client.query("COMMIT");
    console.log("Training order seeded.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
