import source from "../materials/order.json";

export type OrderItem = {
  id: number;
  clientName: string;
  supplierName: string | null;
  supplierSku: string | null;
  quantity: number;
  unit: string;
  unitPriceKopecks: number | null;
  lineTotalKopecks: number | null;
  shippingEta: string | null;
  status: "matched" | "pending";
};
export type Order = Omit<typeof source, "items"> & { items: OrderItem[] };
export const trainingOrder = source as Order;

export function summarize(items: OrderItem[]) {
  const matched = items.filter((item) => item.status === "matched");
  return {
    matched: matched.length,
    pending: items.length - matched.length,
    total: items.length,
    totalKopecks: matched.reduce((sum, item) => {
      if (item.unitPriceKopecks === null)
        throw new Error("Matched item must have a price.");
      return sum + item.quantity * item.unitPriceKopecks;
    }, 0),
  };
}

export function rubles(kopecks: number) {
  return `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 }).format(kopecks / 100)} ₽`;
}
