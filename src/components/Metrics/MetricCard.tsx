import { OpsText } from "../Primitives/typography";
import type { MetricCardData, OpsCardProps } from "../../types";
import {
  compactOpsMetricText,
  formatOpsCompactCurrency,
  formatOpsCompactNumber,
  formatOpsNumber,
} from "../../utils/formatters";
import { CardFrame, Icon } from "../Content/shared";

export type MetricCardProps = OpsCardProps<MetricCardData>;

function formatMetricValue(data: MetricCardData): string {
  const prefix = data.prefix ?? "";
  const suffix = data.suffix ?? "";

  if (typeof data.value !== "number") {
    const value = `${prefix}${data.value}${suffix}`;
    return data.format === "percent" ? value : compactOpsMetricText(value, data.locale);
  }

  if (data.format === "plain") {
    const value = Math.abs(data.value) >= 1_000 ? formatOpsCompactNumber(data.value, data.locale) : data.value;
    return `${prefix}${value}${suffix}`;
  }
  if (data.format === "currency") {
    return formatOpsCompactCurrency(data.value, {
      locale: data.locale,
      currency: data.currency,
      currencyDisplay: data.currencyDisplay,
      amountInMinorUnits: data.amountInMinorUnits,
      minorUnits: data.minorUnits,
    });
  }
  if (data.format === "percent") {
    return `${prefix}${formatOpsNumber(data.value, data.locale, { maximumFractionDigits: 1 })}${suffix}`;
  }
  return `${prefix}${formatOpsCompactNumber(data.value, data.locale)}${suffix}`;
}

export function MetricCard({ data, ...props }: MetricCardProps) {
  const iconName = data.iconName === "orders" ? "box" : data.iconName === "inventory" ? "cube" : data.iconName === "customers" ? "user" : "trend";
  const hasTrend = data.trend && data.trend.length > 1;
  const trend = data.trend ?? [];
  const min = Math.min(...trend);
  const max = Math.max(...trend);
  const points = hasTrend
    ? trend.map((value, index) => `${(index / (trend.length - 1)) * 100},${35 - ((value - min) / Math.max(max - min, 1)) * 29}`).join(" ")
    : "";
  const positive = (data.change ?? 0) >= 0;

  return (
    <CardFrame data={data} variant="metric" ariaLabel={`${data.label}: ${formatMetricValue(data)}`} {...props}>
      <div className="ops-metric-card__top">
        <div><OpsText kind="inherit" component="span" className="ops-metric-card__label">{data.label}</OpsText><div className="ops-metric-card__value">{formatMetricValue(data)}</div></div>
        <span className="ops-icon-tile ops-icon-tile--mint">{data.icon ?? <Icon name={iconName} />}</span>
      </div>
      <div className="ops-metric-card__bottom">
        <div className="ops-metric-card__change-wrap">
          {data.change != null && <OpsText kind="inherit" component="span" className={`ops-metric-card__change ${positive ? "is-positive" : "is-negative"}`}><Icon name="trend" size={13} />{positive ? "+" : ""}{formatOpsNumber(data.change, data.locale, { maximumFractionDigits: 1 })}{data.changeSuffix ?? ""}</OpsText>}
          {data.comparisonLabel && <OpsText kind="inherit" component="span" className="ops-metric-card__comparison">{data.comparisonLabel}</OpsText>}
        </div>
        {hasTrend && <svg className="ops-metric-card__sparkline" viewBox="0 0 100 38" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} /></svg>}
      </div>
      {data.detail && <OpsText kind="body" component="p" className="ops-metric-card__detail">{data.detail}</OpsText>}
    </CardFrame>
  );
}
