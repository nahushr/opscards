import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { OrderLineItemCard } from "../Order/OrderLineItemCard";
import { CurrencyNumberInput } from "../Primitives";
import ProductDetailsExpanded, {
  type ProductDetailsExpandedItem,
} from "./ProductDetailsExpanded";

export interface PurchaseOrderLineItemProduct {
  title?: string;
  color?: string;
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
  currency?: string;
  images?: Array<{ url: string; label?: string }>;
  variants?: Array<{
    productVariantId: number;
    sizeLabel?: string;
    colorLabel?: string;
    color?: string;
    availableQuantity?: number;
    price?: number;
    discount?: number;
    isDiscountPercent?: boolean;
    images?: Record<string, string>;
  }>;
}

export interface PurchaseOrderLineItemVariant {
  productVariantId?: number;
  sku?: string;
  certificate?: string;
  hsCode?: string;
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
  discount?: number;
  isDiscountPercent?: boolean;
  images?: Record<string, string>;
}

export interface PurchaseOrderLineItemData extends ProductDetailsExpandedItem {
  productId: number;
  productVariantId?: number;
  title?: string;
  productTitle?: string;
  sku?: string;
  variantLabel?: string;
  mainImageUrl?: string;
  productImageUrl?: string;
  quantity: number;
  pricePerUnit: number;
  currency?: string;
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
  const totalAvailableStock =
    item.variant?.availableQuantity ??
    item.totalAvailableStock ??
    item.product?.totalAvailableStock ??
    null;
  const { originalUnitPrice, unitDiscount, discountTotal } =
    getPurchaseOrderLineAmounts(item);
  const [priceDraft, setPriceDraft] = useState(String(item.pricePerUnit));
  const isEditingPrice = useRef(false);

  useEffect(() => {
    if (!isEditingPrice.current) {
      setPriceDraft(String(item.pricePerUnit));
    }
  }, [item.pricePerUnit]);

  const selectedVariant =
    item.variant ??
    item.product?.variants?.find(
      (candidate) => candidate.productVariantId === item.productVariantId,
    );
  const variant = selectedVariant?.sizeLabel ?? item.variantLabel;
  const testId = `purchase-order-line-item-${item.productId}-${item.productVariantId ?? "product"}`;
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
  const productImageUrl = item.mainImageUrl ?? item.productImageUrl ?? images[0]?.src;

  const parsePriceDraft = (value: string): number | null => {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized || normalized.endsWith(".")) return null;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : null;
  };

  const commitPriceChange = (value: number | null): void => {
    isEditingPrice.current = false;
    if (value === null || value === item.pricePerUnit) {
      setPriceDraft(String(item.pricePerUnit));
      return;
    }
    setPriceDraft(String(value));
    onUpdateProduct?.(
      item.productId,
      item.productVariantId,
      item.quantity,
      value,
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
      item.pricePerUnit,
    );
    onQuantityChange?.(constrainedQuantity);
  };

  return (
    <div className="product-item-card" data-test-id={testId}>
      <OrderLineItemCard
        data={{
          id: testId,
          productTitle: item.productTitle ?? item.title ?? item.product?.title ?? `Product #${item.productId}`,
          productImageUrl,
          images: images.length ? images : undefined,
          variant: variant ? `Variant: ${variant}` : undefined,
          sku: item.sku ?? item.variant?.sku,
          unitPrice: item.pricePerUnit,
          currency,
          quantity: item.quantity,
          subtotal: item.pricePerUnit * item.quantity,
          originalUnitPrice: unitDiscount > 0 ? originalUnitPrice : undefined,
          unitDiscountAmount: unitDiscount > 0 ? unitDiscount : undefined,
          discountAmount: discountTotal > 0 ? discountTotal : undefined,
          taxAmount,
          taxPending,
          taxLabel:
            taxMessage ??
            (taxRatePercent != null ? `${taxRatePercent}% tax` : undefined),
          taxRatePercent,
          locale: getLocale(),
          status:
            totalAvailableStock == null
              ? undefined
              : totalAvailableStock <= 0
                ? "Out of stock"
                : totalAvailableStock <= 5
                  ? "Low stock"
                  : "In stock",
          availabilityLabel:
            totalAvailableStock == null
              ? "Stock unavailable"
              : totalAvailableStock > 0
                ? "In stock"
                : "Out of stock",
        }}
        imageGalleryTrigger={imageGalleryTrigger}
        removeAction={
          !isView && onRemove
            ? {
                onClick: onRemove,
                disabled,
                label: "Remove",
                testId: `${testId}-remove`,
              }
            : undefined
        }
        onQuantityChange={canEdit && !disabled ? handleQuantityChange : undefined}
        minQuantity={1}
        maxQuantity={maxQuantity ?? undefined}
        quantityTestId={`${testId}-qty`}
        priceControl={
          canEdit ? (
            <div className="product-item-card__field">
              <CurrencyNumberInput
                id={`${testId}-price-input`}
                currency={currency}
                value={priceDraft}
                onChange={handlePriceChange}
                onBlur={handlePriceBlur}
                onKeyDown={handlePriceKeyDown}
                size="small"
                disabled={disabled}
                className="product-item-card__input product-item-card__price-input"
                inputProps={{
                  "aria-label": `Unit price for ${item.productTitle ?? item.title ?? "product"}`,
                  "data-test-id": `${testId}-price`,
                  min: 0,
                  step: 0.01,
                }}
              />
            </div>
          ) : undefined
        }
        detailsExpanded={isExpanded}
        onToggleDetails={onToggleExpand}
        detailsContent={
          <div className="product-item-card__expanded">
            <ProductDetailsExpanded item={item} />
          </div>
        }
      />
    </div>
  );
};

export default memo(ProductItemCard);
