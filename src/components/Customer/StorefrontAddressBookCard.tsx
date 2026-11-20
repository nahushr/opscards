import type React from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { StorefrontPressable as Pressable } from "../Primitives/StorefrontPressable";
import { StorefrontCard } from "../Content/StorefrontCard";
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

type AddressCardValue = string | null | undefined | ((address: StorefrontAddressBookCardData) => string | null | undefined);

export type StorefrontAddressBookCardProps = {
  addresses?: readonly StorefrontAddressBookCardData[];
  /** @deprecated Pass addresses instead. */
  address?: StorefrontAddressBookCardData;
  typeLabel?: string;
  typeIcon?: string;
  addressLines?: string[];
  emailHref?: AddressCardValue;
  emailLabel?: AddressCardValue;
  phoneHref?: AddressCardValue;
  phoneLabel?: AddressCardValue;
  busy?: boolean;
  actionsDisabled?: boolean;
  onOpenContact?: (href: string) => void;
  onEdit?: (address: StorefrontAddressBookCardData) => void;
  onMakeDefault?: (address: StorefrontAddressBookCardData) => void;
  /** @deprecated Use onMakeDefault. */
  onMakePrimary?: (address: StorefrontAddressBookCardData) => void;
  onRemove?: (address: StorefrontAddressBookCardData) => void;
  onSelect?: (address: StorefrontAddressBookCardData) => void;
  PressableComponent?: any;
  styles?: any;
};

type StorefrontAddressBookCardItemProps = Omit<StorefrontAddressBookCardProps, "addresses" | "address"> & {
  address: StorefrontAddressBookCardData;
};

const getAddressValue = (value: AddressCardValue, address: StorefrontAddressBookCardData): string | null | undefined =>
  typeof value === "function" ? value(address) : value;

