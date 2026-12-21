import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import { StorefrontSurface } from "../Content/StorefrontSurface";
import type { Metrics } from "../Metrics/metricsTypes";
import { PaymentGatewayButtons, type PaymentGatewayButtonsProps } from "../Payments/PaymentGatewayButtons";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";

export type StorefrontOrderSummaryIconKey =
  | "products"
  | "discounts"
  | "packaging"
  | "shipping"
  | "insurance"
  | "salesTax"
  | "total";

export type StorefrontOrderSummaryIcons = Partial<Record<StorefrontOrderSummaryIconKey, OpsIconValue>> & {
  [customRowKey: string]: OpsIconValue | undefined;
};

export type StorefrontOrderSummaryProps = {
  /** Retained for compatibility with existing storefront page callers. */
  metrics?: Metrics;
  labels?: Partial<StorefrontOrderSummaryLabels>;
  /** Optional icon overrides for each breakdown row and the total row. */
  icons?: StorefrontOrderSummaryIcons;
  products: ReactNode;
  discounts: ReactNode;
  packaging: ReactNode;
  shipping: ReactNode;
  insurance: ReactNode;
  salesTax: ReactNode;
  total: ReactNode;
  /** Optional custom breakdown rows for other financial summaries. */
  rows?: readonly { key: string; label: string; value: ReactNode }[];
  headerAction?: ReactNode;
  additionalContent?: ReactNode;
  footerContent?: ReactNode;
  gatewayButtons?: PaymentGatewayButtonsProps;
  className?: string;
  style?: StyleProp<ViewStyle>;
  testId?: string;
};

export type StorefrontOrderSummaryLabels = {
  eyebrow: string;
  title: string;
  products: string;
  discounts: string;
  packaging: string;
  shipping: string;
  insurance: string;
  salesTax: string;
  total: string;
};

export const DEFAULT_STOREFRONT_ORDER_SUMMARY_LABELS: StorefrontOrderSummaryLabels = {
  eyebrow: "Order Summary",
  title: "Cost breakdown",
  products: "Products",
  discounts: "Discounts",
  packaging: "Packaging",
  shipping: "Shipping",
  insurance: "Insurance",
  salesTax: "Sales tax",
  total: "Total",
};

const isTextValue = (value: ReactNode): value is string | number =>
  typeof value === "string" || typeof value === "number";

