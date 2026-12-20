export const processing = {
  received: {
    label: "Заявка получена",
    description: "Приняли список товаров",
    next: ["matching", "cancelled"],
  },
  matching: {
    label: "Подбираем товары",
    description: "Проверяем предложения и сроки",
    next: ["offer_ready", "cancelled"],
  },
  offer_ready: {
    label: "Предложение готово",
    description: "Согласуем доступные позиции",
    next: ["confirmed", "cancelled"],
  },
  confirmed: {
    label: "Предложение подтверждено",
    description: "Получили ваше согласие",
    next: ["assembling", "cancelled"],
  },
  assembling: {
    label: "Готовим к отгрузке",
    description: "Комплектуем согласованные товары",
    next: ["shipped"],
  },
  shipped: {
    label: "Отгружено",
    description: "Согласованные товары переданы",
    next: [],
  },
  cancelled: {
    label: "Заявка отменена",
    description: "Обработка прекращена",
    next: [],
  },
} as const;
export const payment = {
  not_invoiced: { label: "Счёт ещё не выставлен", next: ["awaiting_payment"] },
  awaiting_payment: { label: "Ожидает оплаты", next: ["payment_checking"] },
  payment_checking: {
    label: "Проверяем оплату",
    next: ["paid", "awaiting_payment"],
  },
  paid: { label: "Оплачено", next: [] },
} as const;
export type ProcessingStatus = keyof typeof processing;
export type PaymentStatus = keyof typeof payment;
export const processingSteps: ProcessingStatus[] = [
  "received",
  "matching",
  "offer_ready",
  "confirmed",
  "assembling",
  "shipped",
];
export const paymentSteps: PaymentStatus[] = [
  "not_invoiced",
  "awaiting_payment",
  "payment_checking",
  "paid",
];
