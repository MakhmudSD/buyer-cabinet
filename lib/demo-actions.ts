import { scenarios, type DemoState } from "./demo-states";
import { payment, processing } from "./statuses";

export const demoActions = ["confirm", "payment-claim"] as const;
export type DemoAction = (typeof demoActions)[number];
const actionTransitions: Record<
  DemoAction,
  { from: DemoState; to: DemoState }
> = {
  confirm: { from: "offer_ready", to: "confirmed" },
  "payment-claim": { from: "confirmed", to: "payment_checking" },
};

export class TransitionError extends Error {}
export function transition(state: DemoState, action: DemoAction): DemoState {
  const { from, to } = actionTransitions[action];
  if (state !== from)
    throw new TransitionError("Действие недоступно на текущем этапе.");
  const previous = scenarios[from];
  const next = scenarios[to];
  const processingAllowed =
    previous.processing === next.processing ||
    (processing[previous.processing].next as readonly string[]).includes(
      next.processing,
    );
  const paymentAllowed =
    previous.payment === next.payment ||
    (payment[previous.payment].next as readonly string[]).includes(
      next.payment,
    );
  if (!processingAllowed || !paymentAllowed)
    throw new TransitionError("Переход запрещён.");
  return to;
}
