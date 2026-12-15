import type { HTMLAttributes, ReactNode } from "react";
import type { OpsBaseComponentProps } from "../../models";
import { OpsText } from "../Primitives/typography";

export interface OrderSummaryLine {
  id: string;
  label: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
  /** A full-width note following this row, for example pending fulfilment costs. */
  after?: ReactNode;
  tone?: "default" | "discount" | "accent";
  dividerBefore?: boolean;
  pending?: boolean;
}

export interface OrderSummaryCardLabels {
  costBreakdownHeading: string;
  productCountSingular: string;
  productCountPlural: string;
  savingsPrefix: string;
}

export const DEFAULT_ORDER_SUMMARY_CARD_LABELS: OrderSummaryCardLabels = {
  costBreakdownHeading: "Cost breakdown",
  productCountSingular: "product",
  productCountPlural: "products",
  savingsPrefix: "You saved ",
};

export interface OrderSummaryCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "title">,
    Pick<OpsBaseComponentProps, "testId"> {
  /** All visible copy owned by the summary layout. */
  labels?: Partial<OrderSummaryCardLabels>;
  title?: ReactNode;
  ariaLabel?: string;
  /** Optional override for the summary header icon. */
  icon?: ReactNode;
  description?: ReactNode;
  itemCount?: number;
  lines: OrderSummaryLine[];
  totalLabel?: ReactNode;
  total: ReactNode;
  currency?: string;
  totalDetail?: ReactNode;
  /** A formatted saving amount. Omit when there is no discount. */
  savings?: ReactNode;
  /** Supply the host's shared action button so interactions remain app-owned. */
  action?: ReactNode;
  actionDetail?: ReactNode;
  /** Whether the summary adds its own bordered card surface. Defaults to true. */
  card?: boolean;
}

interface OrderSummaryLayoutProps extends OrderSummaryCardProps {
  orientation: "horizontal" | "vertical";
}

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

function OrderSummaryLayout({
  labels: suppliedLabels,
  title,
  ariaLabel,
  icon,
  description,
  itemCount,
  lines,
  totalLabel,
  total,
  currency,
  totalDetail,
  savings,
  action,
  actionDetail,
  card = true,
  orientation,
  className,
  testId = "order-summary-card",
  ...rootProps
}: OrderSummaryLayoutProps) {
  const labels: OrderSummaryCardLabels = { ...DEFAULT_ORDER_SUMMARY_CARD_LABELS, ...suppliedLabels };
  const actionContent = action ? (
    <div className="ops-summary__action">
      {action}
      {actionDetail != null && <OpsText kind="body" component="p" className="ops-summary__action-detail">{actionDetail}</OpsText>}
    </div>
  ) : null;

  return (
    <section
      data-testid={testId}
      data-test-id={testId}
      {...rootProps}
      className={joinClasses(
        "ops-summary",
        `ops-summary--${orientation}`,
        card ? "ops-summary--card" : "ops-summary--plain",
        className,
      )}
      aria-label={ariaLabel ?? (typeof title === "string" ? title : undefined)}
    >
      <header className="ops-summary__header">
        {orientation === "horizontal" && icon != null && (
          <span className="ops-summary__icon" aria-hidden="true">{icon}</span>
        )}
        <div className="ops-summary__heading">
          {title != null && <OpsText kind="heading" component="h3" className="ops-summary__title">{title}</OpsText>}
          {description != null && <OpsText kind="body" component="p" className="ops-summary__description">{description}</OpsText>}
        </div>
        {itemCount != null && (
          <OpsText kind="inherit" component="span" className="ops-summary__count">
            {itemCount} {itemCount === 1 ? labels.productCountSingular : labels.productCountPlural}
          </OpsText>
        )}
      </header>

      <div className="ops-summary__layout">
        <div className="ops-summary__breakdown">
          {orientation === "horizontal" && <OpsText kind="subtitle" component="h4" className="ops-summary__eyebrow">{labels.costBreakdownHeading}</OpsText>}
          <dl className="ops-summary__lines">
            {lines.map((line) => (
              <div
                className={joinClasses(
                  "ops-summary__line",
                  line.tone && `ops-summary__line--${line.tone}`,
                  line.dividerBefore && "ops-summary__line--divided",
                )}
                key={line.id}
                data-summary-line={line.id}
              >
                <OpsText kind="overline" component="dt" className="ops-summary__line-copy">
                  <OpsText kind="inherit" component="span" className="ops-summary__label">{line.label}</OpsText>
                  {line.detail != null && <OpsText kind="inherit" component="span" className="ops-summary__detail">{line.detail}</OpsText>}
                </OpsText>
                <OpsText kind="body" component="dd" className={joinClasses("ops-summary__value", line.pending && "ops-summary__value--pending")}>
                  {line.value}
                </OpsText>
                {line.after != null && <OpsText kind="body" component="dd" className="ops-summary__line-note">{line.after}</OpsText>}
              </div>
            ))}
          </dl>
        </div>

        <div className="ops-summary__checkout">
          <div className="ops-summary__total">
            {totalLabel != null && <OpsText kind="inherit" component="span" className="ops-summary__total-label">{totalLabel}</OpsText>}
            <div className="ops-summary__amount">
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className="ops-summary__total-value">{total}</OpsText>
              {currency && <OpsText kind="inherit" component="span" className="ops-summary__currency">{currency}</OpsText>}
            </div>
            {totalDetail != null && <OpsText kind="body" component="p" className="ops-summary__total-detail">{totalDetail}</OpsText>}
            {savings != null && (
              <div className="ops-summary__savings">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C8 3 3 8 5 15c1 5 9 5 12 0 3-5 3-11 3-11Z" /><path d="m4 21 12-12" /></svg>
                <OpsText kind="inherit" component="span">{labels.savingsPrefix}{savings}</OpsText>
              </div>
            )}
            {orientation === "horizontal" && actionContent}
          </div>
          {orientation === "vertical" && actionContent}
        </div>
      </div>
    </section>
  );
}

/** Wide order summary with the breakdown and checkout panel side by side. */
export function HorizontalOrderSummaryCard(props: OrderSummaryCardProps) {
  return <OrderSummaryLayout {...props} orientation="horizontal" />;
}

/** Stacked order summary for cart sidebars and narrow checkout layouts. */
export function VerticalOrderSummaryCard(props: OrderSummaryCardProps) {
  return <OrderSummaryLayout {...props} orientation="vertical" />;
}

/** Backwards-compatible name for the horizontal summary. */
export const OrderSummaryCard = HorizontalOrderSummaryCard;
export default HorizontalOrderSummaryCard;
