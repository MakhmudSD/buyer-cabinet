import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "../app/api/orders/[number]/route";
import { POST } from "../app/api/orders/[number]/[action]/route";
import { getOrder } from "./order-repo";
import { trainingOrder } from "./order";

const orderNumber = "853933";
const get = (query = "", number = orderNumber) =>
  GET(new Request(`http://localhost/api/orders/${number}${query}`), {
    params: Promise.resolve({ number }),
  });
const post = (
  state: string,
  action: string,
  key: string | null = randomUUID(),
) =>
  POST(
    new Request(`http://localhost/api/orders/${orderNumber}/${action}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(key ? { "Idempotency-Key": key } : {}),
      },
      body: JSON.stringify({ state, sessionId: randomUUID() }),
    }),
    { params: Promise.resolve({ number: orderNumber, action }) },
  );

beforeEach(() => vi.stubEnv("DATABASE_URL", ""));
afterEach(() => vi.unstubAllEnvs());

describe("API без Postgres", () => {
  it("использует исходный JSON", async () => {
    expect(await getOrder(orderNumber)).toEqual({
      source: "fixture",
      order: trainingOrder,
    });
    const response = await get();
    expect(response.status).toBe(200);
    const result = await response.json();
    expect(result.view.summary.totalKopecks).toBe(13178600);
    expect(result.view.state).toBe("matching");
  });
  it("проверяет номер и демо-сценарий", async () => {
    expect((await get("", "999")).status).toBe(404);
    expect((await get("?state=unknown")).status).toBe(400);
    expect((await (await get("?state=received")).json()).view.hasInvoice).toBe(
      false,
    );
  });
  it("разрешает только корректные действия", async () => {
    expect(await (await post("offer_ready", "confirm")).json()).toEqual({
      state: "confirmed",
      version: null,
      persisted: false,
    });
    expect(await (await post("confirmed", "payment-claim")).json()).toEqual({
      state: "payment_checking",
      version: null,
      persisted: false,
    });
    expect((await post("matching", "confirm")).status).toBe(409);
    expect((await post("shipped", "payment-claim")).status).toBe(409);
    expect((await post("confirmed", "payment-claim", null)).status).toBe(400);
    expect((await post("unknown", "confirm")).status).toBe(400);
    expect((await post("confirmed", "unknown")).status).toBe(404);
  });
});
