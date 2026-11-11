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
import { ProductImageGallery } from "./ProductImageGallery";

export type StorefrontFavouriteProductCardProps = {
  product: Product;
  imageUrl?: string | null;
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
  layoutCompact: { flexDirection: "column", padding: 16 },
  layoutWide: { flexDirection: "row", alignItems: "center", padding: 18 },
  imageFrame: {
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#f5f2ed",
  },
  imageCompact: { width: "100%", height: 190, marginBottom: 16, borderRadius: 18 },
  imageWide: { width: 112, height: 112, flexBasis: 112, marginRight: 18, borderRadius: 16 },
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
  detailsCompact: { flexGrow: 0, marginBottom: 14 },
  brand: {
    marginBottom: 5,
    color: "#34745f",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  title: { color: "#17231d", fontSize: 18, fontWeight: "700", lineHeight: 24 },
  badges: { flexDirection: "row", flexWrap: "wrap", marginTop: 9 },
  badge: {
    marginRight: 7,
    marginBottom: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    backgroundColor: "#f8fafc",
  },
  badgeText: { color: "#526174", fontSize: 11, fontWeight: "500" },
  priceRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", marginTop: 9 },
  price: { marginRight: 8, color: "#1e604d", fontSize: 21, fontWeight: "700", lineHeight: 26 },
  originalPrice: { marginRight: 9, color: "#94a3b8", fontSize: 13, lineHeight: 20, textDecorationLine: "line-through" },
  stockBadge: { marginTop: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 14 },
  stockIn: { backgroundColor: "#ecfdf3" },
  stockLow: { backgroundColor: "#fffbeb" },
  stockOut: { backgroundColor: "#fff1f2" },
  stockText: { fontSize: 11, fontWeight: "700" },
  stockTextIn: { color: "#15803d" },
  stockTextLow: { color: "#b45309" },
  stockTextOut: { color: "#be123c" },
  actionsCompact: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  actionsWide: { width: 142, flexBasis: 142, flexShrink: 0, justifyContent: "center", marginLeft: 14, paddingTop: 42 },
  moveButton: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#dce7e0",
    borderRadius: 22,
    backgroundColor: "#f6faf7",
  },
  moveButtonCompact: { width: "100%" },
  moveButtonDisabled: { borderColor: "#e2e8f0", backgroundColor: "#f8fafc", opacity: 0.7 },
  plus: { marginRight: 7, color: "#236c54", fontSize: 17, fontWeight: "500", lineHeight: 20 },
  moveText: { color: "#285b47", fontSize: 12, fontWeight: "700" },
  moveTextDisabled: { color: "#64748b" },
  expandedDetailsWrap: {
    marginHorizontal: 18,
    borderTopWidth: 1,
    borderTopColor: "#e5e9e5",
  },
});

/** Favourite row card with a responsive layout and a compact move-to-cart action. */
export const StorefrontFavouriteProductCard = ({
  product,
  imageUrl,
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
  const imageUrls = [imageUrl, product.mainImageUrl, ...(product.imageUrls ?? [])]
    .map((url) => url?.trim())
    .filter((url): url is string => Boolean(url))
    .filter((url, index, urls) => urls.indexOf(url) === index);
  const galleryImages = imageUrls.map((url, index) => ({
    url,
    label: index === 0 ? "Main" : `Image ${index + 1}`,
  }));
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const returnPolicyEntry = product.returnPolicies
    ?.slice()
    .reverse()
    .find((entry) => entry.returnPolicy?.trim());
  const returnWindowDays = product.returnWindowDays ?? returnPolicyEntry?.returnWindowDays;
  const productInformation = [
    ["SKU", product.sku],
    ["Certificate", product.certificate],
    ["HS code", product.hsCode],
    ["Country", product.countryOfManufacture],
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
  ].filter((entry): entry is [string, string] => Boolean(entry[1]));
  const productSubDetails: ProductSubDetailsComponentData = {
    productInformation,
    specifications,
    colorValue,
    warrantyInformation: product.warrantyInformation,
    returnPolicy: product.returnPolicy ?? returnPolicyEntry?.returnPolicy,
    returnWindowDays,
  };
  const hasDetails = productInformation.length > 0 || specifications.length > 0 ||
    Boolean(productSubDetails.warrantyInformation?.trim() || productSubDetails.returnPolicy?.trim());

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
          {imageUrls.length > 0 ? (
            Platform.OS === "web" ? (
              <ProductImageGallery
                images={galleryImages}
                title={product.title || `Product #${product.productId}`}
                variantLabel={product.colorLabel || product.sizeLabel}
                className="ops-storefront-favourite-product-card__gallery"
                testId={`favourite-product-${product.productId}`}
              />
            ) : (
              <Image source={{ uri: imageUrls[0] }} style={styles.image} resizeMode="cover" />
            )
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
          {Boolean(product.brand) && <Text style={styles.brand}>{product.brand}</Text>}
          <Text style={styles.title} numberOfLines={2}>
            {product.title || `Product #${product.productId}`}
          </Text>
          <View style={styles.badges}>
            {Boolean(product.condition) && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{product.condition?.replaceAll("_", " ")}</Text>
              </View>
            )}
            {Boolean(product.colorLabel) && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{product.colorLabel}</Text>
              </View>
            )}
            {Boolean(product.categoryPath) && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{product.categoryPath?.split(">").pop()?.trim()}</Text>
              </View>
            )}
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{priceLabel}</Text>
            {originalPriceLabel && <Text style={styles.originalPrice}>{originalPriceLabel}</Text>}
            <View style={[styles.stockBadge, stockBadgeStyle]}>
              <Text style={[styles.stockText, stockTextStyle]}>
                {stockLabel}
              </Text>
            </View>
          </View>
        </View>

        <View
          className="ops-storefront-favourite-product-card__actions"
          style={isCompact ? styles.actionsCompact : styles.actionsWide}
        >
          <Pressable
            className="ops-storefront-favourite-product-card__move-button"
            style={[styles.moveButton, isCompact && styles.moveButtonCompact, moveDisabled && styles.moveButtonDisabled]}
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
      </View>
      {hasDetails && (
        <View
          className="ops-storefront-favourite-product-card__details-toggle-wrap"
          style={styles.expandedDetailsWrap}
        >
          <OpsPressable
            type="button"
            className="ops-line-item__details-toggle"
            aria-expanded={detailsExpanded}
            aria-label={detailsExpanded ? "Hide product details" : "Show product details"}
            onClick={() => setDetailsExpanded((expanded) => !expanded)}
          >
            <Icon name={detailsExpanded ? "chevron-left" : "chevron-right"} size={19} />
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
