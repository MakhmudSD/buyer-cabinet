import {
  processing,
  processingSteps,
  payment,
  paymentSteps,
  type ProcessingStatus,
  type PaymentStatus,
} from "../lib/statuses";
import { Icon, processingIcons, type IconName } from "./Icon";
import styles from "./cabinet.module.scss";

const paymentIcons: Record<PaymentStatus, IconName> = {
  not_invoiced: "document",
  awaiting_payment: "card",
  payment_checking: "clock",
  paid: "check",
};
const paymentLabels: Record<PaymentStatus, string> = {
  not_invoiced: "До выставления",
  awaiting_payment: "К оплате",
  payment_checking: "Проверка",
  paid: "Оплачено",
};

export function Timeline({
  current,
  paymentStatus,
}: {
  current: ProcessingStatus;
  paymentStatus: PaymentStatus;
}) {
  const step = processingSteps.indexOf(current);
  const payStep = paymentSteps.indexOf(paymentStatus);
  return (
    <section
      className={`${styles.panel} ${styles.timeline}`}
      id="progress"
      aria-labelledby="progress-title"
    >
      <div className={styles.sectionHeading}>
        <h2 id="progress-title">
          <Icon name="layers" /> Ход обработки
        </h2>
        <span className={styles.subtleBadge}>
          {step < 0
            ? "Отменена"
            : `Этап ${step + 1} из ${processingSteps.length}`}
        </span>
      </div>
      {step === -1 ? (
        <p className={styles.cancelled}>
          <Icon name="close" /> Заявка отменена.
        </p>
      ) : (
        <ol className={styles.steps}>
          {processingSteps.map((key, index) => {
            const done = index < step;
            const active = index === step;
            return (
              <li
                key={key}
                className={
                  done ? styles.done : active ? styles.current : styles.upcoming
                }
                aria-current={active ? "step" : undefined}
                aria-label={`${processing[key].label} — ${done ? "завершён" : active ? "текущий этап" : "предстоит"}`}
              >
                <span className={styles.stepMarker}>
                  <Icon name={processingIcons[key]} />
                  {done && (
                    <span className={styles.stepCheck}>
                      <Icon name="check" />
                    </span>
                  )}
                </span>
                <span className={styles.stepCopy}>
                  <strong>{processing[key].label}</strong>
                  {active && <span className={styles.currentText}>Сейчас</span>}
                </span>
              </li>
            );
          })}
        </ol>
      )}
      <div className={styles.paymentTrack}>
        <div className={styles.paymentTitle}>
          <Icon name="card" />
          <h3>Оплата счёта</h3>
        </div>
        <ol className={styles.paymentSteps}>
          {paymentSteps.map((key, index) => (
            <li
              key={key}
              className={index <= payStep ? styles.payCompleted : ""}
              aria-current={index === payStep ? "step" : undefined}
              aria-label={`${payment[key].label} — ${index < payStep ? "пройдено" : index === payStep ? "текущее состояние" : "предстоит"}`}
            >
              <span>
                <Icon name={index < payStep ? "check" : paymentIcons[key]} />
              </span>
              {paymentLabels[key]}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
