import Link from "next/link";
import type { Order } from "../lib/order";
import { getDemoState, type DemoState } from "../lib/demo-states";
import { OrderOverview } from "./OrderOverview";
import { OrderDetails } from "./OrderDetails";
import { DemoSwitcher } from "./DemoSwitcher";
import { Timeline } from "./Timeline";
import { OrderItems } from "./OrderItems";
import { Icon } from "./Icon";
import styles from "./cabinet.module.scss";

export function OrderCabinet({
  order,
  state,
}: {
  order: Order;
  state: DemoState;
}) {
  const view = getDemoState(order, state);
  return (
    <>
      <a className={styles.skip} href="#main">
        К содержанию
      </a>
      <header className={styles.topbar}>
        <div className={styles.topbarInner}>
          <Link href="/" className={styles.brand}>
            <span className={styles.brandMark}>
              <Icon name="box" width="25" height="25" />
            </span>
            <span>
              Контур<span className={styles.brandAccent}> поставки</span>
              <small>Кабинет покупателя</small>
            </span>
          </Link>
          <nav aria-label="Разделы заявки" className={styles.nav}>
            <a href="#overview" className={styles.activeNav}>
              Моя заявка
            </a>
            <a href="#items">Товары</a>
            <a href="#documents">Документы</a>
          </nav>
          <span className={styles.demoBadge}>
            <span />
            Демо-режим
          </span>
        </div>
      </header>
      <main className={styles.main} id="main">
        <div className={styles.breadcrumb}>
          <span>Мои заявки</span>
          <Icon name="chevron" width="14" height="14" />
          <span>№{order.number}</span>
        </div>
        <div className={styles.pageHeading} id="overview">
          <div>
            <p className={styles.eyebrow}>ЗАЯВКА ПОКУПАТЕЛЯ</p>
            <h1>Заявка №{order.number}</h1>
            <p>{order.payer.name}</p>
          </div>
          <DemoSwitcher state={state} />
        </div>
        <OrderOverview order={order} view={view} />
        <Timeline current={view.processing} paymentStatus={view.payment} />
        <OrderItems view={view} />
        <OrderDetails order={order} view={view} />
        <footer className={styles.footer}>
          <span>Контур поставки · Учебный прототип</span>
          <span>Все данные вымышлены. Счёт не предназначен для оплаты.</span>
        </footer>
      </main>
    </>
  );
}
