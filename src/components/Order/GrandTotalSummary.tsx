import {
  HorizontalOrderSummaryCard,
  type OrderSummaryLine,
} from "../Order/OrderSummaryCard";
import {
  CurrencyNumberInput,
} from "../Primitives";
import { PolyFormActionButton } from "../Content/PolyFormCards";
import { formatOpsCurrency } from "../../utils/formatters";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";

export interface GrandTotalSummaryProps {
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

const roundAmount = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const getLocale = (): string =>
  typeof navigator === "undefined" ? "en-US" : navigator.language;

export const GrandTotalSummary = ({
  grandTotals,
  totalPackagingCost,
  totalShippingCost,
  shippingCalculated,
  hasShippingData = false,
  serviceFee = 0,
  onServiceFeeChange,
  currency = "USD",
  isView = false,
  disabled = false,
  itemCount = 0,
  taxAmount = 0,
  taxStatus = "needs-address",
  onCalculateShipping,
  canCalculateShipping = false,
  shippingLoading = false,
}: GrandTotalSummaryProps): JSX.Element => {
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
  const fulfilmentNote = hasFulfilmentCosts
    ? undefined
    : "Packaging and shipping are calculated after delivery details.";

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
        placeholder="0.00"
        onChange={(event) => {
          const value = Number(event.target.value);
          onServiceFeeChange(Math.max(0, Number.isFinite(value) ? value : 0));
        }}
        disabled={disabled}
        inputProps={{
          "aria-label": "Service fee",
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
        ? "Calculating…"
        : taxStatus === "unsupported"
          ? "Not calculated for this destination"
          : taxStatus === "error"
            ? "Unavailable"
            : "Enter a valid U.S. ZIP code";

  const lines: OrderSummaryLine[] = [
    {
      id: "products",
      label: "Products subtotal",
      detail: "Before discounts",
      value: formatAmount(grandTotals.grossSubtotal),
    },
    {
      id: "discount",
      label: "Product discounts",
      value: `−${formatAmount(grandTotals.discount)}`,
      tone: "discount",
    },
    {
      id: "packaging",
      label: "Packaging",
      value: hasFulfilmentCosts ? formatAmount(packagingCost) : "Pending",
      pending: !hasFulfilmentCosts,
      dividerBefore: true,
    },
    {
      id: "shipping",
      label: "Shipping",
      value: hasFulfilmentCosts ? formatAmount(shippingCost) : "Pending",
      pending: !hasFulfilmentCosts,
    },
    {
      id: "service-fee",
      label: "Service fee",
      value: serviceFeeValue,
      after: fulfilmentNote,
    },
    {
      id: "subtotal",
      label: "Subtotal before tax",
      value: formatAmount(subtotalBeforeTax),
      tone: "accent",
      dividerBefore: true,
    },
    { id: "tax", label: "Tax", value: taxValue },
  ];

  const totalDetail =
    taxStatus === "ready"
      ? hasFulfilmentCosts
        ? `Includes ${formatAmount(taxAmount)} tax, packaging and shipping.`
        : `Includes ${formatAmount(taxAmount)} tax. Packaging and shipping are not included yet.`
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
          ? "Calculating…"
          : shippingCalculated
            ? "Recalculate shipping & fees"
            : "Calculate shipping & fees"}
      </PolyFormActionButton>
    ) : undefined;

  return (
    <HorizontalOrderSummaryCard
      id="purchase-order-financial-totals"
      title="Order totals"
      itemCount={itemCount}
      lines={lines}
      total={formatAmount(orderTotal)}
      totalLabel="Grand total"
      totalDetail={totalDetail}
      currency={currency}
      action={action}
    />
  );
};

export default GrandTotalSummary;
