import type React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { StorefrontPressable as Pressable } from "../Primitives/StorefrontPressable";
import { StorefrontCard } from "../Content/StorefrontCard";

export type StorefrontAddressBookCardData = {
  addressId: number;
  addressType?: string | null;
  isPrimary?: boolean | null;
  streetAddress?: string | null;
  streetAddress2?: string | null;
  streetAddress3?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  nameOnAddress?: string | null;
  emailOnAddress?: string | null;
  phoneOnAddress?: string | null;
};

export type StorefrontAddressBookCardProps = {
  address: StorefrontAddressBookCardData;
  typeLabel?: string;
  typeIcon?: string;
  addressLines?: string[];
  emailHref?: string | null;
  emailLabel?: string | null;
  phoneHref?: string | null;
  phoneLabel?: string | null;
  busy?: boolean;
  actionsDisabled?: boolean;
  onOpenContact?: (href: string) => void;
  onEdit?: () => void;
  onMakePrimary?: () => void;
  onRemove?: () => void;
  onSelect?: () => void;
  PressableComponent?: any;
  styles?: any;
};

/** Saved address card with Tailwind surfaces and PolyForm action controls. */
export const StorefrontAddressBookCard = ({
  address,
  typeLabel = "Shipping Address",
  typeIcon = "⌂",
  addressLines,
  emailHref,
  emailLabel,
  phoneHref,
  phoneLabel,
  busy = false,
  actionsDisabled = false,
  onOpenContact = () => {},
  onEdit = () => {},
  onMakePrimary = () => {},
  onRemove = () => {},
}: StorefrontAddressBookCardProps): React.JSX.Element => {
  const addr = (address as any) ?? {};
  const isPrimary = Boolean(addr.isPrimary ?? addr.isDefault);
  const lines: string[] = addressLines?.length
    ? addressLines
    : [
        addr.streetAddress ?? addr.address1,
        addr.streetAddress2 ?? addr.address2,
        [addr.city, addr.state, addr.postalCode].filter(Boolean).join(", "),
        addr.country,
      ].filter(Boolean);

  return (
    <StorefrontCard
      className={`!overflow-visible !rounded-[1.75rem] !border !border-slate-200/80 !bg-white !shadow-sm transition duration-200 hover:!shadow-lg dark:!border-slate-700 dark:!bg-slate-900 h-full min-w-0 w-full border-l-4 sm:max-w-[49%] sm:flex-grow sm:basis-[48%] ${
        isPrimary ? "!border-l-storefront-accent" : "!border-l-slate-200 dark:!border-l-slate-700"
      }`}
      testID={`address-card-${addr.addressId ?? addr.id ?? "default"}`}
    >
      <View className="flex h-full min-w-0 flex-col gap-5 p-5 sm:p-6">
      <View className="flex-row items-start justify-between gap-3">
        <View className="min-w-0 flex-row items-center gap-3">
          <View className="h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
            <Text className="text-2xl leading-none">{typeIcon}</Text>
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
              Saved address
            </Text>
            <Text className="mt-1 text-lg font-bold tracking-tight text-slate-950 dark:text-white" numberOfLines={1}>
              {typeLabel}
            </Text>
          </View>
        </View>
        {isPrimary && (
          <View className="shrink-0 flex-row items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 dark:bg-slate-800">
            <Text className="text-xs font-bold text-storefront-accent">✓</Text>
            <Text className="text-[10px] font-bold uppercase tracking-[0.1em] text-storefront-accent">
              Primary
            </Text>
          </View>
        )}
      </View>

      <View className="min-h-24 gap-1">
        {lines.map((line, index) => (
          <Text
            key={`${addr.addressId ?? addr.id ?? "addr"}-line-${index}`}
            className={`text-sm leading-6 ${
              index === 0
                ? "font-semibold text-slate-900 dark:text-white"
                : "text-slate-600 dark:text-slate-300"
            }`}
          >
            {line}
          </Text>
        ))}
      </View>

      {(address.nameOnAddress || address.emailOnAddress || address.phoneOnAddress) && (
        <View className="gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
          {address.nameOnAddress && (
            <View className="flex-row flex-wrap gap-1">
              <Text className="text-xs font-semibold text-slate-500 dark:text-slate-400">Recipient</Text>
              <Text className="text-xs text-slate-700 dark:text-slate-200">{address.nameOnAddress}</Text>
            </View>
          )}
          {address.emailOnAddress && (
            <View className="flex-row flex-wrap gap-1">
              <Text className="text-xs font-semibold text-slate-500 dark:text-slate-400">Email</Text>
              {emailHref ? (
                <Pressable
                  className="max-w-full"
                  onPress={() => onOpenContact(emailHref)}
                  accessibilityRole="link"
                  accessibilityLabel={`Email ${emailLabel || address.emailOnAddress}`}
                >
                  <Text className="text-xs font-semibold text-storefront-accent underline">
                    {emailLabel || address.emailOnAddress}
                  </Text>
                </Pressable>
              ) : (
                <Text className="text-xs text-slate-700 dark:text-slate-200">{address.emailOnAddress}</Text>
              )}
            </View>
          )}
          {address.phoneOnAddress && phoneHref && (
            <View className="flex-row flex-wrap gap-1">
              <Text className="text-xs font-semibold text-slate-500 dark:text-slate-400">Phone</Text>
              <Pressable
                onPress={() => onOpenContact(phoneHref)}
                accessibilityRole="link"
                accessibilityLabel={`Call ${phoneLabel || address.phoneOnAddress}`}
              >
                <Text className="text-xs font-semibold text-storefront-accent underline">
                  {phoneLabel || address.phoneOnAddress}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      <View className="flex-row flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
        <Pressable
          className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          onPress={onEdit}
          disabled={actionsDisabled}
          accessibilityLabel={`Edit ${typeLabel} address`}
        >
          <Text className="text-sm font-semibold text-slate-700 dark:text-slate-200">✎ Edit</Text>
        </Pressable>
        {!isPrimary && (
          <Pressable
            className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 transition hover:border-slate-300 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
            onPress={onMakePrimary}
            disabled={actionsDisabled}
            accessibilityLabel={`Make ${typeLabel} address primary`}
          >
            {busy ? (
              <ActivityIndicator size="small" color="#127c78" />
            ) : (
              <Text className="text-sm font-semibold text-storefront-accent">★ Primary</Text>
            )}
          </Pressable>
        )}
        <Pressable
          className="min-h-11 flex-1 flex-row items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-4 py-2.5 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-900 dark:bg-rose-950/40 dark:hover:bg-rose-950/70"
          onPress={onRemove}
          disabled={actionsDisabled}
          accessibilityLabel={`Remove ${typeLabel} address`}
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