/** Compact storefront checkout summary. */
export const StorefrontOrderSummary = ({
  labels: suppliedLabels,
  icons,
  products,
  discounts,
  packaging,
  shipping,
  insurance,
  salesTax,
  total,
  rows: customRows,
  headerAction,
  additionalContent,
  footerContent,
  gatewayButtons,
  className,
  style,
  testId = "storefront-order-summary",
}: StorefrontOrderSummaryProps): React.JSX.Element => {
  const labels: StorefrontOrderSummaryLabels = { ...DEFAULT_STOREFRONT_ORDER_SUMMARY_LABELS, ...suppliedLabels };
  const defaultRowIcons: Record<string, ReactNode> = {
    products: <ShoppingCartOutlinedIcon fontSize="small" aria-hidden="true" />,
    order: <ShoppingCartOutlinedIcon fontSize="small" aria-hidden="true" />,
    discounts: <SellOutlinedIcon fontSize="small" aria-hidden="true" />,
    packaging: <Inventory2OutlinedIcon fontSize="small" aria-hidden="true" />,
    shipping: <LocalShippingOutlinedIcon fontSize="small" aria-hidden="true" />,
    insurance: <VerifiedUserOutlinedIcon fontSize="small" aria-hidden="true" />,
    salesTax: <ReceiptLongOutlinedIcon fontSize="small" aria-hidden="true" />,
    tax: <ReceiptLongOutlinedIcon fontSize="small" aria-hidden="true" />,
    fee: <CreditCardOutlinedIcon fontSize="small" aria-hidden="true" />,
    total: <AccountBalanceWalletOutlinedIcon fontSize="small" aria-hidden="true" />,
  };
  const renderValue = (value: ReactNode, key: string): ReactNode =>
    isTextValue(value) ? (
      <Text
        className={`ops-storefront-order-summary__amount-text text-right text-sm font-semibold tabular-nums ${
          key === "discounts"
            ? "ops-storefront-order-summary__amount-text--discount text-rose-600 dark:text-rose-300"
            : "text-slate-900 dark:text-white"
        }`}
      >
        {value}
      </Text>
    ) : (
      value
    );

  const rows: ReadonlyArray<{
    key: string;
    label: string;
    value: ReactNode;
  }> = customRows ?? [
    { key: "products", label: labels.products, value: products },
    { key: "discounts", label: labels.discounts, value: discounts },
    { key: "packaging", label: labels.packaging, value: packaging },
    { key: "shipping", label: labels.shipping, value: shipping },
    { key: "insurance", label: labels.insurance, value: insurance },
    { key: "salesTax", label: labels.salesTax, value: salesTax },
  ];

  return (
    <StorefrontSurface
      className={`ops-storefront-order-summary !overflow-visible !rounded-[1.75rem] !border !border-slate-200/80 !bg-white !shadow-sm dark:!border-slate-700 dark:!bg-slate-900 ${className ?? ""}`.trim()}
      style={style}
      testID={testId}
    >
      <View className="ops-storefront-order-summary__inner flex flex-col gap-5 p-5 sm:p-6">
        <View className="ops-storefront-order-summary__header flex-row items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <View className="ops-storefront-order-summary__title-row min-w-0 flex-row items-center gap-3">
            <View className="ops-storefront-order-summary__icon h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
              <Text className="text-lg">▤</Text>
            </View>
            <View className="min-w-0">
              <Text className="ops-storefront-order-summary__eyebrow text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                {labels.eyebrow}
              </Text>
              <Text className="ops-storefront-order-summary__title mt-1 text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                {labels.title}
              </Text>
            </View>
          </View>
          {headerAction}
        </View>

        <View className="ops-storefront-order-summary__rows gap-4">
          {rows.map((row, index) => (
            <View
              key={row.key}
              className={`ops-storefront-order-summary__row flex-row items-start justify-between gap-3 ${
                index === 0 ? "pb-1" : ""
              }`}
            >
              <View className={`ops-storefront-order-summary__label min-w-0 flex-1 flex-row items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-400 ${row.key === "discounts" ? "ops-storefront-order-summary__label--discount" : ""}`}>
                <View className="ops-storefront-order-summary__label-icon shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true">
                  {resolveOpsIcon(icons?.[row.key], defaultRowIcons[row.key])}
                </View>
                <Text className="ops-storefront-order-summary__label-text min-w-0 flex-1">
                  {row.label}
                </Text>
              </View>
              <View className="ops-storefront-order-summary__value min-w-0 max-w-[62%] items-end">
                {renderValue(row.value, row.key)}
              </View>
            </View>
          ))}
        </View>

        {additionalContent}

        <View className="ops-storefront-order-summary__total flex-row items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-4 dark:bg-slate-800/70">
          <View className="ops-storefront-order-summary__total-label flex-row items-center gap-2 text-base font-bold text-slate-950 dark:text-white">
            <View className="ops-storefront-order-summary__total-icon shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true">
              {resolveOpsIcon(icons?.total, defaultRowIcons.total)}
            </View>
            <Text className="ops-storefront-order-summary__total-label-text">{labels.total}</Text>
          </View>
          <View className="ops-storefront-order-summary__total-value min-w-0 items-end">
            {isTextValue(total) ? (
              <Text className="ops-storefront-order-summary__total-amount text-xl font-bold tracking-tight text-storefront-accent">
                {total}
              </Text>
            ) : (
              total
            )}
          </View>
        </View>

        {footerContent ? <View className="ops-storefront-order-summary__footer pt-1">{footerContent}</View> : null}
        {gatewayButtons && <View style={{ width: "100%" }}><PaymentGatewayButtons {...gatewayButtons} /></View>}
      </View>
    </StorefrontSurface>
  );
};
