import type { ReactNode } from "react";
import { Text, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { StorefrontCard } from "../common/StorefrontCard";
import type { Metrics } from "../../styles/metrics";

export type StorefrontOrderSummaryProps = {
  /** Retained for compatibility with existing storefront page callers. */
  metrics: Metrics;
  products: ReactNode;
  discounts: ReactNode;
  packaging: ReactNode;
  shipping: ReactNode;
  insurance: ReactNode;
  salesTax: ReactNode;
  total: ReactNode;
  headerAction?: ReactNode;
  additionalContent?: ReactNode;
  footerContent?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

type SummaryValueKey =
  | "products"
  | "discounts"
  | "packaging"
  | "shipping"
  | "insurance"
  | "salesTax";

const isTextValue = (value: ReactNode): value is string | number =>
  typeof value === "string" || typeof value === "number";

/** Order summary card with Tailwind surfaces, typography, and layout. */
export const StorefrontOrderSummary = ({
  products,
  discounts,
  packaging,
  shipping,
  insurance,
  salesTax,
  total,
  headerAction,
  additionalContent,
  footerContent,
  style,
}: StorefrontOrderSummaryProps): React.JSX.Element => {
  const renderValue = (value: ReactNode, key: SummaryValueKey): ReactNode =>
    isTextValue(value) ? (
      <Text
        className={`text-right text-sm font-semibold tabular-nums ${
          key === "discounts"
            ? "text-rose-600 dark:text-rose-300"
            : "text-slate-900 dark:text-white"
        }`}
      >
        {value}
      </Text>
    ) : (
      value
    );

  const rows: Array<{
    key: SummaryValueKey;
    label: string;
    value: ReactNode;
  }> = [
    { key: "products", label: "Products", value: products },
    { key: "discounts", label: "Discounts", value: discounts },
    { key: "packaging", label: "Packaging", value: packaging },
    { key: "shipping", label: "Shipping", value: shipping },
    { key: "insurance", label: "Insurance", value: insurance },
    { key: "salesTax", label: "Sales tax", value: salesTax },
  ];

  return (
    <StorefrontCard
      className="!overflow-visible !rounded-[1.75rem] !border !border-slate-200/80 !bg-white !shadow-sm dark:!border-slate-700 dark:!bg-slate-900"
      style={style}
    >
      <View className="flex flex-col gap-5 p-5 sm:p-6">
        <View className="flex-row items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <View className="min-w-0 flex-row items-center gap-3">
            <View className="h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
              <Text className="text-lg">▤</Text>
            </View>
            <View className="min-w-0">
              <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                Your order
              </Text>
              <Text className="mt-1 text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                Order summary
              </Text>
            </View>
          </View>
          {headerAction}
        </View>

        <View className="gap-4">
          {rows.map((row, index) => (
            <View
              key={row.key}
              className={`flex-row items-start justify-between gap-3 ${
                index === 0 ? "pb-1" : ""
              }`}
            >
              <Text className="min-w-0 flex-1 text-sm font-medium text-slate-500 dark:text-slate-400">
                {row.label}
              </Text>
              <View className="min-w-0 max-w-[62%] items-end">
                {renderValue(row.value, row.key)}
              </View>
            </View>
          ))}
        </View>

        {additionalContent}

        <View className="flex-row items-center justify-between gap-3 rounded-2xl bg-slate-50 px-4 py-4 dark:bg-slate-800/70">
          <Text className="text-base font-bold text-slate-950 dark:text-white">Order total</Text>
          <View className="min-w-0 items-end">
            {isTextValue(total) ? (
              <Text className="text-xl font-bold tracking-tight text-storefront-accent">
                {total}
              </Text>
            ) : (
              total
            )}
          </View>
        </View>

        {footerContent ? <View className="pt-1">{footerContent}</View> : null}
      </View>
    </StorefrontCard>
  );
};
