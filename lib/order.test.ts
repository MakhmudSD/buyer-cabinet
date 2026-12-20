import { describe, expect, it } from "vitest";
import { rubles, summarize, trainingOrder } from "./order";
import { getDemoState, resolveState, scenarios } from "./demo-states";
import { payment, processing } from "./statuses";

describe("учебная заявка", () => {
  it("сверяет исходные суммы и ожидающую позицию", () => {
    expect(summarize(trainingOrder.items)).toEqual({
      matched: 9,
      pending: 1,
      total: 10,
      totalKopecks: 13178600,
    });
    expect(rubles(13178600).replace(/\s/g, " ")).toBe("131 786 ₽");
    expect(trainingOrder.items.at(-1)?.lineTotalKopecks).toBeNull();
    for (const item of trainingOrder.items.filter(
      (item) => item.status === "matched",
    ))
      expect(item.quantity * item.unitPriceKopecks!).toBe(
        item.lineTotalKopecks,
      );
  });
  it("не показывает цены или счёт до подбора", () => {
    const view = getDemoState(trainingOrder, "received");
    expect(view.hasInvoice).toBe(false);
    expect(
      view.items.every(
        (item) => item.unitPriceKopecks === null && item.status === "pending",
      ),
    ).toBe(true);
  });
  it("в поздних сценариях позиция 10 остаётся вне предложения", () => {
    for (const state of [
      "offer_ready",
      "confirmed",
      "payment_checking",
      "paid",
      "shipped",
    ] as const) {
      const view = getDemoState(trainingOrder, state);
      expect(view.pendingDeferred).toBe(true);
      expect(view.summary.totalKopecks).toBe(13178600);
    }
    expect(resolveState("unknown")).toBe("matching");
    expect(scenarios.matching.payment).toBe("awaiting_payment");
  });
  it("проверяет разрешённые переходы и терминальные статусы", () => {
    for (const config of Object.values(processing))
      for (const target of config.next)
        expect(Object.hasOwn(processing, target)).toBe(true);
    for (const config of Object.values(payment))
      for (const target of config.next)
        expect(Object.hasOwn(payment, target)).toBe(true);
    expect(processing.shipped.next).toEqual([]);
    expect(processing.cancelled.next).toEqual([]);
    expect(payment.paid.next).toEqual([]);
  });
});
