import { OpsText } from "../Primitives/typography";
import DOMPurify from "dompurify";
import type React from "react";
import { useState } from "react";
import { Modal, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { ProductStockLocationList, type ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import { StorefrontPressable } from "../Primitives/StorefrontPressable";
import { OpsModal } from "../Dialog/OpsModal";
import { Icon, type IconName } from "../Content/shared";
import { formatOpsCurrency, formatOpsNumber } from "../../utils/formatters";
import { plainText } from "../Content/utils/storefront";

export type ProductSubDetailsRowKind = "catalogPrice" | "variantDiscount" | "finalPrice" | "color" | "country";
export type ProductSubDetailsRow = [label: string, value: string, kind?: ProductSubDetailsRowKind, icon?: IconName];

const getVisibleDetailRows = (items: ProductSubDetailsRow[], combineDiscount = false): ProductSubDetailsRow[] => {
  const hasCatalogPrice = combineDiscount || items.some(([, , kind]) => kind === "catalogPrice");
  return hasCatalogPrice
    ? items.filter(([, , kind]) => kind !== "variantDiscount")
    : items;
};

export interface ProductSubDetailsLocation {
  name: string;
  quantity: number;
  packageQuantity?: number | null;
}

export interface ProductSubDetailsPricing {
  /** Pre-discount catalog price. */
  listPrice?: number | null;
  discount?: number | null;
  isDiscountPercent?: boolean;
  currency: string;
  /** Defaults to the host locale for number and currency formatting only. */
  locale?: string;
  /** Optional override when the final price is calculated elsewhere. */
  finalPrice?: number | null;
}

export interface ProductSubDetailsFlag {
  label: string;
  value?: boolean | string;
  tone?: GridChipTone;
}

export interface ProductSubDetailsComponentData {
  productInformation: ProductSubDetailsRow[];
  specifications: ProductSubDetailsRow[];
  colorValue?: string;
  /** Structured values used to render catalog, discount, and final pricing consistently. */
  pricing?: ProductSubDetailsPricing;
  /** Optional long-form variant description supplied by the catalog. */
  descriptionHtml?: string | null;
  /** Optional internal or merchandising notes for this product variant. */
  notes?: string | null;
  /** Optional rich-text description of any variant modification. */
  modificationHtml?: string | null;
  /** Per-location inventory for variants with distributed stock. */
  pickupLocations?: ProductSubDetailsLocation[];
  warrantyInformation?: string | null;
  returnPolicy?: string | null;
  returnWindowDays?: number;
  /** Operational flags/badges (e.g. Fragile, Requires Shipping, Hazardous, Alcohol) */
  flags?: ProductSubDetailsFlag[];
}

/** All user-facing copy used by variant details and policy dialogs. */
export interface ProductSubDetailsComponentLabels {
  productInformationTitle: string;
  specificationsTitle: string;
  inventoryTitle: string;
  variantDescriptionTitle: string;
  modificationDetailsTitle: string;
  variantNotesTitle: string;
  policiesGroupLabel: string;
  warrantyLabel: string;
  warrantyTitle: string;
  warrantySubtitle: string;
  returnPolicyLabel: string;
  returnPolicyLabelWithDays: string;
  returnPolicyTitle: string;
  returnPolicySubtitle: string;
  returnWindowSubtitle: string;
  returnsUnavailableSubtitle: string;
  openPolicyAriaLabel: string;
  closePolicyAriaLabel: string;
  fallbackPolicyTitle: string;
  descriptionTitle: string;
  variantDiscountAriaLabel: string;
  discountPercentTemplate: string;
  discountAmountTemplate: string;
  countryFlagAriaLabel: string;
  inventoryListLabels: ProductStockLocationListLabels;
  booleanTrueLabel?: string;
  booleanFalseLabel?: string;
}

export interface ProductSubDetailsComponentProps {
  data: ProductSubDetailsComponentData;
  labels: ProductSubDetailsComponentLabels;
  chips?: readonly { label: string; tone?: GridChipTone; color?: string; icon?: React.ReactNode }[];
  warrantyIcon?: React.ReactNode;
  returnPolicyIcon?: React.ReactNode;
  onWarrantyClick?: (warrantyInformation?: string | null) => void;
  onReturnPolicyClick?: (returnPolicy?: string | null, returnWindowDays?: number) => void;
  onPolicyClose?: (policyId: "warranty" | "returns") => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
  testId?: string;
  policyTestId?: string;
}

const nativeStyles = StyleSheet.create({
  root: { minWidth: 0, paddingTop: 0, paddingBottom: 4 },
  columns: { flexDirection: "row", flexWrap: "wrap", gap: 24, paddingTop: 0, paddingBottom: 22 },
  group: { flexGrow: 1, flexShrink: 1, flexBasis: 220, minWidth: 220 },
  groupTitle: { marginBottom: 12, color: "#78847d", fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  row: { minWidth: 0, marginBottom: 10 },
  label: { minWidth: 0, flexShrink: 1, color: "#73807f", fontSize: 12, fontWeight: "700", marginBottom: 2 },
  labelWithIcon: { minWidth: 0, flexDirection: "row", alignItems: "center", gap: 6 },
  detailIcon: { width: 14, height: 14, alignItems: "center", justifyContent: "center" },
  flag: { marginRight: 2, fontSize: 14, lineHeight: 17 },
  valueRow: { width: "100%", minWidth: 0, flexDirection: "row", alignItems: "center", gap: 7 },
  value: { minWidth: 0, flexShrink: 1, color: "#65736b", fontSize: 12, fontWeight: "400" },
  priceValues: { minWidth: 0, flexDirection: "row", alignItems: "baseline", flexWrap: "nowrap", gap: 7 },
  listPrice: { color: "#718176", fontSize: 12, textDecorationLine: "line-through" },
  finalPrice: { minWidth: 0, flexShrink: 1, color: "#14804d", fontSize: 12, fontWeight: "800" },
  discountChip: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1, borderColor: "#be123c", borderRadius: 999, backgroundColor: "transparent" },
  discountChipText: { color: "#be123c", fontSize: 11, fontWeight: "700" },
  swatch: { width: 12, height: 12, flexBasis: 12, borderWidth: 1, borderColor: "rgba(0,0,0,0.1)", borderRadius: 6 },
  policies: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 10, paddingTop: 19, borderTopWidth: 1, borderTopColor: "#e5e9e5" },
  policyButton: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, paddingVertical: 8, borderWidth: 1, borderColor: "#dce5dc", borderRadius: 12, backgroundColor: "#ffffff" },
  policyText: { color: "#354c40", fontSize: 13, fontWeight: "600" },
  policyIcon: { width: 16, height: 16, alignItems: "center", justifyContent: "center" },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 16, backgroundColor: "rgba(15,23,42,0.65)" },
  modal: { width: "100%", maxWidth: 760, maxHeight: "88%", overflow: "hidden", borderRadius: 16, borderWidth: 1, borderColor: "#e2e8f0", backgroundColor: "#fffefc" },
  modalHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 16, paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: "#e2e8f0" },
  modalHeading: { flex: 1, minWidth: 0 },
  modalTitle: { color: "#10253d", fontSize: 20, fontWeight: "700" },
  modalSubtitle: { marginTop: 4, color: "#627285", fontSize: 13 },
  modalClose: { width: 38, height: 38, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: "#f1f5f9" },
  modalCloseText: { color: "#475569", fontSize: 25 },
  modalContent: { padding: 20 },
  flags: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: "#e5e9e5" },
  additional: { gap: 18, paddingTop: 18, borderTopWidth: 1, borderTopColor: "#e5e9e5" },
  additionalSection: { minWidth: 0 },
  additionalTitle: { marginBottom: 8, color: "#78847d", fontSize: 10, fontWeight: "800", letterSpacing: 1.2 },
  additionalText: { color: "#65736b", fontSize: 12, lineHeight: 19 },
});

