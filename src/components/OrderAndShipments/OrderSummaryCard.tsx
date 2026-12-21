import { useState, type HTMLAttributes, type ReactNode } from "react";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { PolyFormActionButton } from "../Content/PolyFormCards";
import { CurrencyNumberInput } from "../Primitives";
import { OpsText } from "../Primitives/typography";

export interface OrderSummaryLine {
  id: string;
  label: ReactNode;
  value: ReactNode;
  icon?: OpsIconValue;
  detail?: ReactNode;
  /** A full-width note following this row, for example pending fulfilment costs. */
  after?: ReactNode;
  tone?: "default" | "discount" | "accent";
  dividerBefore?: boolean;
  pending?: boolean;
}

/** Host-supplied semantic icons for the financial rows shared by order views. */
export interface OrderSummaryLineIcons {
  productsSubtotal?: OpsIconValue;
  totalDiscount?: OpsIconValue;
  packagingFee?: OpsIconValue;
  shipping?: OpsIconValue;
  serviceFee?: OpsIconValue;
  subtotalBeforeTax?: OpsIconValue;
  tax?: OpsIconValue;
  salesTax?: OpsIconValue;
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

export interface OrderSummaryActionButtonData {
  label: ReactNode;
  icon?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  testId?: string;
}

export interface OrderSummaryServiceFeeInput {
  value: number | "";
  onChange: (value: number) => void;
  currency?: string;
  label?: ReactNode;
  icon?: OpsIconValue;
  placeholder?: string;
  disabled?: boolean;
  ariaLabel?: string;
  testId?: string;
  after?: ReactNode;
}

export interface AppliedPromoSummary {
  code: string;
  title?: string;
  discountAmount: number;
  discountLabel?: string;
}

export interface OrderSummaryPromoInput {
  appliedPromo?: AppliedPromoSummary | null;
  onApply: (code: string) => void | Promise<void>;
  onRemove: () => void;
  suggestedCodes?: Array<{ code: string; label?: string }>;
  applying?: boolean;
  error?: string | null;
  placeholder?: string;
  disabled?: boolean;
  testId?: string;
}

export interface OrderSummaryCardProps
  extends Omit<HTMLAttributes<HTMLElement>, "title">,
    Pick<OpsBaseComponentProps, "testId"> {
  /** All visible copy owned by the summary layout. */
  labels?: Partial<OrderSummaryCardLabels>;
  title?: ReactNode;
  ariaLabel?: string;
  /** Optional override for the summary header icon. */
  icon?: ReactNode;
  /** Optional semantic icon key or icon node for the total label. */
  totalIcon?: OpsIconValue;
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
  /** Optional green action button with host-provided label, icon, and behavior. */
  actionButton?: OrderSummaryActionButtonData;
  actionDetail?: ReactNode;
  /** Whether the summary adds its own bordered card surface. Defaults to true. */
  card?: boolean;
  /** Optional interactive service-fee currency textbox rendered on the "service-fee" row. */
  serviceFeeInput?: OrderSummaryServiceFeeInput;
  /** Optional interactive promo code input and applied promo pill. */
  promoInput?: OrderSummaryPromoInput;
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
  totalIcon,
  description,
  itemCount,
  lines,
  totalLabel,
  total,
  currency,
  totalDetail,
  savings,
  action,
  actionButton,
  actionDetail,
  card = true,
  serviceFeeInput,
  promoInput,
  orientation,
  className,
  testId = "order-summary-card",
  ...rootProps
}: OrderSummaryLayoutProps) {
  const [promoDraft, setPromoDraft] = useState("");
  const labels: OrderSummaryCardLabels = { ...DEFAULT_ORDER_SUMMARY_CARD_LABELS, ...suppliedLabels };
  const submitPromoDraft = async (codeOverride?: string) => {
    if (!promoInput || promoInput.disabled || promoInput.applying) return;
    const code = (codeOverride ?? promoDraft).trim();
    await promoInput.onApply(code);
    if (!codeOverride) setPromoDraft("");
  };
  const actionControl = actionButton ? (
    <PolyFormActionButton
      appearance="green"
      fullWidth
      startIcon={actionButton.icon}
      onClick={actionButton.onClick}
      disabled={actionButton.disabled}
      data-testid={actionButton.testId}
      data-test-id={actionButton.testId}
    >
      {actionButton.label}
    </PolyFormActionButton>
  ) : action;
  const resolvedLines = (() => {
    if (!serviceFeeInput) return lines;
    const inputNode = (
      <CurrencyNumberInput
        compact
        currency={serviceFeeInput.currency ?? currency ?? "USD"}
        variant="outlined"
        size="small"
        value={serviceFeeInput.value}
        placeholder={serviceFeeInput.placeholder ?? "0.00"}
        onChange={(event) => {
          const val = Number(event.target.value);
          serviceFeeInput.onChange(Math.max(0, Number.isFinite(val) ? val : 0));
        }}
        disabled={serviceFeeInput.disabled}
        inputProps={{
          "aria-label": serviceFeeInput.ariaLabel ?? "Service fee",
          "data-test-id": serviceFeeInput.testId ?? `${testId}-service-fee`,
          min: 0,
          step: 0.01,
        }}
      />
    );
    const hasServiceFeeLine = lines.some((l) => l.id === "service-fee");
    if (hasServiceFeeLine) {
      return lines.map((l) =>
        l.id === "service-fee"
          ? {
              ...l,
              ...(serviceFeeInput.label != null ? { label: serviceFeeInput.label } : {}),
              ...(serviceFeeInput.icon != null ? { icon: serviceFeeInput.icon } : {}),
              ...(serviceFeeInput.after !== undefined ? { after: serviceFeeInput.after } : {}),
              value: inputNode,
            }
          : l,
      );
    }
    const newLine: OrderSummaryLine = {
      id: "service-fee",
      label: serviceFeeInput.label ?? "Service fee",
      icon: serviceFeeInput.icon,
      value: inputNode,
      after: serviceFeeInput.after,
    };
    const subtotalIndex = lines.findIndex((l) => l.id === "subtotal");
    if (subtotalIndex === -1) return [...lines, newLine];
    return [...lines.slice(0, subtotalIndex), newLine, ...lines.slice(subtotalIndex)];
  })();

  const actionContent = actionControl ? (
    <div className="ops-summary__action">
      {actionControl}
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
      {(icon != null || title != null || description != null || itemCount != null) && (
        <header className="ops-summary__header">
          {orientation === "horizontal" && icon != null && (
            <span className="ops-summary__icon" aria-hidden="true">{icon}</span>
          )}
          {(title != null || description != null) && (
            <div className="ops-summary__heading">
              {title != null && <OpsText kind="heading" component="h3" className="ops-summary__title">{title}</OpsText>}
              {description != null && <OpsText kind="body" component="p" className="ops-summary__description">{description}</OpsText>}
            </div>
          )}
          {itemCount != null && (
            <OpsText kind="inherit" component="span" className="ops-summary__count" style={title == null && description == null ? { marginLeft: "auto" } : undefined}>
              {itemCount} {itemCount === 1 ? labels.productCountSingular : labels.productCountPlural}
            </OpsText>
          )}
        </header>
      )}

      <div
        className="ops-summary__layout"
        style={icon == null && title == null && description == null && itemCount == null ? { paddingTop: 0 } : undefined}
      >
        <div className="ops-summary__breakdown">
          {orientation === "horizontal" && <OpsText kind="subtitle" component="h4" className="ops-summary__eyebrow">{labels.costBreakdownHeading}</OpsText>}
          <dl className="ops-summary__lines">
            {resolvedLines.map((line) => (
              <div
                className={joinClasses(
                  "ops-summary__line",
                  line.tone && `ops-summary__line--${line.tone}`,
                  line.dividerBefore && "ops-summary__line--divided",
                )}
                key={line.id}
                data-summary-line={line.id}
              >
                <OpsText kind="overline" component="dt" className="ops-summary__line-copy" sx={{ lineHeight: 1.45 }}>
                  <OpsText kind="inherit" component="span" className="ops-summary__label-row">
                    {line.icon != null && <span className="ops-summary__line-icon" aria-hidden="true">{resolveOpsIcon(line.icon)}</span>}
                    <span className="ops-summary__label">{line.label}</span>
                  </OpsText>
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
            {totalLabel != null && <OpsText kind="inherit" component="span" className="ops-summary__total-label">
              {totalIcon != null && <span className="ops-summary__total-icon" aria-hidden="true">{resolveOpsIcon(totalIcon)}</span>}
              {totalLabel}
            </OpsText>}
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
          {promoInput && (
            <div
              className="ops-summary__promo"
              data-testid={promoInput.testId ?? `${testId}-promo`}
              data-test-id={promoInput.testId ?? `${testId}-promo`}
            >
              {promoInput.appliedPromo ? (
                <div className="ops-summary__promo-applied">
                  <div className="ops-summary__promo-applied-info">
                    <LocalOfferOutlinedIcon fontSize="small" aria-hidden="true" />
                    <div className="ops-summary__promo-applied-text">
                      <strong>{promoInput.appliedPromo.code}</strong>
                      {(promoInput.appliedPromo.discountLabel || promoInput.appliedPromo.title) && (
                        <span>
                          {[promoInput.appliedPromo.discountLabel, promoInput.appliedPromo.title]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="ops-summary__promo-remove"
                    onClick={promoInput.onRemove}
                    disabled={promoInput.disabled || promoInput.applying}
                    aria-label={`Remove promo ${promoInput.appliedPromo.code}`}
                    data-testid={`${promoInput.testId ?? `${testId}-promo`}-remove`}
                  >
                    <CloseOutlinedIcon sx={{ fontSize: 15 }} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="ops-summary__promo-row">
                    <div className="ops-summary__promo-input-wrap">
                      <LocalOfferOutlinedIcon className="ops-summary__promo-input-icon" sx={{ fontSize: 16 }} aria-hidden="true" />
                      <input
                        type="text"
                        className="ops-summary__promo-input"
                        value={promoDraft}
                        onChange={(event) => setPromoDraft(event.target.value.toUpperCase())}
                        onKeyDown={(event) => {
                          if (event.key === "Enter") {
                            event.preventDefault();
                            event.stopPropagation();
                            void submitPromoDraft();
                          }
                        }}
                        placeholder={promoInput.placeholder ?? "Enter promo code"}
                        disabled={promoInput.disabled || promoInput.applying}
                        aria-label="Promo code"
                        data-testid={`${promoInput.testId ?? `${testId}-promo`}-input`}
                      />
                    </div>
                    <PolyFormActionButton
                      type="button"
                      appearance="green"
                      onClick={() => void submitPromoDraft()}
                      disabled={promoInput.disabled || promoInput.applying || !promoDraft.trim()}
                      data-testid={`${promoInput.testId ?? `${testId}-promo`}-apply`}
                      data-test-id={`${promoInput.testId ?? `${testId}-promo`}-apply`}
                    >
                      {promoInput.applying ? "Applying..." : "Apply"}
                    </PolyFormActionButton>
                  </div>
                  {promoInput.error && (
                    <p role="alert" className="ops-summary__promo-error">
                      {promoInput.error}
                    </p>
                  )}
                  {promoInput.suggestedCodes && promoInput.suggestedCodes.length > 0 && (
                    <div className="ops-summary__promo-suggestions">
                      <span className="ops-summary__promo-suggestions-label">Try:</span>
                      {promoInput.suggestedCodes.map((suggestion) => (
                        <button
                          key={suggestion.code}
                          type="button"
                          className="ops-summary__promo-chip"
                          onClick={() => void submitPromoDraft(suggestion.code)}
                          disabled={promoInput.disabled || promoInput.applying}
                          data-testid={`${promoInput.testId ?? `${testId}-promo`}-chip-${suggestion.code}`}
                        >
                          <span>{suggestion.code}</span>
                          {suggestion.label && <small>{suggestion.label}</small>}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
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
