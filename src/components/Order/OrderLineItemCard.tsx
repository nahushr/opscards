import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { OpsCardProps, OrderLineItemCardData, ProductImage } from "../../types";
import { formatOpsCurrency, formatOpsNumber } from "../../utils/formatters";
import { CardFrame, Icon } from "../Content/shared";

export interface OrderLineItemCardProps extends OpsCardProps<OrderLineItemCardData> {
  /** App-owned remove or status actions aligned with the product identity. */
  headerActions?: ReactNode;
  /** App-owned editable quantity control. */
  quantityControl?: ReactNode;
  /** App-owned editable unit price control. */
  priceControl?: ReactNode;
  /** Enables the shared quantity stepper used by editable admin orders. */
  onQuantityChange?: (quantity: number) => void;
  /** Enables the shared unit price field used by editable admin orders. */
  onUnitPriceChange?: (unitPrice: number) => void;
  /** Stable selectors for the shared editable controls. */
  quantityTestId?: string;
  priceTestId?: string;
  minQuantity?: number;
  maxQuantity?: number | null;
  minUnitPrice?: number;
  /** App-owned image trigger. Use this when the host has a shared image-gallery modal. */
  imageGalleryTrigger?: ReactNode;
  /** Opens the app-owned product details section beneath the line item. */
  detailsExpanded?: boolean;
  onToggleDetails?: () => void;
  detailsContent?: ReactNode;
  /** Additional app-specific line metadata, such as a discount summary. */
  footer?: ReactNode;
  /** Standard, card-styled remove action for editable order lines. */
  removeAction?: {
    onClick: () => void;
    disabled?: boolean;
    label?: string;
    testId?: string;
  };
}

