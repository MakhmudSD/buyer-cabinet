import { eq } from "drizzle-orm";
import { createDatabase } from "../db/client";
import { orders, orderItems, payers } from "../db/schema";
import { type Order, summarize, trainingOrder } from "./order";

export async function getOrder(
  number: string,
): Promise<{ order: Order; source: "postgres" | "fixture" } | null> {
  if (number !== trainingOrder.number) return null;
  if (process.env.DATABASE_URL) {
    const { db, pool } = createDatabase(process.env.DATABASE_URL);
    try {
      const [row] = await db
        .select()
        .from(orders)
        .innerJoin(payers, eq(orders.payerId, payers.id))
        .where(eq(orders.number, number));
      if (row) {
        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderNumber, number))
          .orderBy(orderItems.id);
        const order = row.orders;
        const payer = {
          name: row.payers.name,
          inn: row.payers.inn,
          kpp: row.payers.kpp,
          address: row.payers.address,
          email: row.payers.email,
          isFictional: row.payers.isFictional,
          note: row.payers.note,
        };
        const detail = items.map((item) => ({
          id: item.id,
          clientName: item.clientName,
          supplierName: item.supplierName,
          supplierSku: item.supplierSku,
          quantity: item.quantity,
          unit: item.unit,
          unitPriceKopecks: item.unitPriceKopecks,
          lineTotalKopecks: item.lineTotalKopecks,
          shippingEta: item.shippingEta,
          status: item.status,
        }));
        const summary = summarize(detail);
        return {
          source: "postgres",
          order: {
            number: order.number,
            currency: order.currency,
            paymentStatus:
              order.paymentStatus === "awaiting_payment"
                ? "unpaid"
                : order.paymentStatus,
            processedCount: summary.matched,
            totalCount: summary.total,
            totalKopecks: summary.totalKopecks,
            payer,
            items: detail,
            processingNote: order.processingNote,
            invoice: {
              number: order.invoiceNumber,
              filename: order.invoiceFilename,
              url: order.invoiceUrl,
              isTraining: order.invoiceTraining,
              note: order.invoiceNote,
            },
          },
        };
      }
      console.warn("Order fixture fallback: database order missing");
    } catch {
      console.warn("Order fixture fallback: database read unavailable");
    } finally {
      await pool.end().catch(() => undefined);
    }
  }
  return { order: trainingOrder, source: "fixture" };
}
