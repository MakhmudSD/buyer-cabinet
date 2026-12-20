import type { DemoView } from "../lib/demo-states";
import { rubles } from "../lib/order";
import { Icon } from "./Icon";
import styles from "./cabinet.module.scss";

export function OrderItems({ view }: { view: DemoView }) {
  return (
    <section
      className={`${styles.panel} ${styles.itemsPanel}`}
      id="items"
      aria-labelledby="items-title"
    >
      <div className={styles.sectionHeading}>
        <h2 id="items-title">
          <Icon name="box" /> Товары в заявке{" "}
          <span className={styles.itemCount}>{view.summary.total}</span>
        </h2>
        <div className={styles.itemLegend}>
          <span>
            <Icon name="check" /> Подобрано {view.summary.matched}
          </span>
          <span className={styles.pendingLegend}>
            <Icon name="clock" />{" "}
            {view.state === "cancelled" ? "Без подбора" : "В подборе"}{" "}
            {view.summary.pending}
          </span>
        </div>
      </div>
      <table role="table" className={styles.table}>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">
              №
            </th>
            <th scope="col" role="columnheader">
              Ваш запрос
            </th>
            <th scope="col" role="columnheader">
              Товар поставщика
            </th>
            <th scope="col" role="columnheader">
              Кол-во
            </th>
            <th scope="col" role="columnheader">
              Цена за ед.
            </th>
            <th scope="col" role="columnheader">
              Сумма
            </th>
            <th scope="col" role="columnheader">
              Срок отгрузки
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {view.items.map((item) => {
            const pending = item.status === "pending";
            return (
              <tr
                role="row"
                key={item.id}
                id={`position-${item.id}`}
                className={pending ? styles.pendingRow : undefined}
              >
                <td role="cell" className={styles.itemNumber}>
                  {String(item.id).padStart(2, "0")}
                </td>
                <td role="cell" className={styles.requestColumn}>
                  <span className={styles.mobileLabel}>Позиция {item.id}</span>
                  <span className={styles.mobileNameLabel}>Ваш запрос</span>
                  <span className={styles.clientName}>{item.clientName}</span>
                </td>
                <td role="cell" className={styles.supplierColumn}>
                  <div className={styles.itemMatch}>
                    <Icon name={pending ? "clock" : "check"} />
                    <div>
                      <span className={styles.mobileNameLabel}>
                        Товар поставщика
                      </span>
                      {pending ? (
                        <span className={styles.pendingName}>
                          {view.pendingDeferred
                            ? "Не входит в предложение"
                            : view.state === "cancelled"
                              ? "Подбор прекращён"
                              : "Ожидает подбора"}
                        </span>
                      ) : (
                        <>
                          <strong>{item.supplierName}</strong>
                          <small className={styles.sku}>
                            Арт. {item.supplierSku}
                          </small>
                        </>
                      )}
                    </div>
                  </div>
                </td>
                <td
                  role="cell"
                  data-label="Количество"
                  className={styles.quantity}
                >
                  {item.quantity} {item.unit}
                </td>
                <td
                  role="cell"
                  data-label="Цена за ед."
                  className={styles.amount}
                >
                  {item.unitPriceKopecks === null
                    ? "—"
                    : rubles(item.unitPriceKopecks)}
                </td>
                <td
                  role="cell"
                  data-label="Сумма"
                  className={`${styles.amount} ${styles.lineTotal}`}
                >
                  {item.lineTotalKopecks === null
                    ? "—"
                    : rubles(item.lineTotalKopecks)}
                </td>
                <td role="cell" data-label="Отгрузка" className={styles.eta}>
                  <Icon name={item.shippingEta ? "truck" : "clock"} />{" "}
                  <span>
                    {item.shippingEta ??
                      (view.state === "cancelled"
                        ? "—"
                        : "Уточним после подбора")}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className={styles.tableTotal}>
        <span>Итого по подобранным позициям</span>
        <strong>
          {view.summary.matched
            ? rubles(view.summary.totalKopecks)
            : "Уточняется"}
        </strong>
      </div>
    </section>
  );
}
