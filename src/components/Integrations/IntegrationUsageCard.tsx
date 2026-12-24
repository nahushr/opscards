import { OpsText } from "../Primitives/typography";
import type { HTMLAttributes, ReactNode } from "react";
import {
  AppIconButton,
  AppLinearProgress,
  AppTooltip,
  Refresh,
  TrendingUp,
} from "../Primitives";

export interface IntegrationUsageDetail {
  label: string;
  value: string;
}

export interface IntegrationUsageData {
  available?: boolean;
  value: string | number | null;
  valueLabel: string;
  summary?: string;
  remainingPercent?: number | null;
  details?: readonly IntegrationUsageDetail[];
  message?: string | null;
}

export interface IntegrationUsageCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: string;
  description: string;
  icon?: ReactNode;
  usage: IntegrationUsageData | null;
  loading?: boolean;
  emptyMessage: string;
  unavailableMessage: string;
  emptyValue: string;
  loadingAriaLabelTemplate: string;
  refreshLabel: string;
  remainingAriaLabelTemplate: string;
  onRefresh?: () => void;
}

/** Reusable, provider-neutral usage summary card for connected integrations. */
export function IntegrationUsageCard({
  title,
  description,
  icon,
  usage,
  loading = false,
  emptyMessage,
  unavailableMessage,
  emptyValue,
  loadingAriaLabelTemplate,
  refreshLabel,
  remainingAriaLabelTemplate,
  onRefresh,
  className,
  ...rootProps
}: Readonly<IntegrationUsageCardProps>): JSX.Element {
  const remainingPercent = usage?.remainingPercent == null
    ? null
    : Math.min(100, Math.max(0, usage.remainingPercent));
  const message = usage?.available === false
    ? usage.message || unavailableMessage
    : emptyMessage;

  return (
    <section
      {...rootProps}
      className={["ops-integration-usage-card", className].filter(Boolean).join(" ")}
      aria-label={title}
    >
      <header className="ops-integration-usage-card__header">
        <span className="ops-integration-usage-card__icon" aria-hidden="true">
          {icon ?? <TrendingUp fontSize="small" />}
        </span>
        <div className="ops-integration-usage-card__heading">
          <OpsText kind="heading" component="h3">{title}</OpsText>
          <OpsText kind="body" component="p">{description}</OpsText>
        </div>
        {onRefresh && (
          <AppTooltip title={refreshLabel}>
            <span>
              <AppIconButton
                className="ops-integration-usage-card__refresh"
                size="small"
                onClick={onRefresh}
                disabled={loading}
                aria-label={refreshLabel}
              >
                <Refresh fontSize="small" />
              </AppIconButton>
            </span>
          </AppTooltip>
        )}
      </header>

      {loading ? (
        <AppLinearProgress
          className="ops-integration-usage-card__loading"
          color="success"
          aria-label={loadingAriaLabelTemplate.replace("{title}", title)}
        />
      ) : !usage || usage.available === false ? (
        <div
          className={`ops-integration-usage-card__message${usage?.available === false ? " ops-integration-usage-card__message--unavailable" : ""}`}
          role={usage?.available === false ? "alert" : "status"}
        >
          {message}
        </div>
      ) : (
        <div className="ops-integration-usage-card__content">
          <div className="ops-integration-usage-card__summary">
            <div className="ops-integration-usage-card__primary">
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                {usage.value == null
                  ? emptyValue
                  : typeof usage.value === "number"
                    ? usage.value.toLocaleString()
                    : usage.value}
              </OpsText>
              <OpsText kind="inherit" component="span">{usage.valueLabel}</OpsText>
            </div>
            {usage.summary && <OpsText kind="body" component="p">{usage.summary}</OpsText>}
          </div>

          {remainingPercent != null && (
            <div className="ops-integration-usage-card__meter">
              <AppLinearProgress
                variant="determinate"
                value={remainingPercent}
                color="success"
                aria-label={remainingAriaLabelTemplate.replace("{percent}", String(remainingPercent))}
              />
            </div>
          )}

          {usage.details && usage.details.length > 0 && (
            <dl className="ops-integration-usage-card__details">
              {usage.details.map((detail, index) => (
                <div key={`${detail.label}-${index}`}>
                  <OpsText kind="overline" component="dt">{detail.label}</OpsText>
                  <OpsText kind="body" component="dd">{detail.value}</OpsText>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}
    </section>
  );
}

export default IntegrationUsageCard;
