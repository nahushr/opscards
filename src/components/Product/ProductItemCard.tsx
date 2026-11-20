import { OpsText } from "../Primitives/typography";
import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { OpsPressable, TextFieldInput } from "../Primitives/inputs";
import { CurrencyNumberInput, type CurrencyNumberInputProps } from "../Primitives";
import { ProductSubDetailsComponent } from "./ProductSubDetailsComponent";
import type { RegionFormat } from "../../types";
import { formatOpsCurrency, formatOpsDateTime, formatOpsNumber, formatOpsProductCondition } from "../../utils/formatters";
import { CardFrame, Icon } from "../Content/shared";
import { ProductImageGallery } from "./ProductImageGallery";
import { GridChip } from "../Grid/GridChip";

type ProductItemCurrencyOptions = CurrencyNumberInputProps["currencyOptions"];

export interface PurchaseOrderLineItemProduct extends RegionFormat {
  brand?: string;
  title?: string;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  certificate?: string;
  hsCode?: string;
  condition?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  color?: string;
  colorLabel?: string;
  model?: string;
  upc?: string;
  countryOfManufacture?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  warrantyInformation?: string;
  returnPolicy?: string;
  returnPolicies?: Array<{ returnPolicy?: string }>;
  returnWindowDays?: number;
  totalAvailableStock?: number | null;
  availableQuantity?: number | null;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductItemCurrencyOptions;
  images?: Array<{ url: string; label?: string }>;
  variants?: Array<PurchaseOrderLineItemVariant & { productVariantId: number }>;
}

export interface PurchaseOrderLineItemPickupLocation {
  pickupLocation?: {
    pickupLocationId?: number;
    addressNickName?: string;
  };
  availableStock?: number;
  packageQuantity?: number | null;
}

export interface PurchaseOrderLineItemVariant {
  productVariantId?: number;
  descriptionHtml?: string;
  notes?: string;
  modificationHtml?: string;
  sku?: string;
  certificate?: string;
  hsCode?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  condition?: string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  color?: string;
  model?: string;
  upc?: string;
  countryOfManufacture?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  sizeLabel?: string;
  colorLabel?: string;
  availableQuantity?: number;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  images?: Record<string, string>;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: PurchaseOrderLineItemPickupLocation[];
}

export interface PurchaseOrderLineItemData extends RegionFormat {
  productId: number;
  productVariantId?: number;
  brand?: string;
  title?: string;
  productTitle?: string;
  sku?: string;
  variantLabel?: string;
  mainImageUrl?: string;
  productImageUrl?: string;
  quantity: number;
  pricePerUnit: number;
  currency?: string;
  /** Country used for the editable price field's flag when it differs from the currency default. */
  currencyCountryCode?: string;
  /** Optional PolyForm currency metadata for app-specific code, symbol, or flag choices. */
  currencyOptions?: ProductItemCurrencyOptions;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  totalAvailableStock?: number | null;
  images?: Array<{ url: string; label?: string }>;
  product?: PurchaseOrderLineItemProduct;
  variant?: PurchaseOrderLineItemVariant;
}

export interface ProductItemCardProps {
  item: PurchaseOrderLineItemData;
  isExpanded?: boolean;
  isView?: boolean;
  disabled?: boolean;
  onToggleExpand?: () => void;
  onRemove?: () => void;
  onQuantityChange?: (quantity: number) => void;
  onUpdateProduct?: (
    productId: number,
    productVariantId: number | undefined,
    quantity: number,
    pricePerUnit: number,
  ) => void;
  taxAmount?: number;
  taxRatePercent?: number;
  taxPending?: boolean;
  taxMessage?: string;
  imageGalleryTrigger?: ReactNode;
}

export const roundPurchaseOrderAmount = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

const getCountryFlag = (countryCode?: string): string | undefined => {
  const normalizedCode = countryCode?.trim().toUpperCase();
  if (!normalizedCode || !/^[A-Z]{2}$/.test(normalizedCode)) return undefined;
  return normalizedCode
    .split("")
    .map((character) => String.fromCodePoint(127397 + (character.codePointAt(0) ?? 0)))
    .join("");
};

