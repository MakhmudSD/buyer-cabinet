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
        <div>
          <h2 id="items-title">
            Товары в заявке{" "}
            <span className={styles.itemCount}>{view.summary.total}</span>
          </h2>
          <p>Ваш запрос, подобранные товары и условия поставки</p>
        </div>
        <div className={styles.itemLegend}>
          <span>
            <i className={styles.greenDot} />
            Подобрано {view.summary.matched}
          </span>
          <span>
            <i className={styles.amberDot} />
            {view.state === "cancelled" ? "Без подбора" : "В подборе"}{" "}
            {view.summary.pending}
          </span>
        </div>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">№</th>
            <th scope="col">Запрошено / предложено</th>
            <th scope="col">Кол-во</th>
            <th scope="col">Цена за ед.</th>
            <th scope="col">Сумма</th>
            <th scope="col">Срок отгрузки</th>
          </tr>
        </thead>
        <tbody>
          {view.items.map((item) => {
            const pending = item.status === "pending";
            return (
              <tr
                key={item.id}
                id={`position-${item.id}`}
                className={pending ? styles.pendingRow : undefined}
              >
                <td className={styles.itemNumber}>
                  {String(item.id).padStart(2, "0")}
                </td>
                <td className={styles.description}>
                  <span className={styles.mobileLabel}>Позиция {item.id}</span>
                  <span className={styles.nameLabel}>Вы запросили</span>
                  <span className={styles.clientName}>{item.clientName}</span>
                  <div className={styles.itemMatch}>
                    <Icon name={pending ? "clock" : "check"} />
                    <div>
                      <span className={styles.nameLabel}>
                        {pending
                          ? view.pendingDeferred
                            ? "Вне предложения"
                            : view.state === "cancelled"
                              ? "Подбор прекращён"
                              : "Ожидает подбора"
                          : "Предлагаем"}
                      </span>
                      {pending ? (
                        <span className={styles.pendingName}>
                          {view.pendingDeferred
                            ? "Позиция не включена в текущий счёт"
                            : view.state === "cancelled"
                              ? "Заявка отменена"
                              : "Ищем у поставщиков"}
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
                <td data-label="Количество" className={styles.quantity}>
                  {item.quantity} {item.unit}
                </td>
                <td data-label="Цена за ед." className={styles.amount}>
                  {item.unitPriceKopecks === null
                    ? "—"
                    : rubles(item.unitPriceKopecks)}
                </td>
                <td
                  data-label="Сумма"
                  className={`${styles.amount} ${styles.lineTotal}`}
                >
                  {item.lineTotalKopecks === null
                    ? "—"
                    : rubles(item.lineTotalKopecks)}
                </td>
                <td data-label="Отгрузка" className={styles.eta}>
                  {item.shippingEta ??
                    (view.state === "cancelled"
                      ? "—"
                      : "Уточним после подбора")}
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
