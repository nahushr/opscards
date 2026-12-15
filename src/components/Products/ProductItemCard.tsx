import { OpsText } from "../Primitives/typography";
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { OpsPressable, TextFieldInput } from "../Primitives/inputs";
import { CurrencyNumberInput } from "../Primitives";
import {
  ProductSubDetailsComponent,
  type ProductSubDetailsComponentLabels,
  type ProductSubDetailsRow,
  type ProductSubDetailsFlag,
} from "./ProductSubDetailsComponent";
import { formatOpsCurrency, formatOpsDateTime, formatOpsNumber } from "../../utils/formatters";
import { CardFrame, Icon } from "../Content/shared";
import { ProductImageGallery, type ProductGalleryVariantSource } from "./ProductImageGallery";
import { GridChip } from "../Grid/GridChip";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import {
  calculateDynamicSalesTax,
  inferTaxCategory,
  normalizeStateCode,
  type TaxAddressInput,
  type TaxCalculationResult,
  type TaxLineItemInput,
} from "../../thirdPartyIntegrations/taxService";

export {
  calculateDynamicSalesTax,
  inferTaxCategory,
  normalizeStateCode,
  type TaxAddressInput,
  type TaxCalculationResult,
  type TaxLineItemInput,
};

export type {
  PurchaseOrderLineItemProduct,
  PurchaseOrderLineItemPickupLocation,
  PurchaseOrderLineItemVariant,
  PurchaseOrderLineItemData,
  ProductItemCardLabels,
} from "./productTypes";
import type {
  PurchaseOrderLineItemProduct,
  PurchaseOrderLineItemVariant,
  PurchaseOrderLineItemData,
  ProductItemCardLabels,
} from "./productTypes";

import type { OpsBaseComponentProps, OpsChipSpec, OpsImageClickPayload, OpsPolicyCallbacks } from "../../models";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";

export interface ProductItemCardProps
  extends OpsBaseComponentProps,
    OpsPolicyCallbacks<PurchaseOrderLineItemData> {
  /** Single item mode */
  item?: PurchaseOrderLineItemData;
  /** Multi-item mode: pass an array of items */
  items?: PurchaseOrderLineItemData[];
  /** Alias for items */
  products?: PurchaseOrderLineItemData[];
  labels: ProductItemCardLabels;
  productDetailsLabels: ProductSubDetailsComponentLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  isExpanded?: boolean;
  isView?: boolean;
  disabled?: boolean;
  onToggleExpand?: () => void;
  onRemove?: () => void;
  onRemoveProduct?: (productId: number, productVariantId?: number) => void;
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

  /** Shipping / delivery address for dynamic sales tax calculation */
  shippingAddress?: TaxAddressInput;
  deliveryAddress?: TaxAddressInput;
  /** Callback notifying caller when tax is dynamically calculated */
  onTaxCalculated?: (result: TaxCalculationResult) => void;
  onTaxChange?: (amount: number, status: "ready" | "pending" | "needs-address" | "unsupported" | "error") => void;
  /** Callback when items list changes in multi-item mode */
  onItemsChange?: (items: PurchaseOrderLineItemData[]) => void;
  /** Optional custom OpsCard chips rendered via GridChip. */
  chips?: readonly OpsChipSpec[];
  /** Called when a product image or gallery thumbnail is clicked. */
  onImageClick?: (image: OpsImageClickPayload, item?: PurchaseOrderLineItemData) => void;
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
  pricePerUnit?: number;
  quantity: number;
  discount?: number;
  isDiscountPercent?: boolean;
  pricing?: { pricePerUnit?: number; listPrice?: number; price?: number; discount?: number; isDiscountPercent?: boolean };
  variant?: { price?: number };
}) => {
  const unitPrice = item.pricing?.pricePerUnit ?? item.pricePerUnit ?? 0;
  const discount = Math.max(0, item.pricing?.discount ?? item.discount ?? 0);
  const isDiscountPercent = item.pricing?.isDiscountPercent ?? item.isDiscountPercent;
  const cataloguePrice = item.pricing?.listPrice ?? item.pricing?.price ?? item.variant?.price;
  const fallbackPrice =
    discount <= 0
      ? unitPrice
      : isDiscountPercent && discount < 100
        ? unitPrice / (1 - discount / 100)
        : isDiscountPercent
          ? unitPrice
          : unitPrice + discount;
  const originalUnitPrice = roundPurchaseOrderAmount(
    Math.max(unitPrice, cataloguePrice ?? fallbackPrice),
  );
  const unitDiscount = roundPurchaseOrderAmount(
    Math.max(0, originalUnitPrice - unitPrice),
  );
  const grossSubtotal = roundPurchaseOrderAmount(
    originalUnitPrice * item.quantity,
  );
  const netSubtotal = roundPurchaseOrderAmount(
    unitPrice * item.quantity,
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

const formatLabel = (template: string, values: Record<string, string | number>): string =>
  Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, String(value)),
    template,
  );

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

const FALLBACK_PRODUCT_IMAGES: string[] = [
  "/products/quilted-jacket.jpg",
  "/products/field-jacket.svg",
  "/products/outerwear-rack.jpg",
  "/products/packing-kit.svg",
];

const getFallbackProductImage = (productId: number, title?: string): { url: string; label: string } => {
  const seed = Math.abs(productId || (title ? title.length : 0));
  const url = FALLBACK_PRODUCT_IMAGES[seed % FALLBACK_PRODUCT_IMAGES.length]!;
  return { url, label: title || "Product image" };
};

/**
 * Single item card rendering component
 */