const getCurrencySymbol = (currency: string, locale: string): string => {
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency })
      .formatToParts(0)
      .find((part) => part.type === "currency")?.value ?? currency;
  } catch {
    return currency;
  }
};

export const getPurchaseOrderLineAmounts = (item: {
  pricePerUnit: number;
  quantity: number;
  discount?: number;
  isDiscountPercent?: boolean;
  variant?: { price?: number };
}) => {
  const discount = Math.max(0, item.discount ?? 0);
  const cataloguePrice = item.variant?.price;
  const fallbackPrice =
    discount <= 0
      ? item.pricePerUnit
      : item.isDiscountPercent && discount < 100
        ? item.pricePerUnit / (1 - discount / 100)
        : item.isDiscountPercent
          ? item.pricePerUnit
          : item.pricePerUnit + discount;
  const originalUnitPrice = roundPurchaseOrderAmount(
    Math.max(item.pricePerUnit, cataloguePrice ?? fallbackPrice),
  );
  const unitDiscount = roundPurchaseOrderAmount(
    Math.max(0, originalUnitPrice - item.pricePerUnit),
  );
  const grossSubtotal = roundPurchaseOrderAmount(
    originalUnitPrice * item.quantity,
  );
  const netSubtotal = roundPurchaseOrderAmount(
    item.pricePerUnit * item.quantity,
  );
  return {
    originalUnitPrice,
    unitDiscount,
    grossSubtotal,
    netSubtotal,
    discountTotal: roundPurchaseOrderAmount(grossSubtotal - netSubtotal),
  };
};

const getLocale = (): string =>
  typeof navigator === "undefined" ? "en-US" : navigator.language;

const displayValue = (value: unknown): string | undefined => {
  if (value === null || value === undefined || value === "") return undefined;
  return String(value);
};

const formatVariantDate = (value?: string, timeZone?: string): string | undefined => {
  if (!value) return undefined;
  if (Number.isNaN(new Date(value).getTime())) return value;
  const includesTime = /T\d{2}:\d{2}/.test(value);
  const formatted = formatOpsDateTime(
    value,
    "en-US",
    includesTime ? timeZone : "UTC",
    includesTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" },
  );
  return includesTime && timeZone ? `${formatted} · ${timeZone}` : formatted;
};

