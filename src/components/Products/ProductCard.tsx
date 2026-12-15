import { OpsText } from "../Primitives/typography";
import { OpsPressable } from "../Primitives/inputs";
import { memo, useCallback, useMemo, useState, type ReactNode } from "react";
import type {
  OpsCardProps,
  ProductCardData,
  ProductCardVariantData,
  ProductImage as ProductImageData,
} from "../../types";
import { formatOpsCurrency } from "../../utils/formatters";
import { CardFrame, Eyebrow, Icon, Pill, type IconName } from "../Content/shared";
import type { OpsChipSpec, OpsImageClickPayload } from "../../models";
import { ProductImageGallery, type ProductGalleryVariantSource, type ProductImageGalleryLabels } from "./ProductImageGallery";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import { GridChip } from "../Grid/GridChip";

export type { ProductCardLabels } from "./productTypes";
import type { ProductCardLabels } from "./productTypes";

const interpolateLabel = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

interface ProductCardCallbacks extends Omit<OpsCardProps<ProductCardData>, "data"> {
  testId?: string;
  imageGalleryLabels?: ProductImageGalleryLabels;
  labels: ProductCardLabels;
  /** Called after the favorite button changes state on any card. */
  onFavoriteToggle?: (isFavorite: boolean, data: ProductCardData) => void;
  /** Optional action for removing a product from an existing cart. */
  onRemoveFromCart?: (data: ProductCardData) => void;
  /** Called when a shopper changes the selected option. */
  onVariantChange?: (variant: ProductCardVariantData, data: ProductCardData) => void;
  /** Called when a shopper selects a size option. */
  onSizeChange?: (size: string, variant: ProductCardVariantData, data: ProductCardData) => void;
  /** Called when a shopper selects a color option. */
  onColorChange?: (color: string, variant: ProductCardVariantData, data: ProductCardData) => void;
  /** Called when a shopper selects a package quantity option. */
  onPackageQuantityChange?: (packageQuantity: string | number, variant: ProductCardVariantData, data: ProductCardData) => void;
  /** Called when a product image or gallery thumbnail is clicked. */
  onProductImageClick?: (image: OpsImageClickPayload, data: ProductCardData, variant?: ProductCardVariantData) => void;
  /** Shows the add-to-cart button and receives the selected variant when clicked. */
  onAddToCart?: (data: ProductCardData, variant?: ProductCardVariantData) => void;
  /** Receives quantity updates for the selected variant; zero removes it. */
  onQuantityChange?: (quantity: number, data: ProductCardData, variant?: ProductCardVariantData) => void;
  /** Optional custom OpsCard chips (color + text) rendered via GridChip. */
  chips?: readonly OpsChipSpec[];
  /** Optional custom icon for the Add to Cart button (button color is not customizable). */
  addToCartIcon?: ReactNode;
  /** Optional custom text for the Add to Cart button. */
  addToCartLabel?: string;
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
  testId?: string;
  imageGalleryLabels?: ProductImageGalleryLabels;
  labels: ProductCardLabels;
  isGridItem?: boolean;
  /** Controlled favorite state for the gallery heart button. */
  isFavorite?: boolean;
  onFavoriteToggle?: ProductCardCallbacks["onFavoriteToggle"];
  onRemoveFromCart?: ProductCardCallbacks["onRemoveFromCart"];
  onVariantChange?: ProductCardCallbacks["onVariantChange"];
  onSizeChange?: ProductCardCallbacks["onSizeChange"];
  onColorChange?: ProductCardCallbacks["onColorChange"];
  onPackageQuantityChange?: ProductCardCallbacks["onPackageQuantityChange"];
  onProductImageClick?: ProductCardCallbacks["onProductImageClick"];
  onAddToCart?: ProductCardCallbacks["onAddToCart"];
  onQuantityChange?: ProductCardCallbacks["onQuantityChange"];
  chips?: ProductCardCallbacks["chips"];
  addToCartIcon?: ProductCardCallbacks["addToCartIcon"];
  addToCartLabel?: ProductCardCallbacks["addToCartLabel"];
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

type ProductCardSelector = "color" | "size" | "package";

const getVariantSelectorKey = (variant: ProductCardVariantData, selector: ProductCardSelector): string => {
  if (selector === "color") return getVariantColorKey(variant);
  if (selector === "size") return variant.sizeLabel?.trim() ?? "";
  return getVariantPackKey(variant);
};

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

const ProductGallery = memo(function ProductGallery({
  images,
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  labels,
  imageVariants,
  initialVariantId,
  productId,
  title,
  variantLabel,
  category,
  badge,
  isFavorite,
  onToggleFavorite,
  onImageClick,
  renderImageGallery,
  testId,
}: {
  images: ProductImageData[];
  imageGalleryLabels?: ProductImageGalleryLabels;
  labels: ProductCardLabels;
  imageVariants?: readonly ProductGalleryVariantSource[];
  initialVariantId?: string | number;
  productId?: number;
  title: string;
  variantLabel?: string;
  category?: string;
  badge?: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onImageClick?: (image: { key: string; label: string; url: string; index: number }) => void;
  renderImageGallery?: ReactNode;
  testId: string;
}) {
  const galleryImages = useMemo(
    () => images.map((image) => ({ url: image.src, label: image.alt ?? title })),
    [images, title],
  );
  return (
    <div className="ops-product-card__gallery" role="group" aria-label={imageGalleryLabels.productImagesAriaTemplate.replace("{productLabel}", title)} aria-roledescription={labels.carouselRoleDescription} data-testid={testId} data-test-id={testId}>
      {renderImageGallery ? (
        <div className="ops-product-card__gallery-custom">{renderImageGallery}</div>
      ) : (
        <ProductImageGallery
          labels={imageGalleryLabels}
          images={galleryImages}
          imageVariants={imageVariants}
          initialVariantId={initialVariantId}
          variantModalType="picker"
          productId={productId}
          title={title}
          variantLabel={variantLabel}
          displayMode="thumbnail"
          onImageClick={onImageClick}
          testId={testId}
          className="ops-product-card__gallery-image"
        />
      )}
      {badge && <Pill tone="green" dot testId={`${testId}-badge`}>{badge}</Pill>}
      {category && <OpsText kind="inherit" component="span" className="ops-product-card__category" data-testid={`${testId}-category`} data-test-id={`${testId}-category`}>{category}</OpsText>}
      <OpsPressable
        type="button"
        className={`ops-product-card__favorite${isFavorite ? " is-active" : ""}`}
        aria-label={interpolateLabel(isFavorite ? labels.removeFromFavoritesTemplate : labels.addToFavoritesTemplate, { productTitle: title })}
        aria-pressed={isFavorite}
        data-testid={`${testId}-favorite-toggle`}
        data-test-id={`${testId}-favorite-toggle`}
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
});

export function ProductCard(props: ProductCardProps) {
  const products = props.products ?? (Array.isArray(props.data) ? props.data : undefined);
  if (products) {
    const gridTestId = props.testId ?? "product-card-grid";
    return (
      <div
        className={`ops-product-card-grid ${props.className ?? ""}`.trim()}
        style={props.style}
        data-test-id={gridTestId}
        data-testid={gridTestId}
      >
        {products.map((product, index) => (
          <ProductCardItem
            key={product.id ?? `${product.title}-${index}`}
            isGridItem
            data={product}
            testId={product.testId ?? (props.testId ? `${props.testId}-${product.id ?? index}` : undefined)}
            imageGalleryLabels={props.imageGalleryLabels}
            labels={props.labels}
            onClick={props.onClick}
            onHover={props.onHover}
            onFavoriteToggle={props.onFavoriteToggle}
            onRemoveFromCart={props.onRemoveFromCart}
            onVariantChange={props.onVariantChange}
            onSizeChange={props.onSizeChange}
            onColorChange={props.onColorChange}
            onPackageQuantityChange={props.onPackageQuantityChange}
            onProductImageClick={props.onProductImageClick}
            onAddToCart={props.onAddToCart}
            onQuantityChange={props.onQuantityChange}
            chips={props.chips}
            addToCartIcon={props.addToCartIcon}
            addToCartLabel={props.addToCartLabel}
            renderImageGallery={props.renderImageGallery}
            disabledBgCard={props.disabledBgCard}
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
      testId={props.testId ?? props.data.testId}
      disabledBgCard={props.disabledBgCard}
      imageGalleryLabels={props.imageGalleryLabels}
      labels={props.labels}
      isFavorite={props.isFavorite}
      onFavoriteToggle={props.onFavoriteToggle}
      onRemoveFromCart={props.onRemoveFromCart}
      onVariantChange={props.onVariantChange}
      onSizeChange={props.onSizeChange}
      onColorChange={props.onColorChange}
      onPackageQuantityChange={props.onPackageQuantityChange}
      onProductImageClick={props.onProductImageClick}
      onAddToCart={props.onAddToCart}
      onQuantityChange={props.onQuantityChange}
      chips={props.chips}
      addToCartIcon={props.addToCartIcon}
      addToCartLabel={props.addToCartLabel}
      renderImageGallery={props.renderImageGallery}
      onClick={props.onClick}
      onHover={props.onHover}
      className={props.className}
      style={props.style}
    />
  );
}

const ProductCardItem = memo(function ProductCardItem({
  data,
  testId,
  isGridItem = false,
  isFavorite,
  onFavoriteToggle,
  onRemoveFromCart,
  onVariantChange,
  onSizeChange,
  onColorChange,
  onPackageQuantityChange,
  onProductImageClick,
  onAddToCart,
  onQuantityChange,
  chips,
  addToCartIcon,
  addToCartLabel,
  renderImageGallery,
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  labels,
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
  const cardTestId = testId ?? data.testId ?? `product-card-${data.id ?? data.sku ?? data.title}`;
  const selectedCartKey = getCartVariantKey(data, selectedVariant, selectedVariantIndex);
  const cartQuantity = cartQuantities[selectedCartKey] ?? 0;
  const favorite = isFavorite ?? localFavorite;
  const emitLog = (_event: string, _payload: unknown) => {
  };
  const toggleFavorite = useCallback(() => {
    const nextFavorite = !favorite;
    if (isFavorite == null) setLocalFavorite(nextFavorite);
    onFavoriteToggle?.(nextFavorite, data);
    emitLog("favoriteToggle", { productId: data.id, title: data.title, isFavorite: nextFavorite });
  }, [data, favorite, isFavorite, onFavoriteToggle]);
  const selectVariantIndex = (index: number, source: "variant" | ProductCardSelector = "variant", rawSelection?: string) => {
    const nextVariant = variants[index];
    if (!nextVariant) return;
    const previousVariant = variants[selectedVariantIndex];
    if (index === selectedVariantIndex) return;
    setSelectedVariantIndex(index);
    onVariantChange?.(nextVariant, data);

    const previousColor = previousVariant ? getVariantColorKey(previousVariant) : "";
    const nextColor = getVariantColorKey(nextVariant);
    if (source === "color" || previousColor !== nextColor) {
      const color = nextVariant.colorLabel ?? nextVariant.color ?? rawSelection ?? "";
      onColorChange?.(color, nextVariant, data);
      emitLog("colorChange", { productId: data.id, color, variant: nextVariant });
    }

    const previousSize = previousVariant?.sizeLabel?.trim() ?? "";
    const nextSize = nextVariant.sizeLabel?.trim() ?? "";
    if (source === "size" || previousSize !== nextSize) {
      const size = nextVariant.sizeLabel ?? rawSelection ?? "";
      onSizeChange?.(size, nextVariant, data);
      emitLog("sizeChange", { productId: data.id, size, variant: nextVariant });
    }

    const previousPack = getVariantPackKey(previousVariant);
    const nextPack = getVariantPackKey(nextVariant);
    if (source === "package" || previousPack !== nextPack) {
      const pkg = nextVariant.packLabel ?? nextVariant.pack ?? rawSelection ?? "";
      onPackageQuantityChange?.(pkg, nextVariant, data);
      emitLog("packageQuantityChange", { productId: data.id, packageQuantity: pkg, variant: nextVariant });
    }

    if (source === "variant") {
      emitLog("variantChange", { productId: data.id, variant: nextVariant });
    }
  };
  const selectedColorKey = getVariantColorKey(selectedVariant ?? {});
  const selectedSize = selectedVariant?.sizeLabel?.trim();
  const selectedPack = getVariantPackKey(selectedVariant);

  const chooseAttribute = (selector: ProductCardSelector, value: string) => {
    const currentValues: Record<ProductCardSelector, string> = {
      color: selectedColorKey,
      size: selectedSize ?? "",
      package: selectedPack,
    };
    const candidates = variants
      .map((variant, index) => ({ variant, index }))
      .filter(({ variant }) => getVariantSelectorKey(variant, selector) === value)
      .map(({ variant, index }) => {
        const matches = (["color", "size", "package"] as const).reduce((count, otherSelector) => {
          if (otherSelector === selector || !currentValues[otherSelector]) return count;
          return getVariantSelectorKey(variant, otherSelector) === currentValues[otherSelector] ? count + 1 : count;
        }, 0);
        return { index, available: isVariantAvailable(variant), matches };
      })
      .sort((a, b) => Number(b.available) - Number(a.available) || b.matches - a.matches);

    const bestMatch = candidates[0];
    if (bestMatch) selectVariantIndex(bestMatch.index, selector, value);
  };

  const updateCartQuantity = (nextQuantity: number) => {
    const itemsAvailable = getVariantItemsAvailable(selectedVariant);
    const requestedQuantity = Number.isFinite(nextQuantity) ? Math.floor(nextQuantity) : 0;
    const quantity = Math.max(0, Math.min(requestedQuantity, itemsAvailable ?? Number.POSITIVE_INFINITY));
    setCartQuantities((current) => ({ ...current, [selectedCartKey]: quantity }));
    onQuantityChange?.(quantity, data, selectedVariant);
    emitLog("quantityChange", { productId: data.id, quantity, variant: selectedVariant });
  };
  const fallbackImages = useMemo<ProductImageData[]>(() => {
    if (data.images?.length) return data.images;
    if (data.imageUrl) return [{ src: data.imageUrl, alt: data.title }];
    return [];
  }, [data.imageUrl, data.images, data.title]);

  const images = useMemo<ProductImageData[]>(() => {
    if (selectedVariant?.images?.length) return selectedVariant.images;
    if (selectedVariant?.imageUrl) {
      return [{ src: selectedVariant.imageUrl, alt: `${data.title} · ${selectedVariant.label ?? selectedVariant.sizeLabel ?? selectedVariant.colorLabel ?? selectedVariant.packLabel ?? labels.selectedVariantLabel}` }];
    }
    return fallbackImages;
  }, [data.title, fallbackImages, labels.selectedVariantLabel, selectedVariant]);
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
    ? interpolateLabel(labels.discountTemplate, { percent: Math.round(discountPercent) })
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
  const hasSelectorValues = colorOptions.length > 0 || sizeOptions.length > 0 || packOptions.length > 0;
  const showGenericVariantOptions = variants.length > 1 && !hasSelectorValues;
  const showFixedGenericVariant = variants.length === 1 && !hasSelectorValues;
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
  const displaySpecs = Object.entries(selectedVariant?.specs ?? data.specs ?? {})
    .filter(([label]) => !["category", "condition"].includes(label.trim().toLowerCase()));

  const imageVariants = useMemo((): ProductGalleryVariantSource[] | undefined => {
    if (!data.variants?.length) return undefined;
    return data.variants.map((v, index) => ({
      id: v.id ?? `variant-${index + 1}`,
      label: [v.sizeLabel?.trim(), v.colorLabel?.trim()].filter(Boolean).join(" · ") || String(v.id ?? index + 1),
      productId: data.id,
      sku: v.sku,
      upc: (v as { upc?: string }).upc,
      sizeLabel: v.sizeLabel,
      colorLabel: v.colorLabel,
      color: v.color,
      colorHex: v.color,
      packageType: v.packLabel,
      previewUrl: v.images?.[0]?.src || v.imageUrl || fallbackImages[0]?.src,
      images: v.images?.length
        ? v.images.map((img) => ({ url: img.src, label: img.alt ?? (v.colorLabel || v.sizeLabel || labels.variantLabel) }))
        : v.imageUrl
          ? [{ url: v.imageUrl, label: v.colorLabel || v.sizeLabel || labels.variantLabel }]
          : fallbackImages.map((img) => ({ url: img.src, label: img.alt ?? data.title })),
    }));
  }, [data.id, data.title, data.variants, fallbackImages, labels.variantLabel]);

  const handleGalleryImageClick = useCallback(
    (image: { key: string; label: string; url: string; index: number }) => {
      onProductImageClick?.(image, data, selectedVariant);
      emitLog("productImageClick", { productId: data.id, image, variant: selectedVariant });
    },
    [data, onProductImageClick, selectedVariant],
  );

  return (
    <CardFrame data={data} variant="product" ariaLabel={data.title} allowNestedInteractions testId={cardTestId} {...props}>
      <div className="ops-product-card__visual" data-testid={`${cardTestId}-visual`} data-test-id={`${cardTestId}-visual`}>
        <ProductGallery
          key={galleryKey}
          images={images}
          imageGalleryLabels={imageGalleryLabels}
          labels={labels}
          imageVariants={imageVariants}
          initialVariantId={selectedVariant?.id}
          productId={typeof data.id === "number" ? data.id : undefined}
          title={data.title}
          variantLabel={selectedVariantLabel}
          category={data.category}
          badge={data.badge}
          isFavorite={favorite}
          onToggleFavorite={toggleFavorite}
          onImageClick={handleGalleryImageClick}
          renderImageGallery={renderImageGallery?.({ data, variant: selectedVariant, images })}
          testId={`${cardTestId}-gallery`}
        />
      </div>
      <div className="ops-product-card__body" data-testid={`${cardTestId}-body`} data-test-id={`${cardTestId}-body`}>
        <div className="ops-product-card__heading">
          <div>
            {data.brand && <span className="ops-product-card__brand" data-testid={`${cardTestId}-brand`} data-test-id={`${cardTestId}-brand`}><Eyebrow>{data.brand}</Eyebrow></span>}
            <OpsText kind="heading" component="h3" data-testid={`${cardTestId}-title`} data-test-id={`${cardTestId}-title`}>{data.title}</OpsText>
          </div>
          {price && (
            <div className="ops-product-card__price" data-testid={`${cardTestId}-price`} data-test-id={`${cardTestId}-price`}>
              <span className="ops-product-card__price-current" data-testid={`${cardTestId}-price-current`} data-test-id={`${cardTestId}-price-current`}>
                {currencyFlag && <OpsText kind="inherit" component="span" className="ops-product-card__currency-flag" aria-label={interpolateLabel(labels.currencyRegionTemplate, { countryCode: currencyCountryCode ?? "" })} data-testid={`${cardTestId}-currency-flag`} data-test-id={`${cardTestId}-currency-flag`}>{currencyFlag}</OpsText>}
                <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-price-value`} data-test-id={`${cardTestId}-price-value`}>{price}</OpsText>
                {discountLabel && (
                  <GridChip
                    label={discountLabel}
                    color="#be123c"
                    variant="outlined"
                    size="small"
                    className="ops-product-card__discount"
                    testId={`${cardTestId}-discount`}
                    title={discountLabel}
                    aria-label={interpolateLabel(labels.discountAriaTemplate, { discount: discountLabel })}
                  />
                )}
              </span>
              {compareAt && <del data-testid={`${cardTestId}-compare-at-price`} data-test-id={`${cardTestId}-compare-at-price`}>{compareAt}</del>}
            </div>
          )}
        </div>
          {(data.description || isGridItem) && (
          <OpsText kind="body" component="p"
            className="ops-card__description"
            data-testid={`${cardTestId}-description`}
            data-test-id={`${cardTestId}-description`}
            aria-hidden={isGridItem && !data.description ? true : undefined}
          >
            {data.description}
          </OpsText>
        )}
        {showVariantPicker && (
          <div className="ops-product-card__variant-picker" data-testid={`${cardTestId}-variant-picker`} data-test-id={`${cardTestId}-variant-picker`}>
            {sizeOptions.length > 0 && (
              <div className={`ops-product-card__variant-group ops-product-card__variant-group--size ${sizeOptions.length > 1 ? "ops-product-card__variant-group--picker" : "ops-product-card__variant-group--fixed"}`} data-testid={`${cardTestId}-size-group`} data-test-id={`${cardTestId}-size-group`}>
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-size-label`} data-test-id={`${cardTestId}-size-label`}>{labels.sizeLabel}</OpsText>
                  {(sizeOptions.length === 1 ? sizeOptions[0] : selectedVariant?.sizeLabel) && (
                    <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-size-value`} data-test-id={`${cardTestId}-size-value`}>
                      {sizeOptions.length === 1 ? sizeOptions[0] : selectedVariant?.sizeLabel}
                    </OpsText>
                  )}
                </div>
                {sizeOptions.length > 1 && <div className="ops-product-card__size-options" role="group" aria-label={interpolateLabel(labels.chooseSizeTemplate, { productTitle: data.title })} data-testid={`${cardTestId}-size-options`} data-test-id={`${cardTestId}-size-options`}>
                  {sizeOptions.map((size, sizeIndex) => {
                    const isSelected = selectedSize === size;
                    const isAvailable = variants.some((variant) =>
                      variant.sizeLabel?.trim() === size &&
                      (!selectedColorKey || getVariantColorKey(variant) === selectedColorKey) &&
                      (!selectedPack || getVariantPackKey(variant) === selectedPack) &&
                      isVariantAvailable(variant)
                    );
                    const labelWithStatus = isAvailable
                      ? interpolateLabel(labels.selectSizeTemplate, { productTitle: data.title, size })
                      : interpolateLabel(labels.selectionUnavailableTemplate, { value: size });
                    return (
                      <OpsPressable
                        key={size}
                        type="button"
                        className={`ops-product-card__size-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        data-testid={`${cardTestId}-size-option-${sizeIndex}`}
                        data-test-id={`${cardTestId}-size-option-${sizeIndex}`}
                        aria-label={labelWithStatus}
                        title={!isAvailable ? interpolateLabel(labels.unavailableTemplate, { value: size }) : size}
                        aria-pressed={isSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          chooseAttribute("size", size);
                        }}
                      >
                        {size}
                        {!isAvailable && <CancelSign />}
                      </OpsPressable>
                    );
                  })}
                </div>}
              </div>
            )}
            {colorOptions.length > 0 && (
              <div className={`ops-product-card__variant-group ops-product-card__variant-group--color ${colorOptions.length > 1 ? "ops-product-card__variant-group--picker" : "ops-product-card__variant-group--fixed"}`} data-testid={`${cardTestId}-color-group`} data-test-id={`${cardTestId}-color-group`}>
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-color-label`} data-test-id={`${cardTestId}-color-label`}>{labels.colorLabel}</OpsText>
                  {(colorOptions.length === 1 ? colorOptions[0].label : selectedVariant?.colorLabel ?? selectedVariant?.color) && (
                    <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-color-value`} data-test-id={`${cardTestId}-color-value`}>
                      {colorOptions.length === 1 ? colorOptions[0].label : selectedVariant?.colorLabel ?? selectedVariant?.color}
                    </OpsText>
                  )}
                </div>
                {colorOptions.length > 1 && <div className="ops-product-card__color-options" role="group" aria-label={interpolateLabel(labels.chooseColorTemplate, { productTitle: data.title })} data-testid={`${cardTestId}-color-options`} data-test-id={`${cardTestId}-color-options`}>
                  {colorOptions.map((option, optionIndex) => {
                    const isSelected = selectedColorKey === option.key;
                    const isAvailable = variants.some((variant) =>
                      getVariantColorKey(variant) === option.key &&
                      (!selectedSize || variant.sizeLabel?.trim() === selectedSize) &&
                      (!selectedPack || getVariantPackKey(variant) === selectedPack) &&
                      isVariantAvailable(variant)
                    );
                    const labelWithStatus = isAvailable
                      ? interpolateLabel(labels.selectColorTemplate, { color: option.label, productTitle: data.title })
                      : interpolateLabel(labels.colorUnavailableTemplate, { color: option.label });
                    return (
                      <OpsPressable
                        key={option.key}
                        type="button"
                        className={`ops-product-card__color-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        data-testid={`${cardTestId}-color-option-${optionIndex}`}
                        data-test-id={`${cardTestId}-color-option-${optionIndex}`}
                        aria-label={labelWithStatus}
                        title={!isAvailable ? interpolateLabel(labels.unavailableTemplate, { value: option.label }) : option.label}
                        aria-pressed={isSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          chooseAttribute("color", option.key);
                        }}
                      >
                        <span className="ops-product-card__color-swatch" style={{ backgroundColor: option.color ?? "#d5ddd5" }} aria-hidden="true" />
                        {!isAvailable && <CancelSign />}
                      </OpsPressable>
                    );
                  })}
                </div>}
              </div>
            )}
            {packOptions.length > 0 && (
              <div className={`ops-product-card__variant-group ops-product-card__variant-group--package ${packOptions.length > 1 ? "ops-product-card__variant-group--picker" : "ops-product-card__variant-group--fixed"}`} data-testid={`${cardTestId}-package-group`} data-test-id={`${cardTestId}-package-group`}>
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-package-label`} data-test-id={`${cardTestId}-package-label`}>{data.packGroupLabel ?? labels.packageQuantityLabel}</OpsText>
                  {(packOptions.length === 1 ? packOptions[0] : selectedPack) && (
                    <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-package-value`} data-test-id={`${cardTestId}-package-value`}>
                      {packOptions.length === 1 ? packOptions[0] : selectedPack}
                    </OpsText>
                  )}
                </div>
                {packOptions.length > 1 && <div className="ops-product-card__size-options" role="group" aria-label={interpolateLabel(labels.choosePackageTemplate, { productTitle: data.title, packageLabel: data.packGroupLabel ?? labels.packageQuantityLabel })} data-testid={`${cardTestId}-package-options`} data-test-id={`${cardTestId}-package-options`}>
                  {packOptions.map((pack, packIndex) => {
                    const isSelected = selectedPack === pack;
                    const isAvailable = variants.some((variant) =>
                      getVariantPackKey(variant) === pack &&
                      (!selectedColorKey || getVariantColorKey(variant) === selectedColorKey) &&
                      (!selectedSize || variant.sizeLabel?.trim() === selectedSize) &&
                      isVariantAvailable(variant)
                    );
                    const labelWithStatus = isAvailable
                      ? interpolateLabel(labels.selectPackageTemplate, { productTitle: data.title, package: pack })
                      : interpolateLabel(labels.selectionUnavailableTemplate, { value: pack });
                    return (
                      <OpsPressable
                        key={pack}
                        type="button"
                        className={`ops-product-card__size-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        data-testid={`${cardTestId}-package-option-${packIndex}`}
                        data-test-id={`${cardTestId}-package-option-${packIndex}`}
                        aria-label={labelWithStatus}
                        title={!isAvailable ? interpolateLabel(labels.unavailableTemplate, { value: pack }) : pack}
                        aria-pressed={isSelected}
                        onClick={(event) => {
                          event.stopPropagation();
                          chooseAttribute("package", pack);
                        }}
                      >
                        {pack}
                        {!isAvailable && <CancelSign />}
                      </OpsPressable>
                    );
                  })}
                </div>}
              </div>
            )}
            {showGenericVariantOptions && (
              <div className="ops-product-card__variant-group ops-product-card__variant-group--variant ops-product-card__variant-group--picker" data-testid={`${cardTestId}-variant-group`} data-test-id={`${cardTestId}-variant-group`}>
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-variant-label`} data-test-id={`${cardTestId}-variant-label`}>{labels.variantLabel}</OpsText>
                  {selectedVariantLabel && <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-variant-value`} data-test-id={`${cardTestId}-variant-value`}>{selectedVariantLabel}</OpsText>}
                </div>
                <div className="ops-product-card__size-options" role="group" aria-label={interpolateLabel(labels.chooseVariantTemplate, { productTitle: data.title })} data-testid={`${cardTestId}-variant-options`} data-test-id={`${cardTestId}-variant-options`}>
                  {variants.map((variant, index) => {
                    const label = variant.label || [variant.colorLabel ?? variant.color, variant.sizeLabel, variant.packLabel].filter(Boolean).join(" / ") || variant.sku || interpolateLabel(labels.optionTemplate, { index: index + 1 });
                    const isSelected = index === selectedVariantIndex;
                    const isAvailable = isVariantAvailable(variant);
                    return (
                      <OpsPressable
                        key={variant.id ?? `${label}-${index}`}
                        type="button"
                        className={`ops-product-card__size-option${isSelected ? " is-selected" : ""}${!isAvailable ? " is-unavailable" : ""}`}
                        data-testid={`${cardTestId}-variant-option-${index}`}
                        data-test-id={`${cardTestId}-variant-option-${index}`}
                        aria-pressed={isSelected}
                        title={!isAvailable ? interpolateLabel(labels.unavailableTemplate, { value: label }) : label}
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
            {showFixedGenericVariant && (
              <div className="ops-product-card__variant-group ops-product-card__variant-group--variant ops-product-card__variant-group--fixed" data-testid={`${cardTestId}-variant-group`} data-test-id={`${cardTestId}-variant-group`}>
                <div className="ops-product-card__variant-label">
                  <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-variant-label`} data-test-id={`${cardTestId}-variant-label`}>{labels.variantLabel}</OpsText>
                  {selectedVariantLabel && <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-variant-value`} data-test-id={`${cardTestId}-variant-value`}>{selectedVariantLabel}</OpsText>}
                </div>
              </div>
            )}
          </div>
        )}
        <div className="ops-product-card__footer" data-testid={`${cardTestId}-footer`} data-test-id={`${cardTestId}-footer`}>
          <div className="ops-product-card__attributes" data-testid={`${cardTestId}-attributes`} data-test-id={`${cardTestId}-attributes`}>
            {(data.promoChip || (chips?.length ?? 0) > 0) && (
              <div className="ops-product-card__promo-chips" data-testid={`${cardTestId}-chips`} data-test-id={`${cardTestId}-chips`}>
                {data.promoChip && (
                  <GridChip
                    label={data.promoChip.label}
                    color={data.promoChip.color}
                    variant="soft"
                    size="small"
                    className="ops-product-card__promo-chip"
                    testId={`${cardTestId}-promotion`}
                    title={data.promoChip.label}
                  />
                )}
                {chips?.map((chip, chipIndex) => {
                  const label = chip.label ?? chip.text ?? "";
                  return (
                    <GridChip
                      key={`${label}-${chipIndex}`}
                      label={label}
                      tone={chip.tone ?? "slate"}
                      color={chip.color}
                      variant={chip.variant}
                      size="small"
                      className="ops-product-card__promo-chip"
                      testId={`${cardTestId}-chip-${chipIndex}`}
                      title={label}
                    />
                  );
                })}
              </div>
            )}
            {onRemoveFromCart && (
              <OpsPressable
                type="button"
                aria-label={interpolateLabel(labels.removeFromCartTemplate, { productTitle: data.title })}
                data-test-id={`${cardTestId}-remove`}
                data-testid={`${cardTestId}-remove`}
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
                <OpsText kind="inherit" component="span">{labels.removeLabel}</OpsText>
              </OpsPressable>
            )}
            {props.onClick ? (
              <OpsPressable
                type="button"
                className="ops-card__arrow ops-product-card__action"
                aria-label={interpolateLabel(labels.viewProductTemplate, { productTitle: data.title })}
                data-testid={`${cardTestId}-view`}
                data-test-id={`${cardTestId}-view`}
                onClick={(event) => { event.stopPropagation(); props.onClick?.(data); }}
              >
                <Icon name="arrow-up-right" size={18} />
              </OpsPressable>
            ) : (
              <span className="ops-card__arrow" aria-hidden="true"><Icon name="arrow-up-right" size={18} /></span>
            )}
          </div>
          {(displaySku || displaySpecs.length > 0) && (
            <div className="ops-product-card__specs" aria-label={labels.productSpecificationsLabel} data-testid={`${cardTestId}-specifications`} data-test-id={`${cardTestId}-specifications`}>
              {displaySku && (
                <span className="ops-product-card__spec ops-product-card__spec--sku" title={interpolateLabel(labels.specificationValueTemplate, { label: labels.skuLabel, value: displaySku })} data-testid={`${cardTestId}-sku`} data-test-id={`${cardTestId}-sku`}>
                  <Icon name="tag" size={15} /><OpsText kind="inherit" component="span" className="ops-product-card__spec-label" data-testid={`${cardTestId}-sku-label`} data-test-id={`${cardTestId}-sku-label`}>{labels.skuLabel}</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-sku-value`} data-test-id={`${cardTestId}-sku-value`}>{displaySku}</OpsText>
                </span>
              )}
              {displaySpecs.map(([label, value], index) => (
                <span className={`ops-product-card__spec ops-product-card__spec--${getSpecIcon(label)}`} key={label} title={interpolateLabel(labels.specificationValueTemplate, { label, value })} data-testid={`${cardTestId}-spec-${index}`} data-test-id={`${cardTestId}-spec-${index}`}>
                  <Icon name={getSpecIcon(label)} size={15} /><OpsText kind="inherit" component="span" className="ops-product-card__spec-label" data-testid={`${cardTestId}-spec-${index}-label`} data-test-id={`${cardTestId}-spec-${index}-label`}>{label}</OpsText><OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-spec-${index}-value`} data-test-id={`${cardTestId}-spec-${index}-value`}>{value}</OpsText>
                </span>
              ))}
            </div>
          )}
          {onAddToCart && (
            cartQuantity > 0 && !selectedVariant?.alreadyAdded ? (
              <div className="ops-product-card__quantity-control" role="group" aria-label={interpolateLabel(labels.productQuantityTemplate, { productTitle: data.title })} data-testid={`${cardTestId}-quantity`} data-test-id={`${cardTestId}-quantity`}>
                <OpsPressable
                  type="button"
                  className="ops-product-card__quantity-button"
                  aria-label={interpolateLabel(labels.decreaseQuantityTemplate, { productTitle: data.title })}
                  data-test-id={`${cardTestId}-quantity-decrease`} data-testid={`${cardTestId}-quantity-decrease`}
                  onClick={(event) => {
                    event.stopPropagation();
                    updateCartQuantity(cartQuantity - 1);
                  }}
                >
                  <OpsText kind="inherit" component="span" aria-hidden="true">−</OpsText>
                </OpsPressable>
                <span className="ops-product-card__quantity-value" aria-live="polite" data-testid={`${cardTestId}-quantity-value`} data-test-id={`${cardTestId}-quantity-value`}>
                  <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-quantity-label`} data-test-id={`${cardTestId}-quantity-label`}>{labels.quantityLabel}</OpsText>
                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }} data-testid={`${cardTestId}-quantity-count`} data-test-id={`${cardTestId}-quantity-count`}>{cartQuantity}</OpsText>
                </span>
                <OpsPressable
                  type="button"
                  className="ops-product-card__quantity-button"
                  aria-label={interpolateLabel(labels.increaseQuantityTemplate, { productTitle: data.title })}
                  data-test-id={`${cardTestId}-quantity-increase`} data-testid={`${cardTestId}-quantity-increase`}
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
                aria-label={selectedVariantAvailable
                  ? interpolateLabel(labels.addToCartTemplate, { productTitle: data.title, variantLabel: selectedVariantLabel ? `, ${selectedVariantLabel}` : "" })
                  : interpolateLabel(labels.unavailableTemplate, { value: selectedVariantLabel || data.title })}
                disabled={!selectedVariantAvailable}
                data-test-id={`${cardTestId}-add-to-cart`} data-testid={`${cardTestId}-add-to-cart`}
                onClick={(event) => {
                  event.stopPropagation();
                  setCartQuantities((current) => ({ ...current, [selectedCartKey]: 1 }));
                  onAddToCart(data, selectedVariant);
                  emitLog("addToCart", { productId: data.id, title: data.title, variant: selectedVariant, quantity: 1 });
                }}
              >
                {addToCartIcon ?? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L21 8H6" />
                    <circle cx="10" cy="20" r="1" />
                    <circle cx="18" cy="20" r="1" />
                  </svg>
                )}
                <OpsText kind="inherit" component="span" data-testid={`${cardTestId}-add-to-cart-label`} data-test-id={`${cardTestId}-add-to-cart-label`}>{selectedVariantAvailable ? (addToCartLabel ?? data.addActionLabel ?? labels.addActionLabel) : (selectedVariant?.unavailableLabel ?? data.unavailableLabel ?? labels.unavailableLabel)}</OpsText>
              </OpsPressable>
            )
          )}
        </div>
      </div>
    </CardFrame>
  );
});