interface ProductSubDetailsPricingDisplay {
  listPrice?: string;
  finalPrice?: string;
  discountLabel?: string;
  hasDiscount: boolean;
}

const interpolate = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

function getPricingDisplay(
  pricing: ProductSubDetailsPricing | undefined,
  labels: ProductSubDetailsComponentLabels,
): ProductSubDetailsPricingDisplay | undefined {
  if (!pricing) return undefined;
  const locale = pricing.locale ?? "en-US";
  const currency = pricing.currency;
  const listPrice = typeof pricing.listPrice === "number" && Number.isFinite(pricing.listPrice)
    ? Math.max(0, pricing.listPrice)
    : undefined;
  const discount = typeof pricing.discount === "number" && Number.isFinite(pricing.discount)
    ? Math.max(0, pricing.discount)
    : 0;
  const hasDiscount = discount > 0;
  const discountAmount = listPrice == null
    ? 0
    : pricing.isDiscountPercent
      ? (listPrice * Math.min(discount, 100)) / 100
      : Math.min(discount, listPrice);
  const finalPrice = typeof pricing.finalPrice === "number" && Number.isFinite(pricing.finalPrice)
    ? Math.max(0, pricing.finalPrice)
    : listPrice == null
      ? undefined
      : Math.max(0, listPrice - discountAmount);

  return {
    listPrice: listPrice == null ? undefined : formatOpsCurrency(listPrice, { currency, locale }),
    finalPrice: finalPrice == null ? undefined : formatOpsCurrency(finalPrice, { currency, locale }),
    discountLabel: hasDiscount
      ? pricing.isDiscountPercent
        ? interpolate(labels.discountPercentTemplate, {
            discount: formatOpsNumber(discount, locale, { maximumFractionDigits: 2 }),
          })
        : interpolate(labels.discountAmountTemplate, {
            discount: formatOpsCurrency(discount, { currency, locale }),
          })
      : undefined,
    hasDiscount,
  };
}