function SingleProductItemCard({
  item,
  testId: providedTestId,
  labels,
  productDetailsLabels,
  inventoryDialog,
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
  chips,
  onWarrantyClick,
  onReturnPolicyClick,
}: ProductItemCardProps & { item: PurchaseOrderLineItemData }): JSX.Element {
  const resolvedPricePerUnit = item.pricing?.pricePerUnit ?? item.pricePerUnit ?? 0;
  const resolvedDiscount = item.pricing?.discount ?? item.discount;
  const resolvedIsDiscountPercent = item.pricing?.isDiscountPercent ?? item.isDiscountPercent;
  const currency = item.pricing?.currency ?? item.currency ?? item.product?.currency ?? "USD";
  const locale = item.pricing?.locale ?? item.locale ?? item.product?.locale ?? getLocale();
  const currencyCountryCode =
    item.pricing?.currencyCountryCode ?? item.currencyCountryCode ?? item.product?.currencyCountryCode;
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
    item.availability?.availableQuantity ??
    item.availability?.totalAvailableStock ??
    item.variant?.availableQuantity ??
    item.totalAvailableStock ??
    item.product?.totalAvailableStock ??
    null;
  const [priceDraft, setPriceDraft] = useState(String(resolvedPricePerUnit));
  const [quantityInput, setQuantityInput] = useState(String(item.quantity));
  const isEditingPrice = useRef(false);

  useEffect(() => {
    if (!isEditingPrice.current) {
      setPriceDraft(String(resolvedPricePerUnit));
    }
  }, [resolvedPricePerUnit]);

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

  const effectiveUnitPrice = parsePriceDraft(priceDraft) ?? resolvedPricePerUnit;
  const rawQuantity = parseQuantityInput(quantityInput);
  const effectiveQuantity = quantityInput.trim() === "" ? 0 : rawQuantity;

  const { originalUnitPrice, unitDiscount, grossSubtotal, netSubtotal, discountTotal } =
    getPurchaseOrderLineAmounts({
      ...item,
      pricePerUnit: effectiveUnitPrice,
      discount: resolvedDiscount,
      isDiscountPercent: resolvedIsDiscountPercent,
      pricing: item.pricing ? { ...item.pricing, pricePerUnit: effectiveUnitPrice } : undefined,
      quantity: effectiveQuantity,
    });

  const mergedProductFallback = {
    ...(item as unknown as Record<string, unknown>),
    ...(item.pricing ?? {}),
    ...(item.specifications ?? {}),
    ...(item.packaging ?? {}),
    ...(item.availability ?? {}),
    ...(item.flags ?? {}),
    ...(item.description ?? {}),
    price: item.pricing?.listPrice ?? item.pricing?.price ?? item.pricing?.pricePerUnit ?? item.pricePerUnit,
  };

  const resolvedProduct: PurchaseOrderLineItemProduct | undefined =
    item.product ?? (mergedProductFallback as unknown as PurchaseOrderLineItemProduct);

  const selectedVariant: PurchaseOrderLineItemVariant | undefined =
    item.variant ??
    (item as any).variantDetails ??
    item.product?.variants?.find(
      (candidate) => candidate.productVariantId === item.productVariantId,
    ) ??
    (item.sku
      ? (item.product?.variants?.find((v) => v.sku === item.sku) as PurchaseOrderLineItemVariant | undefined)
      : undefined) ??
    (item.product?.variants?.[2] as PurchaseOrderLineItemVariant | undefined) ??
    (mergedProductFallback as unknown as PurchaseOrderLineItemVariant);

  const colorValue = displayValue(selectedVariant?.color ?? resolvedProduct?.color);
  const colorLabel = selectedVariant?.colorLabel ?? resolvedProduct?.colorLabel;
  const sizeLabel = selectedVariant?.sizeLabel?.trim();
  const packagingLabel =
    selectedVariant?.packageType?.trim() ||
    selectedVariant?.packagingLabel?.trim() ||
    item.packaging?.packageType?.trim() ||
    item.packaging?.packagingLabel?.trim() ||
    resolvedProduct?.packageType?.trim() ||
    resolvedProduct?.packagingLabel?.trim();
  const variant = [sizeLabel, colorLabel, packagingLabel].filter(Boolean).join(" / ") ||
    (selectedVariant?.sizeLabel ?? item.variantLabel);
  const productAvailableFrom = selectedVariant?.itemAvailableFrom ?? resolvedProduct?.itemAvailableFrom;
  const productAvailabilityTimezone = selectedVariant?.itemAvailableFromTimezone ?? resolvedProduct?.itemAvailableFromTimezone;
  const modifiedValue = selectedVariant?.itemModified ?? resolvedProduct?.itemModified;
  const alcoholValue = selectedVariant?.isAlcohol ?? resolvedProduct?.isAlcohol;
  const hazardousValue = selectedVariant?.isHazardous ?? resolvedProduct?.isHazardous;
  const isFragile = selectedVariant?.isFragile ?? resolvedProduct?.isFragile;
  const requiresShipping = selectedVariant?.requiresShipping ?? resolvedProduct?.requiresShipping ?? true;
  const catalogCurrency = selectedVariant?.currency ?? resolvedProduct?.currency ?? currency;
  const catalogPrice = selectedVariant?.price;
  const catalogDiscount = selectedVariant?.discount;
  const catalogDiscountLabel = catalogDiscount == null || catalogDiscount <= 0
    ? undefined
    : selectedVariant?.isDiscountPercent
      ? formatLabel(labels.discountPercentTemplate, { value: formatOpsNumber(catalogDiscount, locale, { maximumFractionDigits: 2 }) })
      : formatLabel(labels.discountTemplate, { value: formatOpsCurrency(catalogDiscount, { currency: catalogCurrency, locale }) });
  const locationNameById = new Map<number | undefined, string | undefined>(
    (resolvedProduct?.pickupLocations ?? []).map((location): [number | undefined, string | undefined] => [
      location.pickupLocation?.pickupLocationId,
      location.pickupLocation?.addressNickName,
    ]),
  );
  const variantPickupLocations = selectedVariant?.pickupLocations;
  const variantLocationQuantities = selectedVariant?.pickupLocationQuantities ?? resolvedProduct?.pickupLocationQuantities;
  const resolveLocationName = (
    location: { pickupLocation?: { addressNickName?: string }; locationName?: string; name?: string },
    index: number,
  ) =>
    location.pickupLocation?.addressNickName?.trim() ||
    location.locationName?.trim() ||
    location.name?.trim() ||
    formatLabel(labels.pickupLocationIndexTemplate, { index: index + 1 });

  const pickupLocations = variantPickupLocations?.length
    ? variantPickupLocations
        .filter((location) => location.availableStock != null)
        .map((location, index) => ({
          id: location.pickupLocationId ?? location.pickupLocation?.pickupLocationId ?? index,
          name: resolveLocationName(location as { pickupLocation?: { addressNickName?: string }; locationName?: string; name?: string }, index),
          quantity: Number(location.availableStock),
          productCount: location.productCount,
          packageCount: location.packageCount,
          packageQuantity: location.packageQuantity,
        }))
    : variantLocationQuantities && Object.keys(variantLocationQuantities).length > 0
      ? Object.entries(variantLocationQuantities).map(([id, quantity]) => ({
          id,
          name: locationNameById.get(Number(id))?.trim() || formatLabel(labels.pickupLocationIdTemplate, { id }),
          quantity: Number(quantity),
        }))
      : (resolvedProduct?.pickupLocations ?? [])
          .filter((location) => location.availableStock != null)
          .map((location, index) => ({
            id: location.pickupLocationId ?? location.pickupLocation?.pickupLocationId ?? index,
            name: resolveLocationName(location as { pickupLocation?: { addressNickName?: string }; locationName?: string; name?: string }, index),
            quantity: Number(location.availableStock),
            productCount: location.productCount,
            packageCount: location.packageCount,
            packageQuantity: location.packageQuantity,
          }));

  const brand = resolvedProduct?.brand || item.brand;
  const category = item.category ?? resolvedProduct?.categoryFullPath;
  const taxCategory = resolvedProduct?.taxCategory ?? item.taxCategory;
  const material = selectedVariant?.material ?? resolvedProduct?.material;
  const minOrderQty = resolvedProduct?.minOrderQuantity;
  const maxOrderQty = resolvedProduct?.maxOrderQuantity;
  const returnWindowDays = resolvedProduct?.returnWindowDays;

  const flags: ProductSubDetailsFlag[] = [
    {
      label: labels.requiresShippingLabel ?? "Requires shipping",
      value: Boolean(requiresShipping),
      tone: requiresShipping ? "green" : "slate",
    },
    {
      label: labels.fragileLabel ?? "Fragile",
      value: Boolean(isFragile),
      tone: isFragile ? "amber" : "slate",
    },
    {
      label: labels.hazardousLabel ?? "Hazardous",
      value: Boolean(hazardousValue),
      tone: hazardousValue ? "rose" : "slate",
    },
    {
      label: labels.alcoholLabel ?? "Alcohol",
      value: Boolean(alcoholValue),
      tone: alcoholValue ? "amber" : "slate",
    },
  ];

  const productInformation: ProductSubDetailsRow[] = [
    [labels.productInformationLabels.variantId, displayValue(selectedVariant?.productVariantId ?? item.productVariantId ?? (item.productId ? `${item.productId}-01` : undefined)), undefined, "tag"],
    [labels.productInformationLabels.variant, displayValue(variant), undefined, "tag"],
    [labels.productInformationLabels.sku, displayValue(selectedVariant?.sku ?? item.sku), undefined, "barcode"],
    [labels.productInformationLabels.brand ?? "Brand", displayValue(brand), undefined, "tag"],
    [labels.productInformationLabels.category ?? "Category", displayValue(category), undefined, "box"],
    [labels.productInformationLabels.taxCategory ?? "Tax category", displayValue(taxCategory), undefined, "percent"],
    [labels.productInformationLabels.material ?? "Material", displayValue(material), undefined, "shirt"],
    [labels.productInformationLabels.catalogPrice, catalogPrice == null ? undefined : formatOpsCurrency(catalogPrice, { currency: catalogCurrency, locale }), "catalogPrice", "currency"],
    [labels.productInformationLabels.variantDiscount, catalogDiscountLabel, "variantDiscount", "percent"],
    [labels.productInformationLabels.certificate, displayValue(selectedVariant?.certificate ?? resolvedProduct?.certificate), undefined, "shield-check"],
    [labels.productInformationLabels.hsCode, displayValue(selectedVariant?.hsCode ?? resolvedProduct?.hsCode), undefined, "barcode"],
    [
      labels.productInformationLabels.country,
      displayValue(
        selectedVariant?.countryOfManufacture ?? resolvedProduct?.countryOfManufacture,
      ),
      "country",
      "globe",
    ],
    [labels.productInformationLabels.condition, displayValue(selectedVariant?.condition ?? resolvedProduct?.condition), undefined, "check"],
    [labels.productInformationLabels.dateOfManufacture, formatVariantDate(selectedVariant?.dateOfManufacture ?? resolvedProduct?.dateOfManufacture), undefined, "calendar"],
    [labels.productInformationLabels.expiryDate, formatVariantDate(selectedVariant?.expiryDate ?? resolvedProduct?.expiryDate), undefined, "calendar"],
    [labels.productInformationLabels.availableFrom, formatVariantDate(productAvailableFrom, productAvailabilityTimezone), undefined, "clock"],
    [
      labels.productInformationLabels.availableQuantity,
      displayValue(selectedVariant?.availableQuantity ?? resolvedProduct?.availableQuantity ?? resolvedProduct?.totalAvailableStock),
      undefined,
      "cube",
    ],
    [labels.productInformationLabels.minOrderQuantity ?? "Min order qty", displayValue(minOrderQty), undefined, "package"],
    [labels.productInformationLabels.maxOrderQuantity ?? "Max order qty", displayValue(maxOrderQty), undefined, "package"],
    [labels.productInformationLabels.returnWindow ?? "Return window", returnWindowDays != null ? `${returnWindowDays} days` : undefined, undefined, "clock"],
  ].filter((entry): entry is ProductSubDetailsRow => Boolean(entry[1]));

  const dimensions = [
    selectedVariant?.length ?? resolvedProduct?.length,
    selectedVariant?.breadth ?? resolvedProduct?.breadth,
    selectedVariant?.height ?? resolvedProduct?.height,
  ];
  const dimensionsLabel = dimensions.every((value) => value != null)
    ? formatLabel(labels.dimensionsTemplate, { length: dimensions[0]!, breadth: dimensions[1]!, height: dimensions[2]!, unit: labels.dimensionUnit })
    : undefined;
  const weightValue = selectedVariant?.weightKgs ?? resolvedProduct?.weightKgs;
  const weightLabel = displayValue(weightValue) ? formatLabel(labels.weightTemplate, { value: weightValue!, unit: labels.weightUnit }) : undefined;

  const packageDimensions = [
    selectedVariant?.packageLength ?? resolvedProduct?.packageLength,
    selectedVariant?.packageBreadth ?? resolvedProduct?.packageBreadth,
    selectedVariant?.packageHeight ?? resolvedProduct?.packageHeight,
  ];
  const packageDimensionsLabel = packageDimensions.every((value) => value != null)
    ? formatLabel(labels.dimensionsTemplate, { length: packageDimensions[0]!, breadth: packageDimensions[1]!, height: packageDimensions[2]!, unit: labels.dimensionUnit })
    : undefined;
  const packageWeightValue = selectedVariant?.packageWeightKgs ?? resolvedProduct?.packageWeightKgs;
  const packageWeightLabel = displayValue(packageWeightValue) ? formatLabel(labels.weightTemplate, { value: packageWeightValue!, unit: labels.weightUnit }) : undefined;
  const packagingType = packagingLabel;

  const specifications: ProductSubDetailsRow[] = [
    [labels.specificationLabels.dimensions, dimensionsLabel, undefined, "ruler"],
    [labels.specificationLabels.weight, weightLabel, undefined, "weight"],
    [labels.specificationLabels.packageDimensions ?? "Package dimensions", packageDimensionsLabel, undefined, "box"],
    [labels.specificationLabels.packageWeight ?? "Package weight", packageWeightLabel, undefined, "weight"],
    [labels.specificationLabels.packagingType ?? "Packaging type", displayValue(packagingType), undefined, "package"],
    [labels.specificationLabels.colorValue, colorValue || colorLabel, "color", "palette"],
    [
      labels.specificationLabels.modelAndUpc,
      [selectedVariant?.model ?? resolvedProduct?.model, selectedVariant?.upc ?? resolvedProduct?.upc]
        .map(displayValue)
        .filter((value): value is string => Boolean(value))
        .join(" / ") || undefined,
      undefined,
      "barcode",
    ],
    [labels.specificationLabels.modified, modifiedValue ? labels.booleanTrueLabel : labels.booleanFalseLabel, undefined, "spark"],
    [labels.specificationLabels.alcohol, alcoholValue == null ? undefined : alcoholValue ? labels.booleanTrueLabel : labels.booleanFalseLabel, undefined, "spark"],
    [labels.specificationLabels.hazardousMaterial, hazardousValue == null ? undefined : hazardousValue ? labels.booleanTrueLabel : labels.booleanFalseLabel, undefined, "shield-check"],
  ].filter((entry): entry is ProductSubDetailsRow => Boolean(entry[1]));
  const returnPolicy =
    resolvedProduct?.returnPolicy ??
    resolvedProduct?.returnPolicies?.[resolvedProduct.returnPolicies.length - 1]?.returnPolicy ??
    "";
  const policyTestId = `purchase-order-product-policy-${item.productId}-${item.productVariantId ?? "legacy"}`;
  const testId = providedTestId ?? item.testId ?? `purchase-order-line-item-${item.productId}-${item.productVariantId ?? "product"}`;
  const productTitle = item.productTitle ?? item.title ?? item.product?.title ?? formatLabel(labels.fallbackProductTitleTemplate, { productId: item.productId });
  const canEdit = !isView && !disabled && Boolean(onUpdateProduct || onQuantityChange);
  const maxQuantity =
    totalAvailableStock != null && totalAvailableStock >= 1
      ? totalAvailableStock
      : null;

  // Resolve candidate images, guaranteed fallback so avatar "P" is never rendered
  const candidateImages = item.images?.length
    ? item.images.map((img) => ({ src: img.url, alt: img.name ?? img.label }))
    : item.product?.images?.map((img) => ({ src: img.url, alt: img.label })) ??
      (item.mainImageUrl || item.productImageUrl
        ? [{ src: (item.mainImageUrl ?? item.productImageUrl)!, alt: item.title ?? productTitle }]
        : []);

  const fallbackImage = getFallbackProductImage(item.productId, productTitle);
  const images = candidateImages.length > 0 ? candidateImages : [{ src: fallbackImage.url, alt: fallbackImage.label }];

  const lineItemVariants = item.product?.variants;
  const imageVariants: ProductGalleryVariantSource[] | undefined = lineItemVariants?.length
    ? lineItemVariants.map((v) => {
        const variantImgList = v.images
          ? Object.entries(v.images).map(([key, url]) => ({ url, label: key }))
          : images.map((img) => ({ url: img.src, label: img.alt }));
        return {
          id: v.productVariantId,
          label: [v.sizeLabel?.trim(), v.colorLabel?.trim()].filter(Boolean).join(" · ") || formatLabel(labels.variantFallbackTemplate, { variantId: v.productVariantId ?? "" }),
          sizeLabel: v.sizeLabel,
          colorLabel: v.colorLabel,
          color: v.color,
          colorHex: v.color,
          previewUrl: variantImgList[0]?.url,
          images: variantImgList,
        };
      })
    : undefined;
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
      ? formatLabel(labels.discountPercentTemplate, { value: itemDiscountPercent })
      : unitDiscount > 0
        ? formatLabel(labels.discountTemplate, { value: formatOpsCurrency(unitDiscount, currencyFormatOptions) })
        : undefined;
  const effectiveTax = taxRatePercent != null
    ? roundPurchaseOrderAmount(netSubtotal * (taxRatePercent / 100))
    : taxAmount != null
      ? Math.max(0, taxAmount)
      : 0;
  const lineTotal = roundPurchaseOrderAmount(netSubtotal + effectiveTax);
  const availabilityLabel = totalAvailableStock == null
    ? labels.availabilityLabels.unavailable
    : totalAvailableStock > 0
      ? labels.availabilityLabels.inStock
      : labels.availabilityLabels.outOfStock;

  const commitPriceChange = (value: number | null): void => {
    isEditingPrice.current = false;
    const nextPrice = value ?? resolvedPricePerUnit;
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
      setPriceDraft(String(resolvedPricePerUnit));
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
    <div className="product-item-card" data-test-id={testId} data-testid={testId}>
      <CardFrame
        data={item}
        variant="order-line"
        ariaLabel={formatLabel(labels.rootAriaLabelTemplate, { productTitle, quantity: item.quantity })}
        testId={`${testId}-card`}
      >
        <div className="ops-line-item__top" data-test-id={`${testId}-top`} data-testid={`${testId}-top`}>
          <div className="ops-line-item__media" data-test-id={`${testId}-media`} data-testid={`${testId}-media`}>
            {imageGalleryTrigger ?? (
              <ProductImageGallery
                labels={labels.imageGalleryLabels}
                images={images}
                imageVariants={imageVariants}
                initialVariantId={item.productVariantId}
                title={productTitle}
                variantLabel={variant}
                testId={`${testId}-gallery`}
              />
            )}
          </div>
          <GridProductDetailsCell
            imageGalleryLabels={labels.imageGalleryLabels}
            framed={false}
            data={{
              productId: item.productId,
              title: productTitle,
              brand,
              sizeLabel,
              colorLabel,
              color: selectedVariant?.color ?? item.product?.color,
              packagingLabel,
              variantLabel: !sizeLabel && !colorLabel && !packagingLabel ? variant?.replace(/^size(?:\/variant)?\s*:\s*/i, "") : undefined,
            }}
            price={formatOpsCurrency(effectiveUnitPrice, currencyFormatOptions)}
            compareAtPrice={unitDiscount > 0 ? formatOpsCurrency(originalUnitPrice, currencyFormatOptions) : undefined}
            discountLabel={discountChipLabel}
            availabilityLabel={availabilityLabel}
            availabilityTone={totalAvailableStock == null ? "neutral" : totalAvailableStock > 0 ? "success" : "error"}
            density="compact"
            showImage={false}
            showCategories={false}
            testId={`${testId}-product-details`}
            className="ops-line-item__identity"
          />
          {!isView && onRemove && (
            <div className="ops-line-item__actions" data-test-id={`${testId}-actions`} data-testid={`${testId}-actions`}>
              <OpsPressable
                type="button"
                className="ops-line-item__remove"
                data-test-id={`${testId}-remove`} data-testid={`${testId}-remove`}
                disabled={disabled}
                onClick={onRemove}
                aria-label={labels.removeItemAriaLabel}
              >
                <span className="ops-line-item__remove-icon" data-test-id={`${testId}-remove-icon`} data-testid={`${testId}-remove-icon`}><Icon name="trash" size={25} /></span>
                <OpsText kind="inherit" component="span" data-test-id={`${testId}-remove-label`} data-testid={`${testId}-remove-label`}>{labels.removeItemLabel}</OpsText>
              </OpsPressable>
            </div>
          )}
        </div>

        <div className="ops-line-item__rule" />

        <div className="ops-line-item__pricing" data-test-id={`${testId}-pricing`} data-testid={`${testId}-pricing`}>
          <div className="ops-line-item__field" data-test-id={`${testId}-quantity-field`} data-testid={`${testId}-quantity-field`}>
            <OpsText kind="inherit" component="span" className="ops-line-item__field-label" data-test-id={`${testId}-quantity-label`} data-testid={`${testId}-quantity-label`}>{labels.quantityLabel}</OpsText>
            {canEdit ? (
              <div className="ops-line-item__quantity-stepper" data-test-id={`${testId}-quantity-stepper`} data-testid={`${testId}-quantity-stepper`}>
                <OpsPressable
                  type="button"
                  aria-label={formatLabel(labels.decreaseQuantityAriaLabelTemplate, { productTitle })}
                  disabled={effectiveQuantity <= 1}
                  onClick={() => stepQuantity(-1)}
                  data-test-id={`${testId}-quantity-decrease`}
                  data-testid={`${testId}-quantity-decrease`}
                >−</OpsPressable>
                <TextFieldInput
                  className="ops-line-item__quantity-input"
                  type="number"
                  fullWidth={false}
                  value={quantityInput}
                  inputProps={{
                    "data-test-id": `${testId}-quantity-input`,
                    "data-testid": `${testId}-quantity-input`,
                    "aria-label": formatLabel(labels.quantityAriaLabelTemplate, { productTitle }),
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
                  aria-label={formatLabel(labels.increaseQuantityAriaLabelTemplate, { productTitle })}
                  disabled={maxQuantity != null && effectiveQuantity >= maxQuantity}
                  onClick={() => stepQuantity(1)}
                  data-test-id={`${testId}-quantity-increase`}
                  data-testid={`${testId}-quantity-increase`}
                >+</OpsPressable>
              </div>
            ) : (
              <div className="ops-line-item__value-box" data-test-id={`${testId}-quantity-value`} data-testid={`${testId}-quantity-value`}>{formatOpsNumber(effectiveQuantity, locale)}</div>
            )}
          </div>

          <div className="ops-line-item__field" data-test-id={`${testId}-unit-price-field`} data-testid={`${testId}-unit-price-field`}>
            <OpsText kind="inherit" component="span" className="ops-line-item__field-label" data-test-id={`${testId}-unit-price-label`} data-testid={`${testId}-unit-price-label`}>{labels.pricePerUnitLabel}</OpsText>
            {canEdit ? (
              <div className="product-item-card__field">
                <CurrencyNumberInput
                  id={`${testId}-unit-price-input`}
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
                    "aria-label": formatLabel(labels.unitPriceAriaLabelTemplate, { productTitle }),
                    "data-test-id": `${testId}-unit-price-input`,
                    "data-testid": `${testId}-unit-price-input`,
                    min: 0,
                    step: 0.01,
                  }}
                />
              </div>
            ) : (
              <div className="ops-line-item__value-box" data-test-id={`${testId}-unit-price-value`} data-testid={`${testId}-unit-price-value`}>{formatOpsCurrency(resolvedPricePerUnit, currencyFormatOptions)}</div>
            )}
            <span className="ops-line-item__unit-discount" data-test-id={`${testId}-discount-details`} data-testid={`${testId}-discount-details`}>
              {unitDiscount > 0 ? (
                <>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <s data-test-id={`${testId}-original-unit-price`} data-testid={`${testId}-original-unit-price`}>{formatLabel(labels.wasPriceTemplate, { price: formatOpsCurrency(originalUnitPrice, currencyFormatOptions) })}</s>
                    {discountChipLabel && (
                      <GridChip
                        label={discountChipLabel}
                        color="#be123c"
                        variant="outlined"
                        size="small"
                        testId={`${testId}-pricing-discount`}
                        title={discountChipLabel}
                        aria-label={formatLabel(labels.discountAriaLabelTemplate, { discount: discountChipLabel })}
                      />
                    )}
                  </span>
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-test-id={`${testId}-discount-applied`} data-testid={`${testId}-discount-applied`}>{formatLabel(labels.discountAppliedTemplate, { amount: formatOpsCurrency(unitDiscount, currencyFormatOptions) })}</OpsText>
                </>
              ) : (
                <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-test-id={`${testId}-no-discount`} data-testid={`${testId}-no-discount`}>{labels.noDiscountLabel}</OpsText>
              )}
            </span>
          </div>

          <div className="ops-line-item__total" data-test-id={`${testId}-totals`} data-testid={`${testId}-totals`}>
            <OpsText kind="inherit" component="span" className="ops-line-item__total-heading" data-test-id={`${testId}-total-heading`} data-testid={`${testId}-total-heading`}>{labels.itemTotalLabel}</OpsText>
            <div className="ops-line-item__total-rows" data-test-id={`${testId}-total-rows`} data-testid={`${testId}-total-rows`}>
              <span data-test-id={`${testId}-subtotal`} data-testid={`${testId}-subtotal`}><OpsText kind="inherit" component="span" data-test-id={`${testId}-subtotal-label`} data-testid={`${testId}-subtotal-label`}>{labels.subtotalLabel}</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-test-id={`${testId}-subtotal-value`} data-testid={`${testId}-subtotal-value`}>{formatOpsCurrency(grossSubtotal, currencyFormatOptions)}</OpsText></span>
              {(taxAmount != null || taxMessage || taxRatePercent != null || taxPending) && (
                <span data-test-id={`${testId}-tax`} data-testid={`${testId}-tax`}>
                  <OpsText kind="inherit" component="span" data-test-id={`${testId}-tax-label`} data-testid={`${testId}-tax-label`}>{taxRatePercent != null ? formatLabel(labels.taxRateLabelTemplate, { rate: formatOpsNumber(taxRatePercent, locale, { maximumFractionDigits: 4 }) }) : labels.taxLabel}</OpsText>
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-test-id={`${testId}-tax-value`} data-testid={`${testId}-tax-value`}>{taxPending ? labels.taxPendingLabel : (taxRatePercent != null || taxAmount != null) ? formatOpsCurrency(effectiveTax, currencyFormatOptions) : taxMessage}</OpsText>
                </span>
              )}
              {discountTotal > 0 && (
                <span className="is-discount" data-test-id={`${testId}-discount-total`} data-testid={`${testId}-discount-total`}><OpsText kind="inherit" component="span" data-test-id={`${testId}-discount-total-label`} data-testid={`${testId}-discount-total-label`}>{labels.totalDiscountLabel}</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-test-id={`${testId}-discount-total-value`} data-testid={`${testId}-discount-total-value`}>−{formatOpsCurrency(discountTotal, currencyFormatOptions)}</OpsText></span>
              )}
            </div>
            <div className="ops-line-item__final-total" data-test-id={`${testId}-final-total`} data-testid={`${testId}-final-total`}>
              <OpsText kind="inherit" component="span" data-test-id={`${testId}-final-total-label`} data-testid={`${testId}-final-total-label`}>{labels.totalLabel}</OpsText>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-test-id={`${testId}-final-total-value`} data-testid={`${testId}-final-total-value`}>{taxPending ? labels.taxPendingLabel : formatOpsCurrency(lineTotal, currencyFormatOptions)}</OpsText>
            </div>
          </div>
        </div>

        {(onToggleExpand || isExpanded) && (
          <>
            <div className="ops-line-item__rule ops-line-item__rule--details" />
            <div className="ops-line-item__details-row" data-test-id={`${testId}-details-row`} data-testid={`${testId}-details-row`}>
              {onToggleExpand ? (
                <OpsPressable
                  type="button"
                  className="ops-line-item__details-toggle"
                  style={{ color: "#47675f" }}
                  aria-expanded={isExpanded}
                  onClick={onToggleExpand}
                  data-test-id={`${testId}-details-toggle`}
                  data-testid={`${testId}-details-toggle`}
                >
                  <Icon name="chevron-right" size={19} />
                  <span data-test-id={`${testId}-details-toggle-label`} data-testid={`${testId}-details-toggle-label`}>{isExpanded ? labels.hideProductDetailsLabel : labels.showProductDetailsLabel}</span>
                </OpsPressable>
              ) : <span />}
            </div>
            {isExpanded && (
              <div className="ops-line-item__details-content" data-test-id={`${testId}-details-content`} data-testid={`${testId}-details-content`}>
                <div className="product-item-card__expanded" data-test-id={`${testId}-details-panel`} data-testid={`${testId}-details-panel`}>
                  <ProductSubDetailsComponent
                    framed={false}
                    labels={productDetailsLabels}
                    inventoryDialog={inventoryDialog}
                    chips={chips}
                    onWarrantyClick={(w) => {
                      onWarrantyClick?.(w, item);
                    }}
                    onReturnPolicyClick={(r, days) => {
                      onReturnPolicyClick?.(r, days, item);
                    }}
                    data={{
                      flags,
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
                      descriptionHtml: selectedVariant?.descriptionHtml ?? resolvedProduct?.descriptionHtml,
                      notes: selectedVariant?.notes ?? resolvedProduct?.notes,
                      modificationHtml: selectedVariant?.modificationHtml ?? resolvedProduct?.modificationHtml,
                      pickupLocations,
                      warrantyInformation: resolvedProduct?.warrantyInformation,
                      returnPolicy,
                      returnWindowDays: returnWindowDays ?? resolvedProduct?.returnWindowDays,
                    }}
                    testId={`${testId}-product-sub-details`}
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
}

/**
 * ProductItemCard: Supports both single-item mode (item prop) and
 * plug-and-play multi-item mode (items or products prop), with automatic dynamic
 * sales tax calculation via OpenSalesTax / third-party service based on delivery address.
 */
export const ProductItemCard = memo((props: ProductItemCardProps): JSX.Element | null => {
  const {
    item,
    items,
    products,
    labels,
    productDetailsLabels,
    inventoryDialog,
    isExpanded,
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
    shippingAddress,
    deliveryAddress,
    onTaxCalculated,
    onTaxChange,
    onItemsChange,
    className,
    testId,
  } = props;

  const lineItems = items ?? products;
  const isMulti = lineItems !== undefined && Array.isArray(lineItems);
  const effectiveAddress = shippingAddress ?? deliveryAddress;

  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [dynamicTax, setDynamicTax] = useState<TaxCalculationResult>({
    taxTotal: 0,
    status: "needs-address",
    lines: [],
    rateByLine: {},
  });
  const calculationIdRef = useRef(0);

  // Dynamic tax calculation effect for multi-item mode or single-item mode with address
  const activeLines = useMemo(() => {
    if (isMulti) return lineItems;
    if (item) return [item];
    return [];
  }, [isMulti, lineItems, item]);

  useEffect(() => {
    if (!effectiveAddress || activeLines.length === 0) {
      const emptyResult: TaxCalculationResult = {
        taxTotal: 0,
        status: !effectiveAddress ? "needs-address" : "ready",
        lines: [],
        rateByLine: {},
      };
      setDynamicTax(emptyResult);
      onTaxChange?.(emptyResult.taxTotal, emptyResult.status);
      onTaxCalculated?.(emptyResult);
      return;
    }

    const currentId = ++calculationIdRef.current;
    const taxInputLines: TaxLineItemInput[] = activeLines.map((l, index) => {
      const lineKey = `${l.productId}:${l.productVariantId ?? index}`;
      return {
        id: lineKey,
        amount: Math.max(0, (l.pricing?.pricePerUnit ?? l.pricePerUnit ?? 0) * l.quantity),
        category: l.category ?? l.product?.taxCategory ?? l.variant?.taxCategory,
        title: l.productTitle ?? l.title,
        sku: l.sku,
      };
    });

    calculateDynamicSalesTax(effectiveAddress, taxInputLines)
      .then((res) => {
        if (currentId !== calculationIdRef.current) return;
        setDynamicTax(res);
        onTaxChange?.(res.taxTotal, res.status);
        onTaxCalculated?.(res);
      })
      .catch(() => {
        if (currentId !== calculationIdRef.current) return;
        const errResult: TaxCalculationResult = {
          taxTotal: 0,
          status: "error",
          lines: [],
          rateByLine: {},
        };
        setDynamicTax(errResult);
        onTaxChange?.(0, "error");
        onTaxCalculated?.(errResult);
      });
  }, [
    effectiveAddress?.city,
    effectiveAddress?.country,
    effectiveAddress?.postalCode,
    effectiveAddress?.postal_code,
    effectiveAddress?.state,
    activeLines,
    onTaxChange,
    onTaxCalculated,
  ]);

  // If array is passed: render multiple cards with 16px vertical gap
  if (isMulti) {
    if (lineItems.length === 0) return null;

    return (
      <div
        className={`product-item-cards-list ${className ?? ""}`}
        data-test-id={testId ?? "product-item-cards-list"}
        data-testid={testId ?? "product-item-cards-list"}
        style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}
      >
        {lineItems.map((currentItem, index) => {
          const lineKey = `${currentItem.productId}:${currentItem.productVariantId ?? index}`;
          const currentExpanded = expandedKey === lineKey;
          const lineTaxData = dynamicTax.lines.find((l) => l.id === lineKey);
          const computedTax = lineTaxData?.tax ?? taxAmount;
          const computedRate = dynamicTax.rateByLine[lineKey] ?? taxRatePercent;

          const handleRemove = () => {
            if (props.onRemoveProduct) {
              props.onRemoveProduct(currentItem.productId, currentItem.productVariantId);
            }
            if (onItemsChange) {
              const next = lineItems.filter((_, i) => i !== index);
              onItemsChange(next);
            }
            onRemove?.();
          };

          const handleQtyChange = (qty: number) => {
            if (onItemsChange) {
              const next = lineItems.map((it, i) => i === index ? { ...it, quantity: qty } : it);
              onItemsChange(next);
            }
            onQuantityChange?.(qty);
            onUpdateProduct?.(
              currentItem.productId,
              currentItem.productVariantId,
              qty,
              currentItem.pricing?.pricePerUnit ?? currentItem.pricePerUnit ?? 0,
            );
          };

          const handleUpdate = (
            pid: number,
            vid: number | undefined,
            qty: number,
            price: number,
          ) => {
            if (onItemsChange) {
              const next = lineItems.map((it, i) =>
                i === index ? { ...it, quantity: qty, pricePerUnit: price } : it,
              );
              onItemsChange(next);
            }
            onUpdateProduct?.(pid, vid, qty, price);
          };

          return (
            <SingleProductItemCard
              key={lineKey}
              item={currentItem}
              testId={currentItem.testId ?? `${testId ?? "product-item-cards-list"}-item-${currentItem.productId}-${currentItem.productVariantId ?? index}`}
              labels={labels}
              productDetailsLabels={productDetailsLabels}
              inventoryDialog={inventoryDialog}
              isExpanded={currentExpanded}
              isView={isView}
              disabled={disabled}
              onToggleExpand={() => {
                const next = !currentExpanded;
                setExpandedKey(next ? lineKey : null);
                props.onToggleExpand?.();
              }}
              onRemove={onRemove || onItemsChange || props.onRemoveProduct ? () => {
                handleRemove();
              } : undefined}
              onQuantityChange={(qty) => {
                handleQtyChange(qty);
              }}
              onUpdateProduct={(pid, vid, qty, price) => {
                handleUpdate(pid, vid, qty, price);
              }}
              chips={props.chips}
              onImageClick={props.onImageClick}
              onWarrantyClick={props.onWarrantyClick}
              onReturnPolicyClick={props.onReturnPolicyClick}
              taxAmount={computedTax}
              taxRatePercent={computedRate}
              taxPending={taxPending || dynamicTax.status === "pending"}
              taxMessage={
                taxMessage ??
                (dynamicTax.status === "needs-address"
                  ? "Add an address to calculate tax"
                  : dynamicTax.status === "unsupported"
                    ? "Destination not supported for automated tax"
                    : dynamicTax.status === "error"
                      ? "Tax service temporarily unavailable"
                      : undefined)
              }
              imageGalleryTrigger={imageGalleryTrigger}
            />
          );
        })}
      </div>
    );
  }

  // Single item mode
  if (!item) return null;

  const lineKey = `${item.productId}:${item.productVariantId ?? "single"}`;
  const computedTax = dynamicTax.lines.find((l) => l.id === lineKey)?.tax ?? taxAmount;
  const computedRate = dynamicTax.rateByLine[lineKey] ?? taxRatePercent;

  return (
    <SingleProductItemCard
      item={item}
      testId={testId ?? item.testId}
      labels={labels}
      productDetailsLabels={productDetailsLabels}
      inventoryDialog={inventoryDialog}
      isExpanded={isExpanded}
      isView={isView}
      disabled={disabled}
      onToggleExpand={onToggleExpand}
      onRemove={onRemove}
      onQuantityChange={onQuantityChange}
      onUpdateProduct={onUpdateProduct}
      taxAmount={computedTax}
      taxRatePercent={computedRate}
      taxPending={taxPending || dynamicTax.status === "pending"}
      taxMessage={
        taxMessage ??
        (dynamicTax.status === "needs-address"
          ? "Add an address to calculate tax"
          : dynamicTax.status === "unsupported"
            ? "Destination not supported for automated tax"
            : dynamicTax.status === "error"
              ? "Tax service temporarily unavailable"
              : undefined)
      }
      imageGalleryTrigger={imageGalleryTrigger}
    />
  );
});

ProductItemCard.displayName = "ProductItemCard";

export default ProductItemCard;
