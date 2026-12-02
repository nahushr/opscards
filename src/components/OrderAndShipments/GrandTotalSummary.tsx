import type { OpsBaseComponentProps } from "../../models";
import {
  HorizontalOrderSummaryCard,
  type OrderSummaryLine,
} from "./OrderSummaryCard";
import {
  CurrencyNumberInput,
} from "../Primitives";
import { PolyFormActionButton } from "../Content/PolyFormCards";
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

  const serviceFeeValue =
    isView || !onServiceFeeChange ? (
      formatAmount(serviceFee)
    ) : (
      <CurrencyNumberInput
        compact
        currency={currency}
        variant="outlined"
        size="small"
        value={serviceFee || ""}
        placeholder={labels.serviceFeePlaceholder}
        onChange={(event) => {
          const value = Number(event.target.value);
          onServiceFeeChange(Math.max(0, Number.isFinite(value) ? value : 0));
        }}
        disabled={disabled}
        inputProps={{
          "aria-label": labels.serviceFeeAriaLabel,
          "data-test-id": "purchase-order-service-fee",
          min: 0,
          step: 0.01,
        }}
      />
    );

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
      detail: labels.beforeDiscounts,
      value: formatAmount(grandTotals.grossSubtotal),
    },
    {
      id: "discount",
      label: labels.productDiscounts,
      value: `−${formatAmount(grandTotals.discount)}`,
      tone: "discount",
    },
    {
      id: "packaging",
      label: labels.packaging,
      value: hasFulfilmentCosts ? formatAmount(packagingCost) : labels.pending,
      pending: !hasFulfilmentCosts,
      dividerBefore: true,
    },
    {
      id: "shipping",
      label: labels.shipping,
      value: hasFulfilmentCosts ? formatAmount(shippingCost) : labels.pending,
      pending: !hasFulfilmentCosts,
      after: !hasServiceFee ? fulfilmentNote : undefined,
    },
    ...(hasServiceFee
      ? [
          {
            id: "service-fee",
            label: labels.serviceFee,
            value: serviceFeeValue,
            after: fulfilmentNote,
          },
        ]
      : []),
    {
      id: "subtotal",
      label: labels.subtotalBeforeTax,
      value: formatAmount(subtotalBeforeTax),
      tone: "accent",
      dividerBefore: true,
    },
    { id: "tax", label: labels.tax, value: taxValue },
  ];

  const totalDetail =
    taxStatus === "ready"
        ? hasFulfilmentCosts
        ? labels.includesTaxAndFulfilmentTemplate.replace("{tax}", formatAmount(taxAmount))
        : labels.includesTaxWithoutFulfilmentTemplate.replace("{tax}", formatAmount(taxAmount))
      : undefined;

  const action =
    !isView && onCalculateShipping ? (
      <PolyFormActionButton
        appearance="green"
        startIcon={<LocalShippingOutlinedIcon />}
        onClick={onCalculateShipping}
        disabled={!canCalculateShipping || disabled || shippingLoading}
        data-test-id="calculate-shipping-summary-button"
      >
        {shippingLoading
          ? labels.calculatingShipping
          : shippingCalculated
            ? labels.recalculateShipping
            : labels.calculateShipping}
      </PolyFormActionButton>
    ) : undefined;

  return (
    <HorizontalOrderSummaryCard
      id="purchase-order-financial-totals"
      title={labels.orderTitle}
      labels={labels}
      itemCount={itemCount}
      lines={lines}
      total={formatAmount(orderTotal)}
      totalLabel={labels.grandTotal}
      totalDetail={totalDetail}
      currency={currency}
      action={action}
      className={className}
      style={style}
      testId={testId}
    />
  );
};

export default GrandTotalSummary;
