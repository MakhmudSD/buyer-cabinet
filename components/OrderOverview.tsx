import type { CSSProperties } from "react";
import type { DemoView } from "../lib/demo-states";
import { rubles, type Order } from "../lib/order";
import { Icon, processingIcons } from "./Icon";
import styles from "./cabinet.module.scss";
import { payment } from "../lib/statuses";
import { DemoAction } from "./DemoAction";

export function OrderOverview({
  order,
  view,
}: {
  order: Order;
  view: DemoView;
}) {
  const { state, summary } = view;
  const progress = summary.total ? (summary.matched / summary.total) * 100 : 0;
  return (
    <div className={styles.overviewGrid}>
      <section className={styles.hero} aria-labelledby="order-title">
        <div className={styles.heroTop}>
          <span className={styles.heroIcon}>
            <Icon name={processingIcons[view.processing]} />
          </span>
          <div>
            <p className={styles.heroLabel}>Обработка заявки</p>
            <h2 id="order-title">{view.title}</h2>
          </div>
        </div>
        <p className={styles.heroDescription}>{view.description}</p>
        <div className={styles.heroActions}>
          {view.hasInvoice ? (
            <a
              className={styles.download}
              href={order.invoice.url}
              download={`Счёт-${order.invoice.number}.pdf`}
            >
              <Icon name="download" /> Скачать счёт <span>PDF</span>
            </a>
          ) : (
            <span className={styles.invoiceUnavailable}>
              <Icon name="document" /> Счёт недоступен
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
          {view.hasInvoice &&
            state !== "offer_ready" &&
            state !== "confirmed" && (
              <span className={styles.invoiceCaption}>
                Учебный счёт · не для оплаты
              </span>
            )}
        </div>
      </section>
      <section
        className={`${styles.panel} ${styles.summary}`}
        aria-labelledby="summary-title"
      >
        <div className={styles.summaryHead}>
          <span className={styles.summaryIcon}>
            <Icon name="wallet" />
          </span>
          <span>Сумма предложения</span>
        </div>
        <div className={styles.summaryMain}>
          <div className={styles.amountOverview}>
            <h2 id="summary-title">
              {summary.matched ? rubles(summary.totalKopecks) : "Уточняется"}
            </h2>
            <p>По оценённым позициям</p>
            <span
              className={`${styles.paymentBadge} ${view.payment === "paid" ? styles.paidBadge : ""}`}
            >
              <Icon name="card" />
              {payment[view.payment].label}
            </span>
          </div>
          <div
            className={styles.progressRing}
            role="progressbar"
            aria-label="Подобрано позиций"
            aria-valuenow={summary.matched}
            aria-valuemin={0}
            aria-valuemax={summary.total}
            style={{ "--progress": `${progress}%` } as CSSProperties}
          >
            <div>
              <strong>
                {summary.matched}
                <small>/{summary.total}</small>
              </strong>
              <span>подобрано</span>
            </div>
          </div>
        </div>
        <div className={styles.notice}>
          <Icon
            name={state === "cancelled" ? "info" : "clock"}
            width="18"
            height="18"
          />
          <span>
            {view.pendingDeferred ? (
              <>
                Позиция <a href="#position-10">№10</a> не входит в текущее
                предложение.
              </>
            ) : state === "matching" ? (
              <>
                {" "}
                <a href="#position-10">Позиция №10</a> в подборе и вне счёта.
                Итог может измениться.
              </>
            ) : state === "cancelled" ? (
              "Подбор по заявке прекращён."
            ) : (
              "Стоимость появится после подбора товаров."
            )}
          </span>
        </div>
      </section>
    </div>
  );
}
