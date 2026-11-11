import { OpsText } from "../Primitives/typography";
import type { ReactNode } from "react";
import type { OpsCardProps } from "../../types";
import { CardFrame } from "../Content/shared";

interface OpsChartFrameProps<TData> extends OpsCardProps<TData> {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
}

export function OpsChartFrame<TData>({
  data,
  title,
  subtitle,
  children,
  ...props
}: OpsChartFrameProps<TData>): JSX.Element {
  return (
    <CardFrame data={data} variant="chart" ariaLabel={`${title} chart`} {...props}>
      <header className="ops-chart-card__header">
        <div className="ops-chart-card__heading">
          <OpsText
            kind="heading"
            component="h3"
            className="ops-chart-card__title"
            sx={{
              color: "var(--ops-chart-ink, var(--app-text, #20251f))",
              fontSize: "var(--ops-chart-title-size, 18px)",
              fontWeight: 700,
              lineHeight: 1.35,
              letterSpacing: "-.02em",
            }}
          >
            {title}
          </OpsText>
          {subtitle && (
            <OpsText
              kind="body"
              component="p"
              className="ops-chart-card__subtitle"
              sx={{
                margin: "5px 0 0",
                color: "var(--ops-chart-muted, var(--app-text-secondary, #788078))",
                fontSize: "var(--ops-chart-subtitle-size, 13px)",
                lineHeight: 1.5,
              }}
            >
              {subtitle}
            </OpsText>
          )}
        </div>
        <span className="ops-chart-card__marker" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </header>
      {children}
    </CardFrame>
  );
}

export function OpsChartEmptyState(): JSX.Element {
  return (
    <div className="ops-chart-card__empty" role="status">
      <OpsText
        kind="inherit"
        component="span"
        className="ops-chart-card__empty-icon"
        sx={{
          display: "grid",
          width: 42,
          height: 42,
          placeItems: "center",
          color: "var(--ops-chart-accent, #16836d)",
          backgroundColor: "var(--ops-chart-surface-muted, #eef5ed)",
          borderRadius: "14px",
          fontSize: "26px",
        }}
        aria-hidden="true"
      >
        ∿
      </OpsText>
      <OpsText kind="body" component="strong" sx={{ color: "var(--ops-chart-ink, #455247)", fontSize: "14px", fontWeight: 700 }}>No chart data yet</OpsText>
      <OpsText kind="caption" component="span" sx={{ color: "var(--ops-chart-muted, #828c82)", fontSize: "12px" }}>Add categories and values to display this chart.</OpsText>
    </div>
  );
}
