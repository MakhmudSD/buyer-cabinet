import type { DemoView } from "../lib/demo-states";
import { rubles, type Order } from "../lib/order";
import { Icon } from "./Icon";
import styles from "./cabinet.module.scss";
import { processing, payment } from "../lib/statuses";
import { DemoAction } from "./DemoAction";

export function OrderOverview({
  order,
  view,
}: {
  order: Order;
  view: DemoView;
}) {
  const { state } = view;
  return (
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
            {view.pendingDeferred ? (
              <>
                Позиция <a href="#position-10">№10</a> не входит в сумму
                текущего предложения.
              </>
            ) : view.state === "matching" ? (
              <>
                Итог может измениться после подбора{" "}
                <a href="#position-10">позиции №10</a>.
              </>
            ) : view.state === "cancelled" ? (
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
