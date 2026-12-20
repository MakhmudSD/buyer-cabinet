import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";

const root = process.env.TEST_DEMO_URL;
if (!root) throw new Error("Set TEST_DEMO_URL to the deployed demo origin.");
const base = new URL("/api/orders/853933", root).href;
const original = JSON.parse(
  await readFile(new URL("../materials/order.json", import.meta.url), "utf8"),
);
async function get(query = "", headers = {}) {
  const response = await fetch(`${base}${query}`, { headers });
  return { status: response.status, body: await response.json() };
}
async function post(action, state, sessionId, key = randomUUID()) {
  const response = await fetch(`${base}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": key },
    body: JSON.stringify({ state, sessionId }),
  });
  return { status: response.status, body: await response.json() };
}
const page = await fetch(new URL("/orders/853933", root));
assert.equal(page.status, 200);
const pdf = await fetch(new URL("/materials/invoice-demo.pdf", root));
assert.equal(pdf.status, 200);
assert.deepEqual(
  Buffer.from(await pdf.arrayBuffer()),
  await readFile(new URL("../materials/invoice-demo.pdf", import.meta.url)),
);
const order = await get();
assert.equal(order.status, 200);
assert.equal(order.body.source, "postgres");
assert.deepEqual(order.body.order, original);
assert.equal(order.body.view.summary.totalKopecks, 13178600);
console.log("Public page, PDF and PostgreSQL data verified.");

const session = randomUUID();
const independentSession = randomUUID();
const key = randomUUID();
const first = {
  status: 200,
  body: { state: "confirmed", version: 1, persisted: true },
};
const [a, b] = await Promise.all([
  post("confirm", "offer_ready", session, key),
  post("confirm", "offer_ready", session, key),
]);
assert.deepEqual(a, first);
assert.deepEqual(b, first);
assert.equal((await post("confirm", "offer_ready", session)).status, 409);
assert.equal(
  (await post("payment-claim", "confirmed", session, key)).status,
  409,
);
assert.deepEqual(await post("payment-claim", "confirmed", session), {
  status: 200,
  body: { state: "payment_checking", version: 2, persisted: true },
});
assert.equal(
  (await get("", { "X-Demo-Session": session })).body.session.version,
  2,
);
assert.equal(
  (await get("", { "X-Demo-Session": independentSession })).status,
  404,
);
assert.deepEqual(
  await post("confirm", "offer_ready", independentSession),
  first,
);
assert.equal((await get()).body.view.state, "matching");
assert.equal((await get("?state=received")).body.view.hasInvoice, false);
assert.equal((await get("?state=bad")).status, 400);
assert.equal((await fetch(new URL("/api/orders/999", root))).status, 404);
console.log(
  "Concurrent retries, invalid transitions, session isolation and persisted state verified.",
);
