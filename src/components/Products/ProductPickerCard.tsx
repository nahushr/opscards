import { OpsText } from "../Primitives/typography";
import { memo, useState, type ChangeEvent, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import type { ProductImage } from "../../types";
import {
  CurrencyNumberInput,
  OpsPressable,
  SelectInput,
  TextFieldInput,
} from "../Primitives";
import { formatOpsCurrency, formatOpsNumber } from "../../utils/formatters";
import { ProductImageGallery, type ProductGalleryVariantSource } from "./ProductImageGallery";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import { sampleProductPickerCardLabels } from "../OrderAndShipments/utils/purchaseOrderItemLabels";

export type {
  ProductPickerVariant,
  ProductPickerPackagingOption,
  ProductPickerProduct,
  ProductPickerCardLabels,
} from "./productTypes";
import type {
  ProductPickerVariant,
  ProductPickerPackagingOption,
  ProductPickerProduct,
  ProductPickerCardLabels,
} from "./productTypes";

import type { OpsBaseComponentProps } from "../../models";

export interface ProductPickerCardProps extends OpsBaseComponentProps {
  /** Single product mode */
  product?: ProductPickerProduct;
  /** Multi-product mode: pass an array to render multiple cards in a responsive grid */
  products?: readonly ProductPickerProduct[];
  /** Alias for `products` when callers pass generic item arrays */
  items?: readonly ProductPickerProduct[];
  /** Shared packaging type dropdown options when not specified per product or variant */
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  labels?: Partial<ProductPickerCardLabels>;
  selectedProductLines?: Array<{
    productId: number;
    productVariantId?: number;
  }>;
  onAdd: (
    productId: number,
    variantId?: number,
    quantity?: number,
    pricePerUnit?: number,
    packagingType?: string,
  ) => void;
  onPackagingChange?: (packagingType: string, productId: number, variantId?: number) => void;
  renderImage?: (params: {
    variant: { id: number; label: string };
    images: Array<{ url: string; label: string }>;
  }) => ReactNode;
}

const VARIANT_IMAGE_FIELDS = ["main", "top", "bottom", "front", "back", "right", "left", "details", "defect", "additional1", "additional2", "additional3"] as const;

function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

const getVariantImages = (
  variant: ProductPickerVariant,
  productImages: ProductPickerProduct["images"],
  labels: ProductPickerCardLabels,
): ProductImage[] => {
  const variantImages = VARIANT_IMAGE_FIELDS.flatMap((key) => {
    const src = variant.images?.[key];
    return src ? [{ src, alt: labels.variantImageLabels[key] }] : [];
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

const getVariantSizingLabel = (variant: ProductPickerVariant, labels: ProductPickerCardLabels): string => {
  const label = [variant.sizeLabel?.trim(), variant.colorLabel?.trim(), variant.packagingLabel?.trim()].filter(Boolean).join(" · ");
  return label || interpolate(labels.variantLabelTemplate, { variantId: variant.productVariantId });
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

/**
 * Single card renderer for a product
 */
function SingleProductPickerCard({
  product,
  labels,
  packagingOptions: sharedPackagingOptions,
  selectedProductLines = [],
  onAdd,
  onPackagingChange,
  renderImage,
  testId,
  disabledBgCard = false,
}: {
  product: ProductPickerProduct;
  labels: ProductPickerCardLabels;
  packagingOptions?: readonly (string | ProductPickerPackagingOption)[];
  selectedProductLines?: Array<{
    productId: number;
    productVariantId?: number;
  }>;
  onAdd: (
    productId: number,
    variantId?: number,
    quantity?: number,
    pricePerUnit?: number,
    packagingType?: string,
  ) => void;
  onPackagingChange?: (packagingType: string, productId: number, variantId?: number) => void;
  renderImage?: (params: {
    variant: { id: number; label: string };
    images: Array<{ url: string; label: string }>;
  }) => ReactNode;
  testId?: string;
  disabledBgCard?: boolean;
}): JSX.Element | null {
  const emitLog = (_event: string, _payload: unknown) => {
  };
  const variants = (product.variants ?? []).filter((variant) => !variant.isDeleted);
  const selectedVariantIds = selectedProductLines
    .filter((line) => line.productId === product.productId)
    .flatMap((line) => line.productVariantId == null ? [] : [line.productVariantId]);
  const isAdded = (variantId: number): boolean => selectedVariantIds.includes(variantId);
  const firstAvailableVariant = variants.find((variant) => !isAdded(variant.productVariantId));

  const [selectedVariantId, setSelectedVariantId] = useState(() =>
    String(firstAvailableVariant?.productVariantId ?? variants[0]?.productVariantId ?? ""),
  );
  const getVariantPackaging = (v?: ProductPickerVariant): string =>
    v?.packageType?.trim() || v?.packagingLabel?.trim() || "";

  const selectedVariant = variants.find(
    (variant) => String(variant.productVariantId) === selectedVariantId,
  ) ?? firstAvailableVariant ?? variants[0];
  const rawPackagingList = product.packagingOptions ?? sharedPackagingOptions ?? [];
  const normalizedPackagingOptions: ProductPickerPackagingOption[] = rawPackagingList.length > 0
    ? rawPackagingList.map((opt) => typeof opt === "string" ? { value: opt, label: opt } : opt)
    : [];
  const [selectedPackaging, setSelectedPackaging] = useState(() =>
    getVariantPackaging(selectedVariant) || product.packagingType || normalizedPackagingOptions[0]?.value || "",
  );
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

  const currency = selectedVariant.currency ?? product.currency;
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

  const currencyFormatOptions = {
    currency,
    locale,
    currencyDisplay: selectedVariant.currencyDisplay ?? product.currencyDisplay,
    amountInMinorUnits: selectedVariant.amountInMinorUnits ?? product.amountInMinorUnits,
    minorUnits: selectedVariant.minorUnits ?? product.minorUnits,
  };

  const formatCurrency = (value: number): string =>
    formatOpsCurrency(value, currencyFormatOptions);

  const formatDiscountChip = (discountValue: number, isPercent?: boolean): string => {
    const formattedCount = formatOpsNumber(discountValue, locale, { maximumFractionDigits: 2 });
    return isPercent
      ? interpolate(labels.percentOffTemplate, {
          percent: formattedCount,
          count: formattedCount,
        })
      : interpolate(labels.amountOffTemplate, {
          amount: formatCurrency(discountValue),
        });
  };

  const getAvailability = (variant: ProductPickerVariant): string => {
    const stock = getVariantStock(variant);
    if (stock == null) return labels.stockUnavailable;
    if (stock <= 0) return labels.outOfStock;
    if (stock <= 5) return interpolate(labels.onlyCountLeftTemplate, { count: stock });
    return interpolate(labels.availableTemplate, { count: stock });
  };

  const availability = getAvailability(selectedVariant);
  const metaItems: Array<{ label?: string; value?: string; className?: string; placeholder?: boolean }> = [
    { label: labels.sku, value: selectedVariant.sku ?? product.sku, className: "ops-po-product-card__meta-item--sku" },
    { label: labels.availability, value: availability, className: `ops-po-product-card__meta-item--availability ops-po-product-card__meta-item--right${outOfStock ? " is-empty" : ""}` },
    model
      ? { label: labels.model, value: model, className: "ops-po-product-card__meta-item--model" }
      : { placeholder: true },
    { placeholder: true, className: "ops-po-product-card__meta-item--right" },
  ];

  const updateQuantity = (nextQuantity: number): void => {
    const boundedQuantity = Math.max(1, maxQuantity != null ? Math.min(nextQuantity, maxQuantity) : nextQuantity);
    setQuantity(boundedQuantity);
    setQuantityDraft(String(boundedQuantity));
    emitLog("quantityChange", { productId: product.productId, variantId: selectedVariant.productVariantId, quantity: boundedQuantity });
  };

  const uniqueSizings = Array.from(new Set(variants.map((variant) => variant.sizeLabel?.trim()).filter(Boolean) as string[]));
  const activeSize = selectedVariant.sizeLabel?.trim() ?? "";
  const sizeMatchingVariants =
    uniqueSizings.length > 0 && activeSize
      ? variants.filter((variant) => variant.sizeLabel?.trim() === activeSize)
      : variants;
  const availableColors = Array.from(
    new Set(sizeMatchingVariants.map((variant) => variant.colorLabel?.trim()).filter(Boolean) as string[]),
  );
  const activeColor = availableColors.includes(selectedVariant.colorLabel?.trim() ?? "")
    ? (selectedVariant.colorLabel?.trim() ?? "")
    : (availableColors[0] ?? "");
  const colorMatchingVariants =
    availableColors.length > 0 && activeColor
      ? sizeMatchingVariants.filter((variant) => variant.colorLabel?.trim() === activeColor)
      : sizeMatchingVariants;
  const availableVariantPackagings = Array.from(
    new Set(colorMatchingVariants.map((variant) => getVariantPackaging(variant)).filter(Boolean)),
  );

  const handleVariantChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextVariantId = event.target.value;
    setSelectedVariantId(nextVariantId);
    const nextVariant = variants.find((variant) => String(variant.productVariantId) === nextVariantId);
    if (!nextVariant) return;
    setSelectedPackaging(getVariantPackaging(nextVariant) || normalizedPackagingOptions[0]?.value || "");
    const nextMax = getVariantStock(nextVariant);
    const nextOriginal = nextVariant.price ?? product.price ?? 0;
    const nextDiscount = nextVariant.discount ?? product.discount;
    const nextIsPercent = nextVariant.isDiscountPercent ?? product.isDiscountPercent;
    const nextListed = getDiscountedPrice(nextOriginal, nextDiscount, nextIsPercent);
    setPriceDraft(nextListed.toFixed(2));
    emitLog("variantChange", { productId: product.productId, variantId: nextVariant.productVariantId, sku: nextVariant.sku });
    if (nextMax != null && quantity > nextMax) {
      updateQuantity(Math.max(1, nextMax));
    }
  };

  const handleSizingChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextSize = event.target.value;
    const sizePool = variants.filter((variant) => variant.sizeLabel?.trim() === nextSize);
    const matched =
      sizePool.find(
        (variant) =>
          (!activeColor || variant.colorLabel?.trim() === activeColor) &&
          (!selectedPackaging || getVariantPackaging(variant) === selectedPackaging),
      ) ??
      sizePool.find((variant) => !activeColor || variant.colorLabel?.trim() === activeColor) ??
      sizePool[0];
    if (matched) {
      handleVariantChange({ target: { value: String(matched.productVariantId) } } as ChangeEvent<HTMLSelectElement>);
    }
  };

  const handleColorChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextColor = event.target.value;
    const colorPool = sizeMatchingVariants.filter((variant) => variant.colorLabel?.trim() === nextColor);
    const matched =
      colorPool.find((variant) => !selectedPackaging || getVariantPackaging(variant) === selectedPackaging) ??
      colorPool[0] ??
      variants.find((variant) => variant.colorLabel?.trim() === nextColor);
    if (matched) {
      handleVariantChange({ target: { value: String(matched.productVariantId) } } as ChangeEvent<HTMLSelectElement>);
    }
  };

  const handlePackagingChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const nextPackaging = event.target.value;
    setSelectedPackaging(nextPackaging);
    onPackagingChange?.(nextPackaging, product.productId, selectedVariant.productVariantId);
    emitLog("packagingChange", { productId: product.productId, variantId: selectedVariant.productVariantId, packagingType: nextPackaging });
    const matched =
      colorMatchingVariants.find((variant) => getVariantPackaging(variant) === nextPackaging) ??
      sizeMatchingVariants.find((variant) => getVariantPackaging(variant) === nextPackaging) ??
      variants.find((variant) => getVariantPackaging(variant) === nextPackaging);
    if (matched && String(matched.productVariantId) !== selectedVariantId) {
      handleVariantChange({ target: { value: String(matched.productVariantId) } } as ChangeEvent<HTMLSelectElement>);
    }
  };

  const handleQuantityInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const value = event.target.value;
    setQuantityDraft(value);
    const parsed = Number.parseInt(value, 10);
    if (Number.isFinite(parsed) && parsed > 0) {
      const bounded = maxQuantity != null ? Math.min(parsed, maxQuantity) : parsed;
      setQuantity(bounded);
      emitLog("quantityChange", { productId: product.productId, variantId: selectedVariant.productVariantId, quantity: bounded });
    }
  };

  const handleQuantityBlur = (event: FocusEvent<HTMLInputElement>): void => {
    const parsed = Number.parseInt(event.target.value, 10);
    if (!Number.isFinite(parsed) || parsed < 1) {
      updateQuantity(1);
      return;
    }
    updateQuantity(parsed);
  };

  const handlePriceInputChange = (event: ChangeEvent<HTMLInputElement>): void => {
    setPriceDraft(event.target.value);
    emitLog("priceChange", { productId: product.productId, variantId: selectedVariant.productVariantId, pricePerUnit: event.target.value });
  };

  const handlePriceBlur = (event: FocusEvent<HTMLInputElement>): void => {
    const parsed = parsePrice(event.target.value);
    if (parsed == null) {
      setPriceDraft(listedPrice.toFixed(2));
      return;
    }
    setPriceDraft(parsed.toFixed(2));
  };

  const handlePriceKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === "Enter") {
      event.preventDefault();
      handlePriceBlur({ target: { value: priceDraft } } as FocusEvent<HTMLInputElement>);
      event.currentTarget.blur();
    }
  };

  const addToOrder = (): void => {
    if (alreadyAdded || outOfStock || stockUnavailable) return;
    onAdd(product.productId, selectedVariant.productVariantId, quantity, currentUnitPrice, selectedPackaging || undefined);
    emitLog("addToOrder", {
      productId: product.productId,
      variantId: selectedVariant.productVariantId,
      quantity,
      pricePerUnit: currentUnitPrice,
      packagingType: selectedPackaging || undefined,
    });
  };

  const lineTotal = quantity * currentUnitPrice;
  const imageGalleryImages = (product.images ?? []).map((img) => ({ src: img.url, alt: img.label }));
  const imageVariants: ProductGalleryVariantSource[] = variants.map((v) => {
    const vImages = getVariantImages(v, product.images, labels);
    return {
      id: v.productVariantId,
      label: getVariantSizingLabel(v, labels),
      sizeLabel: v.sizeLabel,
      colorLabel: v.colorLabel,
      color: v.color,
      packageType: getVariantPackaging(v) || undefined,
      previewUrl: vImages[0]?.src,
      images: vImages.map((img) => ({ url: img.src, label: img.alt })),
    };
  });

  const selectorFields: Array<{
    key: string;
    label: string;
    value: string;
    displayValue: string;
    isDropdown: boolean;
    options: Array<{ value: string; label: string; disabled?: boolean }>;
    onChange: (event: any) => void;
  }> = [];

  const hasExplicitDimensions = uniqueSizings.length > 0 || availableColors.length > 0 || availableVariantPackagings.length > 0 || normalizedPackagingOptions.length > 0;

  if (hasExplicitDimensions) {
    if (uniqueSizings.length > 0) {
      const isDropdown = uniqueSizings.length > 1;
      selectorFields.push({
        key: "sizing",
        label: labels.sizing,
        value: activeSize || uniqueSizings[0],
        displayValue: activeSize || uniqueSizings[0],
        isDropdown,
        options: uniqueSizings.map((size) => ({ value: size, label: size })),
        onChange: handleSizingChange,
      });
    }
    if (availableColors.length > 0) {
      const isDropdown = availableColors.length > 1;
      selectorFields.push({
        key: "color",
        label: labels.color || "Color",
        value: activeColor || availableColors[0],
        displayValue: activeColor || availableColors[0],
        isDropdown,
        options: availableColors.map((col) => ({ value: col, label: col })),
        onChange: handleColorChange,
      });
    }
    if (availableVariantPackagings.length > 0 || normalizedPackagingOptions.length > 0) {
      const pkgOptions = availableVariantPackagings.length > 0
        ? availableVariantPackagings.map((pkg) => ({ value: pkg, label: pkg }))
        : normalizedPackagingOptions;
      const activePkg = pkgOptions.some((o) => o.value === selectedPackaging)
        ? selectedPackaging
        : (pkgOptions[0]?.value ?? "");
      selectorFields.push({
        key: "packaging",
        label: labels.packaging || "Packaging",
        value: activePkg,
        displayValue: pkgOptions.find((o) => o.value === activePkg)?.label ?? activePkg,
        isDropdown: pkgOptions.length > 1,
        options: pkgOptions,
        onChange: handlePackagingChange,
      });
    }
  } else if (variants.length > 1) {
    selectorFields.push({
      key: "variant",
      label: labels.sizing,
      value: String(selectedVariant.productVariantId),
      displayValue: getVariantSizingLabel(selectedVariant, labels),
      isDropdown: true,
      options: variants.map((variant) => ({
        value: String(variant.productVariantId),
        label: getVariantSizingLabel(variant, labels),
        disabled: isAdded(variant.productVariantId),
      })),
      onChange: handleVariantChange,
    });
    if (normalizedPackagingOptions.length > 0) {
      selectorFields.push({
        key: "packaging",
        label: labels.packaging || "Packaging",
        value: selectedPackaging || normalizedPackagingOptions[0]?.value || "",
        displayValue: selectedPackaging || normalizedPackagingOptions[0]?.label || "",
        isDropdown: true,
        options: normalizedPackagingOptions,
        onChange: handlePackagingChange,
      });
    }
  } else if (variants.length === 1) {
    const single = variants[0];
    if (single.sizeLabel || single.colorLabel || single.packagingLabel) {
      selectorFields.push({
        key: "variant",
        label: labels.sizing,
        value: String(single.productVariantId),
        displayValue: getVariantSizingLabel(single, labels),
        isDropdown: false,
        options: [],
        onChange: () => {},
      });
    }
    if (normalizedPackagingOptions.length > 0) {
      selectorFields.push({
        key: "packaging",
        label: labels.packaging || "Packaging",
        value: selectedPackaging || normalizedPackagingOptions[0]?.value || "",
        displayValue: selectedPackaging || normalizedPackagingOptions[0]?.label || "",
        isDropdown: true,
        options: normalizedPackagingOptions,
        onChange: handlePackagingChange,
      });
    }
  }

  const cardTestId = testId ?? product.testId ?? `product-picker-card-${product.productId}`;
  const galleryTrigger = renderImage?.({
    variant: { id: selectedVariant.productVariantId, label: getVariantSizingLabel(selectedVariant, labels) },
    images: (product.images ?? []).map((img) => ({ url: img.url, label: img.label })),
  }) ?? (
    <ProductImageGallery
      labels={labels.imageGalleryLabels}
      images={imageGalleryImages}
      imageVariants={imageVariants}
      initialVariantId={selectedVariant.productVariantId}
      title={product.title}
      variantLabel={getVariantSizingLabel(selectedVariant, labels)}
      testId={`${cardTestId}-gallery`}
    />
  );

  return (
      <div className="product-picker-card-wrapper" style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column" }} data-testid={`${cardTestId}-wrapper`} data-test-id={`${cardTestId}-wrapper`}>
      <article className="ops-card ops-card--purchase-order-product ops-po-product-card" aria-label={product.title} data-test-id={cardTestId} data-testid={cardTestId} style={{ width: "100%", height: "100%", ...(disabledBgCard ? { background: "transparent", border: "none", boxShadow: "none" } : {}) }}>
        <header className="ops-po-product-card__header">
          <div className="ops-po-product-card__media">
            {galleryTrigger && (
              <div className="ops-po-product-card__gallery-trigger">{galleryTrigger}</div>
            )}
          </div>

          <GridProductDetailsCell
            imageGalleryLabels={labels.imageGalleryLabels}
            framed={false}
            data={{
              productId: product.productId,
              title: product.title,
              brand: product.brand,
              sizeLabel: selectedVariant.sizeLabel,
              colorLabel,
              color,
              packagingLabel: getVariantPackaging(selectedVariant) || selectedPackaging || undefined,
            }}
            price={formatCurrency(listedPrice)}
            compareAtPrice={discount ? formatCurrency(originalPrice) : undefined}
            discountLabel={discount ? formatDiscountChip(discount, discountIsPercent) : undefined}
            availabilityLabel={outOfStock ? labels.outOfStock : stockUnavailable ? labels.stockUnavailable : labels.inStock}
            availabilityTone={outOfStock ? "error" : stockUnavailable ? "neutral" : "success"}
            density="compact"
            showImage={false}
            showCategories={false}
            reserveVariantSpace
            testId={`${cardTestId}-product-details`}
            className="ops-po-product-card__intro"
          />
        </header>

        <div className="ops-po-product-card__body">
          <dl className="ops-po-product-card__meta">
            {metaItems.map((item, index) => (
              item.placeholder ? (
                <div
                  className={`ops-po-product-card__meta-placeholder ${item.className ?? ""}`}
                  key={`meta-placeholder-${index}`}
                  aria-hidden="true"
                  data-testid={`${cardTestId}-meta-${index}`}
                  data-test-id={`${cardTestId}-meta-${index}`}
                />
              ) : (
                <div className={`ops-po-product-card__meta-item ${item.className ?? ""}`} key={item.label} data-testid={`${cardTestId}-meta-${index}`} data-test-id={`${cardTestId}-meta-${index}`}>
                  <dt data-testid={`${cardTestId}-meta-${index}-label`} data-test-id={`${cardTestId}-meta-${index}-label`}>{item.label}</dt>
                  <dd data-testid={`${cardTestId}-meta-${index}-value`} data-test-id={`${cardTestId}-meta-${index}-value`}>{item.value || "-"}</dd>
                </div>
              )
            ))}
          </dl>

          <div className="ops-po-product-card__purchase">
            <div className="ops-po-product-card__variant-options" aria-label="Product options" data-testid={`${cardTestId}-variant-options`} data-test-id={`${cardTestId}-variant-options`}>
                {selectorFields.map(({ key, label, value, displayValue, isDropdown, options, onChange }) => {
                  const selectOptions = options.map((opt) => ({
                    value: opt.value,
                    label: opt.label,
                    disabled: opt.disabled,
                  }));

                  return (
                    <div className="ops-po-product-card__select-wrap" key={key} data-testid={`${cardTestId}-${key}`} data-test-id={`${cardTestId}-${key}`}>
                      <span className="ops-po-product-card__label" id={`${cardTestId}-${key}-label`} data-testid={`${cardTestId}-${key}-label`} data-test-id={`${cardTestId}-${key}-label`}>{label}</span>
                      {isDropdown ? (
                        <SelectInput
                          id={`${cardTestId}-${key}-input`}
                          inputProps={{ "data-testid": `${cardTestId}-${key}-input`, "data-test-id": `${cardTestId}-${key}-input` }}
                          value={value}
                          options={selectOptions}
                          onChange={onChange}
                          aria-label={interpolate(labels.variantSelectorAriaTemplate, { dimension: label, title: product.title })}
                          size="small"
                          fullWidth
                        />
                      ) : (
                        <div className="ops-po-product-card__static-value" aria-labelledby={`${cardTestId}-${key}-label`} data-testid={`${cardTestId}-${key}-value`} data-test-id={`${cardTestId}-${key}-value`}>
                          {displayValue}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>

            <section className="ops-po-product-card__order-options" aria-label={labels.quantityAndPricing} data-testid={`${cardTestId}-order-options`} data-test-id={`${cardTestId}-order-options`}>
              <div className="ops-po-product-card__controls">
                <div className="ops-po-product-card__quantity-field" data-testid={`${cardTestId}-quantity`} data-test-id={`${cardTestId}-quantity`}>
                  <label className="ops-po-product-card__label" htmlFor={`${cardTestId}-quantity-input`} data-testid={`${cardTestId}-quantity-label`} data-test-id={`${cardTestId}-quantity-label`}>{labels.quantity}</label>
                  <div className="ops-po-product-card__stepper" data-testid={`${cardTestId}-quantity-stepper`} data-test-id={`${cardTestId}-quantity-stepper`}>
                    <OpsPressable
                      type="button"
                      onClick={() => updateQuantity(quantity - 1)}
                      data-testid={`${cardTestId}-quantity-decrease`}
                      data-test-id={`${cardTestId}-quantity-decrease`}
                      disabled={quantity <= 1 || alreadyAdded || outOfStock || stockUnavailable}
                      aria-label={labels.decreaseQuantity}
                    >
                      −
                    </OpsPressable>
                    <TextFieldInput
                      id={`${cardTestId}-quantity-input`}
                      type="number"
                      value={quantityDraft}
                      onChange={handleQuantityInputChange}
                      onBlur={handleQuantityBlur}
                      disabled={alreadyAdded || outOfStock || stockUnavailable}
                      className="ops-po-product-card__quantity-input"
                      fullWidth={false}
                      size="small"
                      inputProps={{
                        min: 1,
                        max: maxQuantity ?? undefined,
                        "aria-label": interpolate(labels.productQuantityAriaTemplate, { title: product.title }),
                        "data-testid": `${cardTestId}-quantity-input`,
                        "data-test-id": `${cardTestId}-quantity-input`,
                      }}
                    />
                    <OpsPressable
                      type="button"
                      onClick={() => updateQuantity(quantity + 1)}
                      data-testid={`${cardTestId}-quantity-increase`}
                      data-test-id={`${cardTestId}-quantity-increase`}
                      disabled={(maxQuantity != null && quantity >= maxQuantity) || alreadyAdded || outOfStock || stockUnavailable}
                      aria-label={labels.increaseQuantity}
                    >
                      +
                    </OpsPressable>
                  </div>
                </div>

                <div className="ops-po-product-card__price-field" data-testid={`${cardTestId}-price`} data-test-id={`${cardTestId}-price`}>
                  <label className="ops-po-product-card__label" htmlFor={`${cardTestId}-price-input`} data-testid={`${cardTestId}-price-label`} data-test-id={`${cardTestId}-price-label`}>{labels.pricePerUnit}</label>
                  <CurrencyNumberInput
                    id={`${cardTestId}-price-input`}
                    compact
                    currency={currency}
                    currencyOptions={currencyOptions}
                    value={priceDraft}
                    onChange={handlePriceInputChange}
                    onBlur={handlePriceBlur}
                    onKeyDown={handlePriceKeyDown}
                    formatNumber={false}
                    size="small"
                    disabled={alreadyAdded}
                    className="ops-po-product-card__currency-input"
                    inputProps={{
                      min: 0,
                      step: 0.01,
                      "aria-label": interpolate(labels.productPriceAriaTemplate, { title: product.title }),
                      "data-testid": `${cardTestId}-price-input`,
                      "data-test-id": `${cardTestId}-price-input`,
                    }}
                  />
                </div>
              </div>
              <div className="ops-po-product-card__line-total" data-testid={`${cardTestId}-line-total`} data-test-id={`${cardTestId}-line-total`}>
                <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-line-total-label`} data-test-id={`${cardTestId}-line-total-label`}>{labels.lineTotal}</OpsText>
                <output data-testid={`${cardTestId}-line-total-value`} data-test-id={`${cardTestId}-line-total-value`}>{formatCurrency(lineTotal)}</output>
              </div>
            </section>

            <OpsPressable
              type="button"
              className="ops-po-product-card__add"
              data-test-id={`${cardTestId}-add-to-order`} data-testid={`${cardTestId}-add-to-order`}
              onClick={addToOrder}
              disabled={alreadyAdded || outOfStock || stockUnavailable}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h2l3 12h10l3-9H6" /><circle cx="8" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></svg>
              <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-add-to-order-label`} data-test-id={`${cardTestId}-add-to-order-label`}>{alreadyAdded ? labels.addedToOrder : outOfStock ? labels.outOfStock : stockUnavailable ? labels.stockUnavailable : labels.addToOrder}</OpsText>
            </OpsPressable>
          </div>
        </div>
      </article>
    </div>
  );
}

/**
 * ProductPickerCard:
 * Narrow, compact card used inside purchase order builders and transfer requisitions.
 * Supports both single-product mode and multi-product grid mode (via `products` prop).
 */
export const ProductPickerCard = memo(({
  product,
  products,
  items,
  packagingOptions,
  labels,
  selectedProductLines = [],
  onAdd,
  onPackagingChange,
  renderImage,
  className,
  testId,
  disabledBgCard = false,
}: ProductPickerCardProps): JSX.Element | null => {
  const resolvedLabels: ProductPickerCardLabels = {
    ...sampleProductPickerCardLabels,
    ...labels,
  };
  const productList = products ?? items;

  // Multi-product mode
  if (productList && Array.isArray(productList)) {
    if (productList.length === 0) return null;

    return (
      <div
        className={`ops-po-product-picker-grid ${className ?? ""}`}
        data-test-id={testId ?? "product-picker-grid"}
        data-testid={testId ?? "product-picker-grid"}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 360px), 1fr))",
          gridAutoRows: "1fr",
          gap: 12,
          alignItems: "stretch",
          width: "100%",
        }}
      >
        {productList.map((p) => (
          <SingleProductPickerCard
            key={p.productId}
            product={p}
            packagingOptions={packagingOptions}
            labels={resolvedLabels}
            selectedProductLines={selectedProductLines}
            onAdd={onAdd}
            onPackagingChange={onPackagingChange}
            renderImage={renderImage}
            disabledBgCard={disabledBgCard}
            testId={p.testId ?? (testId ? `${testId}-${p.productId}` : undefined)}
          />
        ))}
      </div>
    );
  }

  // Single-product mode
  if (!product) return null;

  return (
    <SingleProductPickerCard
      product={product}
      packagingOptions={packagingOptions}
      labels={resolvedLabels}
      selectedProductLines={selectedProductLines}
      onAdd={onAdd}
      onPackagingChange={onPackagingChange}
      renderImage={renderImage}
      disabledBgCard={disabledBgCard}
      testId={product.testId ?? testId}
    />
  );
});

ProductPickerCard.displayName = "ProductPickerCard";

export default ProductPickerCard;
