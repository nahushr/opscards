import { useState } from "react";
import type { ChangeEvent, FocusEvent, ReactNode } from "react";
import { CurrencyNumberInput, SelectInput } from "../Primitives";
import type { ProductImage } from "../../types";
import { formatOpsCurrency, formatOpsNumber } from "../../utils/formatters";

export interface PurchaseOrderProductVariant {
  id: string | number;
  label: string;
  sku?: string;
  availableQuantity?: number | null;
  price: number;
  discount?: number;
  discountIsPercent?: boolean;
  currency?: string;
  images: ProductImage[];
  model?: string;
  weightKgs?: number;
  dimensions?: string;
}

export interface PurchaseOrderProductCardData {
  id: string | number;
  title: string;
  brand?: string;
  category?: string;
  condition?: string;
  model?: string;
  weightKgs?: number;
  dimensions?: string;
  currency?: string;
  variants: PurchaseOrderProductVariant[];
}

export interface PurchaseOrderProductSelection {
  variantId: string | number;
  quantity: number;
  unitPrice: number;
}

export interface PurchaseOrderProductCardProps {
  data: PurchaseOrderProductCardData;
  selectedVariantIds?: Array<string | number>;
  /** Host-provided product-grid image gallery, rendered over the card photo. */
  renderImageGalleryTrigger?: (variant: PurchaseOrderProductVariant) => ReactNode;
  onAddToOrder: (selection: PurchaseOrderProductSelection) => void;
}

const discountedPrice = (variant: PurchaseOrderProductVariant): number => {
  const discount = Math.max(0, variant.discount ?? 0);
  const discountAmount = variant.discountIsPercent
    ? (variant.price * discount) / 100
    : discount;
  return Math.max(0, variant.price - discountAmount);
};

