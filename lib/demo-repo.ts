import { and, eq } from "drizzle-orm";
import { createDatabase } from "../db/client";
import { demoSessions, statusEvents } from "../db/schema";
import { type DemoState } from "./demo-states";
import { type DemoAction, transition, TransitionError } from "./demo-actions";

export type ActionRequest = {
  orderNumber: string;
  sessionId: string;
  key: string;
  state: DemoState;
  action: DemoAction;
};
export type ActionResult = {
  state: DemoState;
  version: number | null;
  persisted: boolean;
};

export async function applyDemoAction(
  input: ActionRequest,
): Promise<ActionResult> {
  const target = transition(input.state, input.action);
  // Without a database, the same input always produces the same demo transition.
  if (!process.env.DATABASE_URL)
    return { state: target, version: null, persisted: false };
  const { db, pool } = createDatabase(process.env.DATABASE_URL);
  try {
    return await db.transaction(async (tx) => {
      const sessionFilter = and(
        eq(demoSessions.orderNumber, input.orderNumber),
        eq(demoSessions.id, input.sessionId),
      );
      await tx
        .insert(demoSessions)
        .values({
          id: input.sessionId,
          orderNumber: input.orderNumber,
          state: input.state,
        })
        .onConflictDoNothing();
      const [session] = await tx
        .select()
        .from(demoSessions)
        .where(sessionFilter)
        .for("update");
      const [existing] = await tx
        .select()
        .from(statusEvents)
        .where(
          and(
            eq(statusEvents.orderNumber, input.orderNumber),
            eq(statusEvents.sessionId, input.sessionId),
            eq(statusEvents.key, input.key),
          ),
        );
      if (existing) {
        if (
          existing.action !== input.action ||
          existing.fromState !== input.state
        )
          throw new TransitionError(
            "Ключ запроса уже использован для другого действия.",
          );
        return {
          state: existing.toState,
          version: existing.version,
          persisted: true,
        };
      }
      if (!session || session.state !== input.state)
        throw new TransitionError(
          "Состояние изменилось. Выберите демо-сценарий заново.",
        );
      const version = session.version + 1;
      await tx
        .update(demoSessions)
        .set({ state: target, version, updatedAt: new Date() })
        .where(sessionFilter);
      await tx
        .insert(statusEvents)
        .values({
          sessionId: input.sessionId,
          orderNumber: input.orderNumber,
          key: input.key,
          action: input.action,
          fromState: input.state,
          toState: target,
          version,
        });
      return { state: target, version, persisted: true };
    });
  } finally {
    await pool.end().catch(() => undefined);
  }
}

export async function getDemoSession(orderNumber: string, sessionId: string) {
  if (!process.env.DATABASE_URL) return null;
  const { db, pool } = createDatabase(process.env.DATABASE_URL);
  try {
    const [session] = await db
      .select({ state: demoSessions.state, version: demoSessions.version })
      .from(demoSessions)
      .where(
        and(
          eq(demoSessions.orderNumber, orderNumber),
          eq(demoSessions.id, sessionId),
        ),
      );
    return session ?? null;
  } finally {
    await pool.end().catch(() => undefined);
  }
}