const nativeIconGlyph: Record<IconName, string> = {
  "arrow-up-right": "↗", barcode: "▥", box: "▣", calendar: "▦", check: "✓",
  "chevron-left": "‹", "chevron-right": "›", clock: "◷", currency: "$", cube: "◇",
  globe: "◎", headset: "◌", mail: "✉", "map-pin": "⌖", package: "▱", palette: "◉",
  percent: "%", phone: "⌕", ruler: "⌗", shirt: "♧", "shield-check": "✓", spark: "✦",
  tag: "◇", trend: "↗", trash: "⌫", user: "◉", weight: "⚖",
};

function DetailIcon({ name, size = 14 }: { name: IconName; size?: number }): React.JSX.Element {
  if (Platform.OS === "web") {
    return (
      <span className="product-details-expanded__detail-icon" aria-hidden="true">
        <Icon name={name} size={size} />
      </span>
    );
  }
  return (
    <Text style={[nativeStyles.detailIcon, { fontSize: size, lineHeight: size + 2 }]} accessibilityElementsHidden>
      {nativeIconGlyph[name]}
    </Text>
  );
}

const countryCodeFor = (country: string): string | undefined => {
  const value = country.trim().toUpperCase().replace(/[.,]/g, "");
  const countryCodes: Record<string, string> = {
    AUSTRALIA: "AU", AUSTRIA: "AT", BANGLADESH: "BD", BELGIUM: "BE", BRAZIL: "BR",
    CANADA: "CA", CHINA: "CN", DENMARK: "DK", FINLAND: "FI", FRANCE: "FR", GERMANY: "DE",
    INDIA: "IN", IRELAND: "IE", ISRAEL: "IL", ITALY: "IT", JAPAN: "JP", MEXICO: "MX",
    NETHERLANDS: "NL", "NEW ZEALAND": "NZ", NORWAY: "NO", PAKISTAN: "PK", PORTUGAL: "PT",
    SINGAPORE: "SG", SPAIN: "ES", SWEDEN: "SE", SWITZERLAND: "CH", "UNITED ARAB EMIRATES": "AE",
    "UNITED KINGDOM": "GB", UK: "GB", "UNITED STATES": "US", USA: "US", US: "US",
  };
  return countryCodes[value] ?? (/^[A-Z]{2}$/.test(value) ? value : undefined);
};

const countryFlagFor = (country: string): string | undefined => {
  const code = countryCodeFor(country);
  if (!code) return undefined;
  return [...code].map((letter) => String.fromCodePoint(127397 + letter.charCodeAt(0))).join("");
};

function CountryFlag({ country, ariaLabel }: { country: string; ariaLabel: string }): React.JSX.Element | null {
  const flag = countryFlagFor(country);
  if (!flag) return null;
  const label = interpolate(ariaLabel, { country });
  return Platform.OS === "web" ? (
    <span className="product-details-expanded__country-flag" role="img" aria-label={label}>{flag}</span>
  ) : (
    <Text style={nativeStyles.flag} accessibilityLabel={label}>{flag}</Text>
  );
}

