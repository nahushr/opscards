import type { OpsCardProps } from "../../types";
import { CardFrame, Icon } from "../Content/shared";
import { formatMetricDisplayValue } from "./utils/metricFormatters";
import type { MetricLeaderboardCardData } from "./metricsTypes";

export type MetricLeaderboardCardProps = OpsCardProps<MetricLeaderboardCardData>;

const rankColors = ["#16836d", "#4b8b75", "#789b7c", "#9aa58a", "#b2ad91"];

/** Ranked KPI list for quickly comparing top-performing channels, teams, or products. */
export function MetricLeaderboardCard({ data, ...props }: MetricLeaderboardCardProps): JSX.Element {
  const maximum = Math.max(0, ...data.items.map((item) => item.value));
  const valueOptions = { locale: data.locale, currency: data.currency, currencyDisplay: data.currencyDisplay, format: data.format };

  return (
    <CardFrame data={data} variant="metric-leaderboard" ariaLabel={`${data.title}, ${data.items.length} ranked items`} {...props}>
      <div className="ops-kpi__heading"><div><span className="ops-kpi__eyebrow">Ranked performance</span><h3 className="ops-kpi__title">{data.title}</h3></div>{data.items.length > 0 && <span className="ops-kpi__count">{data.items.length} items</span>}</div>
      {data.subtitle && <p className="ops-kpi__detail ops-kpi-leaderboard__subtitle">{data.subtitle}</p>}
      <ol className="ops-kpi-leaderboard__list">
        {data.items.map((item, index) => {
          const width = maximum > 0 ? Math.max(item.value > 0 ? 3 : 0, (item.value / maximum) * 100) : 0;
          const isPositive = (item.change ?? 0) >= 0;
          return (
            <li key={item.id ?? item.label}>
              <span className={`ops-kpi-leaderboard__rank ${index < 3 ? "is-featured" : ""}`}>{String(index + 1).padStart(2, "0")}</span>
              <div className="ops-kpi-leaderboard__main">
                <div className="ops-kpi-leaderboard__top"><strong>{item.label}</strong><b>{formatMetricDisplayValue(item.value, valueOptions)}</b></div>
                <div className="ops-kpi-leaderboard__track"><span style={{ width: `${width}%`, backgroundColor: item.color ?? rankColors[index % rankColors.length] }} /></div>
                <div className="ops-kpi-leaderboard__bottom"><span>{item.detail ?? ""}</span>{item.change != null && <small className={isPositive ? "is-positive" : "is-negative"}><Icon name="trend" size={12} />{isPositive ? "+" : ""}{item.change}%</small>}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </CardFrame>
  );
}