function VariantPhoto({
  images,
  title,
  galleryTrigger,
}: {
  images?: ProductImage[];
  title: string;
  galleryTrigger?: ReactNode;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const list = images ?? [];
  const image = list[activeIndex];

  const move = (direction: -1 | 1) => {
    if (!list.length) return;
    setActiveIndex((current) => (current + direction + list.length) % list.length);
  };

  return (
    <div className="ops-po-product-card__photo" role="group" aria-label={`${title} variant photos`}>
      {galleryTrigger ? (
        <div className="ops-po-product-card__gallery-trigger">{galleryTrigger}</div>
      ) : image ? (
        <img src={image.src} alt={image.alt ?? title} />
      ) : (
        <div className="ops-po-product-card__photo-empty" aria-label="No photos for this variant">
          <span aria-hidden="true">◇</span>
        </div>
      )}
      {!galleryTrigger && list.length > 1 && (
        <>
          <button
            type="button"
            className="ops-po-product-card__photo-control ops-po-product-card__photo-control--previous"
            aria-label="Previous variant photo"
            data-test-id={`variant-photo-previous-${title.replace(/\s+/g, "-").toLowerCase()}`}
            onClick={() => move(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="ops-po-product-card__photo-control ops-po-product-card__photo-control--next"
            aria-label="Next variant photo"
            data-test-id={`variant-photo-next-${title.replace(/\s+/g, "-").toLowerCase()}`}
            onClick={() => move(1)}
          >
            ›
          </button>
          <div className="ops-po-product-card__photo-dots" aria-live="polite">
            {list.map((photo, index) => (
              <button
                type="button"
                key={`${photo.src}-${index}`}
                className={`ops-po-product-card__photo-dot${index === activeIndex ? " is-active" : ""}`}
                aria-label={`Show variant photo ${index + 1}`}
                aria-current={index === activeIndex}
                data-test-id={`variant-photo-${index + 1}-${title.replace(/\s+/g, "-").toLowerCase()}`}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function PurchaseOrderProductCard({
  data,
  selectedVariantIds = [],
  renderImageGalleryTrigger,
  onAddToOrder,
}: PurchaseOrderProductCardProps) {
  const variants = data.variants;
  const isAdded = (variantId: string | number) =>
    selectedVariantIds.some((selectedId) => String(selectedId) === String(variantId));
  const firstAvailableVariant = variants.find((variant) => !isAdded(variant.id));
  const [selectedVariantId, setSelectedVariantId] = useState(
    String(firstAvailableVariant?.id ?? variants[0]?.id ?? ""),
  );
  const selectedVariant = variants.find((variant) => String(variant.id) === selectedVariantId)
    ?? firstAvailableVariant
    ?? variants[0];
  const [quantity, setQuantity] = useState(1);
  const [quantityDraft, setQuantityDraft] = useState("1");
  const [priceDraft, setPriceDraft] = useState(() =>
    selectedVariant ? String(discountedPrice(selectedVariant)) : "0",
  );

  if (!selectedVariant) return null;

  const currency = selectedVariant.currency ?? data.currency ?? "USD";
  const originalPrice = selectedVariant.price;
  const listedPrice = discountedPrice(selectedVariant);
  const currentPrice = priceDraft.trim() ? Number(priceDraft.replace(/,/g, "")) : Number.NaN;
  const safePrice = Number.isFinite(currentPrice) ? currentPrice : discountedPrice(selectedVariant);
  const savings = Math.max(0, originalPrice - listedPrice);
  const maxQuantity = selectedVariant.availableQuantity;
  const alreadyAdded = isAdded(selectedVariant.id);
  const outOfStock = maxQuantity != null && maxQuantity <= 0;
  const stockUnavailable = maxQuantity == null;
  const formatCurrency = (value: number) => formatOpsCurrency(value, { currency, locale: "en-US" });
  const model = selectedVariant.model ?? data.model;
  const weight = selectedVariant.weightKgs ?? data.weightKgs;
  const dimensions = selectedVariant.dimensions ?? data.dimensions;
  const availability = outOfStock
    ? "Out of stock"
    : maxQuantity == null
      ? "Stock unavailable"
      : `${formatOpsNumber(maxQuantity, "en-US")} available`;
  const leftMetadata = [
    { label: "SKU", value: selectedVariant.sku || String(data.id), className: "ops-po-product-card__meta-item--sku" },
    ...(model ? [{ label: "Model", value: model, className: "" }] : []),
    ...(dimensions ? [{ label: "Dimensions", value: dimensions, className: "" }] : []),
  ];
  const rightMetadata = [
    { label: "Availability", value: availability, className: `ops-po-product-card__meta-item--availability${outOfStock ? " is-empty" : ""}` },
    ...(weight != null ? [{ label: "Weight", value: `${weight} kg`, className: "" }] : []),
    ...(data.condition ? [{ label: "Condition", value: data.condition, className: "" }] : []),
  ];

  const handleVariantChange = (event: { target: { value: unknown } }) => {
    const nextVariant = variants.find((variant) => String(variant.id) === String(event.target.value));
    if (!nextVariant) return;
    setSelectedVariantId(String(nextVariant.id));
    setQuantity(1);
    setQuantityDraft("1");
    setPriceDraft(String(discountedPrice(nextVariant)));
  };

  const handleQuantityChange = (value: string) => {
    setQuantityDraft(value);
    const parsed = Number.parseInt(value, 10);
    if (!Number.isFinite(parsed)) return;
    const max = maxQuantity ?? Number.POSITIVE_INFINITY;
    setQuantity(Math.min(max, Math.max(1, parsed)));
  };

  const normalizeQuantity = () => {
    const parsed = Number.parseInt(quantityDraft, 10);
    const max = maxQuantity ?? Number.POSITIVE_INFINITY;
    const normalized = Math.min(max, Math.max(1, Number.isFinite(parsed) ? parsed : 1));
    setQuantity(normalized);
    setQuantityDraft(String(normalized));
  };

  const handlePriceChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPriceDraft(event.target.value);
  };

  const normalizePrice = (event: FocusEvent<HTMLInputElement>) => {
    const parsed = Number.parseFloat(event.target.value.replace(/,/g, ""));
    const normalized = Math.min(originalPrice, Math.max(0, Number.isFinite(parsed) ? parsed : discountedPrice(selectedVariant)));
    setPriceDraft(normalized.toFixed(2));
  };

  const addToOrder = () => {
    if (alreadyAdded || outOfStock || stockUnavailable || quantity < 1) return;
    const parsedPrice = Number.parseFloat(priceDraft.replace(/,/g, ""));
    const unitPrice = Math.min(originalPrice, Math.max(0, Number.isFinite(parsedPrice) ? parsedPrice : discountedPrice(selectedVariant)));
    onAddToOrder({ variantId: selectedVariant.id, quantity, unitPrice });
  };

  return (
    <article className="ops-card ops-card--purchase-order-product ops-po-product-card" aria-label={data.title}>
      <header className="ops-po-product-card__header">
        <div className="ops-po-product-card__media">
          <VariantPhoto
            key={String(selectedVariant.id)}
            images={selectedVariant.images}
            title={data.title}
            galleryTrigger={renderImageGalleryTrigger?.(selectedVariant)}
          />
        </div>
        <div className="ops-po-product-card__intro">
          <p className="ops-po-product-card__brand">{data.brand || "Product"}</p>
          <div className="ops-po-product-card__heading">
            <h3 title={data.title}>{data.title}</h3>
          </div>
          <div className="ops-po-product-card__prices" aria-label="Product price">
            <strong className="ops-po-product-card__current-price">{formatCurrency(listedPrice)}</strong>
            {savings > 0 && <del className="ops-po-product-card__original-price">{formatCurrency(originalPrice)}</del>}
            {savings > 0 && <span className="ops-po-product-card__saving">−{formatCurrency(savings)} / unit</span>}
          </div>
          {data.category && <p className="ops-po-product-card__category" title={data.category}>{data.category}</p>}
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
                  <dt>{item.label}</dt>
                  <dd title={item.value}>{item.value}</dd>
                </div>
              ))}
            </div>
          ))}
        </dl>

        <div className="ops-po-product-card__purchase">
          <label className="ops-po-product-card__label" htmlFor={`po-variant-${data.id}`}>Sizing</label>
          <div className="ops-po-product-card__select-wrap">
            <SelectInput
              id={`po-variant-${data.id}`}
              value={selectedVariant.id}
              onChange={handleVariantChange}
              aria-label={`${data.title} size and variant`}
              className="ops-po-product-card__variant-select"
              data-test-id={`purchase-order-variant-${data.id}`}
              margin="none"
              options={variants
                .filter((variant) => !isAdded(variant.id) || String(variant.id) === String(selectedVariant.id))
                .map((variant) => ({ value: variant.id, label: variant.label }))}
              SelectProps={{
                SelectDisplayProps: {
                  "data-test-id": `purchase-order-variant-${data.id}`,
                  "aria-label": `${data.title} size and variant`,
                } as unknown as React.HTMLAttributes<HTMLDivElement>,
              }}
              size="small"
              variant="outlined"
            />
          </div>

          <section className="ops-po-product-card__order-options" aria-label="Quantity and pricing">
            <div className="ops-po-product-card__options-content">
              <div className="ops-po-product-card__controls">
                <div className="ops-po-product-card__quantity-field">
                  <label className="ops-po-product-card__label" htmlFor={`po-quantity-${data.id}`}>Quantity</label>
                  <div className="ops-po-product-card__stepper">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      data-test-id={`purchase-order-quantity-decrease-${data.id}`}
                      disabled={quantity <= 1}
                      onClick={() => {
                        const next = Math.max(1, quantity - 1);
                        setQuantity(next);
                        setQuantityDraft(String(next));
                      }}
                    >−</button>
                    <input
                      id={`po-quantity-${data.id}`}
                      type="number"
                      min={1}
                      max={maxQuantity ?? undefined}
                      step={1}
                      inputMode="numeric"
                      value={quantityDraft}
                      onChange={(event) => handleQuantityChange(event.target.value)}
                      onBlur={normalizeQuantity}
                      aria-label={`${data.title} quantity`}
                      data-test-id={`purchase-order-quantity-${data.id}`}
                    />
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      data-test-id={`purchase-order-quantity-increase-${data.id}`}
                      disabled={maxQuantity != null && quantity >= maxQuantity}
                      onClick={() => {
                        const next = Math.min(maxQuantity ?? Number.POSITIVE_INFINITY, quantity + 1);
                        setQuantity(next);
                        setQuantityDraft(String(next));
                      }}
                    >+</button>
                  </div>
                </div>
                <div className="ops-po-product-card__price-field">
                  <label className="ops-po-product-card__label" htmlFor={`po-price-${data.id}`}>Price / unit</label>
                  <CurrencyNumberInput
                    id={`po-price-${data.id}`}
                    className="ops-po-product-card__currency-input"
                    compact
                    currency={currency}
                    fullWidth
                    variant="outlined"
                    size="small"
                    value={priceDraft}
                    onChange={handlePriceChange}
                    onBlur={normalizePrice}
                    inputProps={{
                      min: 0,
                      max: originalPrice,
                      step: 0.01,
                      "aria-label": `${data.title} price per unit`,
                      "data-test-id": `purchase-order-price-${data.id}`,
                    }}
                  />
                </div>
              </div>
              <div className="ops-po-product-card__line-total">
                <span>Line total</span><output>{formatCurrency(quantity * safePrice)}</output>
              </div>
            </div>
          </section>

          <button
            type="button"
            className="ops-po-product-card__add"
            data-test-id={`purchase-order-add-product-${data.id}-${selectedVariant.id}`}
            onClick={addToOrder}
            disabled={alreadyAdded || outOfStock || stockUnavailable}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h2l3 12h10l3-9H6" /><circle cx="8" cy="19" r="1" /><circle cx="18" cy="19" r="1" /></svg>
            <span>{alreadyAdded ? "Added to order" : outOfStock ? "Out of stock" : stockUnavailable ? "Stock unavailable" : "Add to order"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