export const ProductItemCard = ({
  item,
  isExpanded = false,
  isView = false,
  disabled = false,
  onToggleExpand,
  onRemove,
  onQuantityChange,
  onUpdateProduct,
  taxAmount,
  taxRatePercent,
  taxPending = false,
  taxMessage,
  imageGalleryTrigger,
}: ProductItemCardProps): JSX.Element => {
  const currency = item.currency ?? item.product?.currency ?? "USD";
  const locale = item.locale ?? item.product?.locale ?? getLocale();
  const currencyCountryCode =
    item.currencyCountryCode ?? item.product?.currencyCountryCode;
  const suppliedCurrencyOptions =
    item.currencyOptions ?? item.product?.currencyOptions;
  const customCurrencyFlag = getCountryFlag(currencyCountryCode);
  const selectedCurrencyOption = suppliedCurrencyOptions?.find(
    (option) => option.value === currency,
  );
  const currencyOptions = customCurrencyFlag
    ? [
        {
          value: currency,
          label: selectedCurrencyOption?.label ?? currency,
          code: selectedCurrencyOption?.code ?? currency,
          symbol: selectedCurrencyOption?.symbol ?? getCurrencySymbol(currency, locale),
          name: selectedCurrencyOption?.name ?? currency,
          flag: customCurrencyFlag,
        },
        ...(suppliedCurrencyOptions ?? []).filter((option) => option.value !== currency),
      ]
    : suppliedCurrencyOptions;
  const totalAvailableStock =
    item.variant?.availableQuantity ??
    item.totalAvailableStock ??
    item.product?.totalAvailableStock ??
    null;
  const [priceDraft, setPriceDraft] = useState(String(item.pricePerUnit));
  const [quantityInput, setQuantityInput] = useState(String(item.quantity));
  const isEditingPrice = useRef(false);

  useEffect(() => {
    if (!isEditingPrice.current) {
      setPriceDraft(String(item.pricePerUnit));
    }
  }, [item.pricePerUnit]);

  useEffect(() => {
    setQuantityInput(String(item.quantity));
  }, [item.quantity]);

  const parsePriceDraft = (value: string): number | null => {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized) return null;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : null;
  };

  const parseQuantityInput = (value: string): number => {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized) return 0;
    const parsed = Number.parseInt(normalized, 10);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  };

  const effectiveUnitPrice = parsePriceDraft(priceDraft) ?? item.pricePerUnit;
  const rawQuantity = parseQuantityInput(quantityInput);
  const effectiveQuantity = quantityInput.trim() === "" ? 0 : rawQuantity;

  const { originalUnitPrice, unitDiscount, grossSubtotal, netSubtotal, discountTotal } =
    getPurchaseOrderLineAmounts({
      ...item,
      pricePerUnit: effectiveUnitPrice,
      quantity: effectiveQuantity,
    });

  const selectedVariant =
    item.variant ??
    item.product?.variants?.find(
      (candidate) => candidate.productVariantId === item.productVariantId,
    );
  const colorValue = displayValue(selectedVariant?.color ?? item.product?.color);
  const colorLabel = selectedVariant?.colorLabel ?? item.product?.colorLabel;
  const sizeLabel = selectedVariant?.sizeLabel?.trim();
  const variant = [sizeLabel, colorLabel].filter(Boolean).join(" / ") ||
    (selectedVariant?.sizeLabel ?? item.variantLabel);
  const productAvailableFrom = selectedVariant?.itemAvailableFrom ?? item.product?.itemAvailableFrom;
  const productAvailabilityTimezone = selectedVariant?.itemAvailableFromTimezone ?? item.product?.itemAvailableFromTimezone;
  const modifiedValue = selectedVariant?.itemModified ?? item.product?.itemModified;
  const alcoholValue = selectedVariant?.isAlcohol ?? item.product?.isAlcohol;
  const hazardousValue = selectedVariant?.isHazardous ?? item.product?.isHazardous;
  const catalogCurrency = selectedVariant?.currency ?? item.product?.currency ?? currency;
  const catalogPrice = selectedVariant?.price;
  const catalogDiscount = selectedVariant?.discount;
  const catalogDiscountLabel = catalogDiscount == null || catalogDiscount <= 0
    ? undefined
    : selectedVariant?.isDiscountPercent
      ? `${formatOpsNumber(catalogDiscount, locale, { maximumFractionDigits: 2 })}% off`
      : `${formatOpsCurrency(catalogDiscount, { currency: catalogCurrency, locale })} off`;
  const locationNameById = new Map<number | undefined, string | undefined>(
    (item.product?.pickupLocations ?? []).map((location): [number | undefined, string | undefined] => [
      location.pickupLocation?.pickupLocationId,
      location.pickupLocation?.addressNickName,
    ]),
  );
  const variantPickupLocations = selectedVariant?.pickupLocations;
  const variantLocationQuantities = selectedVariant?.pickupLocationQuantities ?? item.product?.pickupLocationQuantities;
  const pickupLocations = variantPickupLocations?.length
    ? variantPickupLocations
        .filter((location) => location.availableStock != null)
        .map((location, index) => ({
          name: location.pickupLocation?.addressNickName?.trim() || `Pickup location ${index + 1}`,
          quantity: Number(location.availableStock),
          packageQuantity: location.packageQuantity,
        }))
    : variantLocationQuantities && Object.keys(variantLocationQuantities).length > 0
      ? Object.entries(variantLocationQuantities).map(([id, quantity]) => ({
          name: locationNameById.get(Number(id))?.trim() || `Pickup location ${id}`,
          quantity: Number(quantity),
        }))
      : (item.product?.pickupLocations ?? [])
          .filter((location) => location.availableStock != null)
          .map((location, index) => ({
            name: location.pickupLocation?.addressNickName?.trim() || `Pickup location ${index + 1}`,
            quantity: Number(location.availableStock),
            packageQuantity: location.packageQuantity,
          }));
  const productInformation = [
    ["Variant ID", displayValue(selectedVariant?.productVariantId ?? item.productVariantId)],
    ["Variant", displayValue(variant)],
    ["SKU", displayValue(selectedVariant?.sku ?? item.sku)],
    ["Catalog price", catalogPrice == null ? undefined : formatOpsCurrency(catalogPrice, { currency: catalogCurrency, locale })],
    ["Variant discount", catalogDiscountLabel],
    ["Certificate", displayValue(selectedVariant?.certificate ?? item.product?.certificate)],
    ["HS code", displayValue(selectedVariant?.hsCode ?? item.product?.hsCode)],
    [
      "Country",
      displayValue(
        selectedVariant?.countryOfManufacture ?? item.product?.countryOfManufacture,
      ),
    ],
    ["Condition", formatOpsProductCondition(selectedVariant?.condition ?? item.product?.condition)],
    ["Date of manufacture", formatVariantDate(selectedVariant?.dateOfManufacture ?? item.product?.dateOfManufacture)],
    ["Expiry date", formatVariantDate(selectedVariant?.expiryDate ?? item.product?.expiryDate)],
    ["Available from", formatVariantDate(productAvailableFrom, productAvailabilityTimezone)],
    [
      "Available quantity",
      displayValue(selectedVariant?.availableQuantity ?? item.product?.availableQuantity ?? item.product?.totalAvailableStock),
    ],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const dimensions = [
    selectedVariant?.length ?? item.product?.length,
    selectedVariant?.breadth ?? item.product?.breadth,
    selectedVariant?.height ?? item.product?.height,
  ];
  const dimensionsLabel = dimensions.every((value) => value != null)
    ? `${dimensions[0]} × ${dimensions[1]} × ${dimensions[2]} cm`
    : undefined;
  const weightValue = selectedVariant?.weightKgs ?? item.product?.weightKgs;
  const weightLabel = displayValue(weightValue) ? `${weightValue} kg` : undefined;
  const specifications = [
    ["Dimensions", dimensionsLabel],
    ["Weight", weightLabel],
    ["Color value", colorValue],
    [
      "Model / UPC",
      [selectedVariant?.model ?? item.product?.model, selectedVariant?.upc ?? item.product?.upc]
        .map(displayValue)
        .filter((value): value is string => Boolean(value))
        .join(" / ") || undefined,
    ],
    ["Modified", modifiedValue == null ? undefined : modifiedValue ? "Yes" : "No"],
    ["Alcohol", alcoholValue == null ? undefined : alcoholValue ? "Yes" : "No"],
    ["Hazardous material", hazardousValue == null ? undefined : hazardousValue ? "Yes" : "No"],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const returnPolicy =
    item.product?.returnPolicy ??
    item.product?.returnPolicies?.[item.product.returnPolicies.length - 1]?.returnPolicy ??
    "";
  const policyTestId = `purchase-order-product-policy-${item.productId}-${item.productVariantId ?? "legacy"}`;
  const testId = `purchase-order-line-item-${item.productId}-${item.productVariantId ?? "product"}`;
  const productTitle = item.productTitle ?? item.title ?? item.product?.title ?? `Product #${item.productId}`;
  const brand = item.product?.brand || item.brand;
  const canEdit = !isView && !disabled && Boolean(onUpdateProduct || onQuantityChange);
  const maxQuantity =
    totalAvailableStock != null && totalAvailableStock >= 1
      ? totalAvailableStock
      : null;

  const images = item.images?.length
    ? item.images.map((img) => ({ src: img.url, alt: img.label }))
    : item.product?.images?.map((img) => ({ src: img.url, alt: img.label })) ??
      (item.mainImageUrl || item.productImageUrl
        ? [{ src: (item.mainImageUrl ?? item.productImageUrl)!, alt: item.title ?? "Product" }]
        : []);
  const currencyFormatOptions = {
    currency,
    locale,
    currencyDisplay: item.currencyDisplay ?? item.product?.currencyDisplay,
    amountInMinorUnits: item.amountInMinorUnits,
    minorUnits: item.minorUnits,
  };
  const itemDiscountPercent =
    originalUnitPrice > 0 && unitDiscount > 0
      ? Math.round((unitDiscount / originalUnitPrice) * 100)
      : undefined;
  const discountChipLabel =
    itemDiscountPercent != null && itemDiscountPercent > 0
      ? `${itemDiscountPercent}% off`
      : unitDiscount > 0
        ? `${formatOpsCurrency(unitDiscount, currencyFormatOptions)} off`
        : undefined;
  const effectiveTax = taxRatePercent != null
    ? roundPurchaseOrderAmount(netSubtotal * (taxRatePercent / 100))
    : taxAmount != null
      ? Math.max(0, taxAmount)
      : 0;
  const lineTotal = roundPurchaseOrderAmount(netSubtotal + effectiveTax);
  const availabilityLabel = totalAvailableStock == null
    ? "Stock unavailable"
    : totalAvailableStock > 0
      ? "In stock"
      : "Out of stock";

  const commitPriceChange = (value: number | null): void => {
    isEditingPrice.current = false;
    const nextPrice = value ?? item.pricePerUnit;
    setPriceDraft(String(nextPrice));
    onUpdateProduct?.(
      item.productId,
      item.productVariantId,
      effectiveQuantity > 0 ? effectiveQuantity : item.quantity,
      nextPrice,
    );
  };

  const handlePriceBlur = (): void => {
    commitPriceChange(parsePriceDraft(priceDraft));
  };

  const handlePriceKeyDown = (
    event: React.KeyboardEvent<HTMLInputElement>,
  ): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitPriceChange(parsePriceDraft(priceDraft));
      event.currentTarget.blur();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      isEditingPrice.current = false;
      setPriceDraft(String(item.pricePerUnit));
      event.currentTarget.blur();
    }
  };

  const handlePriceChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    isEditingPrice.current = true;
    setPriceDraft(event.target.value);
  };

  const handleQuantityChange = (nextQuantity: number): void => {
    const constrainedQuantity = Math.max(
      1,
      maxQuantity ? Math.min(nextQuantity, maxQuantity) : nextQuantity,
    );
    onUpdateProduct?.(
      item.productId,
      item.productVariantId,
      constrainedQuantity,
      effectiveUnitPrice,
    );
    onQuantityChange?.(constrainedQuantity);
  };

  const handleQuantityInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    const raw = event.target.value;
    if (raw === "" || /^[0-9,]+$/.test(raw)) {
      setQuantityInput(raw);
      const parsed = Number.parseInt(raw.replace(/,/g, ""), 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        const nextQuantity = Math.min(
          maxQuantity ?? Number.POSITIVE_INFINITY,
          parsed,
        );
        onUpdateProduct?.(
          item.productId,
          item.productVariantId,
          nextQuantity,
          effectiveUnitPrice,
        );
        onQuantityChange?.(nextQuantity);
      }
    }
  };

  const commitQuantity = (): void => {
    const parsed = Number.parseInt(quantityInput.replace(/,/g, ""), 10);
    const nextQuantity = Math.min(
      maxQuantity ?? Number.POSITIVE_INFINITY,
      Math.max(1, Number.isFinite(parsed) ? parsed : 1),
    );
    setQuantityInput(String(nextQuantity));
    handleQuantityChange(nextQuantity);
  };

  const stepQuantity = (delta: number): void => {
    const current = effectiveQuantity > 0 ? effectiveQuantity : item.quantity;
    const nextQuantity = Math.min(
      maxQuantity ?? Number.POSITIVE_INFINITY,
      Math.max(1, current + delta),
    );
    setQuantityInput(String(nextQuantity));
    handleQuantityChange(nextQuantity);
  };

  return (
    <div className="product-item-card" data-test-id={testId}>
      <CardFrame
        data={item}
        variant="order-line"
        ariaLabel={`${productTitle}, quantity ${item.quantity}`}
      >
        <div className="ops-line-item__top">
          <div className="ops-line-item__media">
            {imageGalleryTrigger ?? (
              <ProductImageGallery
                images={images}
                title={productTitle}
                variantLabel={variant}
                testId={`line-item-${item.productVariantId ?? item.productId}`}
              />
            )}
          </div>
          <div className="ops-line-item__identity">
            {Boolean(brand) && (
              <OpsText kind="body" component="p" className="ops-line-item__brand">
                {brand}
              </OpsText>
            )}
            <OpsText kind="heading" component="h3">{productTitle}</OpsText>
            {(sizeLabel || colorLabel) ? (
              <div className="ops-line-item__variant">
                {sizeLabel && <OpsText kind="inherit" component="span">{sizeLabel}</OpsText>}
                {sizeLabel && colorLabel && (
                  <span className="ops-line-item__variant-separator" aria-hidden="true">
                    {" · "}
                  </span>
                )}
                {colorLabel && (
                  <span className="ops-line-item__variant-color">
                    {(selectedVariant?.color ?? item.product?.color) && (
                      <span
                        className="ops-line-item__variant-dot"
                        style={{ backgroundColor: selectedVariant?.color ?? item.product?.color }}
                        aria-hidden="true"
                      />
                    )}
                    <OpsText kind="inherit" component="span">{colorLabel}</OpsText>
                  </span>
                )}
              </div>
            ) : variant ? (
              <div className="ops-line-item__variant">
                <OpsText kind="inherit" component="span">{variant.replace(/^size(?:\/variant)?\s*:\s*/i, "")}</OpsText>
              </div>
            ) : null}
            <div className="ops-line-item__prices" aria-label="Product price">
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className="ops-line-item__current-price">
                {formatOpsCurrency(effectiveUnitPrice, currencyFormatOptions)}
              </OpsText>
              {unitDiscount > 0 && (
                <del className="ops-line-item__original-price">
                  {formatOpsCurrency(originalUnitPrice, currencyFormatOptions)}
                </del>
              )}
            </div>
            <div className="ops-line-item__stock-row">
              <span
                className={`ops-line-item__stock-badge${
                  /out|unavailable|0\b/i.test(availabilityLabel) ? " is-out-of-stock" : ""
                }`}
              >
                {availabilityLabel}
              </span>
            </div>
          </div>
          {!isView && onRemove && (
            <div className="ops-line-item__actions">
              <OpsPressable
                type="button"
                className="ops-line-item__remove"
                data-test-id={`${testId}-remove`}
                disabled={disabled}
                onClick={onRemove}
                aria-label="Remove item"
              >
                <span className="ops-line-item__remove-icon"><Icon name="trash" size={25} /></span>
                <OpsText kind="inherit" component="span">Remove</OpsText>
              </OpsPressable>
            </div>
          )}
        </div>

        <div className="ops-line-item__rule" />

        <div className="ops-line-item__pricing">
          <div className="ops-line-item__field">
            <OpsText kind="inherit" component="span" className="ops-line-item__field-label">Quantity</OpsText>
            {canEdit ? (
              <div className="ops-line-item__quantity-stepper">
                <OpsPressable
                  type="button"
                  aria-label={`Decrease ${productTitle} quantity`}
                  disabled={effectiveQuantity <= 1}
                  onClick={() => stepQuantity(-1)}
                >−</OpsPressable>
                <TextFieldInput
                  className="ops-line-item__quantity-input"
                  type="number"
                  fullWidth={false}
                  value={quantityInput}
                  inputProps={{
                    "data-test-id": `${testId}-qty`,
                    "aria-label": `${productTitle} quantity`,
                    min: 1,
                    max: maxQuantity ?? undefined,
                  }}
                  onChange={handleQuantityInputChange}
                  onBlur={commitQuantity}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      commitQuantity();
                      event.currentTarget.blur();
                    }
                  }}
                />
                <OpsPressable
                  type="button"
                  aria-label={`Increase ${productTitle} quantity`}
                  disabled={maxQuantity != null && effectiveQuantity >= maxQuantity}
                  onClick={() => stepQuantity(1)}
                >+</OpsPressable>
              </div>
            ) : (
              <div className="ops-line-item__value-box">{formatOpsNumber(effectiveQuantity, locale)}</div>
            )}
          </div>

          <div className="ops-line-item__field">
            <OpsText kind="inherit" component="span" className="ops-line-item__field-label">Price per unit</OpsText>
            {canEdit ? (
              <div className="product-item-card__field">
                <CurrencyNumberInput
                  id={`${testId}-price-input`}
                  compact
                  currency={currency}
                  currencyOptions={currencyOptions}
                  value={priceDraft}
                  onChange={handlePriceChange}
                  onBlur={handlePriceBlur}
                  onKeyDown={handlePriceKeyDown}
                  formatNumber={false}
                  size="small"
                  disabled={disabled}
                  className="product-item-card__input product-item-card__price-input"
                  inputProps={{
                    "aria-label": `Unit price for ${productTitle}`,
                    "data-test-id": `${testId}-price`,
                    min: 0,
                    step: 0.01,
                  }}
                />
              </div>
            ) : (
              <div className="ops-line-item__value-box">{formatOpsCurrency(item.pricePerUnit, currencyFormatOptions)}</div>
            )}
            <span className="ops-line-item__unit-discount">
              {unitDiscount > 0 ? (
                <>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <s>Was {formatOpsCurrency(originalUnitPrice, currencyFormatOptions)}</s>
                    {discountChipLabel && (
                      <GridChip
                        label={discountChipLabel}
                        color="#be123c"
                        variant="outlined"
                        size="small"
                        testId={`${testId}-pricing-discount`}
                        title={discountChipLabel}
                        aria-label={`Discount: ${discountChipLabel}`}
                      />
                    )}
                  </span>
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>Discount applied: {formatOpsCurrency(unitDiscount, currencyFormatOptions)} / unit</OpsText>
                </>
              ) : (
                <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>No discount applied per unit</OpsText>
              )}
            </span>
          </div>

          <div className="ops-line-item__total">
            <OpsText kind="inherit" component="span" className="ops-line-item__total-heading">Item total</OpsText>
            <div className="ops-line-item__total-rows">
              <span><OpsText kind="inherit" component="span">Subtotal</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{formatOpsCurrency(grossSubtotal, currencyFormatOptions)}</OpsText></span>
              {(taxAmount != null || taxMessage || taxRatePercent != null || taxPending) && (
                <span>
                  <OpsText kind="inherit" component="span">Tax{taxRatePercent != null ? ` (${formatOpsNumber(taxRatePercent, locale, { maximumFractionDigits: 4 })}%)` : ""}</OpsText>
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{taxPending ? "Calculating…" : (taxRatePercent != null || taxAmount != null) ? formatOpsCurrency(effectiveTax, currencyFormatOptions) : taxMessage}</OpsText>
                </span>
              )}
              {discountTotal > 0 && (
                <span className="is-discount"><OpsText kind="inherit" component="span">Total discount</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>−{formatOpsCurrency(discountTotal, currencyFormatOptions)}</OpsText></span>
              )}
            </div>
            <div className="ops-line-item__final-total">
              <OpsText kind="inherit" component="span">Total</OpsText>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{taxPending ? "Calculating…" : formatOpsCurrency(lineTotal, currencyFormatOptions)}</OpsText>
            </div>
          </div>
        </div>

        {(onToggleExpand || isExpanded) && (
          <>
            <div className="ops-line-item__rule ops-line-item__rule--details" />
            <div className="ops-line-item__details-row">
              {onToggleExpand ? (
                <OpsPressable
                  type="button"
                  className="ops-line-item__details-toggle"
                  style={{ color: "#47675f" }}
                  aria-expanded={isExpanded}
                  onClick={onToggleExpand}
                >
                  <Icon name="chevron-right" size={19} />
                  {isExpanded ? "Hide details" : "Product details"}
                </OpsPressable>
              ) : <span />}
            </div>
            {isExpanded && (
              <div className="ops-line-item__details-content">
                <div className="product-item-card__expanded">
                  <ProductSubDetailsComponent
                    data={{
                      productInformation,
                      specifications,
                      colorValue,
                      pricing: catalogPrice != null || catalogDiscount != null ? {
                        listPrice: catalogPrice,
                        discount: catalogDiscount,
                        isDiscountPercent: selectedVariant?.isDiscountPercent,
                        currency: catalogCurrency,
                        locale,
                      } : undefined,
                      descriptionHtml: selectedVariant?.descriptionHtml ?? item.product?.descriptionHtml,
                      notes: selectedVariant?.notes ?? item.product?.notes,
                      modificationHtml: selectedVariant?.modificationHtml ?? item.product?.modificationHtml,
                      pickupLocations,
                      warrantyInformation: item.product?.warrantyInformation,
                      returnPolicy,
                      returnWindowDays: item.product?.returnWindowDays,
                    }}
                    testId={`purchase-order-product-details-${item.productId}-${item.productVariantId ?? "legacy"}`}
                    policyTestId={policyTestId}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </CardFrame>
    </div>
  );
};

export default memo(ProductItemCard);
