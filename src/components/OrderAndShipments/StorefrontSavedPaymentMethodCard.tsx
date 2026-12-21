import { useEffect, useState } from "react";
import type React from "react";
import { ActivityIndicator, Linking, Platform, StyleSheet, Text, View } from "react-native";
import { StorefrontPressable as Pressable } from "../Primitives/StorefrontPressable";
import { AppLink } from "../Primitives/inputs";
import { StorefrontSurface } from "../Content/StorefrontSurface";
import { OpsModal } from "../Dialog/OpsModal";
import { StorefrontPaymentAndBilling, type BillingAddressInfo } from "../Payments/StorefrontPaymentAndBilling";
import { CARD_BRAND_LABELS, CARD_BRAND_PALETTES, CardBrandLogo, detectCardBrand, formatCardNumber, passesLuhn, type CardBrand } from "./CardBrand";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import paymentStyles from "../../styles/payments.module.scss";

export type StorefrontSavedPaymentMethodBillingAddress = {
  name?: string | null;
  email?: string | null;
  company?: string | null;
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  region?: string | null;
  postalCode?: string | null;
  country?: string | null;
  countryCode?: string | null;
  phone?: string | null;
};

const getCountryFlagEmoji = (countryCode?: string | null): string | undefined => {
  const normalized = countryCode?.trim().toUpperCase();
  if (!normalized || !/^[A-Z]{2}$/.test(normalized)) return undefined;
  return [...normalized]
    .map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0)))
    .join("");
};

export type StorefrontSavedPaymentMethodCardData = {
  savedPaymentMethodId?: number | string;
  id?: number | string;
  cardBrand?: string | null;
  /** Optional transient/demo number. Prefer tokenized payment data in production. */
  cardNumber?: string | null;
  last4: string;
  expiryMonth?: number | string | null;
  expiryYear?: number | string | null;
  isDefault?: boolean | null;
  cardholderName?: string | null;
  nickname?: string | null;
  billingAddress?: StorefrontSavedPaymentMethodBillingAddress | null;
};

export type StorefrontSavedPaymentMethodCardProps = {
  labels: StorefrontSavedPaymentMethodCardLabels;
  methods?: StorefrontSavedPaymentMethodCardData[];
  selectedMethodId?: number | string;
  method?: StorefrontSavedPaymentMethodCardData;
  card?: any;
  brand?: CardBrand;
  expiry?: string;
  busy?: boolean;
  actionsDisabled?: boolean;
  showActions?: boolean;
  selected?: boolean;
  onEdit?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onSaveEdit?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onMakeDefault?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onRemove?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onSelect?: (method: StorefrontSavedPaymentMethodCardData) => void;
  onDelete?: (method: StorefrontSavedPaymentMethodCardData) => void;
  PressableComponent?: any;
  styles?: any;
};

export type StorefrontSavedPaymentMethodCardLabels = {
  savedPaymentCard: string;
  defaultBadge: string;
  showCardNumber: string;
  hideCardNumber: string;
  cardNumberToggleAriaTemplate: string;
  cardholderLabel: string;
  cardholderFallback: string;
  expiresLabel: string;
  billingAddressLabel: string;
  billingAddressFallback: string;
  emailAriaTemplate: string;
  callAriaTemplate: string;
  editAction: string;
  editAriaTemplate: string;
  editDialogTitle: string;
  editDialogDescription: string;
  cancelEditAction: string;
  saveEditAction: string;
  defaultAction: string;
  defaultStateAriaTemplate: string;
  makeDefaultAriaTemplate: string;
  removeAction: string;
  removingAction: string;
  removeAriaTemplate: string;
  brandNames: Record<CardBrand, string>;
};

const fillPaymentMethodLabel = (template: string, values: Record<string, string>): string =>
  Object.entries(values).reduce((result, [key, value]) => result.replaceAll(`{${key}}`, value), template);

const getSavedPaymentMethodId = (method: StorefrontSavedPaymentMethodCardData): number | string => (
  method.savedPaymentMethodId ?? method.id ?? `${method.cardBrand ?? "card"}-${method.last4}`
);

