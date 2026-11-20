import type React from "react";
import { useState } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";
import { DeleteOutline } from "@simplishelf/polyform/icons";
import type { Product } from "../../types/storefront";
import { StorefrontPressable as Pressable } from "../Primitives/StorefrontPressable";
import { OpsPressable } from "../Primitives/inputs";
import { Icon } from "../Content/shared";
import { StorefrontCard } from "../Content/StorefrontCard";
import { ProductSubDetailsComponent, type ProductSubDetailsComponentData } from "./ProductSubDetailsComponent";
import { ProductImageGallery, type ProductGalleryImageSource, type ProductGalleryVariantSource } from "./ProductImageGallery";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import { formatOpsCurrency, formatOpsDateTime, formatOpsNumber, formatOpsProductCondition } from "../../utils/formatters";

const formatProductDate = (value?: string, timeZone?: string): string | undefined => {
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

export type StorefrontFavouriteProductCardProps = {
  product: Product;
  imageUrl?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  priceLabel: string;
  originalPriceLabel?: string | null;
  stockState: "in-stock" | "low-stock" | "out-of-stock";
  currentInCart: number;
  maxQuantity: number;
  onMoveToCart: () => void;
  onRemove: () => void;
};

const styles = StyleSheet.create({
  card: {
    position: "relative",
    width: "100%",
    alignSelf: "stretch",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 24,
    backgroundColor: "#ffffff",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  layout: { width: "100%", alignItems: "stretch" },
  layoutCompact: { flexDirection: "row", alignItems: "center", padding: 12 },
  layoutWide: { flexDirection: "row", alignItems: "center", padding: 14 },
  imageFrame: {
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#f5f2ed",
  },
  imageCompact: { width: 88, height: 88, flexBasis: 88, marginRight: 12, borderRadius: 14 },
  imageWide: { width: 96, height: 96, flexBasis: 96, marginRight: 14, borderRadius: 14 },
  image: { width: "100%", height: "100%" },
  removeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 40,
    height: 40,
    minWidth: 40,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    borderWidth: 1,
    borderColor: "rgba(220,38,38,0.28)",
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.94)",
  },
  placeholder: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8f5f1",
  },
  placeholderMark: {
    width: 58,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ffffff",
    borderRadius: 29,
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  placeholderLetter: { color: "#34745f", fontSize: 25, fontWeight: "700" },
  placeholderCaption: {
    marginTop: 10,
    color: "#64748b",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  details: { minWidth: 0, flexGrow: 1, flexShrink: 1 },
  detailsCompact: { flex: 1 },
  brand: {
    marginBottom: 5,
    color: "#34745f",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: { color: "#17231d", fontSize: 18, fontWeight: "700", lineHeight: Platform.OS === "web" ? 1.33 : 24 },
  variantSummary: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 4 },
  variantText: { color: "#64748b", fontSize: 13, lineHeight: Platform.OS === "web" ? 1.38 : 18 },
  variantColor: { flexDirection: "row", alignItems: "center", marginLeft: 8 },
  variantDot: { width: 10, height: 10, flexBasis: 10, marginRight: 4, borderRadius: 5, borderWidth: 1, borderColor: "rgba(15,23,42,0.15)" },
  variantSeparator: { marginHorizontal: 6, color: "#94a3b8", fontSize: 12, lineHeight: Platform.OS === "web" ? 1 : 12 },
  purchaseRow: { width: "100%", minWidth: 0, flexDirection: "row", flexWrap: "nowrap", alignItems: "center", justifyContent: "space-between", marginTop: 8 },
  priceStack: { minWidth: 0, flexGrow: 1, flexShrink: 1, alignItems: "flex-start" },
  priceRow: { width: "100%", minWidth: 0, flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 0 },
  price: { marginRight: 8, color: "#1e604d", fontSize: 21, fontWeight: "700", lineHeight: Platform.OS === "web" ? 1.24 : 26 },
  originalPrice: { marginRight: 9, color: "#94a3b8", fontSize: 13, lineHeight: Platform.OS === "web" ? 1.54 : 20, textDecorationLine: "line-through" },
  discountChip: { alignSelf: "flex-start", marginRight: 8, paddingHorizontal: 9, paddingVertical: 4, borderWidth: 1, borderColor: "#be123c", borderRadius: 999, backgroundColor: "transparent" },
  discountChipText: { color: "#be123c", fontSize: 11, fontWeight: "700" },
  stockRow: { flexDirection: "row", alignItems: "center", marginTop: 5 },
  stockBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  stockIn: { backgroundColor: "#ecfdf3" },
  stockLow: { backgroundColor: "#fffbeb" },
  stockOut: { backgroundColor: "#fff1f2" },
  stockText: { fontSize: 11, fontWeight: "700" },
  stockTextIn: { color: "#15803d" },
  stockTextLow: { color: "#b45309" },
  stockTextOut: { color: "#be123c" },
  actions: { flexShrink: 0, marginLeft: 12 },
  moveButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: "#dce7e0",
    borderRadius: 22,
    backgroundColor: "#f6faf7",
  },
  moveButtonDisabled: { borderColor: "#e2e8f0", backgroundColor: "#f8fafc", opacity: 0.7 },
  plus: { marginRight: 7, color: "#236c54", fontSize: 17, fontWeight: "500", lineHeight: Platform.OS === "web" ? 1.18 : 20 },
  moveText: { color: "#285b47", fontSize: 12, fontWeight: "700" },
  moveTextDisabled: { color: "#64748b" },
  expandedDetailsWrap: {
    marginHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: "#e5e9e5",
  },
});

