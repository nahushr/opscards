import type { OpsCardProps } from "../../types";
import { OpsChartEmptyState, OpsChartFrame } from "./OpsChartFrame";
import { formatOpsChartValue, OPS_CHART_PALETTE } from "./utils";
import type { OpsSankeyChartData } from "./types";

export type OpsSankeyChartCardProps = OpsCardProps<OpsSankeyChartData>;

/** Directed flow chart for how volume moves between caller-defined process stages. */
export function OpsSankeyChartCard({ data, ...props }: OpsSankeyChartCardProps): JSX.Element {
  const nodes = data.nodes.filter((node) => Number.isFinite(node.stage)); const links = data.links.filter((link) => Number.isFinite(link.value) && link.value > 0 && nodes.some((node) => node.id === link.source) && nodes.some((node) => node.id === link.target));
  const maxStage = Math.max(0, ...nodes.map(({ stage }) => stage)); const width = 760; const height = data.height ?? 320; const nodeW = 22; const top = 18; const bottom = height - 18;
  const groups = new Map<number, typeof nodes>(); nodes.forEach((node) => groups.set(node.stage, [...(groups.get(node.stage) ?? []), node]));
  const positions = new Map<string, { x: number; y: number; h: number }>();
  [...groups.entries()].forEach(([stage, group]) => { const laneHeight = (bottom - top) / Math.max(1, group.length); group.forEach((node, index) => positions.set(node.id, { x: 18 + (stage / Math.max(1, maxStage)) * (width - 70 - nodeW), y: top + laneHeight * index + 5, h: Math.max(22, Math.min(44, laneHeight - 10)) })); });
  const maxLink = Math.max(1, ...links.map(({ value }) => value));
  return <OpsChartFrame data={data} title={data.title} subtitle={data.subtitle} labels={data.labels} {...props}>
    {nodes.length && links.length ? <div className="ops-chart-card__custom ops-chart-card__svg-wrap"><svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={data.title}>
      {links.map((link, index) => { const source = positions.get(link.source); const target = positions.get(link.target); if (!source || !target) return null; const x1 = source.x + nodeW; const x2 = target.x; const y1 = source.y + source.h / 2; const y2 = target.y + target.h / 2; const bend = (x2 - x1) * .48; const from = nodes.find((node) => node.id === link.source); return <path key={`${link.source}-${link.target}-${index}`} d={`M ${x1} ${y1} C ${x1 + bend} ${y1}, ${x2 - bend} ${y2}, ${x2} ${y2}`} fill="none" stroke={link.color ?? from?.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length]} strokeOpacity=".32" strokeWidth={Math.max(2, (link.value / maxLink) * 24)}><title>{`${from?.label ?? link.source} → ${nodes.find((node) => node.id === link.target)?.label ?? link.target}: ${formatOpsChartValue(link.value, data)}`}</title></path>; })}
      {nodes.map((node, index) => { const position = positions.get(node.id); if (!position) return null; return <g key={node.id}><rect x={position.x} y={position.y} width={nodeW} height={position.h} rx="5" fill={node.color ?? OPS_CHART_PALETTE[index % OPS_CHART_PALETTE.length]} /><text x={position.x < width / 2 ? position.x + nodeW + 7 : position.x - 7} y={position.y + position.h / 2 + 4} textAnchor={position.x < width / 2 ? "start" : "end"} className="ops-chart-card__svg-label">{node.label}</text></g>; })}
    </svg></div> : <OpsChartEmptyState labels={data.labels} />}
  </OpsChartFrame>;
}
