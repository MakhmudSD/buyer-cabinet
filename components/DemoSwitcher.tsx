"use client";
import { useRouter } from "next/navigation";
import { scenarios, type DemoState } from "../lib/demo-states";
import styles from "./cabinet.module.scss";
import { Icon } from "./Icon";

export function DemoSwitcher({ state }: { state: DemoState }) {
  const router = useRouter();
  function selectState(next: DemoState) {
    try {
      sessionStorage.removeItem("buyer-cabinet-session");
    } catch {
      /* Storage is optional. */
    }
    router.push(`?state=${next}`, { scroll: false });
  }
  return (
    <div className={styles.demoPanel}>
      <div className={styles.demoPanelHeading}>
        <label htmlFor="demo-state">
          <Icon name="settings" /> Демо-состояние
        </label>
        {state !== "matching" && (
          <button type="button" onClick={() => selectState("matching")}>
            <Icon name="refresh" /> Сбросить
          </button>
        )}
      </div>
      <select
        id="demo-state"
        value={state}
        onChange={(e) => selectState(e.target.value as DemoState)}
      >
        {Object.entries(scenarios).map(([key, scenario]) => (
          <option key={key} value={key}>
            {scenario.label}
          </option>
        ))}
      </select>
    </div>
  );
}
