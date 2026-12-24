import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsComboChartData, OpsComboSeries } from "./types";

export type OpsComboChartCardProps = OpsCardProps<OpsComboChartData>;

function formatSeriesValue(value: number, series: OpsComboSeries, data: OpsComboChartData): string {
  return formatOpsChartValue(value, {
    locale: data.locale,
    currency: series.currency ?? data.currency,
    currencyDisplay: data.currencyDisplay,
    valueFormat: series.valueFormat ?? data.valueFormat,
  });
}

/** Mixed bar-and-line chart with separate value scales for volume and rate series. */
export function OpsComboChartCard({ data, ...props }: OpsComboChartCardProps): JSX.Element {
  const categories = data.categories;
  const barSeries = data.bars.filter((series) => series.values.length);
  const lineSeries = data.lines.filter((series) => series.values.length);
  const barMax = Math.max(1, ...barSeries.flatMap(({ values }) => values.filter(Number.isFinite)));
  const lineValues = lineSeries.flatMap(({ values }) => values.filter(Number.isFinite));
  const lineMin = data.lineAxis?.min ?? 0;
  const lineMax = data.lineAxis?.max ?? Math.max(1, ...lineValues);
  const safeLineSpan = Math.max(1, lineMax - lineMin);
  const width = 720;
  const height = data.height ?? 300;
  const left = 24;
  const right = width - 58;
  const top = 24;
  const bottom = height - 38;
  const slot = (right - left) / Math.max(1, categories.length);
  const groupWidth = slot * .62;
  const barWidth = groupWidth / Math.max(1, barSeries.length);
  const yBar = (value: number) => bottom - (Math.max(0, value) / barMax) * (bottom - top);
  const yLine = (value: number) => bottom - ((value - lineMin) / safeLineSpan) * (bottom - top);
  const axisFormatterSeries = lineSeries[0] ?? { label: "", values: [] };

  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {categories.length && (barSeries.length || lineSeries.length) ? <div className="ops-chart-card__custom ops-chart-card__svg-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={data.title}>
        {[0, 1, 2, 3].map((tick) => {
          const ratio = tick / 3;
          const y = top + ratio * (bottom - top);
          const lineValue = lineMax - ratio * (lineMax - lineMin);
          return <g key={tick}>
            <line x1={left} x2={right} y1={y} y2={y} className="ops-chart-card__svg-grid" />
            {lineSeries.length > 0 && <text x={right + 8} y={y + 4} textAnchor="start" className="ops-chart-card__svg-axis-label">{formatSeriesValue(lineValue, axisFormatterSeries, data)}</text>}
          </g>;
        })}
        {data.lineAxis?.label && <text x={width - 4} y={12} textAnchor="end" className="ops-chart-card__svg-axis-label">{data.lineAxis.label}</text>}
        {barSeries.map((series, seriesIndex) => categories.map((category, index) => {
          const value = series.values[index] ?? 0;
          const barY = yBar(value);
          const color = series.color ?? OPS_CHART_PALETTE[seriesIndex % OPS_CHART_PALETTE.length];
          return <rect key={`${series.label}-${category}`} x={left + slot * index + (slot - groupWidth) / 2 + barWidth * seriesIndex} y={barY} width={Math.max(2, barWidth - 2)} height={Math.max(0, bottom - barY)} rx="3" fill={color}>
            <title>{`${series.label} · ${category}: ${formatSeriesValue(value, series, data)}`}</title>
          </rect>;
        }))}
        {lineSeries.map((series, seriesIndex) => {
          const color = series.color ?? OPS_CHART_PALETTE[(barSeries.length + seriesIndex) % OPS_CHART_PALETTE.length];
          const coords = categories.map((_, index) => ({ x: left + slot * index + slot / 2, y: yLine(series.values[index] ?? lineMin) }));
          return <g key={series.id ?? series.label}>
            <polyline points={coords.map(({ x, y }) => `${x},${y}`).join(" ")} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" />
            {coords.map(({ x, y }, index) => <circle key={index} cx={x} cy={y} r="4" fill={color}>
              <title>{`${series.label} · ${categories[index]}: ${formatSeriesValue(series.values[index] ?? lineMin, series, data)}`}</title>
            </circle>)}
          </g>;
        })}
        {categories.map((category, index) => <text key={category} x={left + slot * index + slot / 2} y={height - 8} textAnchor="middle" className="ops-chart-card__svg-label">{category}</text>)}
      </svg>
    </div> : <OpsChartEmptyState labels={data.labels} />}
    {(barSeries.length > 0 || lineSeries.length > 0) && <div className="ops-chart-card__custom-legend">{[...barSeries, ...lineSeries].map((series, index) => <span key={series.id ?? series.label}><i style={{ background: series.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length] }} />{series.label}</span>)}</div>}
  </OpsChartFrame>;
}
