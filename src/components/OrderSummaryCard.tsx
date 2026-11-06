import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "./shared";
import "../order-summary.css";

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

export interface OrderSummaryCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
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
}

interface OrderSummaryLayoutProps extends OrderSummaryCardProps {
  orientation: "horizontal" | "vertical";
}

const joinClasses = (...classes: Array<string | undefined | false>): string =>
  classes.filter(Boolean).join(" ");

function OrderSummaryLayout({
  title = "Order summary",
  description = "Products, fulfilment & tax",
  itemCount,
  lines,
  totalLabel = "Estimated total",
  total,
  currency,
  totalDetail,
  savings,
  action,
  actionDetail,
  orientation,
  className,
  ...rootProps
}: OrderSummaryLayoutProps) {
  const actionContent = action ? (
    <div className="ops-summary__action">
      {action}
      {actionDetail != null && <p className="ops-summary__action-detail">{actionDetail}</p>}
    </div>
  ) : null;

  return (
    <section
      {...rootProps}
      className={joinClasses("ops-summary", `ops-summary--${orientation}`, className)}
      aria-label={typeof title === "string" ? title : "Order summary"}
    >
      <header className="ops-summary__header">
        {orientation === "horizontal" && (
          <span className="ops-summary__icon" aria-hidden="true"><Icon name="cube" size={32} /></span>
        )}
        <div className="ops-summary__heading">
          <h3 className="ops-summary__title">{title}</h3>
          {description != null && <p className="ops-summary__description">{description}</p>}
        </div>
        {itemCount != null && (
          <span className="ops-summary__count">{itemCount} {itemCount === 1 ? "product" : "products"}</span>
        )}
      </header>

      <div className="ops-summary__layout">
        <div className="ops-summary__breakdown">
          {orientation === "horizontal" && <h4 className="ops-summary__eyebrow">Cost breakdown</h4>}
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
                <dt className="ops-summary__line-copy">
                  <span className="ops-summary__label">{line.label}</span>
                  {line.detail != null && <span className="ops-summary__detail">{line.detail}</span>}
                </dt>
                <dd className={joinClasses("ops-summary__value", line.pending && "ops-summary__value--pending")}>
                  {line.value}
                </dd>
                {line.after != null && <dd className="ops-summary__line-note">{line.after}</dd>}
              </div>
            ))}
          </dl>
        </div>

        <div className="ops-summary__checkout">
          <div className="ops-summary__total">
            <span className="ops-summary__total-label">{totalLabel}</span>
            <div className="ops-summary__amount">
              <strong className="ops-summary__total-value">{total}</strong>
              {currency && <span className="ops-summary__currency">{currency}</span>}
            </div>
            {totalDetail != null && <p className="ops-summary__total-detail">{totalDetail}</p>}
            {savings != null && (
              <div className="ops-summary__savings">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4C8 3 3 8 5 15c1 5 9 5 12 0 3-5 3-11 3-11Z" /><path d="m4 21 12-12" /></svg>
                <span>You saved {savings}</span>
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
