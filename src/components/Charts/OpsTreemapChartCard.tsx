import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsTreemapChartData, OpsTreemapItem } from "./types";

export type OpsTreemapChartCardProps = OpsCardProps<OpsTreemapChartData>;

interface TreemapRect {
  item: OpsTreemapItem;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

function worstAspectRatio(areas: readonly number[], side: number): number {
  if (!areas.length || side <= 0) return Number.POSITIVE_INFINITY;
  const total = areas.reduce((sum, area) => sum + area, 0);
  const smallest = Math.min(...areas);
  const largest = Math.max(...areas);
  const sideSquared = side * side;
  return Math.max((sideSquared * largest) / (total * total), (total * total) / (sideSquared * smallest));
}

/** Proportional mosaic of flat or grouped business values. */
export function OpsTreemapChartCard({ data, ...props }: OpsTreemapChartCardProps): JSX.Element {
  const items = data.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => Number.isFinite(item.value) && item.value > 0)
    .sort((a, b) => b.item.value - a.item.value);
  const width = 720;
  const height = data.height ?? 280;
  const total = items.reduce((sum, { item }) => sum + item.value, 0);
  const rectangles: TreemapRect[] = [];
  let remaining = [...items];
  let bounds = { x: 0, y: 0, width, height };

  while (remaining.length && bounds.width > 0 && bounds.height > 0) {
    const side = Math.min(bounds.width, bounds.height);
    const row: typeof items = [remaining[0]];
    let rowArea = (remaining[0].item.value / total) * width * height;
    remaining = remaining.slice(1);

    while (remaining.length) {
      const candidateArea = (remaining[0].item.value / total) * width * height;
      const currentAreas = row.map(({ item }) => (item.value / total) * width * height);
      if (worstAspectRatio([...currentAreas, candidateArea], side) > worstAspectRatio(currentAreas, side)) break;
      row.push(remaining[0]);
      rowArea += candidateArea;
      remaining = remaining.slice(1);
    }

    if (bounds.width >= bounds.height) {
      const rowWidth = Math.min(bounds.width, rowArea / bounds.height);
      let y = bounds.y;
      row.forEach(({ item, index }, rowIndex) => {
        const area = (item.value / total) * width * height;
        const rectHeight = rowIndex === row.length - 1 ? bounds.y + bounds.height - y : Math.min(bounds.y + bounds.height - y, area / rowWidth);
        rectangles.push({ item, index, x: bounds.x, y, width: rowWidth, height: rectHeight });
        y += rectHeight;
      });
      bounds = { ...bounds, x: bounds.x + rowWidth, width: Math.max(0, bounds.width - rowWidth) };
    } else {
      const rowHeight = Math.min(bounds.height, rowArea / bounds.width);
      let x = bounds.x;
      row.forEach(({ item, index }, rowIndex) => {
        const area = (item.value / total) * width * height;
        const rectWidth = rowIndex === row.length - 1 ? bounds.x + bounds.width - x : Math.min(bounds.x + bounds.width - x, area / rowHeight);
        rectangles.push({ item, index, x, y: bounds.y, width: rectWidth, height: rowHeight });
        x += rectWidth;
      });
      bounds = { ...bounds, y: bounds.y + rowHeight, height: Math.max(0, bounds.height - rowHeight) };
    }
  }

  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {rectangles.length ? <div className="ops-chart-card__custom ops-chart-card__svg-wrap ops-chart-card__treemap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={data.title}>
        {rectangles.map(({ item, index, x, y, width: tileWidth, height: tileHeight }) => {
          const color = item.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length];
          const showDetails = tileWidth >= 96 && tileHeight >= 48;
          const labelWidth = Math.max(16, tileWidth - 22);
          const labelSizing = item.label.length * 7.2 > labelWidth
            ? { textLength: labelWidth, lengthAdjust: "spacingAndGlyphs" as const }
            : {};
          return <g key={item.id ?? `${item.label}-${index}`}>
            <rect x={x + 2} y={y + 2} width={Math.max(0, tileWidth - 4)} height={Math.max(0, tileHeight - 4)} rx="9" fill={color}>
              <title>{`${item.label}: ${formatOpsChartValue(item.value, data)}${item.group ? ` · ${item.group}` : ""}`}</title>
            </rect>
            {showDetails && <>
              <text x={x + 12} y={y + Math.min(25, tileHeight * .42)} className="ops-chart-card__treemap-label" {...labelSizing}>{item.label}</text>
              <text x={x + 12} y={y + Math.min(43, tileHeight * .72)} className="ops-chart-card__treemap-value">{formatOpsChartValue(item.value, data)}</text>
              {item.group && tileHeight > 72 && <text x={x + 12} y={y + Math.min(60, tileHeight * .9)} className="ops-chart-card__treemap-group">{item.group}</text>}
            </>}
          </g>;
        })}
      </svg>
    </div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
