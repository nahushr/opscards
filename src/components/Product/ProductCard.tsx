import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import { useMemo, useState, type ReactNode } from "react";
import type {
  OpsCardProps,
  ProductCardData,
  ProductCardVariantData,
  ProductImage as ProductImageData,
} from "../../types";
import { formatOpsCurrency } from "../../utils/formatters";
import { CardFrame, Eyebrow, Icon, Pill, type IconName } from "../Content/shared";
import { ProductImageGallery, type ProductGalleryVariantSource } from "./ProductImageGallery";
import { GridChip } from "../Grid/GridChip";

interface ProductCardCallbacks extends Omit<OpsCardProps<ProductCardData>, "data"> {
  /** Called after the favorite button changes state on any card. */
  onFavoriteToggle?: (isFavorite: boolean, data: ProductCardData) => void;
  /** Optional action for removing a product from an existing cart. */
  onRemoveFromCart?: (data: ProductCardData) => void;
  /** Called when a shopper changes the selected option. */
  onVariantChange?: (variant: ProductCardVariantData, data: ProductCardData) => void;
  /** Shows the add-to-cart button and receives the selected variant when clicked. */
  onAddToCart?: (data: ProductCardData, variant?: ProductCardVariantData) => void;
  /** Receives quantity updates for the selected variant; zero removes it. */
  onQuantityChange?: (quantity: number, data: ProductCardData, variant?: ProductCardVariantData) => void;
  /** Optional host-rendered image gallery for apps that need a custom trigger. */
  renderImageGallery?: (params: {
    data: ProductCardData;
    variant?: ProductCardVariantData;
    images: ProductImageData[];
  }) => ReactNode;
}

export type ProductCardProps = ProductCardCallbacks & (
  | {
      /** One product record or an array rendered as a responsive product grid. */
      data: ProductCardData | ProductCardData[];
      products?: never;
      /** Controlled favorite state for single-product mode. */
      isFavorite?: boolean;
    }
  | {
      data?: never;
      /** Product records rendered as a responsive product grid. */
      products: ProductCardData[];
      isFavorite?: never;
    }
);

interface ProductCardItemProps extends OpsCardProps<ProductCardData> {
  isGridItem?: boolean;
  /** Controlled favorite state for the gallery heart button. */
  isFavorite?: boolean;
  onFavoriteToggle?: ProductCardCallbacks["onFavoriteToggle"];
  onRemoveFromCart?: ProductCardCallbacks["onRemoveFromCart"];
  onVariantChange?: ProductCardCallbacks["onVariantChange"];
  onAddToCart?: ProductCardCallbacks["onAddToCart"];
  onQuantityChange?: ProductCardCallbacks["onQuantityChange"];
  renderImageGallery?: ProductCardCallbacks["renderImageGallery"];
}

const getVariantItemsAvailable = (variant?: ProductCardVariantData): number | null => {
  const itemsAvailable = variant?.itemsAvailable ?? variant?.availableQuantity;
  if (itemsAvailable == null) return null;
  if (!Number.isFinite(itemsAvailable)) return 0;
  return Math.max(0, Math.floor(itemsAvailable));
};

const isVariantAvailable = (variant: ProductCardVariantData): boolean => {
  const itemsAvailable = getVariantItemsAvailable(variant);
  return variant.available !== false && (itemsAvailable == null || itemsAvailable > 0);
};

const getVariantColorKey = (variant: ProductCardVariantData): string =>
  (variant.colorLabel ?? variant.color ?? "").trim().toLocaleLowerCase();

const getVariantPackKey = (variant?: ProductCardVariantData): string =>
  (variant?.packLabel ?? (variant?.pack != null ? String(variant.pack) : "")).trim();

const getCartVariantKey = (data: ProductCardData, variant: ProductCardVariantData | undefined, index: number): string => {
  const productKey = data.id ?? data.sku ?? data.title;
  const variantKey = variant?.id != null
    ? `id:${variant.id}`
    : variant?.sku
      ? `sku:${variant.sku}`
      : variant
        ? `combination:${getVariantColorKey(variant)}|${variant.sizeLabel ?? variant.label ?? index}|${getVariantPackKey(variant)}`
        : "default";
  return `${productKey}::${variantKey}`;
};