/** Saved payment method tile with host-independent responsive styling. */
export const StorefrontSavedPaymentMethodCard = ({
  labels,
  methods,
  selectedMethodId,
  method,
  card,
  brand,
  expiry,
  busy = false,
  actionsDisabled = false,
  showActions = true,
  selected = false,
  onEdit,
  onSaveEdit,
  onMakeDefault,
  onRemove,
  onSelect,
  onDelete,
}: StorefrontSavedPaymentMethodCardProps): React.JSX.Element => {
  const initialMethod = method ?? card ?? {};
  const initialBillingAddress = initialMethod.billingAddress ?? {};
  const initialCardholderName = initialMethod.cardholderName ?? "";
  const initialBillingName = initialBillingAddress.name ?? initialCardholderName;
  const initialNameParts = initialBillingName.trim().split(/\s+/).filter(Boolean);
  const [showCardNumber, setShowCardNumber] = useState(false);
  const [editedMethod, setEditedMethod] = useState<StorefrontSavedPaymentMethodCardData | undefined>();
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editCardholderName, setEditCardholderName] = useState(initialCardholderName);
  const [editCardNumber, setEditCardNumber] = useState(initialMethod.cardNumber ?? "");
  const [editExpiry, setEditExpiry] = useState(expiry ?? (
    initialMethod.expiryMonth && initialMethod.expiryYear
      ? `${String(initialMethod.expiryMonth).padStart(2, "0")}/${String(initialMethod.expiryYear).slice(-2)}`
      : ""
  ));
  const [editCvv, setEditCvv] = useState("");
  const [editBillingAddress, setEditBillingAddress] = useState<BillingAddressInfo>({
    firstName: initialNameParts[0] ?? "",
    lastName: initialNameParts.slice(1).join(" "),
    streetAddress: initialBillingAddress.line1 ?? "",
    streetAddress2: initialBillingAddress.line2 ?? "",
    city: initialBillingAddress.city ?? "",
    state: initialBillingAddress.region ?? "",
    postalCode: initialBillingAddress.postalCode ?? "",
    country: initialBillingAddress.country ?? "United States",
  });
  const item = editedMethod ?? method ?? card ?? {};
  const cardNumberValue = item.cardNumber;
  useEffect(() => setShowCardNumber(false), [cardNumberValue]);

  if (methods) {
    const cards = methods.map((savedMethod) => {
      const methodId = getSavedPaymentMethodId(savedMethod);
      const isSelected = selectedMethodId === undefined
        ? Boolean(savedMethod.isDefault)
        : String(methodId) === String(selectedMethodId);

      return (
        <StorefrontSavedPaymentMethodCard
          key={methodId}
          method={savedMethod}
          labels={labels}
          brand={brand}
          expiry={expiry}
          busy={busy}
          actionsDisabled={actionsDisabled}
          showActions={showActions}
          selected={isSelected}
          onEdit={() => onEdit?.(savedMethod)}
          onSaveEdit={onSaveEdit}
          onMakeDefault={() => onMakeDefault?.(savedMethod)}
          onRemove={() => onRemove?.(savedMethod)}
          onDelete={() => onDelete?.(savedMethod)}
          onSelect={onSelect ? () => onSelect(savedMethod) : undefined}
        />
      );
    });

    return Platform.OS === "web"
      ? <div className="ops-saved-payment-method-grid">{cards}</div>
      : <View style={cardStyles.grid}>{cards}</View>;
  }

  const rawBrand = typeof brand === "string"
    ? brand
    : typeof item.cardBrand === "string"
      ? item.cardBrand
      : "OTHER";
  const brandKey = rawBrand.toUpperCase() as CardBrand;
  const effectiveBrand: CardBrand = CARD_BRAND_LABELS[brandKey] ? brandKey : "OTHER";
  const effectiveExpiry = expiry
    ?? (item.expiryMonth && item.expiryYear
      ? `${String(item.expiryMonth).padStart(2, "0")}/${String(item.expiryYear).slice(-2)}`
      : "—");
  const isDefault = Boolean(item.isDefault);
  const last4 = item.last4 ?? "••••";
  const cardNumber = typeof item.cardNumber === "string" ? item.cardNumber.replace(/\D/g, "") : "";
  const displayedNumber = showCardNumber && cardNumber
    ? formatCardNumber(cardNumber, effectiveBrand)
    : `••••  ••••  ••••  ${last4}`;
  const billingAddress = item.billingAddress ?? {};
  const billingEmail = billingAddress.email?.trim();
  const billingPhoneNumber = billingAddress.phone?.trim();
  const billingPhoneHref = billingPhoneNumber?.replace(/[^+\d]/gu, "");
  const cityRegionPostal = [billingAddress.city, billingAddress.region, billingAddress.postalCode]
    .filter(Boolean)
    .join(", ");
  const billingPhone = billingPhoneNumber
    ? formatOpsPhoneDisplay(billingPhoneNumber, billingAddress.countryCode ?? undefined)
    : undefined;
  const billingFlag = getCountryFlagEmoji(billingAddress.countryCode);
  const hasBillingAddress = Boolean(
    billingAddress.name
    || billingAddress.email
    || billingAddress.company
    || billingAddress.line1
    || billingAddress.line2
    || cityRegionPostal
    || billingAddress.country
    || billingAddress.phone,
  );
  const handleRemove = onRemove ?? onDelete ?? (() => {});
  const editedCardNumber = editCardNumber.replace(/\D/g, "");
  const expiryMatch = editExpiry.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  const canSaveEdit = Boolean(
    editCardholderName.trim()
    && expiryMatch
    && (!editedCardNumber || passesLuhn(editedCardNumber)),
  );

  const openEditModal = (): void => {
    const current = (editedMethod ?? method ?? card ?? {}) as StorefrontSavedPaymentMethodCardData;
    const address = current.billingAddress ?? {};
    const cardholder = current.cardholderName ?? "";
    const billingName = address.name ?? cardholder;
    const nameParts = billingName.trim().split(/\s+/).filter(Boolean);

    setEditCardholderName(cardholder || billingName);
    setEditCardNumber(current.cardNumber ?? "");
    setEditExpiry(expiry ?? (
      current.expiryMonth && current.expiryYear
        ? `${String(current.expiryMonth).padStart(2, "0")}/${String(current.expiryYear).slice(-2)}`
        : ""
    ));
    setEditCvv("");
    setEditBillingAddress({
      firstName: nameParts[0] ?? "",
      lastName: nameParts.slice(1).join(" "),
      streetAddress: address.line1 ?? "",
      streetAddress2: address.line2 ?? "",
      city: address.city ?? "",
      state: address.region ?? "",
      postalCode: address.postalCode ?? "",
      country: address.country ?? "United States",
    });
    onEdit?.(current);
    setEditModalOpen(true);
  };

  const saveEditedMethod = (): void => {
    if (!canSaveEdit || !expiryMatch) return;
    const current = (editedMethod ?? method ?? card ?? {}) as StorefrontSavedPaymentMethodCardData;
    const existingAddress = current.billingAddress ?? {};
    const billingName = [editBillingAddress.firstName, editBillingAddress.lastName]
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" ");
    const countryCodes: Record<string, string> = {
      Australia: "AU",
      Canada: "CA",
      India: "IN",
      "United Kingdom": "GB",
      "United States": "US",
    };
    const updated: StorefrontSavedPaymentMethodCardData = {
      ...current,
      cardholderName: editCardholderName.trim(),
      cardBrand: editedCardNumber ? detectCardBrand(editedCardNumber) : current.cardBrand,
      cardNumber: editedCardNumber || current.cardNumber || undefined,
      last4: editedCardNumber ? editedCardNumber.slice(-4) : current.last4,
      expiryMonth: Number(expiryMatch[1]),
      expiryYear: 2000 + Number(expiryMatch[2]),
      billingAddress: {
        ...existingAddress,
        name: billingName || editCardholderName.trim(),
        line1: editBillingAddress.streetAddress.trim(),
        line2: editBillingAddress.streetAddress2?.trim() || null,
        city: editBillingAddress.city.trim(),
        region: editBillingAddress.state.trim(),
        postalCode: editBillingAddress.postalCode.trim(),
        country: editBillingAddress.country.trim(),
        countryCode: countryCodes[editBillingAddress.country]
          ?? (existingAddress.country === editBillingAddress.country ? existingAddress.countryCode : null),
      },
    };

    setEditedMethod(updated);
    onSaveEdit?.(updated);
    setEditModalOpen(false);
  };

  return (
    <>
    <StorefrontSurface
      className="ops-saved-payment-method-card"
      style={[cardStyles.root, selected && cardStyles.selected]}
      testID={`payment-method-card-${item.savedPaymentMethodId ?? item.id ?? "default"}`}
    >
      <View style={cardStyles.body}>
        <View style={[cardStyles.visual, { backgroundColor: CARD_BRAND_PALETTES[effectiveBrand].surface }]}>
          <View style={[cardStyles.glowTop, { backgroundColor: CARD_BRAND_PALETTES[effectiveBrand].glowTop }]} />
          <View style={[cardStyles.glowBottom, { backgroundColor: CARD_BRAND_PALETTES[effectiveBrand].glowBottom }]} />

          <View style={cardStyles.visualContent}>
            <View style={cardStyles.header}>
              <View style={cardStyles.headerCopy}>
                <Text style={cardStyles.eyebrow}>{labels.savedPaymentCard}</Text>
                <Text style={cardStyles.brandName} numberOfLines={1}>
                  {labels.brandNames[effectiveBrand]}
                </Text>
                {item.nickname && (
                  <Text style={cardStyles.nickname} numberOfLines={1}>{item.nickname}</Text>
                )}
              </View>
              <View style={cardStyles.brandColumn}>
                {onSelect && (
                  <Pressable
                    style={[cardStyles.selectButton, selected && cardStyles.selectButtonSelected]}
                    onPress={() => onSelect(item)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={`Use ${labels.brandNames[effectiveBrand]} ending in ${last4}`}
                  >
                    <Text style={[cardStyles.selectButtonText, selected && cardStyles.selectButtonTextSelected]}>
                      {selected ? "✓" : ""}
                    </Text>
                  </Pressable>
                )}
                <CardBrandLogo brand={effectiveBrand} compact />
                {isDefault && (
                  <View style={cardStyles.defaultBadge}>
                    <Text style={cardStyles.defaultBadgeText}>{labels.defaultBadge}</Text>
                  </View>
                )}
              </View>
            </View>

            <View style={cardStyles.chipRow}>
              <View style={cardStyles.chip} accessibilityElementsHidden>
                <View style={cardStyles.chipLine} />
                <View style={cardStyles.chipLine} />
                <View style={cardStyles.chipLine} />
              </View>
              {cardNumber && (
                <Pressable
                  style={cardStyles.numberToggle}
                  onPress={() => setShowCardNumber((visible) => !visible)}
                  accessibilityRole="button"
                  accessibilityLabel={fillPaymentMethodLabel(labels.cardNumberToggleAriaTemplate, { action: showCardNumber ? labels.hideCardNumber : labels.showCardNumber })}
                  accessibilityState={{ expanded: showCardNumber }}
                >
                  <Text style={cardStyles.numberToggleText}>{showCardNumber ? labels.hideCardNumber : labels.showCardNumber}</Text>
                </Pressable>
              )}
            </View>

            <View style={cardStyles.numberRow}>
              <Text style={cardStyles.number} numberOfLines={1} adjustsFontSizeToFit>
                {displayedNumber}
              </Text>
            </View>

            <View style={cardStyles.detailsRow}>
              <View style={cardStyles.cardholder}>
                <Text style={cardStyles.fieldLabel}>{labels.cardholderLabel}</Text>
                <Text style={cardStyles.fieldValue} numberOfLines={1}>
                  {item.cardholderName || labels.cardholderFallback}
                </Text>
              </View>
              <View style={cardStyles.expiry}>
                <Text style={cardStyles.fieldLabel}>{labels.expiresLabel}</Text>
                <Text style={cardStyles.fieldValue}>{effectiveExpiry}</Text>
              </View>
            </View>
          </View>
        </View>

        {hasBillingAddress && (
          <View style={cardStyles.billingPanel}>
            <View style={cardStyles.billingHeading}>
              <View style={cardStyles.billingIcon}>
                <Text style={cardStyles.billingIconText}>⌖</Text>
              </View>
              <View style={cardStyles.billingTitleGroup}>
                <Text style={cardStyles.billingEyebrow}>{labels.billingAddressLabel}</Text>
                <Text style={cardStyles.billingCountry} numberOfLines={1}>
                  {billingFlag ? `${billingFlag} ` : ""}{billingAddress.country || labels.billingAddressFallback}
                </Text>
              </View>
              {billingAddress.countryCode && (
                <Text style={cardStyles.countryCode}>{billingAddress.countryCode.toUpperCase()}</Text>
              )}
            </View>

            <View style={cardStyles.addressLines}>
              {(billingAddress.name || item.cardholderName) && (
                <Text style={cardStyles.addressPrimary}>
                  {billingAddress.name || item.cardholderName}
                </Text>
              )}
              {billingEmail && (
                Platform.OS === "web" ? (
                  <AppLink
                    className="ops-saved-payment-method-card__contact-link"
                    href={`mailto:${billingEmail}`}
                  >
                    {billingEmail}
                  </AppLink>
                ) : (
                  <Text
                    style={cardStyles.addressEmail}
                    accessibilityRole="link"
                    accessibilityLabel={fillPaymentMethodLabel(labels.emailAriaTemplate, { email: billingEmail })}
                    onPress={() => { void Linking.openURL(`mailto:${billingEmail}`).catch(() => undefined); }}
                  >
                    {billingEmail}
                  </Text>
                )
              )}
              {billingAddress.company && (
                <Text style={cardStyles.addressLine}>{billingAddress.company}</Text>
              )}
              {billingAddress.line1 && (
                <Text style={cardStyles.addressLine}>{billingAddress.line1}</Text>
              )}
              {billingAddress.line2 && (
                <Text style={cardStyles.addressLine}>{billingAddress.line2}</Text>
              )}
              {cityRegionPostal && (
                <Text style={cardStyles.addressLine}>{cityRegionPostal}</Text>
              )}
              {billingPhone?.display && billingPhoneHref && (
                Platform.OS === "web" ? (
                  <AppLink
                    className="ops-saved-payment-method-card__contact-link"
                    href={`tel:${billingPhoneHref}`}
                  >
                    ☎ {billingPhone.flag ? `${billingPhone.flag} ` : ""}{billingPhone.display}
                  </AppLink>
                ) : (
                  <Text
                    style={cardStyles.addressPhone}
                    accessibilityRole="link"
                    accessibilityLabel={fillPaymentMethodLabel(labels.callAriaTemplate, { phone: billingPhone.display })}
                    onPress={() => { void Linking.openURL(`tel:${billingPhoneHref}`).catch(() => undefined); }}
                  >
                    ☎ {billingPhone.flag ? `${billingPhone.flag} ` : ""}{billingPhone.display}
                  </Text>
                )
              )}
            </View>

          </View>
        )}

        {showActions && <View style={cardStyles.actions}>
          <Pressable
            style={[cardStyles.actionButton, cardStyles.editButton]}
            onPress={openEditModal}
            disabled={actionsDisabled}
            accessibilityLabel={fillPaymentMethodLabel(labels.editAriaTemplate, { brand: labels.brandNames[effectiveBrand], last4 })}
          >
            <Text style={cardStyles.editButtonText}>✎ {labels.editAction}</Text>
          </Pressable>

          <Pressable
            style={[cardStyles.actionButton, cardStyles.defaultButton]}
            onPress={onMakeDefault}
            disabled={actionsDisabled || isDefault}
            accessibilityLabel={fillPaymentMethodLabel(isDefault ? labels.defaultStateAriaTemplate : labels.makeDefaultAriaTemplate, { last4 })}
          >
            {busy && !isDefault ? (
              <ActivityIndicator size="small" color="#127c78" />
            ) : (
              <Text style={cardStyles.defaultButtonText}>★ {labels.defaultAction}</Text>
            )}
          </Pressable>

          <Pressable
            style={[cardStyles.actionButton, cardStyles.removeButton]}
            onPress={handleRemove}
            disabled={actionsDisabled}
            accessibilityLabel={fillPaymentMethodLabel(labels.removeAriaTemplate, { last4 })}
          >
            <Text style={cardStyles.removeButtonText}>
              {busy ? labels.removingAction : `⌫ ${labels.removeAction}`}
            </Text>
          </Pressable>
        </View>}
      </View>
    </StorefrontSurface>
    <OpsModal
      open={editModalOpen}
      onClose={() => setEditModalOpen(false)}
      title={labels.editDialogTitle}
      subtitle={labels.editDialogDescription}
      closeButtonLabel={labels.cancelEditAction}
      maxWidth="md"
      fullWidth
      wrapContent
      className={paymentStyles.savedPaymentMethodEditModal}
      classNames={{ content: paymentStyles.savedPaymentMethodEditContent }}
      dataTestId={`payment-method-edit-${item.savedPaymentMethodId ?? item.id ?? "default"}`}
      actions={(
        <>
          <button
            type="button"
            onClick={() => setEditModalOpen(false)}
            className={paymentStyles.savedPaymentMethodEditCancel}
          >
            {labels.cancelEditAction}
          </button>
          <button
            type="button"
            onClick={saveEditedMethod}
            disabled={!canSaveEdit}
            className={paymentStyles.savedPaymentMethodEditSave}
            style={{
              color: "#ffffff",
              WebkitTextFillColor: "#ffffff",
              backgroundColor: canSaveEdit ? "#087d70" : "#94a3a2",
              borderColor: canSaveEdit ? "#087d70" : "#94a3a2",
              fontSize: 14,
            }}
            aria-label={labels.saveEditAction}
            data-test-id={`payment-method-edit-save-${item.savedPaymentMethodId ?? item.id ?? "default"}`}
          >
            <svg
              className={paymentStyles.savedPaymentMethodEditSaveIcon}
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle cx="12" cy="12" r="9" stroke="#ffffff" strokeWidth="2" />
              <path d="m8.5 12.2 2.3 2.3 4.8-5" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span
              className={paymentStyles.savedPaymentMethodEditSaveLabel}
              style={{
                color: "#ffffff",
                WebkitTextFillColor: "#ffffff",
                fontSize: 14,
                lineHeight: "20px",
              }}
            >
              {labels.saveEditAction}
            </span>
          </button>
        </>
      )}
    >
      <StorefrontPaymentAndBilling
        cardholderName={editCardholderName}
        onCardholderNameChange={setEditCardholderName}
        cardNumber={editCardNumber}
        onCardNumberChange={setEditCardNumber}
        expiry={editExpiry}
        onExpiryChange={setEditExpiry}
        cvv={editCvv}
        onCvvChange={setEditCvv}
        saveCard={true}
        onSaveCardChange={() => undefined}
        showSaveCardOption={false}
        sameAsShipping={false}
        onSameAsShippingChange={() => undefined}
        showSameAsShippingOption={false}
        billingAddress={editBillingAddress}
        onBillingAddressChange={setEditBillingAddress}
        showCard={false}
        showSecureBadge
        testId={`payment-method-edit-form-${item.savedPaymentMethodId ?? item.id ?? "default"}`}
      />
    </OpsModal>
    </>
  );
};

