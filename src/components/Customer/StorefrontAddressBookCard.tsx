import type React from "react";
import { ActivityIndicator, Platform, Text, View } from "react-native";
import { StorefrontPressable as Pressable } from "../Primitives/StorefrontPressable";
import { StorefrontSurface } from "../Content/StorefrontSurface";
import { Icon } from "../Content/shared";
import { formatOpsPhoneDisplay } from "../../utils/formatters";

const getCountryFlag = (countryCode?: string | null): string | undefined => {
  const normalized = countryCode?.trim().toUpperCase();
  if (!normalized || !/^[A-Z]{2}$/.test(normalized)) return undefined;
  return [...normalized]
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join("");
};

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
  countryCode?: string | null;
  nameOnAddress?: string | null;
  emailOnAddress?: string | null;
  phoneOnAddress?: string | null;
};

type StorefrontAddressValue = string | null | undefined | ((address: StorefrontAddressBookCardData) => string | null | undefined);

/** Caller supplied visual and accessibility copy for every address card state. */
export interface StorefrontAddressBookCardLabels {
  savedAddress: string;
  primary: string;
  recipient: string;
  fallbackAddressType: string;
  addressAriaTemplate: string;
  primaryAriaSuffix: string;
  countryFlagAriaTemplate: string;
  callAriaTemplate: string;
  emailAriaTemplate: string;
  editAction: string;
  editAriaTemplate: string;
  defaultAction: string;
  setDefaultAction: string;
  defaultAriaTemplate: string;
  setDefaultAriaTemplate: string;
  removingAction: string;
  removeAction: string;
  removeAriaTemplate: string;
}

export const DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS: StorefrontAddressBookCardLabels = {
  savedAddress: "Saved address",
  primary: "Default",
  recipient: "Recipient",
  fallbackAddressType: "Address",
  addressAriaTemplate: "{label}{primarySuffix}",
  primaryAriaSuffix: " (Default)",
  countryFlagAriaTemplate: "{countryCode} flag",
  callAriaTemplate: "Call {phone}",
  emailAriaTemplate: "Email {email}",
  editAction: "Edit",
  editAriaTemplate: "Edit {label}",
  defaultAction: "Default",
  setDefaultAction: "Set default",
  defaultAriaTemplate: "{label} is your default address",
  setDefaultAriaTemplate: "Set {label} as default address",
  removingAction: "Removing…",
  removeAction: "Remove",
  removeAriaTemplate: "Remove {label}",
};

export type StorefrontAddressBookCardProps = {
  labels?: Partial<StorefrontAddressBookCardLabels>;
  addresses?: readonly StorefrontAddressBookCardData[];
  /** @deprecated Pass addresses instead. */
  address?: StorefrontAddressBookCardData;
  typeLabel?: string;
  typeIcon?: string;
  addressLines?: string[];
  emailHref?: StorefrontAddressValue;
  emailLabel?: StorefrontAddressValue;
  phoneHref?: StorefrontAddressValue;
  phoneLabel?: StorefrontAddressValue;
  busy?: boolean;
  actionsDisabled?: boolean;
  /** Whether to render the Edit / Default / Remove action buttons. Defaults to true. */
  showActions?: boolean;
  onOpenContact?: (href: string) => void;
  onEdit?: (address: StorefrontAddressBookCardData) => void;
  onMakeDefault?: (address: StorefrontAddressBookCardData) => void;
  /** @deprecated Use onMakeDefault. */
  onMakePrimary?: (address: StorefrontAddressBookCardData) => void;
  onRemove?: (address: StorefrontAddressBookCardData) => void;
  onSelect?: (address: StorefrontAddressBookCardData) => void;
  PressableComponent?: any;
  className?: string;
  styles?: any;
  testId?: string;
};

type StorefrontAddressBookCardItemProps = Omit<StorefrontAddressBookCardProps, "addresses" | "address"> & {
  address: StorefrontAddressBookCardData;
  labels: StorefrontAddressBookCardLabels;
};

