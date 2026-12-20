import { type Order, summarize } from "./order";
import type { ProcessingStatus, PaymentStatus } from "./statuses";

type Scenario = {
  label: string;
  processing: ProcessingStatus;
  payment: PaymentStatus;
  title: string;
  description: string;
  pendingDeferred?: boolean;
};
export const scenarios = {
  received: {
    label: "Заявка получена",
    processing: "received",
    payment: "not_invoiced",
    title: "Мы приняли вашу заявку",
    description:
      "Следующий шаг — подбор товаров и проверка сроков у поставщиков.",
  },
  matching: {
    label: "Подбор товаров · исходные данные",
    processing: "matching",
    payment: "awaiting_payment",
    title: "Подбираем товары для вашего заказа",
    description:
      "9 позиций уже подобраны. Скачайте учебный счёт на них, пока мы уточняем предложение по последней позиции.",
  },
  offer_ready: {
    label: "Предложение готово",
    processing: "offer_ready",
    payment: "awaiting_payment",
    title: "Подтвердите предложение по 9 позициям",
    description:
      "Можно согласовать доступные позиции. Десятая позиция пока вне текущего предложения.",
    pendingDeferred: true,
  },
  confirmed: {
    label: "Предложение подтверждено",
    processing: "confirmed",
    payment: "awaiting_payment",
    title: "Предложение согласовано",
    description:
      "Следующий шаг — оплата счёта по 9 согласованным позициям. Действия с оплатой здесь учебные.",
    pendingDeferred: true,
  },
  payment_checking: {
    label: "Проверка оплаты",
    processing: "confirmed",
    payment: "payment_checking",
    title: "Проверяем оплату счёта",
    description:
      "Получили сообщение об оплате. После подтверждения приступим к комплектации.",
    pendingDeferred: true,
  },
  paid: {
    label: "Оплачено · сборка",
    processing: "assembling",
    payment: "paid",
    title: "Готовим 9 позиций к отгрузке",
    description:
      "Оплата подтверждена. Комплектуем согласованные товары и уточняем дату передачи.",
    pendingDeferred: true,
  },
  shipped: {
    label: "Частичная отгрузка",
    processing: "shipped",
    payment: "paid",
    title: "9 согласованных позиций отгружены",
    description:
      "Товары из текущего предложения переданы. Позиция №10 всё ещё вне этого предложения.",
    pendingDeferred: true,
  },
  cancelled: {
    label: "Заявка отменена",
    processing: "cancelled",
    payment: "not_invoiced",
    title: "Заявка отменена",
    description: "Подбор и выставление счёта по заявке прекращены.",
  },
} satisfies Record<string, Scenario>;
export type DemoState = keyof typeof scenarios;
export function resolveState(value?: string): DemoState {
  return value && Object.hasOwn(scenarios, value)
    ? (value as DemoState)
    : "matching";
}
export function getDemoState(order: Order, state: DemoState) {
  const scenario: Scenario = scenarios[state];
  const hasOffer = state !== "received" && state !== "cancelled";
  const items = hasOffer
    ? order.items
    : order.items.map((item) => ({
        ...item,
        supplierName: null,
        supplierSku: null,
        unitPriceKopecks: null,
        lineTotalKopecks: null,
        shippingEta: null,
        status: "pending" as const,
      }));
  return {
    ...scenario,
    state,
    items,
    summary: summarize(items),
    hasInvoice: hasOffer,
  };
}
export type DemoView = ReturnType<typeof getDemoState>;
