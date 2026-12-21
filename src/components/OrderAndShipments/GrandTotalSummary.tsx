import type { OpsBaseComponentProps } from "../../models";
import {
  HorizontalOrderSummaryCard,
  type OrderSummaryActionButtonData,
  type OrderSummaryLine,
  type OrderSummaryServiceFeeInput,
} from "./OrderSummaryCard";
import { formatOpsCurrency } from "../../utils/formatters";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";

export interface GrandTotalSummaryProps extends OpsBaseComponentProps {
  labels?: Partial<GrandTotalSummaryLabels>;
  grandTotals: {
    grossSubtotal: number;
    subtotal: number;
    discount: number;
    packaging: number;
    shipping: number;
    total: number;
  };
  totalPackagingCost: number;
  totalShippingCost: number;
  shippingCalculated: boolean;
  hasShippingData?: boolean;
  serviceFee?: number;
  onServiceFeeChange?: (serviceFee: number) => void;
  currency?: string;
  isView?: boolean;
  disabled?: boolean;
  itemCount?: number;
  taxAmount?: number;
  taxStatus?: "ready" | "pending" | "needs-address" | "unsupported" | "error";
  onCalculateShipping?: () => void;
  canCalculateShipping?: boolean;
  shippingLoading?: boolean;
  /** Whether the underlying OrderSummaryCard renders its own bordered card surface. Defaults to true. */
  card?: boolean;
}

export interface GrandTotalSummaryLabels {
  serviceFeePlaceholder: string;
  serviceFeeAriaLabel: string;
  productsSubtotal: string;
  beforeDiscounts: string;
  productDiscounts: string;
  packaging: string;
  shipping: string;
  serviceFee: string;
  fulfilmentPendingNote: string;
  subtotalBeforeTax: string;
  tax: string;
  pending: string;
  calculatingTax: string;
  taxUnsupported: string;
  taxUnavailable: string;
  taxNeedsAddress: string;
  includesTaxAndFulfilmentTemplate: string;
  includesTaxWithoutFulfilmentTemplate: string;
  orderTitle: string;
  grandTotal: string;
  calculateShipping: string;
  recalculateShipping: string;
  calculatingShipping: string;
  productCountSingular: string;
  productCountPlural: string;
  costBreakdownHeading: string;
  savingsPrefix: string;
}

export const DEFAULT_GRAND_TOTAL_SUMMARY_LABELS: GrandTotalSummaryLabels = {
  serviceFeePlaceholder: "0.00",
  serviceFeeAriaLabel: "Service fee",
  productsSubtotal: "Products subtotal",
  beforeDiscounts: "Before discounts",
  productDiscounts: "Product discounts",
  packaging: "Packaging",
  shipping: "Shipping",
  serviceFee: "Service fee",
  fulfilmentPendingNote: "Packaging and shipping are calculated once carrier rates are selected.",
  subtotalBeforeTax: "Subtotal before tax",
  tax: "Estimated tax",
  pending: "Pending",
  calculatingTax: "Calculating…",
  taxUnsupported: "Unsupported",
  taxUnavailable: "Unavailable",
  taxNeedsAddress: "Needs address",
  includesTaxAndFulfilmentTemplate: "Includes {tax} tax, packaging and shipping.",
  includesTaxWithoutFulfilmentTemplate: "Includes {tax} tax. Packaging and shipping pending.",
  orderTitle: "Order summary",
  grandTotal: "Grand total",
  calculateShipping: "Calculate shipping",
  recalculateShipping: "Recalculate shipping",
  calculatingShipping: "Calculating shipping…",
  productCountSingular: "product",
  productCountPlural: "products",
  costBreakdownHeading: "Cost breakdown",
  savingsPrefix: "You saved ",
};

const roundAmount = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const getLocale = (): string =>
  typeof navigator === "undefined" ? "en-US" : navigator.language;

