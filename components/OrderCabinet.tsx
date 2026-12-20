import Link from "next/link";
import type { Order } from "../lib/order";
import { rubles } from "../lib/order";
import { getDemoState, type DemoState } from "../lib/demo-states";
import { processing, payment } from "../lib/statuses";
import { DemoAction } from "./DemoAction";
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
        <div className={styles.overviewGrid}>
          <section className={styles.hero} aria-labelledby="order-title">
            <div className={styles.badges}>
              <span className={styles.statusBadge}>
                <span />
                {processing[view.processing].label}
              </span>
              <span
                className={`${styles.paymentBadge} ${view.payment === "paid" ? styles.paidBadge : ""}`}
              >
                <Icon name="card" width="15" height="15" />
                {payment[view.payment].label}
              </span>
            </div>
            <div>
              <p className={styles.heroLabel}>ТЕКУЩИЙ ЭТАП</p>
              <h2 id="order-title">{view.title}</h2>
              <p className={styles.heroDescription}>{view.description}</p>
            </div>
            <div className={styles.heroActions}>
              {view.hasInvoice ? (
                <a
                  className={styles.download}
                  href={order.invoice.url}
                  download={`Счёт-${order.invoice.number}.pdf`}
                >
                  <Icon name="download" />
                  Скачать счёт <span>PDF</span>
                </a>
              ) : (
                <span className={styles.invoiceUnavailable}>
                  <Icon name="document" />
                  Счёт пока недоступен
                </span>
              )}
              {state === "offer_ready" && (
                <DemoAction
                  key={state}
                  number={order.number}
                  state={state}
                  action="confirm"
                />
              )}
              {state === "confirmed" && (
                <DemoAction
                  key={state}
                  number={order.number}
                  state={state}
                  action="payment-claim"
                />
              )}
            </div>
          </section>
          <section
            className={`${styles.panel} ${styles.summary}`}
            aria-labelledby="summary-title"
          >
            <div className={styles.summaryHead}>
              <span className={styles.summaryIcon}>
                <Icon name="document" />
              </span>
              <span>Сумма предложения</span>
            </div>
            <h2 id="summary-title">
              {view.summary.matched
                ? rubles(view.summary.totalKopecks)
                : "Уточняется"}
            </h2>
            <p>
              Итого по {view.summary.matched} из {view.summary.total} позиций
            </p>
            <div
              className={styles.bar}
              role="progressbar"
              aria-label="Подобрано позиций"
              aria-valuenow={view.summary.matched}
              aria-valuemin={0}
              aria-valuemax={view.summary.total}
            >
              {view.items.map((item) => (
                <span
                  key={item.id}
                  className={item.status === "matched" ? styles.barMatched : ""}
                />
              ))}
            </div>
            <div className={styles.counts}>
              <span>
                <i className={styles.greenDot} />
                <b>{view.summary.matched}</b> подобрано
              </span>
              <span>
                <i className={styles.amberDot} />
                <b>{view.summary.pending}</b>{" "}
                {view.state === "cancelled"
                  ? "без подбора"
                  : view.summary.pending === 1
                    ? "ожидает"
                    : "ожидают"}
              </span>
            </div>
            <div className={styles.notice}>
              <Icon name="info" width="18" height="18" />
              <span>
                {view.pendingDeferred
                  ? "Позиция №10 не входит в сумму текущего предложения."
                  : view.state === "matching"
                    ? "Итог может измениться после подбора позиции №10."
                    : view.state === "cancelled"
                      ? "Подбор по заявке прекращён."
                      : "Стоимость появится после подбора товаров."}
              </span>
            </div>
          </section>
        </div>
        <Timeline current={view.processing} paymentStatus={view.payment} />
        <OrderItems view={view} />
        <div className={styles.bottomGrid}>
          <section
            className={`${styles.panel} ${styles.details}`}
            aria-labelledby="payer-title"
          >
            <div className={styles.sectionHeading}>
              <div>
                <h2 id="payer-title">
                  <Icon name="building" /> Реквизиты покупателя
                </h2>
                <p>Плательщик по заявке</p>
              </div>
            </div>
            <dl>
              <div>
                <dt>Организация</dt>
                <dd>{order.payer.name}</dd>
              </div>
              <div>
                <dt>ИНН</dt>
                <dd>{order.payer.inn}</dd>
              </div>
              <div>
                <dt>КПП</dt>
                <dd>{order.payer.kpp}</dd>
              </div>
              <div>
                <dt>Адрес</dt>
                <dd>{order.payer.address}</dd>
              </div>
              <div>
                <dt>Эл. почта</dt>
                <dd>{order.payer.email}</dd>
              </div>
            </dl>
            <p className={styles.trainingNote}>{order.payer.note}</p>
          </section>
          <section
            className={`${styles.panel} ${styles.details}`}
            id="documents"
            aria-labelledby="docs-title"
          >
            <div className={styles.sectionHeading}>
              <div>
                <h2 id="docs-title">
                  <Icon name="document" /> Документы
                </h2>
                <p>Счёт по вашей заявке</p>
              </div>
            </div>
            {view.hasInvoice ? (
              <>
                <div className={styles.document}>
                  <span className={styles.pdfIcon}>PDF</span>
                  <div>
                    <strong>Счёт №{order.invoice.number}</strong>
                    <small>
                      9 позиций · {rubles(view.summary.totalKopecks)}
                    </small>
                  </div>
                  <a
                    href={order.invoice.url}
                    download={`Счёт-${order.invoice.number}.pdf`}
                    aria-label="Скачать учебный счёт"
                  >
                    <Icon name="download" />
                  </a>
                </div>
                <p className={styles.trainingNote}>
                  {order.invoice.note}{" "}
                  {view.pendingDeferred &&
                    "PDF отражает исходные учебные данные."}
                </p>
              </>
            ) : (
              <p>
                {state === "cancelled"
                  ? "Счёт по отменённой заявке недоступен."
                  : "Счёт появится после подбора товаров."}
              </p>
            )}
          </section>
        </div>
        <footer className={styles.footer}>
          <span>Контур поставки · Учебный прототип</span>
          <span>Все данные вымышлены. Счёт не предназначен для оплаты.</span>
        </footer>
      </main>
    </>
  );
}
