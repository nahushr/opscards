import type React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { StorefrontPressable as Pressable } from "../Primitives/StorefrontPressable";
import { StorefrontCard } from "../Content/StorefrontCard";
import { CARD_BRAND_LABELS, CardBrandIcon } from "./StorefrontCreditCard";
import type { CardBrand } from "./StorefrontCreditCard";

export type StorefrontSavedPaymentMethodCardData = {
  savedPaymentMethodId: number;
  cardBrand?: string | null;
  last4: string;
  isDefault?: boolean | null;
  readyForPayment?: boolean | null;
  cardholderName?: string | null;
};

export type StorefrontSavedPaymentMethodCardProps = {
  method?: StorefrontSavedPaymentMethodCardData;
  card?: any;
  brand?: CardBrand;
  expiry?: string;
  busy?: boolean;
  actionsDisabled?: boolean;
  onEdit?: () => void;
  onMakeDefault?: () => void;
  onRemove?: () => void;
  onSelect?: () => void;
  onDelete?: () => void;
  PressableComponent?: any;
  styles?: any;
};

/** Saved payment method card with a refined card preview and Tailwind actions. */
export const StorefrontSavedPaymentMethodCard = ({
  method,
  card,
  brand,
  expiry,
  busy = false,
  actionsDisabled = false,
  onEdit,
  onMakeDefault,
  onRemove,
  onDelete,
}: StorefrontSavedPaymentMethodCardProps): React.JSX.Element => {
  const item = method ?? card ?? {};
  const rawBrand = (typeof brand === "string" ? brand : typeof item.cardBrand === "string" ? item.cardBrand : "OTHER");
  const brandKey = rawBrand.toUpperCase() as CardBrand;
  const effectiveBrand: CardBrand = CARD_BRAND_LABELS[brandKey] ? brandKey : "OTHER";
  const effectiveExpiry = expiry ?? (item.expiryMonth && item.expiryYear ? `${item.expiryMonth}/${item.expiryYear}` : "12/28");
  const isDefault = Boolean(item.isDefault);
  const readyForPayment = Boolean(item.readyForPayment ?? true);
  const handleRemove = onRemove ?? onDelete ?? (() => {});

  return (
    <StorefrontCard
      className="!overflow-visible !rounded-[1.75rem] !border !border-slate-200/80 !bg-white !shadow-sm transition duration-200 hover:!border-slate-300 hover:!shadow-lg dark:!border-slate-700 dark:!bg-slate-900 h-full min-w-0 w-full sm:max-w-[49%] sm:flex-grow sm:basis-[48%]"
      testID={`payment-method-card-${item.savedPaymentMethodId ?? item.id ?? "default"}`}
    >
      <View className="flex h-full min-w-0 flex-col gap-4 p-4 sm:p-5">
      <View className="relative min-h-52 overflow-hidden rounded-[1.35rem] bg-slate-950 p-5 shadow-inner sm:min-h-56">
        <View className="absolute -right-12 -top-16 h-52 w-52 rounded-full bg-white/10" />
        <View className="absolute -bottom-24 -left-8 h-52 w-52 rounded-full bg-indigo-500/10" />

        <View className="relative flex-1 justify-between gap-7">
          <View className="flex-row items-start justify-between gap-4">
            <View>
              <Text className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">
                Saved payment card
              </Text>
              <Text className="mt-1 text-base font-bold tracking-wide text-white">
                {CARD_BRAND_LABELS[effectiveBrand] ?? "Credit Card"}
              </Text>
            </View>
            <View className="items-end gap-2">
              <CardBrandIcon brand={effectiveBrand} compact />
              {isDefault && (
                <View className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
                  <Text className="text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                    Default
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <View className="h-8 w-10 rounded-md border border-white/25 bg-white/10" />
            <View className="h-5 w-5 items-center justify-center rounded-full bg-white/80">
              <View className="h-3 w-3 rounded-full bg-white/80" />
            </View>
          </View>

          <View className="flex-row flex-wrap items-end justify-between gap-4">
            <View className="min-w-0 flex-1">
              <Text className="text-xl font-medium tracking-[0.12em] text-white sm:text-2xl">
                ••••  ••••  ••••  {item.last4 ?? "4242"}
              </Text>
              <Text className="mt-4 truncate text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
                Cardholder
              </Text>
              <Text className="mt-1 truncate text-sm font-semibold uppercase tracking-[0.08em] text-white">
                {item.cardholderName || "Cardholder"}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">Expires</Text>
              <Text className="mt-1 text-sm font-semibold tabular-nums text-white">{effectiveExpiry}</Text>
            </View>
          </View>
        </View>
      </View>

      <View
        className={`flex-row items-start gap-3 rounded-2xl border px-4 py-3 ${
          readyForPayment
            ? "border-emerald-100 bg-emerald-50 dark:border-emerald-900/70 dark:bg-emerald-950/35"
            : "border-amber-100 bg-amber-50 dark:border-amber-900/70 dark:bg-amber-950/30"
        }`}
      >
        <Text
          className={`mt-0.5 text-sm font-bold ${
            readyForPayment ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"
          }`}
        >
          {readyForPayment ? "✓" : "!"}
        </Text>
        <Text
          className={`flex-1 text-xs font-medium leading-5 ${
            readyForPayment ? "text-emerald-800 dark:text-emerald-200" : "text-amber-800 dark:text-amber-200"
          }`}
        >
          {readyForPayment
            ? "Ready to reuse securely at checkout"
            : "Add this card again through Stripe at checkout to reuse it"}
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <Pressable
          className="min-h-11 flex-1 flex-row items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2.5 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          onPress={onEdit}
          disabled={actionsDisabled}
          accessibilityLabel={`Edit ${CARD_BRAND_LABELS[effectiveBrand] ?? "card"} ending in ${item.last4 ?? "4242"}`}
        >
          <Text className="text-sm font-semibold text-slate-700 dark:text-slate-200">✎ Edit</Text>
        </Pressable>
        {!isDefault && (
          <Pressable
            className="min-h-11 flex-1 flex-row items-center justify-center rounded-full border border-slate-200 bg-white px-4 py-2.5 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
            onPress={onMakeDefault}
            disabled={actionsDisabled}
            accessibilityLabel={`Make card ending in ${item.last4 ?? "4242"} default`}
          >
            {busy ? (
              <ActivityIndicator size="small" color="#127c78" />
            ) : (
              <Text className="text-sm font-semibold text-storefront-accent">★ Default</Text>
            )}
          </Pressable>
        )}
        <Pressable
          className="min-h-11 flex-1 flex-row items-center justify-center rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/40 dark:hover:bg-rose-950/70"
          onPress={handleRemove}
          disabled={actionsDisabled}
          accessibilityLabel={`Remove card ending in ${item.last4 ?? "4242"}`}
        >
          <Text className="text-sm font-semibold text-rose-700 dark:text-rose-300">
            {busy ? "Removing…" : "⌫ Remove"}
          </Text>
        </Pressable>
      </View>
      </View>
    </StorefrontCard>
  );
};