/** Shared expandable product specifications and policy links. */
export function ProductSubDetailsComponent({
  data,
  labels,
  chips,
  warrantyIcon,
  returnPolicyIcon,
  onWarrantyClick,
  onReturnPolicyClick,
  onPolicyClose,
  onCustomConsoleLog,
  testId = "product-sub-details",
  policyTestId = `${testId}-policy`,
}: ProductSubDetailsComponentProps): React.JSX.Element {
  const emitLog = (event: string, payload: unknown): void => {
    onCustomConsoleLog?.(event, payload);
  };
  const [openPolicyId, setOpenPolicyId] = useState<"warranty" | "returns" | null>(null);
  const colorValue = data.colorValue;
  const warrantyHtml = DOMPurify.sanitize(data.warrantyInformation?.trim() ?? "");
  const returnPolicyHtml = DOMPurify.sanitize(data.returnPolicy?.trim() ?? "");
  const descriptionHtml = DOMPurify.sanitize(data.descriptionHtml?.trim() ?? "");
  const modificationHtml = DOMPurify.sanitize(data.modificationHtml?.trim() ?? "");
  const notes = data.notes?.trim();
  const pricingDisplay = getPricingDisplay(data.pricing, labels);
  const allDetailRows = [...data.productInformation, ...data.specifications];
  const hasCatalogPrice = allDetailRows.some(([, , kind]) => kind === "catalogPrice");
  const variantDiscountValue = allDetailRows
    .find(([, , kind]) => kind === "variantDiscount")?.[1];
  const variantDiscountLabel = pricingDisplay?.discountLabel ?? variantDiscountValue;
  const policies = [
    warrantyHtml
      ? {
          id: "warranty" as const,
          label: labels.warrantyLabel,
          title: labels.warrantyTitle,
          subtitle: labels.warrantySubtitle,
          html: warrantyHtml,
        }
      : undefined,
    returnPolicyHtml
      ? {
          id: "returns" as const,
          label: data.returnWindowDays != null && data.returnWindowDays > 0
            ? interpolate(labels.returnPolicyLabelWithDays, { days: data.returnWindowDays })
            : labels.returnPolicyLabel,
          title: labels.returnPolicyTitle,
          subtitle:
            data.returnWindowDays == null
              ? labels.returnPolicySubtitle
              : data.returnWindowDays > 0
                ? interpolate(labels.returnWindowSubtitle, { days: data.returnWindowDays })
                : labels.returnsUnavailableSubtitle,
          html: returnPolicyHtml,
        }
      : undefined,
  ].filter((policy): policy is NonNullable<typeof policy> => policy != null);
  const selectedPolicy = policies.find((policy) => policy.id === openPolicyId);
  const renderDetailValue = (value: string, kind: ProductSubDetailsRowKind | undefined, group: string): React.ReactNode => {
    if (kind === "variantDiscount") {
      const discountLabel = pricingDisplay?.discountLabel ?? value;
      return (
        <GridChip
          label={discountLabel}
          color="#be123c"
          variant="outlined"
          size="small"
          className="product-details-expanded__discount-chip"
          testId={`${testId}-${group}-variant-discount`}
          title={discountLabel}
          aria-label={interpolate(labels.variantDiscountAriaLabel, { discount: discountLabel })}
        />
      );
    }
    if (kind === "catalogPrice") {
      const priceTitle = pricingDisplay?.hasDiscount && pricingDisplay.listPrice && pricingDisplay.finalPrice
        ? `${pricingDisplay.listPrice} → ${pricingDisplay.finalPrice}`
        : pricingDisplay?.finalPrice ?? value;
      return (
        <>
          <span className="product-details-expanded__spec-value product-details-expanded__price-value" title={priceTitle}>
            {pricingDisplay?.hasDiscount && pricingDisplay.listPrice && (
              <s className="product-details-expanded__list-price">{pricingDisplay.listPrice}</s>
            )}
            <strong className="product-details-expanded__final-price">{pricingDisplay?.finalPrice ?? value}</strong>
          </span>
          {variantDiscountLabel && (
            <GridChip
              label={variantDiscountLabel}
              color="#be123c"
              variant="outlined"
              size="small"
              className="product-details-expanded__discount-chip"
              testId={`${testId}-${group}-variant-discount`}
              title={variantDiscountLabel}
              aria-label={interpolate(labels.variantDiscountAriaLabel, { discount: variantDiscountLabel })}
            />
          )}
        </>
      );
    }
    if (kind === "finalPrice") {
      return (
        <span className="product-details-expanded__spec-value" title={value}>
          <strong className="product-details-expanded__final-price">{value}</strong>
        </span>
      );
    }
    return <span className="product-details-expanded__spec-value" title={value}>{value}</span>;
  };

  if (Platform.OS === "web") {
    return (
      <div className="product-details-expanded" data-test-id={testId}>
        {(Boolean(data.flags?.length) || Boolean(chips?.length)) && (
          <div className="product-details-expanded__flags">
            {chips?.map((chip, chipIndex) => (
              <GridChip
                key={`custom-chip-${chip.label}-${chipIndex}`}
                label={chip.label}
                tone={chip.tone ?? "slate"}
                color={chip.color}
                variant="soft"
                size="small"
              />
            ))}
            {data.flags?.map((flag) => (
              <GridChip
                key={flag.label}
                label={`${flag.label}: ${flag.value === true ? (labels.booleanTrueLabel ?? "Yes") : flag.value === false ? (labels.booleanFalseLabel ?? "No") : String(flag.value ?? "No")}`}
                tone={flag.tone ?? (flag.value ? "green" : "slate")}
                size="small"
              />
            ))}
          </div>
        )}
        <div className="product-details-expanded__spec-grid">
          {data.productInformation.length > 0 && (
            <section aria-label={labels.productInformationTitle}>
              <OpsText kind="subtitle" component="h4" className="product-details-expanded__section-title product-details-expanded__section-title--icon">
                <DetailIcon name="package" />
                <span>{labels.productInformationTitle}</span>
              </OpsText>
              <dl className="product-details-expanded__spec-list">
                {getVisibleDetailRows(data.productInformation, hasCatalogPrice).map(([label, value, kind, icon]) => (
                  <div className="product-details-expanded__spec-row" key={label}>
                    <OpsText kind="overline" component="dt" className="product-details-expanded__spec-label" title={label}>
                      <DetailIcon name={icon ?? "tag"} />
                      <span>{label}</span>
                    </OpsText>
                    <OpsText kind="body" component="dd">
                      {kind === "country" && <CountryFlag country={value} ariaLabel={labels.countryFlagAriaLabel} />}
                      {renderDetailValue(value, kind, "product-information")}
                    </OpsText>
                  </div>
                ))}
              </dl>
            </section>
          )}
          {data.specifications.length > 0 && (
            <section aria-label={labels.specificationsTitle}>
              <OpsText kind="subtitle" component="h4" className="product-details-expanded__section-title product-details-expanded__section-title--icon">
                <DetailIcon name="ruler" />
                <span>{labels.specificationsTitle}</span>
              </OpsText>
              <dl className="product-details-expanded__spec-list">
                {getVisibleDetailRows(data.specifications, hasCatalogPrice).map(([label, value, kind, icon]) => (
                  <div className="product-details-expanded__spec-row" key={label}>
                    <OpsText kind="overline" component="dt" className="product-details-expanded__spec-label" title={label}>
                      <DetailIcon name={icon ?? "tag"} />
                      <span>{label}</span>
                    </OpsText>
                    <OpsText kind="body" component="dd">
                      {kind === "country" && <CountryFlag country={value} ariaLabel={labels.countryFlagAriaLabel} />}
                      {kind === "color" && colorValue && (
                        <svg
                          className="product-details-expanded__color-swatch"
                          viewBox="0 0 12 12"
                          aria-hidden="true"
                        >
                          <circle cx="6" cy="6" r="5.5" fill={colorValue} />
                        </svg>
                      )}
                      {renderDetailValue(value, kind, "specification")}
                    </OpsText>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
        {(descriptionHtml || notes || modificationHtml || (data.pickupLocations?.length ?? 0) > 0) && (
          <div className="product-details-expanded__additional">
            {data.pickupLocations && data.pickupLocations.length > 0 && (
              <section className="product-details-expanded__additional-section" aria-label={labels.inventoryTitle}>
                <ProductStockLocationList
                  title={labels.inventoryTitle}
                  locations={data.pickupLocations.map((location, index) => ({
                    id: `${location.name}-${index}`,
                    name: location.name,
                    quantity: location.quantity,
                    packageQuantity: location.packageQuantity,
                  }))}
                  maxHeight={220}
                  showQuantity
                  labels={labels.inventoryListLabels}
                  testId={`${testId}-inventory-locations`}
                />
              </section>
            )}
            {descriptionHtml && (
              <section className="product-details-expanded__additional-section" aria-label={labels.variantDescriptionTitle}>
                <OpsText kind="subtitle" component="h4" className="product-details-expanded__section-title product-details-expanded__section-title--icon"><DetailIcon name="package" /><span>{labels.variantDescriptionTitle}</span></OpsText>
                <div className="product-details-expanded__rich-html" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
              </section>
            )}
            {modificationHtml && (
              <section className="product-details-expanded__additional-section" aria-label={labels.modificationDetailsTitle}>
                <OpsText kind="subtitle" component="h4" className="product-details-expanded__section-title product-details-expanded__section-title--icon"><DetailIcon name="shield-check" /><span>{labels.modificationDetailsTitle}</span></OpsText>
                <div className="product-details-expanded__rich-html" dangerouslySetInnerHTML={{ __html: modificationHtml }} />
              </section>
            )}
            {notes && (
              <section className="product-details-expanded__additional-section" aria-label={labels.variantNotesTitle}>
                <OpsText kind="subtitle" component="h4" className="product-details-expanded__section-title product-details-expanded__section-title--icon"><DetailIcon name="tag" /><span>{labels.variantNotesTitle}</span></OpsText>
                <OpsText kind="body" component="p" className="product-details-expanded__additional-text">{notes}</OpsText>
              </section>
            )}
          </div>
        )}
        {policies.length > 0 && (
          <div
            className="product-details-expanded__policies"
            data-test-id={policyTestId}
            role="group"
            aria-label={labels.policiesGroupLabel}
          >
            {policies.map((policy) => (
              <GridChip
                key={policy.id}
                kind="label"
                tone={policy.id === "warranty" ? "green" : "amber"}
                variant="soft"
                size="medium"
                className="product-details-expanded__policy-button"
                aria-label={interpolate(labels.openPolicyAriaLabel, { title: policy.title })}
                aria-haspopup="dialog"
                testId={`${policyTestId}-${policy.id}-button`}
                leadingIcon={(
                  <span
                    className="product-details-expanded__policy-icon"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      color: policy.id === "warranty" ? "#28734e" : "#9a681c",
                      background: policy.id === "warranty" ? "#e8f3e9" : "#fbf0d9",
                    }}
                  >
                    {policy.id === "warranty" ? (
                      warrantyIcon ?? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    ) : (
                      returnPolicyIcon ?? <svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>
                    )}
                  </span>
                )}
                style={{ minHeight: 44, padding: "8px 16px", borderRadius: 12 }}
                label={(
                  <>
                    <OpsText kind="inherit" component="span">{policy.label}</OpsText>
                    <OpsText kind="inherit" component="span" className="product-details-expanded__policy-open-icon" aria-hidden="true">↗</OpsText>
                  </>
                )}
                onClick={(event) => {
                  event.stopPropagation();
                  setOpenPolicyId(policy.id);
                  if (policy.id === "warranty") {
                    onWarrantyClick?.(data.warrantyInformation);
                    emitLog("warrantyClick", { warrantyInformation: data.warrantyInformation });
                  } else {
                    onReturnPolicyClick?.(data.returnPolicy, data.returnWindowDays);
                    emitLog("returnPolicyClick", { returnPolicy: data.returnPolicy, returnWindowDays: data.returnWindowDays });
                  }
                }}
              />
            ))}
          </div>
        )}
        <OpsModal
          open={selectedPolicy != null}
          onClose={() => {
            const closingId = openPolicyId;
            setOpenPolicyId(null);
            if (closingId) {
              onPolicyClose?.(closingId);
              emitLog("policyClose", { policyId: closingId });
            }
          }}
          maxWidth="md"
          fullWidth
          wrapContent
          title={selectedPolicy?.title ?? labels.fallbackPolicyTitle}
          subtitle={selectedPolicy?.subtitle}
          closeButtonLabel={interpolate(labels.closePolicyAriaLabel, { title: selectedPolicy?.title ?? labels.fallbackPolicyTitle })}
          dataTestId={`${policyTestId}-dialog`}
        >
          {selectedPolicy && (
            <section data-test-id={`${policyTestId}-content`}>
              <OpsText kind="heading" component="h3">{labels.descriptionTitle}</OpsText>
              <div className="product-details-expanded__rich-html" dangerouslySetInnerHTML={{ __html: selectedPolicy.html }} />
            </section>
          )}
        </OpsModal>
      </div>
    );
  }

  return (
    <View className="product-details-expanded" style={nativeStyles.root} testID={testId}>
      {data.flags && data.flags.length > 0 && (
        <View style={nativeStyles.flags}>
          {data.flags.map((flag) => (
            <GridChip
              key={flag.label}
              label={`${flag.label}: ${flag.value === true ? (labels.booleanTrueLabel ?? "Yes") : flag.value === false ? (labels.booleanFalseLabel ?? "No") : String(flag.value ?? "No")}`}
              tone={flag.tone ?? (flag.value ? "green" : "slate")}
              size="small"
            />
          ))}
        </View>
      )}
      <View className="product-details-expanded__spec-grid" style={nativeStyles.columns}>
        <NativeDetailGroup title={labels.productInformationTitle} items={data.productInformation} pricingDisplay={pricingDisplay} variantDiscountLabel={variantDiscountLabel} hasCatalogPrice={hasCatalogPrice} labels={labels} />
        <NativeDetailGroup title={labels.specificationsTitle} items={data.specifications} colorValue={colorValue} pricingDisplay={pricingDisplay} variantDiscountLabel={variantDiscountLabel} hasCatalogPrice={hasCatalogPrice} labels={labels} />
      </View>
      {(descriptionHtml || notes || modificationHtml || (data.pickupLocations?.length ?? 0) > 0) && (
        <View style={nativeStyles.additional}>
          {data.pickupLocations && data.pickupLocations.length > 0 && (
            <View style={nativeStyles.additionalSection}>
              <ProductStockLocationList
                title={labels.inventoryTitle}
                locations={data.pickupLocations.map((location, index) => ({
                  id: `${location.name}-${index}`,
                  name: location.name,
                  quantity: location.quantity,
                  packageQuantity: location.packageQuantity,
                }))}
                maxHeight={220}
                showQuantity
                labels={labels.inventoryListLabels}
                testId={`${testId}-inventory-locations`}
              />
            </View>
          )}
          {descriptionHtml && (
            <View style={nativeStyles.additionalSection}>
              <View style={nativeStyles.labelWithIcon}><DetailIcon name="package" /><Text style={nativeStyles.additionalTitle}>{labels.variantDescriptionTitle.toUpperCase()}</Text></View>
              <Text style={nativeStyles.additionalText}>{plainText(descriptionHtml)}</Text>
            </View>
          )}
          {modificationHtml && (
            <View style={nativeStyles.additionalSection}>
              <View style={nativeStyles.labelWithIcon}><DetailIcon name="shield-check" /><Text style={nativeStyles.additionalTitle}>{labels.modificationDetailsTitle.toUpperCase()}</Text></View>
              <Text style={nativeStyles.additionalText}>{plainText(modificationHtml)}</Text>
            </View>
          )}
          {notes && (
            <View style={nativeStyles.additionalSection}>
              <View style={nativeStyles.labelWithIcon}><DetailIcon name="tag" /><Text style={nativeStyles.additionalTitle}>{labels.variantNotesTitle.toUpperCase()}</Text></View>
              <Text style={nativeStyles.additionalText}>{notes}</Text>
            </View>
          )}
        </View>
      )}
      {policies.length > 0 && (
        <View className="product-details-expanded__policies" style={nativeStyles.policies}>
          {policies.map((policy) => (
            <StorefrontPressable
              key={policy.id}
              className="product-details-expanded__policy-button"
              style={nativeStyles.policyButton}
              onPress={() => setOpenPolicyId(policy.id)}
              accessibilityRole="button"
              accessibilityLabel={interpolate(labels.openPolicyAriaLabel, { title: policy.title })}
              testID={`${policyTestId}-${policy.id}-button`}
            >
              <View style={nativeStyles.policyIcon}>
                <Text style={{ color: policy.id === "warranty" ? "#28734e" : "#9a681c" }}>
                  {policy.id === "warranty" ? "◇" : "↶"}
                </Text>
              </View>
              <Text style={nativeStyles.policyText}>{policy.label}</Text>
              <Text style={{ color: "#7b8a7e", fontSize: 12 }}>↗</Text>
            </StorefrontPressable>
          ))}
        </View>
      )}
      <Modal
        visible={selectedPolicy != null}
        transparent
        animationType="fade"
        onRequestClose={() => setOpenPolicyId(null)}
      >
        <View style={nativeStyles.overlay}>
          <View style={nativeStyles.modal}>
            <View style={nativeStyles.modalHeader}>
              <View style={nativeStyles.modalHeading}>
                <Text style={nativeStyles.modalTitle}>{selectedPolicy?.title}</Text>
                <Text style={nativeStyles.modalSubtitle}>{selectedPolicy?.subtitle}</Text>
              </View>
              <StorefrontPressable
                style={nativeStyles.modalClose}
                onPress={() => setOpenPolicyId(null)}
                accessibilityRole="button"
                accessibilityLabel={interpolate(labels.closePolicyAriaLabel, { title: selectedPolicy?.title ?? labels.fallbackPolicyTitle })}
              >
                <Text style={nativeStyles.modalCloseText}>×</Text>
              </StorefrontPressable>
            </View>
            <ScrollView style={{ maxHeight: "65%" }} contentContainerStyle={nativeStyles.modalContent}>
              {selectedPolicy && <Text style={nativeStyles.additionalText}>{plainText(selectedPolicy.html)}</Text>}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function NativeDetailGroup({
  title,
  items,
  colorValue,
  pricingDisplay,
  variantDiscountLabel,
  hasCatalogPrice,
  labels,
}: {
  title: string;
  items: ProductSubDetailsRow[];
  colorValue?: string;
  pricingDisplay?: ProductSubDetailsPricingDisplay;
  variantDiscountLabel?: string;
  hasCatalogPrice: boolean;
  labels: ProductSubDetailsComponentLabels;
}): React.JSX.Element | null {
  if (!items.length) return null;
  return (
    <View style={nativeStyles.group}>
      <View style={nativeStyles.labelWithIcon}>
        <DetailIcon name={title === labels.productInformationTitle ? "package" : "ruler"} />
        <Text style={nativeStyles.groupTitle}>{title.toUpperCase()}</Text>
      </View>
      {getVisibleDetailRows(items, hasCatalogPrice).map(([label, value, kind, icon]) => (
        <View key={label} style={nativeStyles.row}>
          <View style={nativeStyles.labelWithIcon}>
            <DetailIcon name={icon ?? "tag"} />
            <Text style={nativeStyles.label} numberOfLines={1} ellipsizeMode="tail">{label}</Text>
          </View>
          <View style={nativeStyles.valueRow}>
            {kind === "country" && <CountryFlag country={value} ariaLabel={labels.countryFlagAriaLabel} />}
            {kind === "color" && colorValue && (
              <View style={[nativeStyles.swatch, { backgroundColor: colorValue }]} />
            )}
            {kind === "variantDiscount" ? (
              <View style={nativeStyles.discountChip} accessibilityLabel={interpolate(labels.variantDiscountAriaLabel, { discount: pricingDisplay?.discountLabel ?? value })}>
                <Text style={nativeStyles.discountChipText} numberOfLines={1} ellipsizeMode="tail">
                  {pricingDisplay?.discountLabel ?? value}
                </Text>
              </View>
            ) : kind === "catalogPrice" ? (
              <View style={nativeStyles.priceValues}>
                {pricingDisplay?.hasDiscount && pricingDisplay.listPrice && (
                  <Text style={nativeStyles.listPrice} numberOfLines={1} ellipsizeMode="tail">
                    {pricingDisplay.listPrice}
                  </Text>
                )}
                <Text style={nativeStyles.finalPrice} numberOfLines={1} ellipsizeMode="tail">
                  {pricingDisplay?.finalPrice ?? value}
                </Text>
                {variantDiscountLabel && (
                  <View style={nativeStyles.discountChip} accessibilityLabel={interpolate(labels.variantDiscountAriaLabel, { discount: variantDiscountLabel })}>
                    <Text style={nativeStyles.discountChipText} numberOfLines={1} ellipsizeMode="tail">
                      {variantDiscountLabel}
                    </Text>
                  </View>
                )}
              </View>
            ) : kind === "finalPrice" ? (
              <Text style={nativeStyles.finalPrice} numberOfLines={1} ellipsizeMode="tail">{value}</Text>
            ) : (
              <Text style={nativeStyles.value} numberOfLines={1} ellipsizeMode="tail">{value}</Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

export default ProductSubDetailsComponent;