/** Compact customer-facing favourite card with optional expanded product details. */
export const StorefrontFavouriteProductCard = ({
  product,
  imageUrl,
  images: imagesProp,
  imageVariants: imageVariantsProp,
  priceLabel,
  originalPriceLabel,
  stockState,
  currentInCart,
  maxQuantity,
  onMoveToCart,
  onRemove,
}: StorefrontFavouriteProductCardProps): React.JSX.Element => {
  const isCompact = Platform.OS !== "web";
  const isOutOfStock = stockState === "out-of-stock";
  const isAtMaxQuantity = currentInCart >= maxQuantity;
  const moveDisabled = isOutOfStock || isAtMaxQuantity;
  const stockLabel = isOutOfStock
    ? "Out of stock"
    : stockState === "low-stock"
      ? product.availableQuantity != null
        ? `Only ${product.availableQuantity} left`
        : "Low stock"
      : "In stock";
  const stockBadgeStyle = isOutOfStock ? styles.stockOut : stockState === "low-stock" ? styles.stockLow : styles.stockIn;
  const stockTextStyle = isOutOfStock ? styles.stockTextOut : stockState === "low-stock" ? styles.stockTextLow : styles.stockTextIn;
  const numericDiscount = product.discount == null ? Number.NaN : Number(product.discount);
  const discountLabel = Number.isFinite(numericDiscount) && numericDiscount > 0
    ? product.isDiscountPercent
      ? `${formatOpsNumber(numericDiscount, "en-US", { maximumFractionDigits: 2 })}% off`
      : `${formatOpsCurrency(numericDiscount, { currency: product.currency ?? "USD" })} off`
    : undefined;

  const suppliedImages = imagesProp ?? (product as any).images;
  const suppliedImageVariants = imageVariantsProp ?? (product as any).imageVariants;

  const rawImageUrls = [
    imageUrl,
    product.mainImageUrl,
    ...(product.imageUrls ?? []),
  ]
    .map((url) => url?.trim())
    .filter((url): url is string => Boolean(url))
    .filter((url, index, urls) => urls.indexOf(url) === index);

  const fallbackImagesFromUrls = rawImageUrls.map((url, index) => ({
    url,
    label: index === 0 ? "Main" : `Image ${index + 1}`,
  }));

  const resolvedImages = suppliedImages ?? (fallbackImagesFromUrls.length > 0 ? fallbackImagesFromUrls : undefined);

  const resolvedImageVariants: ProductGalleryVariantSource[] | undefined = suppliedImageVariants ?? (
    product.variants?.length
      ? product.variants.map((v, i) => {
          const variantImages = v.images
            ? Object.entries(v.images).map(([key, url]) => ({ url, label: key }))
            : undefined;
          return {
            id: v.productVariantId ?? i + 1,
            label: [v.sizeLabel?.trim(), v.colorLabel?.trim()].filter(Boolean).join(" · ") || `Variant ${v.productVariantId ?? i + 1}`,
            sizeLabel: v.sizeLabel,
            colorLabel: v.colorLabel,
            color: v.color,
            colorHex: v.color,
            previewUrl: variantImages?.[0]?.url || rawImageUrls[0],
            images: variantImages,
          };
        })
      : undefined
  );
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const returnPolicyEntry = product.returnPolicies
    ?.slice()
    .reverse()
    .find((entry) => entry.returnPolicy?.trim());
  const returnWindowDays = product.returnWindowDays ?? returnPolicyEntry?.returnWindowDays;
  const productInformation = [
    ["Variant", [product.sizeLabel, product.colorLabel].filter(Boolean).join(" / ") || undefined],
    ["SKU", product.sku],
    ["Certificate", product.certificate],
    ["HS code", product.hsCode],
    ["Country", product.countryOfManufacture],
    ["Condition", formatOpsProductCondition(product.condition)],
    ["Date of manufacture", formatProductDate(product.dateOfManufacture)],
    ["Expiry date", formatProductDate(product.expiryDate)],
    ["Available from", formatProductDate(product.itemAvailableFrom, product.itemAvailableFromTimezone)],
    ["Available quantity", product.availableQuantity == null ? undefined : String(product.availableQuantity)],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const dimensions = [product.length, product.breadth, product.height];
  const dimensionsLabel = dimensions.some((value) => value == null || value === "")
    ? undefined
    : `${dimensions.join(" × ")} cm`;
  const colorValue = product.color;
  const modelAndUpc = [product.model, product.upc].filter(Boolean).join(" / ");
  const specifications = [
    ["Dimensions", dimensionsLabel],
    ["Weight", product.weightKgs == null || product.weightKgs === "" ? undefined : `${product.weightKgs} kg`],
    ["Color value", colorValue],
    ["Model / UPC", modelAndUpc || undefined],
    ["Modified", product.itemModified == null ? undefined : product.itemModified ? "Yes" : "No"],
    ["Alcohol", product.isAlcohol == null ? undefined : product.isAlcohol ? "Yes" : "No"],
    ["Hazardous material", product.isHazardous == null ? undefined : product.isHazardous ? "Yes" : "No"],
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const locationNameById = new Map<number | undefined, string | undefined>(
    (product.pickupLocations ?? []).map((location): [number | undefined, string | undefined] => [
      location.pickupLocation?.pickupLocationId,
      location.pickupLocation?.addressNickName,
    ]),
  );
  const pickupLocations = product.pickupLocations?.length
    ? product.pickupLocations
        .filter((location) => location.availableStock != null)
        .map((location, index) => ({
          name: location.pickupLocation?.addressNickName?.trim() || `Pickup location ${index + 1}`,
          quantity: Number(location.availableStock),
          packageQuantity: location.packageQuantity,
        }))
    : Object.entries(product.pickupLocationQuantities ?? {}).map(([id, quantity]) => ({
        name: locationNameById.get(Number(id))?.trim() || `Pickup location ${id}`,
        quantity: Number(quantity),
      }));
  const productSubDetails: ProductSubDetailsComponentData = {
    productInformation,
    specifications,
    colorValue,
    descriptionHtml: product.descriptionHtml,
    notes: product.notes,
    modificationHtml: product.modificationHtml,
    pickupLocations,
    warrantyInformation: product.warrantyInformation,
    returnPolicy: product.returnPolicy ?? returnPolicyEntry?.returnPolicy,
    returnWindowDays,
  };
  const hasDetails = productInformation.length > 0 || specifications.length > 0 ||
    Boolean(
      productSubDetails.descriptionHtml?.trim() ||
      productSubDetails.notes?.trim() ||
      productSubDetails.modificationHtml?.trim() ||
      productSubDetails.pickupLocations?.length ||
      productSubDetails.warrantyInformation?.trim() ||
      productSubDetails.returnPolicy?.trim()
    );
  const moveToCartAction = (
    <View className="ops-storefront-favourite-product-card__actions" style={styles.actions}>
      <Pressable
        className="ops-storefront-favourite-product-card__move-button"
        style={[styles.moveButton, moveDisabled && styles.moveButtonDisabled]}
        disabled={moveDisabled}
        onPress={onMoveToCart}
        accessibilityLabel={
          isOutOfStock
            ? "Out of stock"
            : isAtMaxQuantity
              ? "Maximum quantity in cart"
              : "Move to cart"
        }
      >
        {!moveDisabled && <Text style={styles.plus}>＋</Text>}
        <Text style={[styles.moveText, moveDisabled && styles.moveTextDisabled]}>
          {isOutOfStock ? "Out of stock" : isAtMaxQuantity ? "Max in cart" : "Move to cart"}
        </Text>
      </Pressable>
    </View>
  );

  return (
    <StorefrontCard className="ops-storefront-favourite-product-card" style={styles.card}>
      <View
        className="ops-storefront-favourite-product-card__layout"
        style={[styles.layout, isCompact ? styles.layoutCompact : styles.layoutWide]}
      >
        <View
          className="ops-storefront-favourite-product-card__image-frame"
          style={[styles.imageFrame, isCompact ? styles.imageCompact : styles.imageWide]}
        >
          {Platform.OS === "web" ? (
            <ProductImageGallery
              images={resolvedImages}
              imageVariants={resolvedImageVariants}
              initialVariantId={resolvedImageVariants?.[0]?.id}
              productId={product.productId}
              title={product.title || `Product #${product.productId}`}
              variantLabel={product.colorLabel || product.sizeLabel}
              fallbackLabel={(product.brand || product.title || "S").trim().charAt(0).toUpperCase()}
              className="ops-storefront-favourite-product-card__gallery"
              testId={`favourite-product-${product.productId}`}
            />
          ) : rawImageUrls.length > 0 ? (
            <Image source={{ uri: rawImageUrls[0] }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <View style={styles.placeholderMark}>
                <Text style={styles.placeholderLetter}>
                  {(product.brand || product.title || "S").trim().charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.placeholderCaption}>Saved for later</Text>
            </View>
          )}
        </View>

        <View
          className="ops-storefront-favourite-product-card__details"
          style={[styles.details, isCompact && styles.detailsCompact]}
        >
          {Platform.OS === "web" ? (
            <GridProductDetailsCell
              data={{
                productId: product.productId,
                title: product.title || `Product #${product.productId}`,
                brand: product.brand,
                sizeLabel: product.sizeLabel,
                colorLabel: product.colorLabel,
                color: product.color,
                images: resolvedImages,
                imageVariants: resolvedImageVariants,
              }}
              price={priceLabel}
              compareAtPrice={originalPriceLabel || undefined}
              discountLabel={discountLabel}
              availabilityLabel={stockLabel}
              availabilityTone={stockState === "out-of-stock" ? "error" : stockState === "low-stock" ? "warning" : "success"}
              action={moveToCartAction}
              density="compact"
              showImage={false}
              showCategories={false}
              testId={`favourite-product-${product.productId}-details`}
            />
          ) : (
            <>
              {Boolean(product.brand) && <Text style={styles.brand}>{product.brand}</Text>}
              <Text style={styles.title} numberOfLines={2}>
                {product.title || `Product #${product.productId}`}
              </Text>
              {(product.sizeLabel || product.colorLabel) && (
                <View className="ops-storefront-favourite-product-card__variant" style={styles.variantSummary}>
                  {product.sizeLabel && <Text style={styles.variantText}>{product.sizeLabel}</Text>}
                  {product.colorLabel && (
                    <View style={styles.variantColor}>
                      {product.color && <View style={[styles.variantDot, { backgroundColor: product.color }]} />}
                      <Text style={styles.variantText}>{product.colorLabel}</Text>
                    </View>
                  )}
                </View>
              )}
              <View className="ops-storefront-favourite-product-card__purchase-row" style={styles.purchaseRow}>
                <View className="ops-storefront-favourite-product-card__price-stack" style={styles.priceStack}>
                  <View className="ops-storefront-favourite-product-card__price-row" style={styles.priceRow}>
                    <Text style={styles.price}>{priceLabel}</Text>
                    {originalPriceLabel && <Text style={styles.originalPrice}>{originalPriceLabel}</Text>}
                    {discountLabel && (
                      <View style={styles.discountChip} accessibilityLabel={`Discount: ${discountLabel}`}>
                        <Text style={styles.discountChipText} numberOfLines={1} ellipsizeMode="tail">{discountLabel}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.stockRow}>
                    <View style={[styles.stockBadge, stockBadgeStyle]}>
                      <Text style={[styles.stockText, stockTextStyle]}>{stockLabel}</Text>
                    </View>
                  </View>
                </View>
                {moveToCartAction}
              </View>
            </>
          )}
        </View>
      </View>
      {hasDetails && (
        <View
          className="ops-storefront-favourite-product-card__details-toggle-wrap"
          style={styles.expandedDetailsWrap}
        >
          <OpsPressable
            type="button"
            className="ops-line-item__details-toggle"
            style={{ color: "#47675f" }}
            aria-expanded={detailsExpanded}
            aria-label={detailsExpanded ? "Hide product details" : "Show product details"}
            onClick={() => setDetailsExpanded((expanded) => !expanded)}
          >
            <Icon name="chevron-right" size={19} />
            {detailsExpanded ? "Hide details" : "Product details"}
          </OpsPressable>
          {detailsExpanded && (
            <ProductSubDetailsComponent
              data={productSubDetails}
              testId={`favourite-product-details-${product.productId}`}
              policyTestId={`favourite-product-policy-${product.productId}`}
            />
          )}
        </View>
      )}
      <Pressable
        className="ops-storefront-favourite-product-card__remove-button"
        iconButton
        style={styles.removeButton}
        onPress={onRemove}
        accessibilityLabel="Delete from favourites"
      >
        <DeleteOutline aria-hidden="true" style={{ color: "#dc2626", fontSize: 19 }} />
      </Pressable>
    </StorefrontCard>
  );
};

export default StorefrontFavouriteProductCard;
