import {
  processing,
  processingSteps,
  payment,
  paymentSteps,
  type ProcessingStatus,
  type PaymentStatus,
} from "../lib/statuses";
import { Icon } from "./Icon";
import styles from "./cabinet.module.scss";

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
        <div>
          <h2 id="progress-title">Ход обработки</h2>
          <p>От получения заявки до отгрузки</p>
        </div>
        <span className={styles.subtleBadge}>
          {step < 0
            ? "Отменена"
            : `Этап ${step + 1} из ${processingSteps.length}`}
        </span>
      </div>
      {step === -1 ? (
        <p className={styles.cancelled}>Заявка отменена.</p>
      ) : (
        <ol className={styles.steps}>
          {processingSteps.map((key, index) => (
            <li
              key={key}
              className={
                index < step
                  ? styles.done
                  : index === step
                    ? styles.current
                    : styles.upcoming
              }
              aria-current={index === step ? "step" : undefined}
            >
              <span className={styles.stepMarker}>
                {index < step ? <Icon name="check" /> : index + 1}
              </span>
              <span className={styles.stepCopy}>
                <strong>{processing[key].label}</strong>
                <small>{processing[key].description}</small>
                {index === step && (
                  <span className={styles.currentText}>Сейчас</span>
                )}
              </span>
            </li>
          ))}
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
            >
              <span>{index < payStep ? "✓" : index + 1}</span>
              {payment[key].label}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
