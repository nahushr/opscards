import { OpsText } from "../Primitives/typography";
import { memo, useState, type ChangeEvent, type FocusEvent, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import type { ProductImage, RegionFormat } from "../../types";
import {
  CurrencyNumberInput,
  OpsPressable,
  SelectInput,
  TextFieldInput,
} from "../Primitives";
import type { CurrencyNumberInputProps } from "../Primitives";
import { formatOpsCurrency, formatOpsNumber } from "../../utils/formatters";
import { ProductImageGallery } from "./ProductImageGallery";
import { GridChip } from "../Grid/GridChip";

type ProductPickerCurrencyOptions = CurrencyNumberInputProps["currencyOptions"];

export interface ProductPickerVariant extends RegionFormat {
  productVariantId: number;
  sku?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  availableQuantity?: number;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductPickerCurrencyOptions;
  images?: Record<string, string>;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  isDeleted?: boolean;
  pickupLocations?: Array<{ availableStock?: number }>;
}

export interface ProductPickerProduct extends RegionFormat {
  productId: number;
  title: string;
  sku?: string;
  brand?: string;
  condition?: string;
  colorLabel?: string;
  color?: string;
  price?: number;
  discount?: number;
  isDiscountPercent?: boolean;
  currency?: string;
  currencyCountryCode?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  currencyOptions?: ProductPickerCurrencyOptions;
  model?: string;
  weightKgs?: number;
  length?: number;
  breadth?: number;
  height?: number;
  images?: Array<{ url: string; label: string }>;
  variants: ProductPickerVariant[];
}

export interface ProductPickerCardProps {
  product: ProductPickerProduct;
  selectedProductLines?: Array<{
    productId: number;
    productVariantId?: number;
  }>;
  onAdd: (
    productId: number,
    variantId?: number,
    quantity?: number,
    pricePerUnit?: number,
  ) => void;
  renderImage?: (params: {
    variant: { id: number; label: string };
    images: Array<{ url: string; label: string }>;
  }) => ReactNode;
}

const VARIANT_IMAGE_FIELDS: Array<[string, string]> = [
  ["main", "Main"],
  ["top", "Top"],
  ["bottom", "Bottom"],
  ["front", "Front"],
  ["back", "Back"],
  ["right", "Right"],
  ["left", "Left"],
  ["details", "Details"],
  ["defect", "Defect"],
  ["additional1", "Additional 1"],
  ["additional2", "Additional 2"],
  ["additional3", "Additional 3"],
];

const getVariantImages = (
  variant: ProductPickerVariant,
  productImages: ProductPickerProduct["images"],
): ProductImage[] => {
  const variantImages = VARIANT_IMAGE_FIELDS.flatMap(([key, label]) => {
    const src = variant.images?.[key];
    return src ? [{ src, alt: label }] : [];
  });
  return variantImages.length
    ? variantImages
    : (productImages ?? []).map((image) => ({ src: image.url, alt: image.label }));
};

const getVariantStock = (variant: ProductPickerVariant): number | null => {
  if (variant.availableQuantity != null) return variant.availableQuantity;
  if (variant.pickupLocations?.length) {
    return variant.pickupLocations.reduce(
      (total, location) => total + (location.availableStock ?? 0),
      0,
    );
  }
  return null;
};

const getVariantSizingLabel = (variant: ProductPickerVariant): string => {
  const label = [variant.sizeLabel?.trim(), variant.colorLabel?.trim()].filter(Boolean).join(" · ");
  return label || `Variant ${variant.productVariantId}`;
};

const getDiscountedPrice = (price: number, discount?: number, isPercent?: boolean): number => {
  const discountAmount = Math.max(0, discount ?? 0) * (isPercent ? price / 100 : 1);
  return Math.max(0, price - discountAmount);
};

const getCountryFlag = (countryCode?: string): string | undefined => {
  const normalizedCode = countryCode?.trim().toUpperCase();
  if (!normalizedCode || !/^[A-Z]{2}$/.test(normalizedCode)) return undefined;
  return [...normalizedCode]
    .map((character) => String.fromCodePoint(127397 + (character.charCodeAt(0) ?? 0)))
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

const parsePrice = (value: string): number | undefined => {
  const normalized = value.replace(/,/g, "").trim();
  if (!normalized) return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : undefined;
};

export const ProductPickerCard = ({
  product,
  selectedProductLines = [],
  onAdd,
  renderImage,
}: ProductPickerCardProps): JSX.Element | null => {
  const variants = (product.variants ?? []).filter((variant) => !variant.isDeleted);
  const selectedVariantIds = selectedProductLines
    .filter((line) => line.productId === product.productId)
    .flatMap((line) => line.productVariantId == null ? [] : [line.productVariantId]);
  const isAdded = (variantId: number): boolean => selectedVariantIds.includes(variantId);
  const firstAvailableVariant = variants.find((variant) => !isAdded(variant.productVariantId));

  const [selectedVariantId, setSelectedVariantId] = useState(() =>
    String(firstAvailableVariant?.productVariantId ?? variants[0]?.productVariantId ?? ""),
  );
  const selectedVariant = variants.find(
    (variant) => String(variant.productVariantId) === selectedVariantId,
  ) ?? firstAvailableVariant ?? variants[0];
  const [quantity, setQuantity] = useState(1);
  const [quantityDraft, setQuantityDraft] = useState("1");
  const [priceDraft, setPriceDraft] = useState(() => {
    if (!selectedVariant) return "0.00";
    const price = selectedVariant.price ?? product.price ?? 0;
    const discounted = getDiscountedPrice(
      price,
      selectedVariant.discount ?? product.discount,
      selectedVariant.isDiscountPercent ?? product.isDiscountPercent,
    );
    return discounted.toFixed(2);
  });

  if (!selectedVariant) return null;

  const currency = selectedVariant.currency ?? product.currency ?? "USD";
  const locale = selectedVariant.locale ?? product.locale ?? "en-US";
  const originalPrice = selectedVariant.price ?? product.price ?? 0;
  const discount = selectedVariant.discount ?? product.discount;
  const discountIsPercent = selectedVariant.isDiscountPercent ?? product.isDiscountPercent;
  const listedPrice = getDiscountedPrice(originalPrice, discount, discountIsPercent);
  const parsedPrice = parsePrice(priceDraft);
  const currentUnitPrice = Math.max(0, parsedPrice ?? (priceDraft === "" ? 0 : listedPrice));
  const maxQuantity = getVariantStock(selectedVariant);
  const alreadyAdded = isAdded(selectedVariant.productVariantId);
  const outOfStock = maxQuantity != null && maxQuantity <= 0;
  const stockUnavailable = maxQuantity == null;
  const currencyCountryCode = selectedVariant.currencyCountryCode ?? product.currencyCountryCode;
  const suppliedCurrencyOptions = selectedVariant.currencyOptions ?? product.currencyOptions;
  const countryFlag = getCountryFlag(currencyCountryCode);
  const matchedCurrency = suppliedCurrencyOptions?.find((option) => option.value === currency);
  const currencyOptions = countryFlag
    ? [{
        value: currency,
        label: matchedCurrency?.label ?? currency,
        code: matchedCurrency?.code ?? currency,
        symbol: matchedCurrency?.symbol ?? getCurrencySymbol(currency, locale),
        name: matchedCurrency?.name ?? currency,
        flag: countryFlag,
      }, ...(suppliedCurrencyOptions ?? []).filter((option) => option.value !== currency)]
    : suppliedCurrencyOptions;
  const model = selectedVariant.model ?? product.model;
  const colorLabel = selectedVariant.colorLabel ?? product.colorLabel;
  const color = selectedVariant.color ?? product.color;
  const sizeLabel = selectedVariant.sizeLabel?.trim();
  const isLowStock = maxQuantity != null && maxQuantity > 0 && maxQuantity <= 5;
  const stockLabel = outOfStock
    ? "Out of stock"
    : isLowStock
      ? `Only ${maxQuantity} left`
      : "In stock";
  const availability = outOfStock
    ? "Out of stock"
    : maxQuantity == null
      ? "Stock unavailable"
      : `${formatOpsNumber(maxQuantity, locale)} available`;
  const leftMetadata = [
    { label: "SKU", value: selectedVariant.sku || product.sku || String(product.productId), className: "ops-po-product-card__meta-item--sku" },
    ...(model ? [{ label: "Model", value: model, className: "" }] : []),
  ];
  const rightMetadata = [
    { label: "Availability", value: availability, className: `ops-po-product-card__meta-item--availability${outOfStock ? " is-empty" : ""}` },
  ];
  const images = getVariantImages(selectedVariant, product.images);
  const selectedVariantLabel = getVariantSizingLabel(selectedVariant);
  const galleryTrigger = renderImage?.({
    variant: { id: selectedVariant.productVariantId, label: selectedVariantLabel },
    images: images.map((image) => ({ url: image.src, label: image.alt ?? "Product image" })),
  });
  const formatCurrency = (amount: number): string => formatOpsCurrency(amount, {
    locale,
    currency,
    currencyDisplay: selectedVariant.currencyDisplay ?? product.currencyDisplay,
    amountInMinorUnits: selectedVariant.amountInMinorUnits ?? product.amountInMinorUnits,
    minorUnits: selectedVariant.minorUnits ?? product.minorUnits,
  });
  const currentSavings = Math.max(0, originalPrice - currentUnitPrice);
  const currentDiscountPercent = originalPrice > 0 ? Math.round((currentSavings / originalPrice) * 100) : 0;
  const dynamicDiscountLabel = currentSavings <= 0
    ? undefined
    : discountIsPercent
      ? `${currentDiscountPercent}% off`
      : `${formatCurrency(currentSavings)} off`;
  const lineTotal = Math.round((quantity * currentUnitPrice + Number.EPSILON) * 100) / 100;

  const handleVariantChange = (event: { target: { value: unknown } }): void => {
    const nextVariant = variants.find(
      (variant) => String(variant.productVariantId) === String(event.target.value),
    );
    if (!nextVariant) return;
    setSelectedVariantId(String(nextVariant.productVariantId));
    setQuantity(1);
    setQuantityDraft("1");
    const nextPrice = nextVariant.price ?? product.price ?? 0;
    const nextDiscounted = getDiscountedPrice(
      nextPrice,
      nextVariant.discount ?? product.discount,
      nextVariant.isDiscountPercent ?? product.isDiscountPercent,
    );
    setPriceDraft(nextDiscounted.toFixed(2));
  };

  const handleQuantityChange = (value: string): void => {
    setQuantityDraft(value);
    const trimmed = value.trim();
    if (!trimmed) {
      setQuantity(0);
      return;
    }
    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setQuantity(0);
      return;
    }
    setQuantity(parsed);
  };

  const normalizeQuantity = (): void => {
    const trimmed = quantityDraft.trim();
    const parsed = Number.parseInt(trimmed, 10);
    const normalized = Math.min(
      maxQuantity ?? Number.POSITIVE_INFINITY,
      Math.max(1, Number.isFinite(parsed) ? parsed : 1),
    );
    setQuantity(normalized);
    setQuantityDraft(String(normalized));
  };

  const handleQuantityKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      normalizeQuantity();
      event.currentTarget.blur();
    }
  };

  const handlePriceChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setPriceDraft(event.target.value);
  };

  const normalizePrice = (event: FocusEvent<HTMLInputElement>): void => {
    const raw = event.target.value.trim();
    if (!raw) {
      setPriceDraft(listedPrice.toFixed(2));
      return;
    }
    const parsed = parsePrice(raw);
    const normalized = Math.max(0, parsed ?? listedPrice);
    setPriceDraft(normalized.toFixed(2));
  };

  const handlePriceKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      const raw = event.currentTarget.value.trim();
      if (!raw) {
        setPriceDraft(listedPrice.toFixed(2));
      } else {
        const parsed = parsePrice(raw);
        const normalized = Math.max(0, parsed ?? listedPrice);
        setPriceDraft(normalized.toFixed(2));
      }
      event.currentTarget.blur();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      setPriceDraft(listedPrice.toFixed(2));
      event.currentTarget.blur();
    }
  };

  const addToOrder = (): void => {
    if (alreadyAdded || outOfStock || stockUnavailable || quantity < 1) return;
    onAdd(product.productId, selectedVariant.productVariantId, quantity, currentUnitPrice);
  };

  return (
    <div className="product-picker-card-wrapper">
      <article className="ops-card ops-card--purchase-order-product ops-po-product-card" aria-label={product.title}>
        <header className="ops-po-product-card__header">
          <div className="ops-po-product-card__media">
            {galleryTrigger ? (
              <div className="ops-po-product-card__gallery-trigger">{galleryTrigger}</div>
            ) : (
              <ProductImageGallery
                key={`${product.productId}-${selectedVariant.productVariantId}`}
                images={images}
                productId={product.productId}
                variantId={selectedVariant.productVariantId}
                variantLabel={selectedVariantLabel}
                title={product.title}
                displayMode="thumbnail"
                fallbackLabel={product.title.slice(0, 1).toUpperCase()}
                testId={`product-picker-${product.productId}-${selectedVariant.productVariantId}`}
              />
            )}
          </div>
          <div className="ops-po-product-card__intro">
            {Boolean(product.brand) && (
              <OpsText kind="body" component="p" className="ops-po-product-card__brand">{product.brand}</OpsText>
            )}
            <div className="ops-po-product-card__heading">
              <OpsText kind="heading" component="h3" title={product.title}>{product.title}</OpsText>
            </div>
            {(sizeLabel || colorLabel) && (
              <div className="ops-po-product-card__variant-summary">
                {sizeLabel && <OpsText kind="secondary" component="span">{sizeLabel}</OpsText>}
                {sizeLabel && colorLabel && (
                  <span className="ops-po-product-card__variant-separator" aria-hidden="true">
                    {" · "}
                  </span>
                )}
                {colorLabel && (
                  <span className="ops-po-product-card__variant-color">
                    {color && <span className="ops-po-product-card__variant-dot" style={{ backgroundColor: color }} aria-hidden="true" />}
                    <OpsText kind="secondary" component="span">{colorLabel}</OpsText>
                  </span>
                )}
              </div>
            )}
            <div className="ops-po-product-card__prices" aria-label="Product price">
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} className="ops-po-product-card__current-price">{formatCurrency(currentUnitPrice)}</OpsText>
              {currentSavings > 0 && <del className="ops-po-product-card__original-price">{formatCurrency(originalPrice)}</del>}
              {currentSavings > 0 && dynamicDiscountLabel && (
                <GridChip
                  label={dynamicDiscountLabel}
                  color="#be123c"
                  variant="outlined"
                  size="small"
                  testId={`product-picker-${product.productId}-${selectedVariant.productVariantId}-discount`}
                  title={dynamicDiscountLabel}
                  aria-label={`Discount: ${dynamicDiscountLabel}`}
                />
              )}
            </div>
            <div className="ops-po-product-card__stock-row">
              <span
                className={`ops-po-product-card__stock-badge${
                  outOfStock ? " is-out-of-stock" : isLowStock ? " is-low-stock" : ""
                }`}
              >
                {stockLabel}
              </span>
            </div>
          </div>
        </header>

        <div className="ops-po-product-card__body">
          <dl className="ops-po-product-card__meta">
            {[leftMetadata, rightMetadata].map((column, columnIndex) => (
              <div
                className={`ops-po-product-card__meta-column${columnIndex === 1 ? " ops-po-product-card__meta-column--right" : ""}`}
                key={columnIndex === 0 ? "product-metadata" : "stock-metadata"}
              >
                {column.map((item) => (
                  <div className={`ops-po-product-card__meta-item ${item.className}`} key={item.label}>
                    <OpsText kind="overline" component="dt">{item.label}</OpsText>
                    <OpsText kind="body" component="dd" title={item.value}>{item.value}</OpsText>
                  </div>
                ))}
              </div>
            ))}
          </dl>

          <div className="ops-po-product-card__purchase">
            <label className="ops-po-product-card__label" htmlFor={`po-variant-${product.productId}`}>Sizing</label>
            <div className="ops-po-product-card__select-wrap">
              <SelectInput
                id={`po-variant-${product.productId}`}
                value={selectedVariant.productVariantId}
                onChange={handleVariantChange}
                aria-label={`${product.title} size and variant`}
                className="ops-po-product-card__variant-select"
                data-test-id={`purchase-order-variant-${product.productId}`}
                margin="none"
                options={variants
                  .filter((variant) => !isAdded(variant.productVariantId) || variant.productVariantId === selectedVariant.productVariantId)
                  .map((variant) => ({ value: variant.productVariantId, label: getVariantSizingLabel(variant) }))}
                SelectProps={{
                  SelectDisplayProps: {
                    "data-test-id": `purchase-order-variant-${product.productId}`,
                    "aria-label": `${product.title} size and variant`,
                  } as unknown as HTMLAttributes<HTMLDivElement>,
                }}
                size="small"
                variant="outlined"
              />
            </div>

            <section className="ops-po-product-card__order-options" aria-label="Quantity and pricing">
              <div className="ops-po-product-card__controls">
                <div className="ops-po-product-card__quantity-field">
                  <label className="ops-po-product-card__label" htmlFor={`po-quantity-${product.productId}`}>Quantity</label>
                  <div className="ops-po-product-card__stepper">
                    <OpsPressable
                      type="button"
                      aria-label="Decrease quantity"
                      data-test-id={`purchase-order-quantity-decrease-${product.productId}`}
                      disabled={quantity <= 1}
                      onClick={() => {
                        const next = Math.max(1, quantity - 1);
                        setQuantity(next);
                        setQuantityDraft(String(next));
                      }}
                    >−</OpsPressable>
                    <TextFieldInput
                      id={`po-quantity-${product.productId}`}
                      className="ops-po-product-card__quantity-input"
                      type="number"
                      variant="outlined"
                      value={quantityDraft}
                      inputProps={{
                        min: 1,
                        max: maxQuantity ?? undefined,
                        step: 1,
                        inputMode: "numeric",
                        "aria-label": `${product.title} quantity`,
                        "data-test-id": `purchase-order-quantity-${product.productId}`,
                      }}
                      onChange={(event) => handleQuantityChange(event.target.value)}
                      onBlur={normalizeQuantity}
                      onKeyDown={handleQuantityKeyDown}
                    />
                    <OpsPressable
                      type="button"
                      aria-label="Increase quantity"
                      data-test-id={`purchase-order-quantity-increase-${product.productId}`}
                      disabled={maxQuantity != null && quantity >= maxQuantity}
                      onClick={() => {
                        const current = Math.max(0, quantity);
                        const next = Math.min(maxQuantity ?? Number.POSITIVE_INFINITY, current + 1);
                        setQuantity(next);
                        setQuantityDraft(String(next));
                      }}
                    >+</OpsPressable>
                  </div>
                </div>
                <div className="ops-po-product-card__price-field">
                  <label className="ops-po-product-card__label" htmlFor={`po-price-${product.productId}`}>Price / unit</label>
                  <CurrencyNumberInput
                    id={`po-price-${product.productId}`}
                    className="ops-po-product-card__currency-input"
                    compact
                    currency={currency}
                    currencyOptions={currencyOptions}
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={priceDraft}
                    onChange={handlePriceChange}
                    onBlur={normalizePrice}
                    onKeyDown={handlePriceKeyDown}
                    formatNumber={false}
                    inputProps={{
                      min: 0,
                      step: 0.01,
                      "aria-label": `${product.title} price per unit`,
                      "data-test-id": `purchase-order-price-${product.productId}`,
                    }}
                  />
                </div>
              </div>
              <div className="ops-po-product-card__line-total">
                <OpsText kind="inherit" component="span">Line total</OpsText>
                <output>{formatCurrency(lineTotal)}</output>
              </div>
            </section>

            <OpsPressable
              type="button"
              className="ops-po-product-card__add"
              data-test-id={`purchase-order-add-product-${product.productId}-${selectedVariant.productVariantId}`}
              onClick={addToOrder}
              disabled={alreadyAdded || outOfStock || stockUnavailable}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h2l3 12h10l3-9H6" /><circle cx="8" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></svg>
              <OpsText kind="inherit" component="span">{alreadyAdded ? "Added to order" : outOfStock ? "Out of stock" : stockUnavailable ? "Stock unavailable" : "Add to order"}</OpsText>
            </OpsPressable>
          </div>
        </div>
      </article>
    </div>
  );
};

export default memo(ProductPickerCard);