const getAddressValue = (value: StorefrontAddressValue, address: StorefrontAddressBookCardData): string | null | undefined =>
  typeof value === "function" ? value(address) : value;

const interpolate = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

const getFallbackAddressIcon = (addressType?: string | null): string => {
  const lower = (addressType ?? "").toLowerCase();
  if (lower.includes("home") || lower.includes("residence")) return "🏠";
  if (lower.includes("office") || lower.includes("work") || lower.includes("hq")) return "🏢";
  if (lower.includes("warehouse") || lower.includes("hub") || lower.includes("depot")) return "🏭";
  return "📍";
};

const StorefrontAddressBookCardItem = ({
  labels,
  address,
  typeLabel,
  typeIcon,
  addressLines,
  emailHref,
  emailLabel,
  phoneHref,
  phoneLabel,
  busy = false,
  actionsDisabled = false,
  showActions = true,
  onOpenContact = () => {},
  onEdit = () => {},
  onMakeDefault,
  onMakePrimary,
  onRemove = () => {},
}: StorefrontAddressBookCardItemProps): React.JSX.Element => {
  const label = typeLabel || address.addressType || labels.fallbackAddressType;
  const isPrimary = Boolean(address.isPrimary);
  const handleMakeDefault = onMakeDefault ?? onMakePrimary ?? (() => {});
  const resolvedEmailHref = getAddressValue(emailHref, address) ?? (address.emailOnAddress ? `mailto:${address.emailOnAddress}` : undefined);
  const resolvedEmailLabel = getAddressValue(emailLabel, address);
  const resolvedPhoneHref = getAddressValue(phoneHref, address) ?? (address.phoneOnAddress ? `tel:${address.phoneOnAddress.replace(/[^+\d]/gu, "")}` : undefined);
  const resolvedPhoneLabel = getAddressValue(phoneLabel, address);
  const formattedPhone = address.phoneOnAddress
    ? formatOpsPhoneDisplay(address.phoneOnAddress, address.countryCode ?? undefined)
    : undefined;
  const lines = (
    addressLines?.length
      ? addressLines
      : [
          address.streetAddress,
          address.streetAddress2,
          address.streetAddress3,
          [address.city, address.state, address.postalCode].filter(Boolean).join(", "),
          address.country
            ? `${getCountryFlag(address.countryCode) ? `${getCountryFlag(address.countryCode)} ` : ""}${address.country}`
            : null,
        ]
  ).filter((line): line is string => Boolean(line?.trim()));

  return (
    <StorefrontSurface
      className={`ops-storefront-address-book-card h-full min-w-0 w-full overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm ${
        isPrimary
          ? "ops-storefront-address-book-card--primary border-l-4 border-l-emerald-600"
          : "ops-storefront-address-book-card--standard border-l-4 border-l-emerald-200"
      }`}
      accessibilityLabel={interpolate(labels.addressAriaTemplate, {
        label,
        primarySuffix: isPrimary ? labels.primaryAriaSuffix : "",
      })}
      testID={`address-card-${address.addressId}`}
    >
      <View className="ops-storefront-address-book-card__inner flex h-full min-w-0 flex-col gap-3 p-4 sm:p-5">
        <View
          className="ops-storefront-address-book-card__header flex-row items-start justify-between gap-3"
          style={{ flexDirection: "row" }}
        >
          <View
            className="ops-storefront-address-book-card__heading min-w-0 flex-row items-center gap-2.5"
            style={{ flexDirection: "row" }}
          >
            <View className="ops-storefront-address-book-card__icon h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-100 bg-emerald-50">
              <Text className="ops-storefront-address-book-card__icon-text text-xl leading-none text-emerald-700">
                {typeIcon ?? getFallbackAddressIcon(label)}
              </Text>
            </View>
            <View className="min-w-0 flex-1">
              <Text className="ops-storefront-address-book-card__eyebrow text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                {labels.savedAddress}
              </Text>
              <Text
                className="ops-storefront-address-book-card__title mt-0.5 text-base font-bold tracking-tight text-emerald-950"
                numberOfLines={1}
              >
                {label}
              </Text>
            </View>
          </View>
          {isPrimary && (
            <View className="ops-storefront-address-book-card__primary shrink-0 flex-row items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1">
              <Text className="ops-storefront-address-book-card__primary-check text-xs font-bold text-emerald-800">
                ✓
              </Text>
              <Text className="ops-storefront-address-book-card__primary-label text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-800">
                {labels.primary}
              </Text>
            </View>
          )}
        </View>

        <View
          className={`ops-storefront-address-book-card__recipient rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 ${
            address.nameOnAddress ? "" : "ops-storefront-address-book-card__recipient--empty"
          }`}
        >
          {address.nameOnAddress && (
            <>
              <Text className="ops-storefront-address-book-card__recipient-label text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                {labels.recipient}
              </Text>
              <Text className="ops-storefront-address-book-card__recipient-name mt-0.5 text-sm font-bold text-emerald-950">
                {address.nameOnAddress}
              </Text>
            </>
          )}
        </View>

        <View className="ops-storefront-address-book-card__address gap-0.5 rounded-xl border border-slate-100 bg-white px-3 py-2">
          {lines.map((line, index) => (
            <Text
              key={`${address.addressId}-line-${index}`}
              className={`ops-storefront-address-book-card__address-line text-xs leading-5 text-slate-600 ${
                index === 0
                  ? "ops-storefront-address-book-card__address-line--street font-semibold text-slate-900 text-sm"
                  : ""
              }`}
            >
              {line}
            </Text>
          ))}
        </View>

        <View
          className={`ops-storefront-address-book-card__contacts ${
            address.emailOnAddress || address.phoneOnAddress ? "" : "ops-storefront-address-book-card__contacts--empty"
          }`}
        >
          <View className={`ops-storefront-address-book-card__contact-item ${address.phoneOnAddress ? "" : "ops-storefront-address-book-card__contact-item--empty"}`}>
            {address.phoneOnAddress && (
              <>
                <Icon name="phone" size={14} />
                {formattedPhone?.flag && (
                  <Text
                    className="ops-storefront-address-book-card__country-flag"
                    accessibilityLabel={interpolate(labels.countryFlagAriaTemplate, {
                      countryCode: formattedPhone.countryCode ?? address.countryCode ?? "",
                    })}
                  >
                    {formattedPhone.flag}
                  </Text>
                )}
                {resolvedPhoneHref ? (
                  <Pressable
                    className="ops-storefront-address-book-card__contact-link"
                    style={{ flex: 1, minWidth: 0 }}
                    onPress={() => onOpenContact(resolvedPhoneHref)}
                    accessibilityRole="link"
                    accessibilityLabel={interpolate(labels.callAriaTemplate, {
                      value: resolvedPhoneLabel || formattedPhone?.display || address.phoneOnAddress,
                    })}
                  >
                    <Text className="ops-storefront-address-book-card__contact-value" numberOfLines={1}>
                      {resolvedPhoneLabel || formattedPhone?.display || address.phoneOnAddress}
                    </Text>
                  </Pressable>
                ) : (
                  <Text className="ops-storefront-address-book-card__contact-value" numberOfLines={1}>
                    {formattedPhone?.display || address.phoneOnAddress}
                  </Text>
                )}
              </>
            )}
          </View>
          <View className={`ops-storefront-address-book-card__contact-item ${address.emailOnAddress ? "" : "ops-storefront-address-book-card__contact-item--empty"}`}>
            {address.emailOnAddress && (
              <>
                <Icon name="mail" size={14} />
                {resolvedEmailHref ? (
                  <Pressable
                    className="ops-storefront-address-book-card__contact-link"
                    style={{ flex: 1, minWidth: 0 }}
                    onPress={() => onOpenContact(resolvedEmailHref)}
                    accessibilityRole="link"
                    accessibilityLabel={interpolate(labels.emailAriaTemplate, {
                      value: resolvedEmailLabel || address.emailOnAddress,
                    })}
                  >
                    <Text className="ops-storefront-address-book-card__contact-value" numberOfLines={1}>
                      {resolvedEmailLabel || address.emailOnAddress}
                    </Text>
                  </Pressable>
                ) : (
                  <Text className="ops-storefront-address-book-card__contact-value" numberOfLines={1}>
                    {address.emailOnAddress}
                  </Text>
                )}
              </>
            )}
          </View>
        </View>

        {showActions && (
          <View
            className="ops-storefront-address-book-card__actions mt-auto border-t border-emerald-100 pt-3"
            style={{ flexDirection: "row", flexWrap: "nowrap" }}
          >
            <Pressable
              className="ops-storefront-address-book-card__action ops-storefront-address-book-card__action--edit"
              style={{ flex: 1, minWidth: 0, minHeight: 38, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 6, paddingVertical: 7 }}
              onPress={() => onEdit(address)}
              disabled={actionsDisabled}
              accessibilityLabel={interpolate(labels.editAriaTemplate, { label })}
            >
              <Text className="ops-storefront-address-book-card__action-label">
                {labels.editAction}
              </Text>
            </Pressable>
            <Pressable
              className="ops-storefront-address-book-card__action ops-storefront-address-book-card__action--primary"
              style={{ flex: 1, minWidth: 0, minHeight: 38, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 6, paddingVertical: 7 }}
              onPress={() => handleMakeDefault(address)}
              disabled={actionsDisabled || isPrimary}
              accessibilityLabel={interpolate(isPrimary ? labels.defaultAriaTemplate : labels.setDefaultAriaTemplate, { label })}
            >
              {busy && !isPrimary ? (
                <ActivityIndicator size="small" color="#087d70" />
              ) : (
                <Text className="ops-storefront-address-book-card__action-label">
                  {isPrimary ? labels.defaultAction : labels.setDefaultAction}
                </Text>
              )}
            </Pressable>
            <Pressable
              className="ops-storefront-address-book-card__action ops-storefront-address-book-card__action--remove"
              style={{ flex: 1, minWidth: 0, minHeight: 38, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 6, paddingVertical: 7 }}
              onPress={() => onRemove(address)}
              disabled={actionsDisabled}
              accessibilityLabel={interpolate(labels.removeAriaTemplate, { label })}
            >
              <Text className="ops-storefront-address-book-card__action-label">
                {busy ? labels.removingAction : labels.removeAction}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </StorefrontSurface>
  );
};

/** Responsive saved-address grid. Pass one or more address records to render the address book. */
export const StorefrontAddressBookCard = ({
  addresses,
  address,
  labels: suppliedLabels,
  className,
  styles: customStyle,
  testId = "storefront-address-book-card",
  ...props
}: StorefrontAddressBookCardProps): React.JSX.Element => {
  const labels: StorefrontAddressBookCardLabels = { ...DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS, ...suppliedLabels };
  const addressRecords = addresses ?? (address ? [address] : []);

  const content = addressRecords.map((record) => (
    <StorefrontAddressBookCardItem key={record.addressId} address={record} labels={labels} {...props} />
  ));

  if (Platform.OS === "web") {
    return (
      <div
        className={`ops-storefront-address-book-cards ${className ?? ""}`.trim()}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
          gap: "16px",
          width: "100%",
          alignItems: "stretch",
          justifyContent: "stretch",
          ...customStyle,
        }}
        data-testid={testId}
        data-test-id={testId}
      >
        {content}
      </div>
    );
  }

  return (
    <View className={`ops-storefront-address-book-cards ${className ?? ""}`.trim()} testID={testId}>
      {content}
    </View>
  );
};

export default StorefrontAddressBookCard;