function LineItemGallery({ images, title }: { images: ProductImage[]; title: string }) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const image = images[activeIndex];

  if (!images.length) return null;

  const move = (direction: -1 | 1) => {
    setActiveIndex((current) => (current + direction + images.length) % images.length);
  };

  return (
    <>
      <button
        type="button"
        className="ops-line-item__image-button"
        aria-label={`Open ${title} image gallery`}
        onClick={() => setOpen(true)}
      >
        <img className="ops-line-item__image" src={image.src} alt={image.alt ?? title} />
        {images.length > 1 && <span className="ops-line-item__image-count">{activeIndex + 1} / {images.length}</span>}
      </button>
      {open && (
        <div
          className="ops-line-item-gallery"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image gallery`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="ops-line-item-gallery__panel">
            <div className="ops-line-item-gallery__header">
              <div>
                <small>Product photos</small>
                <strong>{title}</strong>
              </div>
              <button type="button" aria-label="Close image gallery" onClick={() => setOpen(false)}>×</button>
            </div>
            <div className="ops-line-item-gallery__stage">
              {images.length > 1 && (
                <button type="button" aria-label="Previous image" onClick={() => move(-1)}>
                  <Icon name="chevron-left" size={22} />
                </button>
              )}
              <img src={image.src} alt={image.alt ?? title} />
              {images.length > 1 && (
                <button type="button" aria-label="Next image" onClick={() => move(1)}>
                  <Icon name="chevron-right" size={22} />
                </button>
              )}
            </div>
            <div className="ops-line-item-gallery__footer" aria-live="polite">
              <span>{image.alt ?? `Image ${activeIndex + 1}`}</span>
              <span>{activeIndex + 1} of {images.length}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function OrderLineItemCard({
  data,
  headerActions,
  quantityControl,
  priceControl,
  detailsExpanded = false,
  onToggleDetails,
  detailsContent,
  footer,
  removeAction,
  onQuantityChange,
  onUnitPriceChange,
  quantityTestId,
  priceTestId,
  imageGalleryTrigger,
  minQuantity = 1,
  maxQuantity = data.availableQuantity,
  minUnitPrice = 0,
  ...props
}: OrderLineItemCardProps) {
  const [quantityInput, setQuantityInput] = useState(String(data.quantity));
  const [unitPriceInput, setUnitPriceInput] = useState(String(data.unitPrice));
  useEffect(() => {
    setQuantityInput(String(data.quantity));
    setUnitPriceInput(String(data.unitPrice));
  }, [data.quantity, data.unitPrice]);
  const lineSubtotal = data.subtotal ?? data.unitPrice * data.quantity;
  const discountAmount = Math.max(0, data.discountAmount ?? 0);
  const lineTotal = Math.max(0, lineSubtotal - discountAmount) +
    Math.max(0, data.taxAmount ?? 0) +
    Math.max(0, data.packagingFee ?? 0);
  const currencySymbol = data.currency
    ? new Intl.NumberFormat(data.locale, {
        style: "currency",
        currency: data.currency,
      })
        .formatToParts(0)
        .find((part) => part.type === "currency")?.value
    : "$";
  const currencyOptions = {
    locale: data.locale,
    currency: data.currency,
    currencyDisplay: data.currencyDisplay,
    amountInMinorUnits: data.amountInMinorUnits,
    minorUnits: data.minorUnits,
  };
  const images = data.images?.length
    ? data.images
    : data.productImageUrl
      ? [{ src: data.productImageUrl, alt: data.productTitle }]
      : [];
  const commitQuantity = () => {
    const parsed = Number.parseInt(quantityInput.replace(/,/g, ""), 10);
    const nextQuantity = Math.min(
      maxQuantity ?? Number.POSITIVE_INFINITY,
      Math.max(minQuantity, Number.isFinite(parsed) ? parsed : minQuantity),
    );
    setQuantityInput(String(nextQuantity));
    if (nextQuantity !== data.quantity) onQuantityChange?.(nextQuantity);
  };
  const stepQuantity = (delta: number) => {
    const nextQuantity = Math.min(
      maxQuantity ?? Number.POSITIVE_INFINITY,
      Math.max(minQuantity, data.quantity + delta),
    );
    setQuantityInput(String(nextQuantity));
    if (nextQuantity !== data.quantity) onQuantityChange?.(nextQuantity);
  };

  return (
    <CardFrame
      data={data}
      variant="order-line"
      ariaLabel={`${data.productTitle}, quantity ${data.quantity}`}
      {...props}
    >
      <div className="ops-line-item__top">
        <div className="ops-line-item__media">
          {imageGalleryTrigger ?? (images.length ? (
            <LineItemGallery images={images} title={data.productTitle} />
          ) : (
            <div className="ops-line-item__image-placeholder" aria-label="No product image">
              <Icon name="package" size={30} />
            </div>
          ))}
        </div>
        <div className="ops-line-item__identity">
          {data.category && <span className="ops-line-item__category">{data.category}</span>}
          <h3>{data.productTitle}</h3>
          {data.variant && (
            <div className="ops-line-item__variant">
              {data.variant && <span>Size/variant: {data.variant.replace(/^size(?:\/variant)?\s*:\s*/i, "")}</span>}
            </div>
          )}
          <div className="ops-line-item__badges">
            {(data.availabilityLabel || data.status) && (
              <span className={`ops-line-item__stock ${/out|unavailable|0\b/i.test(data.availabilityLabel ?? data.status ?? "") ? "is-unavailable" : ""}`}>
                <span aria-hidden="true" />{data.availabilityLabel ?? data.status}
              </span>
            )}
          </div>
        </div>
        {(headerActions || removeAction) && (
          <div className="ops-line-item__actions">
            {headerActions}
            {removeAction && (
              <button
                type="button"
                className="ops-line-item__remove"
                data-test-id={removeAction.testId}
                disabled={removeAction.disabled}
                onClick={removeAction.onClick}
                aria-label={removeAction.label ?? "Remove item"}
              >
                <span className="ops-line-item__remove-icon"><Icon name="trash" size={25} /></span>
                <span>{removeAction.label ?? "Remove"}</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="ops-line-item__rule" />

      <div className="ops-line-item__pricing">
        <div className="ops-line-item__field">
          <span className="ops-line-item__field-label">Quantity</span>
          {quantityControl ?? (onQuantityChange ? (
            <div className="ops-line-item__quantity-stepper">
              <button
                type="button"
                aria-label={`Decrease ${data.productTitle} quantity`}
                disabled={data.quantity <= minQuantity}
                onClick={() => stepQuantity(-1)}
              >−</button>
              <input
                data-test-id={quantityTestId}
                aria-label={`${data.productTitle} quantity`}
                type="number"
                min={minQuantity}
                max={maxQuantity ?? undefined}
                value={quantityInput}
                onChange={(event) => {
                  const value = event.target.value;
                  setQuantityInput(value);
                  const nextQuantity = Number(value);
                  if (
                    !Number.isInteger(nextQuantity) ||
                    nextQuantity < minQuantity ||
                    (maxQuantity != null && nextQuantity > maxQuantity)
                  ) {
                    return;
                  }
                  if (nextQuantity !== data.quantity) {
                    onQuantityChange?.(nextQuantity);
                  }
                }}
                onBlur={commitQuantity}
              />
              <button
                type="button"
                aria-label={`Increase ${data.productTitle} quantity`}
                disabled={maxQuantity != null && data.quantity >= maxQuantity}
                onClick={() => stepQuantity(1)}
              >+</button>
            </div>
          ) : (
            <div className="ops-line-item__value-box">{formatOpsNumber(data.quantity, data.locale)}</div>
          ))}
          {data.availableQuantity != null && (
            <span className="ops-line-item__helper">{formatOpsNumber(data.availableQuantity, data.locale)} available</span>
          )}
        </div>
        <div className="ops-line-item__field">
          <span className="ops-line-item__field-label">Price per unit</span>
          {priceControl ?? (onUnitPriceChange ? (
            <div className="ops-line-item__price-input-wrap">
              <span>{currencySymbol}</span>
              <input
                data-test-id={priceTestId}
                aria-label={`${data.productTitle} price per unit`}
                type="number"
                min={minUnitPrice}
                step="0.01"
                value={unitPriceInput}
                onChange={(event) => setUnitPriceInput(event.target.value)}
                onBlur={() => {
                  const parsed = Number.parseFloat(unitPriceInput);
                  const nextPrice = Math.max(minUnitPrice, Number.isFinite(parsed) ? parsed : minUnitPrice);
                  setUnitPriceInput(String(nextPrice));
                  if (nextPrice !== data.unitPrice) onUnitPriceChange(nextPrice);
                }}
              />
            </div>
          ) : (
            <div className="ops-line-item__value-box">{formatOpsCurrency(data.unitPrice, currencyOptions)}</div>
          ))}
          {data.originalUnitPrice != null && data.unitDiscountAmount != null && data.unitDiscountAmount > 0 && (
            <span className="ops-line-item__unit-discount">
              <s>{formatOpsCurrency(data.originalUnitPrice, currencyOptions)}</s>
              <strong>{formatOpsCurrency(data.unitDiscountAmount, currencyOptions)} off / unit</strong>
            </span>
          )}
          {data.currency && <span className="ops-line-item__helper">{data.currency} / item</span>}
        </div>
        <div className="ops-line-item__total">
          <span className="ops-line-item__total-heading">Item total</span>
          <div className="ops-line-item__total-rows">
            <span><span>Subtotal</span><strong>{formatOpsCurrency(lineSubtotal, currencyOptions)}</strong></span>
            {discountAmount > 0 && (
              <span className="is-discount"><span>Discount</span><strong>−{formatOpsCurrency(discountAmount, currencyOptions)}</strong></span>
            )}
            {(data.taxAmount != null || data.taxLabel) && (
              <span><span>Tax{data.taxRatePercent != null ? ` (${new Intl.NumberFormat(data.locale, { maximumFractionDigits: 4 }).format(data.taxRatePercent)}%)` : ""}</span><strong>{data.taxPending ? "Calculating…" : data.taxAmount != null ? formatOpsCurrency(Math.max(0, data.taxAmount), currencyOptions) : data.taxLabel}</strong></span>
            )}
            {data.packagingFee != null && (
              <span><span>Packaging fee</span><strong>{formatOpsCurrency(Math.max(0, data.packagingFee), currencyOptions)}</strong></span>
            )}
          </div>
          <div className="ops-line-item__final-total">
            <span>Total</span>
            <strong>{data.taxPending ? "Calculating…" : formatOpsCurrency(lineTotal, currencyOptions)}</strong>
          </div>
        </div>
      </div>

      {footer && <div className="ops-line-item__extra">{footer}</div>}

      {(onToggleDetails || detailsContent) && (
        <>
          <div className="ops-line-item__rule ops-line-item__rule--details" />
          <div className="ops-line-item__details-row">
            {onToggleDetails ? (
              <button
                type="button"
                className="ops-line-item__details-toggle"
                aria-expanded={detailsExpanded}
                onClick={onToggleDetails}
              >
                <Icon name={detailsExpanded ? "chevron-left" : "chevron-right"} size={19} />
                {detailsExpanded ? "Hide details" : "Product details"}
              </button>
            ) : <span />}
          </div>
          {detailsExpanded && detailsContent && (
            <div className="ops-line-item__details-content">{detailsContent}</div>
          )}
        </>
      )}
    </CardFrame>
  );
}
