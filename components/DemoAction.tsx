"use client";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { DemoState } from "../lib/demo-states";
import type { DemoAction as Action } from "../lib/demo-actions";
import { Icon } from "./Icon";
import styles from "./cabinet.module.scss";

export function DemoAction({
  number,
  state,
  action,
}: {
  number: string;
  state: DemoState;
  action: Action;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<{ sessionId: string; key: string } | null>(null);
  async function handleAction() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (!request.current) {
        let sessionId = crypto.randomUUID();
        try {
          const previous = JSON.parse(
            sessionStorage.getItem("buyer-cabinet-session") ?? "null",
          );
          if (
            previous?.state === state &&
            typeof previous.sessionId === "string"
          )
            sessionId = previous.sessionId;
        } catch {
          /* Session storage is optional. */
        }
        request.current = { sessionId, key: crypto.randomUUID() };
      }
      const { sessionId, key } = request.current;
      const response = await fetch(`/api/orders/${number}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Idempotency-Key": key },
        body: JSON.stringify({ sessionId, state }),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Не удалось выполнить действие.");
      try {
        sessionStorage.setItem(
          "buyer-cabinet-session",
          JSON.stringify({ sessionId, state: result.state }),
        );
      } catch {
        /* Navigation still works. */
      }
      router.push(`?state=${result.state}`, { scroll: false });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Не удалось выполнить действие.",
      );
      setBusy(false);
    }
  }
  return (
    <div className={styles.actionGroup}>
      <button
        type="button"
        className={styles.secondaryAction}
        onClick={handleAction}
        disabled={busy}
      >
        {busy
          ? "Сохраняем…"
          : action === "confirm"
            ? "Подтвердить предложение"
            : "Я оплатил (демо)"}{" "}
        <Icon name="arrow" />
      </button>
      {error && (
        <p role="alert" className={styles.actionError}>
          {error}
        </p>
      )}
    </div>
  );
}