const StorefrontAddressBookCardItem = ({
  address,
  typeLabel,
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
  onMakeDefault,
  onMakePrimary,
  onRemove = () => {},
}: StorefrontAddressBookCardItemProps): React.JSX.Element => {
  const label = typeLabel || address.addressType || "Shipping Address";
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
    <StorefrontCard
      className={`ops-storefront-address-book-card h-full min-w-0 w-full overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-sm ${
        isPrimary
          ? "ops-storefront-address-book-card--primary border-l-4 border-l-emerald-600"
          : "ops-storefront-address-book-card--standard border-l-4 border-l-emerald-200"
      }`}
      accessibilityLabel={`${label} address${isPrimary ? ", primary" : ""}`}
      testID={`address-card-${address.addressId}`}
    >
      <View className="ops-storefront-address-book-card__inner flex h-full min-w-0 flex-col gap-5 p-5 sm:p-6">
        <View
          className="ops-storefront-address-book-card__header flex-row items-start justify-between gap-3"
          style={{ flexDirection: "row" }}
        >
          <View
            className="ops-storefront-address-book-card__heading min-w-0 flex-row items-center gap-3"
            style={{ flexDirection: "row" }}
          >
            <View className="ops-storefront-address-book-card__icon h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50">
              <Text className="ops-storefront-address-book-card__icon-text text-2xl leading-none text-emerald-700">
                {typeIcon}
              </Text>
            </View>
            <View className="min-w-0 flex-1">
              <Text className="ops-storefront-address-book-card__eyebrow text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Saved address
              </Text>
              <Text
                className="ops-storefront-address-book-card__title mt-1 text-lg font-bold tracking-tight text-emerald-950"
                numberOfLines={1}
              >
                {label}
              </Text>
            </View>
          </View>
          {isPrimary && (
            <View className="ops-storefront-address-book-card__primary shrink-0 flex-row items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5">
              <Text className="ops-storefront-address-book-card__primary-check text-xs font-bold text-emerald-800">
                ✓
              </Text>
              <Text className="ops-storefront-address-book-card__primary-label text-[10px] font-bold uppercase tracking-[0.1em] text-emerald-800">
                Primary
              </Text>
            </View>
          )}
        </View>

        <View
          className={`ops-storefront-address-book-card__recipient rounded-xl border border-emerald-100 bg-emerald-50 p-3 ${
            address.nameOnAddress ? "" : "ops-storefront-address-book-card__recipient--empty"
          }`}
        >
          {address.nameOnAddress && (
            <>
              <Text className="ops-storefront-address-book-card__recipient-label text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                Deliver to
              </Text>
              <Text className="ops-storefront-address-book-card__recipient-name mt-1 text-base font-bold text-emerald-950">
                {address.nameOnAddress}
              </Text>
            </>
          )}
        </View>

        <View className="ops-storefront-address-book-card__address gap-1 rounded-xl border border-slate-100 bg-white p-3">
          {lines.map((line, index) => (
            <Text
              key={`${address.addressId}-line-${index}`}
              className={`ops-storefront-address-book-card__address-line text-sm leading-6 text-slate-600 ${
                index === 0
                  ? "ops-storefront-address-book-card__address-line--street font-semibold text-slate-900"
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
                <Icon name="phone" size={15} />
                {formattedPhone?.flag && (
                  <Text
                    className="ops-storefront-address-book-card__country-flag"
                    accessibilityLabel={`${formattedPhone.countryCode ?? address.countryCode ?? ""} flag`}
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
                    accessibilityLabel={`Call ${resolvedPhoneLabel || formattedPhone?.display || address.phoneOnAddress}`}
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
                <Icon name="mail" size={15} />
                {resolvedEmailHref ? (
                  <Pressable
                    className="ops-storefront-address-book-card__contact-link"
                    style={{ flex: 1, minWidth: 0 }}
                    onPress={() => onOpenContact(resolvedEmailHref)}
                    accessibilityRole="link"
                    accessibilityLabel={`Email ${resolvedEmailLabel || address.emailOnAddress}`}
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

        <View
          className="ops-storefront-address-book-card__actions border-t border-emerald-100 pt-4"
          style={{ flexDirection: "row", flexWrap: "nowrap" }}
        >
          <Pressable
            className="ops-storefront-address-book-card__action ops-storefront-address-book-card__action--edit"
            style={{ flex: 1, minWidth: 0, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 6, paddingVertical: 9 }}
            onPress={() => onEdit(address)}
            disabled={actionsDisabled}
            accessibilityLabel={`Edit ${label} address`}
          >
            <Text className="ops-storefront-address-book-card__action-label">
              ✎ Edit
            </Text>
          </Pressable>
          <Pressable
            className="ops-storefront-address-book-card__action ops-storefront-address-book-card__action--primary"
            style={{ flex: 1, minWidth: 0, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 6, paddingVertical: 9 }}
            onPress={() => handleMakeDefault(address)}
            disabled={actionsDisabled || isPrimary}
            accessibilityLabel={isPrimary ? `${label} address is the default` : `Make ${label} address default`}
          >
            {busy && !isPrimary ? (
              <ActivityIndicator size="small" color="#087d70" />
            ) : (
              <Text className="ops-storefront-address-book-card__action-label">
                {isPrimary ? "★ Default" : "★ Set default"}
              </Text>
            )}
          </Pressable>
          <Pressable
            className="ops-storefront-address-book-card__action ops-storefront-address-book-card__action--remove"
            style={{ flex: 1, minWidth: 0, minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", paddingHorizontal: 6, paddingVertical: 9 }}
            onPress={() => onRemove(address)}
            disabled={actionsDisabled}
            accessibilityLabel={`Remove ${label} address`}
          >
            <Text className="ops-storefront-address-book-card__action-label">
              {busy ? "Removing…" : "⌫ Remove"}
            </Text>
          </Pressable>
        </View>
      </View>
    </StorefrontCard>
  );
};

/** Responsive saved-address grid. Pass one or more address records to render the address book. */
export const StorefrontAddressBookCard = ({ addresses, address, ...props }: StorefrontAddressBookCardProps): React.JSX.Element => {
  const addressRecords = addresses ?? (address ? [address] : []);

  return (
    <View className="ops-storefront-address-book-cards">
      {addressRecords.map((record) => (
        <StorefrontAddressBookCardItem key={record.addressId} address={record} {...props} />
      ))}
    </View>
  );
};

export default StorefrontAddressBookCard;
