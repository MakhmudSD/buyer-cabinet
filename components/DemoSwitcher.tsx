'use client';
import { useRouter } from 'next/navigation';
import { scenarios, type DemoState } from '../lib/demo-states';
import styles from './cabinet.module.scss';

export function DemoSwitcher({ state }: { state: DemoState }) {
  const router = useRouter();
  return <label className={styles.demoSelector}><span>Демо-состояние</span><select value={state} onChange={e => router.push(`?state=${e.target.value}`, { scroll: false })}>
    {Object.entries(scenarios).map(([key, scenario]) => <option key={key} value={key}>{scenario.label}</option>)}
  </select></label>;
}