export const GrandTotalSummary = ({
  labels: suppliedLabels,
  grandTotals,
  totalPackagingCost,
  totalShippingCost,
  shippingCalculated,
  hasShippingData = false,
  serviceFee = 0,
  onServiceFeeChange,
  currency,
  isView = false,
  disabled = false,
  itemCount = 0,
  taxAmount = 0,
  taxStatus = "needs-address",
  onCalculateShipping,
  canCalculateShipping = false,
  shippingLoading = false,
  card = true,
  className,
  style,
  testId = "grand-total-summary",
}: GrandTotalSummaryProps): JSX.Element => {
  const labels: GrandTotalSummaryLabels = { ...DEFAULT_GRAND_TOTAL_SUMMARY_LABELS, ...suppliedLabels };
  const formatAmount = (value: number): string =>
    formatOpsCurrency(value, { currency, locale: getLocale() });

  const hasFulfilmentCosts =
    (shippingCalculated && hasShippingData) ||
    totalPackagingCost > 0 ||
    totalShippingCost > 0;
  const packagingCost = hasFulfilmentCosts ? totalPackagingCost : 0;
  const shippingCost = hasFulfilmentCosts ? totalShippingCost : 0;
  const subtotalBeforeTax = roundAmount(
    grandTotals.subtotal + packagingCost + shippingCost + serviceFee,
  );
  const orderTotal = roundAmount(subtotalBeforeTax + taxAmount);
  const fulfilmentNote = hasFulfilmentCosts ? undefined : labels.fulfilmentPendingNote;

  const serviceFeeInput: OrderSummaryServiceFeeInput | undefined =
    !isView && onServiceFeeChange
      ? {
          value: serviceFee || "",
          onChange: onServiceFeeChange,
          currency,
          label: labels.serviceFee,
          icon: "pricing",
          placeholder: labels.serviceFeePlaceholder,
          disabled,
          ariaLabel: labels.serviceFeeAriaLabel,
          testId: "purchase-order-service-fee",
          after: fulfilmentNote,
        }
      : undefined;

  const taxValue =
    taxStatus === "ready"
      ? formatAmount(taxAmount)
      : taxStatus === "pending"
        ? labels.calculatingTax
        : taxStatus === "unsupported"
          ? labels.taxUnsupported
          : taxStatus === "error"
            ? labels.taxUnavailable
            : labels.taxNeedsAddress;

  const hasServiceFee = Boolean(onServiceFeeChange || serviceFee > 0);

  const lines: OrderSummaryLine[] = [
    {
      id: "products",
      label: labels.productsSubtotal,
      icon: "items",
      detail: labels.beforeDiscounts,
      value: formatAmount(grandTotals.grossSubtotal),
    },
    {
      id: "discount",
      label: labels.productDiscounts,
      icon: "sell",
      value: `−${formatAmount(grandTotals.discount)}`,
      tone: "discount",
    },
    {
      id: "packaging",
      label: labels.packaging,
      icon: "package",
      value: hasFulfilmentCosts ? formatAmount(packagingCost) : labels.pending,
      pending: !hasFulfilmentCosts,
      dividerBefore: true,
    },
    {
      id: "shipping",
      label: labels.shipping,
      icon: "shipping",
      value: hasFulfilmentCosts ? formatAmount(shippingCost) : labels.pending,
      pending: !hasFulfilmentCosts,
      after: !hasServiceFee ? fulfilmentNote : undefined,
    },
    ...(hasServiceFee
      ? [
          {
            id: "service-fee",
            label: labels.serviceFee,
            icon: "pricing" as const,
            value: formatAmount(serviceFee),
            after: fulfilmentNote,
          },
        ]
      : []),
    {
      id: "subtotal",
      label: labels.subtotalBeforeTax,
      icon: "financials",
      value: formatAmount(subtotalBeforeTax),
      tone: "accent",
      dividerBefore: true,
    },
    { id: "tax", label: labels.tax, icon: "financials", value: taxValue },
  ];

  const totalDetail =
    taxStatus === "ready"
        ? hasFulfilmentCosts
        ? labels.includesTaxAndFulfilmentTemplate.replace("{tax}", formatAmount(taxAmount))
        : labels.includesTaxWithoutFulfilmentTemplate.replace("{tax}", formatAmount(taxAmount))
      : undefined;

  const actionButton: OrderSummaryActionButtonData | undefined =
    !isView && onCalculateShipping
      ? {
          label: shippingLoading
            ? labels.calculatingShipping
            : labels.calculateShipping,
          icon: <LocalShippingOutlinedIcon />,
          onClick: onCalculateShipping,
          disabled: !canCalculateShipping || disabled || shippingLoading,
          testId: "calculate-shipping-summary-button",
        }
      : undefined;

  return (
    <HorizontalOrderSummaryCard
      id="purchase-order-financial-totals"
      title={card ? labels.orderTitle : undefined}
      labels={labels}
      itemCount={card ? itemCount : undefined}
      lines={lines}
      serviceFeeInput={serviceFeeInput}
      card={card}
      total={formatAmount(orderTotal)}
      totalLabel={labels.grandTotal}
      totalIcon="financials"
      totalDetail={totalDetail}
      currency={currency}
      actionButton={actionButton}
      className={className}
      style={style}
      testId={testId}
    />
  );
};

export default GrandTotalSummary;