function CancelSign() {
  return (
    <svg className="ops-product-card__cancel-icon" viewBox="0 0 24 24" fill="none" preserveAspectRatio="none" aria-hidden="true">
      <line x1="2" y1="22" x2="22" y2="2" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

function getSpecIcon(label: string): IconName {
  const normalized = label.toLowerCase();
  if (/sku|code|barcode/.test(normalized)) return "tag";
  if (/fabric|material|composition/.test(normalized)) return "shirt";
  if (/weight|mass/.test(normalized)) return "weight";
  if (/size|dimension|length|width|height/.test(normalized)) return "ruler";
  if (/color|colour/.test(normalized)) return "palette";
  return "spark";
}

const getCountryFlag = (countryCode?: string): string | undefined => {
  const normalizedCode = countryCode?.trim().toUpperCase();
  if (!normalizedCode || !/^[A-Z]{2}$/.test(normalizedCode)) return undefined;
  return normalizedCode
    .split("")
    .map((character) => String.fromCodePoint(127397 + (character.codePointAt(0) ?? 0)))
    .join("");
};

function ProductGallery({
  images,
  imageVariants,
  initialVariantId,
  title,
  variantLabel,
  category,
  badge,
  isFavorite,
  onToggleFavorite,
  renderImageGallery,
  testId,
}: {
  images: ProductImageData[];
  imageVariants?: readonly ProductGalleryVariantSource[];
  initialVariantId?: string | number;
  title: string;
  variantLabel?: string;
  category?: string;
  badge?: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  renderImageGallery?: ReactNode;
  testId: string;
}) {
  return (
    <div className="ops-product-card__gallery" role="group" aria-label={`${title} product images`} aria-roledescription="carousel">
      {renderImageGallery ? (
        <div className="ops-product-card__gallery-custom">{renderImageGallery}</div>
      ) : (
        <ProductImageGallery
          images={images.map((image) => ({ url: image.src, label: image.alt ?? title }))}
          imageVariants={imageVariants}
          initialVariantId={initialVariantId}
          title={title}
          variantLabel={variantLabel}
          displayMode="thumbnail"
          testId={testId}
          className="ops-product-card__gallery-image"
        />
      )}
      {badge && <Pill tone="green" dot>{badge}</Pill>}
      {category && <OpsText kind="inherit" component="span" className="ops-product-card__category">{category}</OpsText>}
      <OpsPressable
        type="button"
        className={`ops-product-card__favorite${isFavorite ? " is-active" : ""}`}
        aria-label={`${isFavorite ? "Remove" : "Add"} ${title} ${isFavorite ? "from" : "to"} favorites`}
        aria-pressed={isFavorite}
        style={{
          position: "absolute",
          zIndex: 2,
          top: 14,
          right: 14,
          display: "grid",
          width: 40,
          height: 40,
          placeItems: "center",
          padding: 0,
          color: isFavorite ? "#e0444e" : "#67766a",
          background: isFavorite ? "#fff" : "rgba(255, 255, 255, 0.92)",
          border: "1px solid rgba(255, 255, 255, 0.78)",
          borderRadius: "50%",
          boxShadow: "0 3px 12px rgba(20, 35, 24, 0.14)",
        }}
        onClick={(event) => {
          event.stopPropagation();
          onToggleFavorite();
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
      </OpsPressable>
    </div>
  );
}

export function ProductCard(props: ProductCardProps) {
  const products = props.products ?? (Array.isArray(props.data) ? props.data : undefined);
  if (products) {
    return (
      <div className={`ops-product-card-grid ${props.className ?? ""}`.trim()} style={props.style}>
        {products.map((product, index) => (
          <ProductCardItem
            key={product.id ?? `${product.title}-${index}`}
            isGridItem
            data={product}
            onClick={props.onClick}
            onHover={props.onHover}
            onFavoriteToggle={props.onFavoriteToggle}
            onRemoveFromCart={props.onRemoveFromCart}
            onVariantChange={props.onVariantChange}
            onAddToCart={props.onAddToCart}
            onQuantityChange={props.onQuantityChange}
            renderImageGallery={props.renderImageGallery}
            className="ops-product-card-grid__item"
          />
        ))}
      </div>
    );
  }

  if (!props.data || Array.isArray(props.data)) return null;
  return (
    <ProductCardItem
      data={props.data}
      isFavorite={props.isFavorite}
      onFavoriteToggle={props.onFavoriteToggle}
      onRemoveFromCart={props.onRemoveFromCart}
      onVariantChange={props.onVariantChange}
      onAddToCart={props.onAddToCart}
      onQuantityChange={props.onQuantityChange}
      renderImageGallery={props.renderImageGallery}
      onClick={props.onClick}
      onHover={props.onHover}
      className={props.className}
      style={props.style}
    />
  );
}

function ProductCardItem({
  data,
  isGridItem = false,
  isFavorite,
  onFavoriteToggle,
  onRemoveFromCart,
  onVariantChange,
  onAddToCart,
  onQuantityChange,
  renderImageGallery,
  ...props
}: ProductCardItemProps) {
  const variants = data.variants ?? [];
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(() => {
    const availableIndex = variants.findIndex(isVariantAvailable);
    return availableIndex < 0 ? 0 : availableIndex;
  });
  const [localFavorite, setLocalFavorite] = useState(isFavorite ?? false);
  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>({});
  const selectedVariant = variants[selectedVariantIndex] ?? variants[0];
  const selectedCartKey = getCartVariantKey(data, selectedVariant, selectedVariantIndex);
  const cartQuantity = cartQuantities[selectedCartKey] ?? 0;
  const favorite = isFavorite ?? localFavorite;
  const toggleFavorite = () => {
    const nextFavorite = !favorite;
    if (isFavorite == null) setLocalFavorite(nextFavorite);
    onFavoriteToggle?.(nextFavorite, data);
  };
  const selectVariantIndex = (index: number) => {
    const nextVariant = variants[index];
    if (!nextVariant) return;
    setSelectedVariantIndex(index);
    onVariantChange?.(nextVariant, data);
  };
  const selectedColorKey = getVariantColorKey(selectedVariant ?? {});
  const selectedSize = selectedVariant?.sizeLabel?.trim();
  const selectedPack = getVariantPackKey(selectedVariant);

  const chooseColor = (colorKey: string) => {
    const exact = variants.findIndex((v) =>
      getVariantColorKey(v) === colorKey &&
      (!selectedSize || v.sizeLabel?.trim() === selectedSize) &&
      (!selectedPack || getVariantPackKey(v) === selectedPack)
    );
    if (exact >= 0) {
      selectVariantIndex(exact);
      return;
    }
    const matchSize = variants.findIndex((v) =>
      getVariantColorKey(v) === colorKey &&
      (!selectedSize || v.sizeLabel?.trim() === selectedSize) &&
      isVariantAvailable(v)
    );
    if (matchSize >= 0) {
      selectVariantIndex(matchSize);
      return;
    }
    const matchPack = variants.findIndex((v) =>
      getVariantColorKey(v) === colorKey &&
      (!selectedPack || getVariantPackKey(v) === selectedPack) &&
      isVariantAvailable(v)
    );
    if (matchPack >= 0) {
      selectVariantIndex(matchPack);
      return;
    }
    const anyAvailable = variants.findIndex((v) =>
      getVariantColorKey(v) === colorKey && isVariantAvailable(v)
    );
    if (anyAvailable >= 0) {
      selectVariantIndex(anyAvailable);
      return;
    }
    const anyColor = variants.findIndex((v) => getVariantColorKey(v) === colorKey);
    if (anyColor >= 0) selectVariantIndex(anyColor);
  };

  const chooseSize = (size: string) => {
    const exact = variants.findIndex((v) =>
      (!selectedColorKey || getVariantColorKey(v) === selectedColorKey) &&
      v.sizeLabel?.trim() === size &&
      (!selectedPack || getVariantPackKey(v) === selectedPack)
    );
    if (exact >= 0) {
      selectVariantIndex(exact);
      return;
    }
    const matchColor = variants.findIndex((v) =>
      (!selectedColorKey || getVariantColorKey(v) === selectedColorKey) &&
      v.sizeLabel?.trim() === size &&
      isVariantAvailable(v)
    );
    if (matchColor >= 0) {
      selectVariantIndex(matchColor);
      return;
    }
    const matchPack = variants.findIndex((v) =>
      (!selectedPack || getVariantPackKey(v) === selectedPack) &&
      v.sizeLabel?.trim() === size &&
      isVariantAvailable(v)
    );
    if (matchPack >= 0) {
      selectVariantIndex(matchPack);
      return;
    }
    const anyAvailable = variants.findIndex((v) =>
      v.sizeLabel?.trim() === size && isVariantAvailable(v)
    );
    if (anyAvailable >= 0) {
      selectVariantIndex(anyAvailable);
      return;
    }
    const anySize = variants.findIndex((v) => v.sizeLabel?.trim() === size);
    if (anySize >= 0) selectVariantIndex(anySize);
  };

  const choosePack = (pack: string) => {
    const exact = variants.findIndex((v) =>
      (!selectedColorKey || getVariantColorKey(v) === selectedColorKey) &&
      (!selectedSize || v.sizeLabel?.trim() === selectedSize) &&
      getVariantPackKey(v) === pack
    );
    if (exact >= 0) {
      selectVariantIndex(exact);
      return;
    }
    const matchSize = variants.findIndex((v) =>
      (!selectedSize || v.sizeLabel?.trim() === selectedSize) &&
      getVariantPackKey(v) === pack &&
      isVariantAvailable(v)
    );
    if (matchSize >= 0) {
      selectVariantIndex(matchSize);
      return;
    }
    const matchColor = variants.findIndex((v) =>
      (!selectedColorKey || getVariantColorKey(v) === selectedColorKey) &&
      getVariantPackKey(v) === pack &&
      isVariantAvailable(v)
    );
    if (matchColor >= 0) {
      selectVariantIndex(matchColor);
      return;
    }
    const anyAvailable = variants.findIndex((v) =>
      getVariantPackKey(v) === pack && isVariantAvailable(v)
    );
    if (anyAvailable >= 0) {
      selectVariantIndex(anyAvailable);
      return;
    }
    const anyPack = variants.findIndex((v) => getVariantPackKey(v) === pack);
    if (anyPack >= 0) selectVariantIndex(anyPack);
  };

  const updateCartQuantity = (nextQuantity: number) => {
    const itemsAvailable = getVariantItemsAvailable(selectedVariant);
    const requestedQuantity = Number.isFinite(nextQuantity) ? Math.floor(nextQuantity) : 0;
    const quantity = Math.max(0, Math.min(requestedQuantity, itemsAvailable ?? Number.POSITIVE_INFINITY));
    setCartQuantities((current) => ({ ...current, [selectedCartKey]: quantity }));
    onQuantityChange?.(quantity, data, selectedVariant);
  };
  const images = selectedVariant?.images?.length
    ? selectedVariant.images
    : selectedVariant?.imageUrl
      ? [{ src: selectedVariant.imageUrl, alt: `${data.title} · ${selectedVariant.label ?? selectedVariant.sizeLabel ?? selectedVariant.colorLabel ?? selectedVariant.packLabel ?? "Selected variant"}` }]
      : data.images?.length
        ? data.images
        : data.imageUrl
          ? [{ src: data.imageUrl, alt: data.title }]
          : [];
  const galleryKey = `${data.id ?? data.title}:${selectedVariant?.id ?? selectedVariantIndex}:${images.map(({ src }) => src).join("|")}`;
  const productPrice = selectedVariant?.price ?? data.price;
  const compareAtPrice = selectedVariant?.compareAtPrice ?? data.compareAtPrice;
  const currencyCountryCode = selectedVariant?.currencyCountryCode ?? data.currencyCountryCode;
  const currencyFlag = getCountryFlag(currencyCountryCode);
  const currencyOptions = {
    locale: selectedVariant?.locale ?? data.locale,
    currency: selectedVariant?.currency ?? data.currency,
    currencyDisplay: selectedVariant?.currencyDisplay ?? data.currencyDisplay,
    amountInMinorUnits: selectedVariant?.amountInMinorUnits ?? data.amountInMinorUnits,
    minorUnits: selectedVariant?.minorUnits ?? data.minorUnits,
  };
  const price = productPrice == null
    ? undefined
    : formatOpsCurrency(productPrice, currencyOptions);
  const compareAt = compareAtPrice == null
    ? undefined
    : formatOpsCurrency(compareAtPrice, currencyOptions);
  const computedDiscount = productPrice != null && compareAtPrice != null && compareAtPrice > productPrice
    ? Math.round(((compareAtPrice - productPrice) / compareAtPrice) * 100)
    : undefined;
  const discountPercent = selectedVariant?.discountPercent ?? computedDiscount ?? data.discountPercent;
  const discountLabel = discountPercent != null && discountPercent > 0
    ? `${Math.round(discountPercent)}% off`
    : undefined;
  const colorOptions = variants.reduce<Array<{ key: string; label: string; color?: string }>>((options, variant) => {
    const key = getVariantColorKey(variant);
    if (key && !options.some((option) => option.key === key)) {
      options.push({ key, label: variant.colorLabel ?? variant.color ?? key, color: variant.color });
    }
    return options;
  }, []);
  const sizeOptions = variants.reduce<string[]>((options, variant) => {
    const size = variant.sizeLabel?.trim();
    if (size && !options.includes(size)) options.push(size);
    return options;
  }, []);
  const packOptions = variants.reduce<string[]>((options, variant) => {
    const pack = getVariantPackKey(variant);
    if (pack && !options.includes(pack)) options.push(pack);
    return options;
  }, []);
  const showVariantPicker = variants.length > 0;
  const showGenericVariantOptions = showVariantPicker && colorOptions.length === 0 && sizeOptions.length === 0 && packOptions.length === 0;
  const selectedVariantLabel = selectedVariant?.label?.trim() || [
    selectedVariant?.colorLabel ?? selectedVariant?.color,
    selectedVariant?.sizeLabel,
    selectedVariant?.packLabel,
  ].filter(Boolean).join(" / ") || selectedVariant?.sku || "";
  const selectedVariantAvailable = !selectedVariant || isVariantAvailable(selectedVariant);
  const selectedVariantItemsAvailable = selectedVariant?.available === false
    ? 0
    : getVariantItemsAvailable(selectedVariant);
  const displaySku = selectedVariant?.sku ?? data.sku;

  const imageVariants = useMemo((): ProductGalleryVariantSource[] | undefined => {
    if (!data.variants?.length) return undefined;
    return data.variants.map((v, index) => ({
      id: v.id ?? `variant-${index + 1}`,
      label: [v.sizeLabel?.trim(), v.colorLabel?.trim()].filter(Boolean).join(" · ") || String(v.id ?? index + 1),
      sizeLabel: v.sizeLabel,
      colorLabel: v.colorLabel,
      color: v.color,
      colorHex: v.color,
      previewUrl: v.imageUrl || images[0]?.src,
      images: v.imageUrl ? [{ url: v.imageUrl, label: v.colorLabel || v.sizeLabel || "Variant" }] : undefined,
    }));
  }, [data.variants, images]);

  return (
    <CardFrame data={data} variant="product" ariaLabel={data.title} allowNestedInteractions {...props}>
      <div className="ops-product-card__visual">
        <ProductGallery
          key={galleryKey}
          images={images}
          imageVariants={imageVariants}
          initialVariantId={selectedVariant?.id}
          title={data.title}
          variantLabel={selectedVariantLabel}
          category={data.category}
          badge={data.badge}
          isFavorite={favorite}
          onToggleFavorite={toggleFavorite}
          renderImageGallery={renderImageGallery?.({ data, variant: selectedVariant, images })}
          testId={`product-card-${data.id ?? data.sku ?? data.title}`}
        />
      </div>
      <div className="ops-product-card__body">
        <div className="ops-product-card__heading">
          <div>
            {data.brand && <Eyebrow>{data.brand}</Eyebrow>}
            <OpsText kind="heading" component="h3">{data.title}</OpsText>
          </div>
        {price && (
            <div className="ops-product-card__price">
              <span className="ops-product-card__price-current">
                {currencyFlag && <OpsText kind="inherit" component="span" className="ops-product-card__currency-flag" aria-label={`${currencyCountryCode} currency region`}>{currencyFlag}</OpsText>}
                <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{price}</OpsText>
              </span>
              {compareAt && <del>{compareAt}</del>}
            </div>
          )}
        </div>
        {(data.description || isGridItem) && (
          <OpsText kind="body" component="p"
            className="ops-card__description"
            aria-hidden={isGridItem && !data.description ? true : undefined}
          >
            {data.description}
          </OpsText>
        )}
        {showVariantPicker && (
          <div className={`ops-product-card__variant-picker${(colorOptions.length > 0 ? 1 : 0) + (sizeOptions.length > 0 ? 1 : 0) + (packOptions.length > 0 ? 1 : 0) > 1 ? " ops-product-card__variant-picker--has-color-and-size" : ""}`}>
            {colorOptions.length > 0 && (
              <div className="ops-product-card__variant-group">
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span">Color</OpsText>
                  {(selectedVariant?.colorLabel ?? selectedVariant?.color) && (
                    <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                      {selectedVariant.colorLabel ?? selectedVariant.color}
                    </OpsText>
                  )}
                </div>
                <div className="ops-product-card__color-options" role="group" aria-label={`Choose ${data.title} color`}>
                  {colorOptions.map((option) => {
                    const isSelected = selectedColorKey === option.key;
                    const isAvailable = variants.some((variant) =>
                      getVariantColorKey(variant) === option.key &&
                      (!selectedSize || variant.sizeLabel?.trim() === selectedSize) &&
                      (!selectedPack || getVariantPackKey(variant) === selectedPack) &&
                      isVariantAvailable(variant)
                    );
                    const labelWithStatus = isAvailable
                      ? `Select ${option.label} color for ${data.title}`
                      : `${option.label} color (Out of stock for this selection)`;
                    return (
                      <OpsPressable
                        key={option.key}
                        type="button"
                        className={`ops-product-card__color-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        aria-label={labelWithStatus}
                        title={!isAvailable ? `${option.label} (Out of stock)` : option.label}
                        aria-pressed={isSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          chooseColor(option.key);
                        }}
                      >
                        <span className="ops-product-card__color-swatch" style={{ backgroundColor: option.color ?? "#d5ddd5" }} aria-hidden="true" />
                        {!isAvailable && <CancelSign />}
                      </OpsPressable>
                    );
                  })}
                </div>
              </div>
            )}
            {sizeOptions.length > 0 && (
              <div className="ops-product-card__variant-group">
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span">Size</OpsText>
                  {selectedVariant?.sizeLabel && (
                    <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                      {selectedVariant.sizeLabel}
                    </OpsText>
                  )}
                </div>
                <div className="ops-product-card__size-options" role="group" aria-label={`Choose ${data.title} size`}>
                  {sizeOptions.map((size) => {
                    const isSelected = selectedSize === size;
                    const isAvailable = variants.some((variant) =>
                      variant.sizeLabel?.trim() === size &&
                      (!selectedColorKey || getVariantColorKey(variant) === selectedColorKey) &&
                      (!selectedPack || getVariantPackKey(variant) === selectedPack) &&
                      isVariantAvailable(variant)
                    );
                    const labelWithStatus = isAvailable
                      ? `Select ${data.title} size ${size}`
                      : `${size} (Out of stock for this selection)`;
                    return (
                      <OpsPressable
                        key={size}
                        type="button"
                        className={`ops-product-card__size-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        aria-label={labelWithStatus}
                        title={!isAvailable ? `${size} (Out of stock)` : size}
                        aria-pressed={isSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          chooseSize(size);
                        }}
                      >
                        {size}
                        {!isAvailable && <CancelSign />}
                      </OpsPressable>
                    );
                  })}
                </div>
              </div>
            )}
            {packOptions.length > 0 && (
              <div className="ops-product-card__variant-group">
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span">{data.packGroupLabel ?? "Package Quantity"}</OpsText>
                  {selectedPack && (
                    <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                      {selectedPack}
                    </OpsText>
                  )}
                </div>
                <div className="ops-product-card__size-options" role="group" aria-label={`Choose ${data.title} ${data.packGroupLabel ?? "package quantity"}`}>
                  {packOptions.map((pack) => {
                    const isSelected = selectedPack === pack;
                    const isAvailable = variants.some((variant) =>
                      getVariantPackKey(variant) === pack &&
                      (!selectedColorKey || getVariantColorKey(variant) === selectedColorKey) &&
                      (!selectedSize || variant.sizeLabel?.trim() === selectedSize) &&
                      isVariantAvailable(variant)
                    );
                    const labelWithStatus = isAvailable
                      ? `Select ${data.title} ${pack}`
                      : `${pack} (Out of stock for this selection)`;
                    return (
                      <OpsPressable
                        key={pack}
                        type="button"
                        className={`ops-product-card__size-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        aria-label={labelWithStatus}
                        title={!isAvailable ? `${pack} (Out of stock)` : pack}
                        aria-pressed={isSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          choosePack(pack);
                        }}
                      >
                        {pack}
                        {!isAvailable && <CancelSign />}
                      </OpsPressable>
                    );
                  })}
                </div>
              </div>
            )}
            {showGenericVariantOptions && (
              <div className="ops-product-card__variant-group">
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span">Variant</OpsText>
                  {selectedVariantLabel && <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{selectedVariantLabel}</OpsText>}
                </div>
                <div className="ops-product-card__size-options" role="group" aria-label={`Choose ${data.title} variant`}>
                  {variants.map((variant, index) => {
                    const label = variant.label || [variant.colorLabel ?? variant.color, variant.sizeLabel, variant.packLabel].filter(Boolean).join(" / ") || variant.sku || `Option ${index + 1}`;
                    const isSelected = index === selectedVariantIndex;
                    const isAvailable = isVariantAvailable(variant);
                    return (
                      <OpsPressable
                        key={variant.id ?? `${label}-${index}`}
                        type="button"
                        className={`ops-product-card__size-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        aria-pressed={isSelected}
                        title={!isAvailable ? `${label} (Out of stock)` : label}
                        onClick={(event) => {
                          event.stopPropagation();
                          selectVariantIndex(index);
                        }}
                      >
                        {label}
                        {!isAvailable && <CancelSign />}
                      </OpsPressable>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
        <div className="ops-product-card__footer">
          <div className="ops-product-card__attributes">
            {data.promoChip && (
              <GridChip
                label={data.promoChip.label}
                color={data.promoChip.color}
                variant="soft"
                size="small"
                className="ops-product-card__promo-chip"
                testId={`product-card-${data.id ?? "item"}-promotion`}
                title={data.promoChip.label}
              />
            )}
            {discountLabel && (
              <GridChip
                label={discountLabel}
                color="#be123c"
                variant="outlined"
                size="small"
                className="ops-product-card__discount"
                testId={`product-card-${data.id ?? "item"}-discount`}
                title={discountLabel}
                aria-label={`Discount: ${discountLabel}`}
              />
            )}
            {onRemoveFromCart && (
              <OpsPressable
                type="button"
                aria-label={`Remove ${data.title} from cart`}
                data-test-id={`product-card-remove-${data.id ?? "item"}`}
                style={{
                  display: "inline-flex",
                  minHeight: 32,
                  alignItems: "center",
                  gap: 6,
                  padding: "0 9px",
                  color: "#b42318",
                  background: "#fff",
                  border: "1px solid #fecaca",
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 600,
                }}
                onClick={(event) => {
                  event.stopPropagation();
                  onRemoveFromCart(data);
                }}
              >
                <Icon name="trash" size={15} />
                <OpsText kind="inherit" component="span">Remove</OpsText>
              </OpsPressable>
            )}
            {props.onClick ? (
              <OpsPressable
                type="button"
                className="ops-card__arrow ops-product-card__action"
                aria-label={`View ${data.title}`}
                onClick={(event) => { event.stopPropagation(); props.onClick?.(data); }}
              >
                <Icon name="arrow-up-right" size={18} />
              </OpsPressable>
            ) : (
              <span className="ops-card__arrow" aria-hidden="true"><Icon name="arrow-up-right" size={18} /></span>
            )}
          </div>
          {(displaySku || (data.specs && Object.keys(data.specs).length > 0)) && (
            <div className="ops-product-card__specs" aria-label="Product specifications">
              {displaySku && (
                <span className="ops-product-card__spec ops-product-card__spec--sku" title={`SKU ${displaySku}`}>
                  <Icon name="tag" size={15} /><OpsText kind="inherit" component="span" className="ops-product-card__spec-label">SKU</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{displaySku}</OpsText>
                </span>
              )}
          {Object.entries(selectedVariant?.specs ?? data.specs ?? {}).map(([label, value]) => (
                <span className={`ops-product-card__spec ops-product-card__spec--${getSpecIcon(label)}`} key={label} title={`${label}: ${value}`}>
                  <Icon name={getSpecIcon(label)} size={15} /><OpsText kind="inherit" component="span" className="ops-product-card__spec-label">{label}</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{value}</OpsText>
                </span>
              ))}
            </div>
          )}
          {onAddToCart && (
            cartQuantity > 0 && !selectedVariant?.alreadyAdded ? (
              <div className="ops-product-card__quantity-control" role="group" aria-label={`${data.title} quantity`}>
                <OpsPressable
                  type="button"
                  className="ops-product-card__quantity-button"
                  aria-label={`Decrease ${data.title} quantity`}
                  data-test-id={`product-card-quantity-decrease-${data.id ?? "item"}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    updateCartQuantity(cartQuantity - 1);
                  }}
                >
                  <OpsText kind="inherit" component="span" aria-hidden="true">−</OpsText>
                </OpsPressable>
                <span className="ops-product-card__quantity-value" aria-live="polite">
                  <OpsText kind="inherit" component="span">Qty</OpsText>
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{cartQuantity}</OpsText>
                </span>
                <OpsPressable
                  type="button"
                  className="ops-product-card__quantity-button"
                  aria-label={`Increase ${data.title} quantity`}
                  data-test-id={`product-card-quantity-increase-${data.id ?? "item"}`}
                  disabled={selectedVariantItemsAvailable != null && cartQuantity >= selectedVariantItemsAvailable}
                  onClick={(event) => {
                    event.stopPropagation();
                    updateCartQuantity(cartQuantity + 1);
                  }}
                >
                  <OpsText kind="inherit" component="span" aria-hidden="true">+</OpsText>
                </OpsPressable>
              </div>
            ) : (
              <OpsPressable
                type="button"
                className="ops-product-card__add-to-cart"
                style={{ color: "#fff" }}
                aria-label={selectedVariantAvailable ? `Add ${data.title}${selectedVariantLabel ? `, ${selectedVariantLabel}` : ""} to cart` : `${selectedVariantLabel || data.title} is unavailable`}
                disabled={!selectedVariantAvailable}
                data-test-id={`product-card-add-to-cart-${data.id ?? "item"}`}
                onClick={(event) => {
                  event.stopPropagation();
                  setCartQuantities((current) => ({ ...current, [selectedCartKey]: 1 }));
                  onAddToCart(data, selectedVariant);
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L21 8H6" />
                  <circle cx="10" cy="20" r="1" />
                  <circle cx="18" cy="20" r="1" />
                </svg>
                <OpsText kind="inherit" component="span">{selectedVariantAvailable ? (data.addActionLabel ?? "Add to cart") : (selectedVariant?.unavailableLabel ?? data.unavailableLabel ?? "Out of stock")}</OpsText>
              </OpsPressable>
            )
          )}
        </div>
      </div>
    </CardFrame>
  );
}
