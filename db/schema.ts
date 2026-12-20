import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  foreignKey,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const processingStatus = pgEnum("processing_status", [
  "received",
  "matching",
  "offer_ready",
  "confirmed",
  "assembling",
  "shipped",
  "cancelled",
]);
export const paymentStatus = pgEnum("payment_status", [
  "not_invoiced",
  "awaiting_payment",
  "payment_checking",
  "paid",
]);
export const itemStatus = pgEnum("item_status", ["pending", "matched"]);
export const demoState = pgEnum("demo_state", [
  "received",
  "matching",
  "offer_ready",
  "confirmed",
  "payment_checking",
  "paid",
  "shipped",
  "cancelled",
]);
export const demoAction = pgEnum("demo_action", ["confirm", "payment-claim"]);

export const payers = pgTable("payers", {
  id: text().primaryKey(),
  name: text().notNull(),
  inn: text().notNull(),
  kpp: text().notNull(),
  address: text().notNull(),
  email: text().notNull(),
  isFictional: boolean("is_fictional").notNull(),
  note: text().notNull(),
});

export const orders = pgTable("orders", {
  number: text().primaryKey(),
  payerId: text("payer_id")
    .notNull()
    .references(() => payers.id),
  currency: text().notNull(),
  processingStatus: processingStatus("processing_status").notNull(),
  paymentStatus: paymentStatus("payment_status").notNull(),
  invoiceNumber: text("invoice_number").notNull(),
  invoiceFilename: text("invoice_filename").notNull(),
  invoiceUrl: text("invoice_url").notNull(),
  invoiceTraining: boolean("invoice_training").notNull(),
  invoiceNote: text("invoice_note").notNull(),
  processingNote: text("processing_note").notNull(),
});

export const orderItems = pgTable(
  "order_items",
  {
    orderNumber: text("order_number")
      .notNull()
      .references(() => orders.number),
    id: integer().notNull(),
    clientName: text("client_name").notNull(),
    supplierName: text("supplier_name"),
    supplierSku: text("supplier_sku"),
    quantity: integer().notNull(),
    unit: text().notNull(),
    unitPriceKopecks: bigint("unit_price_kopecks", { mode: "number" }),
    lineTotalKopecks: bigint("line_total_kopecks", { mode: "number" }),
    shippingEta: text("shipping_eta"),
    status: itemStatus().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.orderNumber, table.id] }),
    check("positive_quantity", sql`${table.quantity} > 0`),
    check(
      "valid_item_price",
      sql`(${table.status} = 'pending' AND ${table.unitPriceKopecks} IS NULL AND ${table.lineTotalKopecks} IS NULL) OR (${table.status} = 'matched' AND ${table.unitPriceKopecks} IS NOT NULL AND ${table.lineTotalKopecks} IS NOT NULL AND ${table.unitPriceKopecks} >= 0 AND ${table.lineTotalKopecks} = ${table.unitPriceKopecks} * ${table.quantity} AND ${table.supplierName} IS NOT NULL)`,
    ),
  ],
);

export const demoSessions = pgTable(
  "demo_sessions",
  {
    id: uuid().notNull(),
    orderNumber: text("order_number")
      .notNull()
      .references(() => orders.number),
    state: demoState().notNull(),
    version: integer().notNull().default(0),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.orderNumber, table.id] })],
);

export const statusEvents = pgTable(
  "order_status_events",
  {
    sessionId: uuid("session_id").notNull(),
    orderNumber: text("order_number").notNull(),
    key: uuid("idempotency_key").notNull(),
    action: demoAction().notNull(),
    fromState: demoState("from_state").notNull(),
    toState: demoState("to_state").notNull(),
    version: integer().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.orderNumber, table.sessionId, table.key] }),
    foreignKey({
      columns: [table.orderNumber, table.sessionId],
      foreignColumns: [demoSessions.orderNumber, demoSessions.id],
    }).onDelete("cascade"),
  ],
);
