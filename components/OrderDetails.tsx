import type { DemoView } from "../lib/demo-states";
import { rubles, type Order } from "../lib/order";
import { Icon } from "./Icon";
import styles from "./cabinet.module.scss";

export function OrderDetails({
  order,
  view,
}: {
  order: Order;
  view: DemoView;
}) {
  const { state } = view;
  return (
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
                <small>9 позиций · {rubles(view.summary.totalKopecks)}</small>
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
              {view.pendingDeferred && "PDF отражает исходные учебные данные."}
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
  );
}