const cardStyles = StyleSheet.create({
  grid: {
    width: "100%",
    flexDirection: "column",
    gap: 18,
  },
  root: {
    alignSelf: "stretch",
    width: "100%",
    maxWidth: "100%",
    minWidth: 0,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 26,
    backgroundColor: "#ffffff",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 3,
  },
  selected: {
    borderWidth: 2,
    borderColor: "#087d70",
  },
  body: {
    flexDirection: "column",
    alignItems: "stretch",
    width: "100%",
    minWidth: 0,
    flexGrow: 1,
    padding: 16,
    gap: 12,
  },
  visual: {
    position: "relative",
    minHeight: 226,
    overflow: "hidden",
    padding: 20,
    borderRadius: 20,
    backgroundColor: "#111827",
  },
  glowTop: {
    position: "absolute",
    top: -78,
    right: -44,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  glowBottom: {
    position: "absolute",
    bottom: -104,
    left: -42,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "rgba(99,102,241,0.15)",
  },
  visualContent: {
    zIndex: 1,
    minWidth: 0,
    flex: 1,
    justifyContent: "space-between",
    gap: 17,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
    gap: 5,
  },
  brandColumn: {
    alignItems: "flex-end",
    gap: 5,
  },
  selectButton: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.72)",
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  selectButtonSelected: {
    borderColor: "#ffffff",
    backgroundColor: "#087d70",
  },
  selectButtonText: {
    color: "transparent",
    fontSize: 15,
    fontWeight: "900",
    lineHeight: 18,
  },
  selectButtonTextSelected: {
    color: "#ffffff",
  },
  eyebrow: {
    color: "rgba(255,255,255,0.62)",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  brandName: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "750",
    letterSpacing: 0.2,
  },
  nickname: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 11,
    fontWeight: "600",
  },
  defaultBadge: {
    minWidth: 76,
    minHeight: 26,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: "#fde047",
    borderRadius: 999,
    backgroundColor: "#facc15",
  },
  defaultBadgeText: {
    color: "#422f00",
    fontSize: 11,
    fontWeight: "900",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  chip: {
    width: 42,
    height: 32,
    justifyContent: "space-evenly",
    paddingHorizontal: 7,
    borderWidth: 1,
    borderColor: "rgba(85,51,6,0.28)",
    borderRadius: 7,
    backgroundColor: "#e5bb61",
  },
  chipRow: {
    width: "100%",
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  chipLine: {
    height: 1,
    backgroundColor: "rgba(85,51,6,0.35)",
  },
  number: {
    flex: 1,
    minWidth: 0,
    color: "#ffffff",
    fontSize: 19,
    fontWeight: "700",
    letterSpacing: 1.6,
    fontVariant: ["tabular-nums"],
  },
  numberRow: {
    width: "100%",
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  numberToggle: {
    flexShrink: 0,
    minWidth: 72,
    minHeight: 34,
    justifyContent: "center",
    paddingLeft: 12,
    paddingRight: 12,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#ffffff",
    borderRadius: 10,
    backgroundColor: "transparent",
  },
  numberToggleText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 0.2,
  },
  detailsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 14,
  },
  cardholder: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  expiry: {
    minWidth: 74,
    alignItems: "flex-end",
    gap: 4,
  },
  fieldLabel: {
    color: "rgba(255,255,255,0.62)",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  fieldValue: {
    maxWidth: "100%",
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.4,
  },
  billingPanel: {
    width: "100%",
    minWidth: 0,
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "auto",
    justifyContent: "flex-start",
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    backgroundColor: "#f8fafc",
    gap: 11,
  },
  billingHeading: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  billingIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#e8f3ee",
  },
  billingIconText: {
    color: "#28714e",
    fontSize: 20,
    fontWeight: "700",
  },
  billingTitleGroup: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  billingEyebrow: {
    color: "#64748b",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  billingCountry: {
    color: "#172033",
    fontSize: 13,
    fontWeight: "700",
  },
  countryCode: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#e2e8f0",
    color: "#475569",
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  addressLines: {
    minWidth: 0,
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "auto",
    justifyContent: "flex-start",
    gap: 3,
    paddingLeft: 44,
  },
  addressPrimary: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
    lineHeight: Platform.OS === "web" ? 1.4 : 17,
  },
  addressEmail: {
    color: "#28714e",
    fontSize: 12,
    fontWeight: "600",
    lineHeight: Platform.OS === "web" ? 1.4 : 17,
  },
  addressLine: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "500",
    lineHeight: Platform.OS === "web" ? 1.4 : 17,
  },
  addressPhone: {
    marginTop: 4,
    color: "#28714e",
    fontSize: 12,
    fontWeight: "700",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 8,
    marginTop: 0,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#edf1f5",
  },
  actionButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 6,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderRadius: 12,
  },
  editButton: {
    borderColor: "#cbd5e1",
    backgroundColor: "#f8fafc",
  },
  editButtonText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
  },
  defaultButton: {
    borderColor: "#5eead4",
    backgroundColor: "#e6fffa",
  },
  defaultButtonText: {
    color: "#0f766e",
    fontSize: 12,
    fontWeight: "700",
  },
  removeButton: {
    borderColor: "#fda4af",
    backgroundColor: "#fff1f2",
  },
  removeButtonText: {
    color: "#b91c1c",
    fontSize: 12,
    fontWeight: "700",
  },
});
