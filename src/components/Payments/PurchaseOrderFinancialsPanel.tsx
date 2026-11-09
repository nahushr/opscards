import { AppBox } from "../Primitives";
import GrandTotalSummary from "./GrandTotalSummary";

export interface OrderSummaryData {
  productsSubtotal?: number;
  totalDiscount?: number;
  packagingFee?: number;
  totalShipping?: number;
  serviceFee?: number;
  grandTotal?: number;
  gstAmount?: number;
  address?: {
    country?: string;
  };
}

export interface PurchaseOrderFinancialsPanelProps {
  orderSummary?: OrderSummaryData;
  shipmentCount: number;
  itemCount: number;
  currency?: string;
}

const resolveCurrency = (country?: string, fallback = "USD"): string => {
  if (!country) return fallback;
  const normalized = country.trim().toUpperCase();
  if (normalized === "INDIA" || normalized === "IN") return "INR";
  if (normalized === "UNITED KINGDOM" || normalized === "UK" || normalized === "GB") return "GBP";
  if (normalized === "EUROPE" || normalized === "EU") return "EUR";
  return "USD";
};

export const PurchaseOrderFinancialsPanel = ({
  orderSummary,
  shipmentCount,
  itemCount,
  currency,
}: PurchaseOrderFinancialsPanelProps): JSX.Element => {
  if (!orderSummary) {
    return (
      <AppBox className="purchase-order-resources-modal__empty">
        No financial summary is available for this purchase order.
      </AppBox>
    );
  }

  const discount = orderSummary.totalDiscount ?? 0;
  const packaging = orderSummary.packagingFee ?? 0;
  const shipping = orderSummary.totalShipping ?? 0;
  const grossSubtotal = orderSummary.productsSubtotal ?? 0;
  const activeCurrency =
    currency ?? resolveCurrency(orderSummary.address?.country);

  return (
    <AppBox className="purchase-order-resources-modal__financials">
      <GrandTotalSummary
        grandTotals={{
          grossSubtotal,
          subtotal: grossSubtotal - discount,
          discount,
          packaging,
          shipping,
          total: orderSummary.grandTotal ?? 0,
        }}
        totalPackagingCost={packaging}
        totalShippingCost={shipping}
        shippingCalculated={shipmentCount > 0}
        hasShippingData={shipmentCount > 0}
        serviceFee={orderSummary.serviceFee ?? 0}
        currency={activeCurrency}
        itemCount={itemCount}
        taxAmount={orderSummary.gstAmount ?? 0}
        taxStatus="ready"
        isView
        disabled
      />
    </AppBox>
  );
};

export default PurchaseOrderFinancialsPanel;

