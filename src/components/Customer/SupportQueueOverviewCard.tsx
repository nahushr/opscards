import type { CSSProperties, ReactNode } from "react";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/customer.module.scss";

export interface SupportQueueMetric {
  id: string;
  label: string;
  value: string | number;
  detail?: string;
  tone?: "green" | "blue" | "amber" | "red" | "neutral";
  icon?: ReactNode;
  progress?: number;
}

export interface SupportQueueOverviewCardData {
  title: string;
  subtitle?: string;
  updatedAt?: string | Date;
  metrics: readonly SupportQueueMetric[];
  /** Optional service-health summary, such as "All channels operational". */
  serviceHealth?: string;
}

export interface SupportQueueOverviewCardProps {
  data: SupportQueueOverviewCardData;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  onMetricClick?: (metric: SupportQueueMetric) => void;
}

/** Prop-driven support operations snapshot for queue volume, SLA performance, and service health. */
export function SupportQueueOverviewCard({ data, className, style, testId = "support-queue-overview-card", onMetricClick }: Readonly<SupportQueueOverviewCardProps>): JSX.Element {
  return (
    <section
      className={`${styles.supportQueueOverview} ${className ?? ""}`.trim()}
      style={style}
      data-testid={testId}
      data-test-id={testId}
      aria-label={data.title}
    >
      <header className={styles.supportQueueOverviewHeader}>
        <div>
          <OpsText kind="heading" component="h2">{data.title}</OpsText>
          {data.subtitle && <OpsText kind="secondary" component="p">{data.subtitle}</OpsText>}
        </div>
        {data.serviceHealth && (
          <span className={styles.supportQueueHealth}>
            <i />
            <OpsText kind="secondary" component="span" className={styles.supportQueueHealthText}>{data.serviceHealth}</OpsText>
          </span>
        )}
      </header>
      <div className={styles.supportQueueMetrics}>
        {data.metrics.map((metric) => {
          const tone = metric.tone ?? "green";
          const content = (
            <>
              <span className={`${styles.supportQueueMetricIcon} ${styles[`supportQueueMetricIcon${tone[0].toUpperCase()}${tone.slice(1)}`]}`}>{metric.icon}</span>
              <span className={styles.supportQueueMetricCopy}>
                <OpsText kind="secondary" component="small" className={styles.supportQueueMetricLabel}>{metric.label}</OpsText>
                <OpsText kind="heading" component="strong" className={styles.supportQueueMetricValue}>{metric.value}</OpsText>
                {metric.detail && <OpsText kind="secondary" component="em" className={styles.supportQueueMetricDetail}>{metric.detail}</OpsText>}
                {metric.progress !== undefined && (
                  <span
                    className={styles.supportQueueProgress}
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.max(0, Math.min(100, metric.progress))}
                  >
                    <i style={{ width: `${Math.max(0, Math.min(100, metric.progress))}%` }} />
                  </span>
                )}
              </span>
            </>
          );
          return onMetricClick ? (
            <button key={metric.id} type="button" className={styles.supportQueueMetric} onClick={() => onMetricClick(metric)}>
              {content}
            </button>
          ) : (
            <article key={metric.id} className={styles.supportQueueMetric}>{content}</article>
          );
        })}
      </div>
    </section>
  );
}

export default SupportQueueOverviewCard;
