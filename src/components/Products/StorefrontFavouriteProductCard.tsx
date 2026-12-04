import type React from "react";
import { useState } from "react";
import { Image, Platform, StyleSheet, Text, View } from "react-native";
import type { Product } from "../Content/storefrontTypes";
import { StorefrontPressable as Pressable } from "../Primitives/StorefrontPressable";
import { OpsPressable } from "../Primitives/inputs";
import { OpsText } from "../Primitives/typography";
import { Icon } from "../Content/shared";
import { StorefrontSurface } from "../Content/StorefrontSurface";
import {
  ProductSubDetailsComponent,
  type ProductSubDetailsComponentData,
  type ProductSubDetailsComponentLabels,
  type ProductSubDetailsRow,
} from "./ProductSubDetailsComponent";
import { ProductImageGallery, type ProductGalleryImageSource, type ProductGalleryVariantSource, type ProductImageGalleryLabels } from "./ProductImageGallery";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import { formatOpsCurrency, formatOpsDateTime, formatOpsNumber, formatOpsProductCondition } from "../../utils/formatters";

const formatProductDate = (value?: string, timeZone?: string, locale?: string): string | undefined => {
  if (!value) return undefined;
  if (Number.isNaN(new Date(value).getTime())) return value;
  const includesTime = /T\d{2}:\d{2}/.test(value);
  const formatted = formatOpsDateTime(
    value,
    locale,
    includesTime ? timeZone : "UTC",
    includesTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" },
  );
  return includesTime && timeZone ? `${formatted} · ${timeZone}` : formatted;
};

export type {
  StorefrontFavouriteProductItem,
  StorefrontFavouriteProductCardLabels,
} from "./productTypes";
import type {
  StorefrontFavouriteProductItem,
  StorefrontFavouriteProductCardLabels,
} from "./productTypes";

import type { OpsBaseComponentProps, OpsChipSpec, OpsImageClickPayload, OpsPolicyCallbacks } from "../../models";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";

export type StorefrontFavouriteProductCardProps = OpsBaseComponentProps &
  OpsPolicyCallbacks<StorefrontFavouriteProductItem> & {
    /** Single product or omit when passing `items` array for multiple cards. */
    product?: Product;
    /** Optional array of favourite items to render multiple cards. */
    items?: readonly StorefrontFavouriteProductItem[];
    labels: StorefrontFavouriteProductCardLabels;
    productDetailsLabels: ProductSubDetailsComponentLabels;
    inventoryDialog?: PickupLocationInventoryDialogOptions;
    imageUrl?: string | null;
    images?: ProductGalleryImageSource;
    imageVariants?: readonly ProductGalleryVariantSource[];
    imageGalleryLabels?: ProductImageGalleryLabels;
    priceLabel?: string;
    originalPriceLabel?: string | null;
    stockState?: "in-stock" | "low-stock" | "out-of-stock";
    currentInCart?: number;
    maxQuantity?: number;
    chips?: readonly OpsChipSpec[];
    moveToCartIcon?: React.ReactNode;
    moveToCartLabel?: string;
    onMoveToCart: (item?: StorefrontFavouriteProductItem) => void;
    onRemove: (item?: StorefrontFavouriteProductItem) => void;
    onQuantityChange?: (quantity: number, item?: StorefrontFavouriteProductItem) => void;
    onImageClick?: (image: OpsImageClickPayload, item?: StorefrontFavouriteProductItem) => void;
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

/** Compact customer-facing favourite card with optional expanded product details. Supports single item or `items` array. */
export const StorefrontFavouriteProductCard = (props: StorefrontFavouriteProductCardProps): React.JSX.Element => {
  const { items, product } = props;
  if (items && items.length > 0) {
    return (
      <View style={{ gap: 14, width: "100%" }} testID={props.testId ?? "storefront-favourite-product-list"}>
        {items.map((item, idx) => (
          <StorefrontFavouriteProductCardItem
            key={`${item.product.productId}-${idx}`}
            {...props}
            testId={item.testId ?? (props.testId ? `${props.testId}-${idx}` : undefined)}
            item={item}
            product={item.product}
            imageUrl={item.imageUrl}
            images={item.images}
            imageVariants={item.imageVariants}
            priceLabel={item.priceLabel}
            originalPriceLabel={item.originalPriceLabel}
            stockState={item.stockState}
            currentInCart={item.currentInCart}
            maxQuantity={item.maxQuantity}
            chips={item.chips ?? props.chips}
          />
        ))}
      </View>
    );
  }
  if (!product) return <></>;
  return <StorefrontFavouriteProductCardItem {...props} product={product} />;
};

const StorefrontFavouriteProductCardItem = ({
  item,
  product,
  labels,
  productDetailsLabels,
  inventoryDialog,
  imageUrl,
  images: imagesProp,
  imageVariants: imageVariantsProp,
  imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
  priceLabel = "$0.00",
  originalPriceLabel,
  stockState = "in-stock",
  currentInCart = 0,
  maxQuantity = 10,
  chips,
  moveToCartIcon,
  moveToCartLabel,
  onMoveToCart,
  onRemove,
  onQuantityChange,
  onImageClick,
  onWarrantyClick,
  onReturnPolicyClick,
  testId,
}: Omit<StorefrontFavouriteProductCardProps, "product" | "items"> & {
  item?: StorefrontFavouriteProductItem;
  product: Product;
}): React.JSX.Element => {
  const emitLog = (_event: string, _payload: unknown) => {
  };
  const isCompact = Platform.OS !== "web";
  const cardTestId = testId ?? `favourite-product-card-${product.productId}`;
  const isOutOfStock = stockState === "out-of-stock";
  const isAtMaxQuantity = currentInCart >= maxQuantity;
  const moveDisabled = isOutOfStock || isAtMaxQuantity;
  const stockLabel = isOutOfStock
    ? labels.outOfStockLabel
    : stockState === "low-stock"
      ? product.availableQuantity != null
        ? labels.onlyLeftTemplate.replace("{quantity}", String(product.availableQuantity))
        : labels.lowStockLabel
      : labels.inStockLabel;
  const stockBadgeStyle = isOutOfStock ? styles.stockOut : stockState === "low-stock" ? styles.stockLow : styles.stockIn;
  const stockTextStyle = isOutOfStock ? styles.stockTextOut : stockState === "low-stock" ? styles.stockTextLow : styles.stockTextIn;
  const numericDiscount = product.discount == null ? Number.NaN : Number(product.discount);
  const discountLabel = Number.isFinite(numericDiscount) && numericDiscount > 0
    ? product.isDiscountPercent
      ? labels.discountPercentTemplate.replace("{discount}", formatOpsNumber(numericDiscount, labels.formatLocale, { maximumFractionDigits: 2 }))
      : product.currency
        ? labels.discountAmountTemplate.replace("{discount}", formatOpsCurrency(numericDiscount, { currency: product.currency }))
        : undefined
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
    label: index === 0 ? labels.mainImageLabel : labels.imageNumberTemplate.replace("{index}", String(index + 1)),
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
            label: [v.sizeLabel?.trim(), v.colorLabel?.trim()].filter(Boolean).join(" · ") || labels.variantFallbackTemplate.replace("{variantId}", String(v.productVariantId ?? i + 1)),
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
  const extendedProduct = product as Product & {
    category?: string;
    categoryFullPath?: string;
    taxCategory?: string;
    minOrderQuantity?: number;
    maxOrderQuantity?: number;
    packagingLabel?: string;
    material?: string;
    requiresShipping?: boolean;
    isFragile?: boolean;
  };
  const productInformation = [
    ["Brand", product.brand],
    ["Category", extendedProduct.categoryFullPath ?? extendedProduct.category],
    ["Tax category", extendedProduct.taxCategory],
    [labels.variantInformationLabel, [product.sizeLabel, product.colorLabel].filter(Boolean).join(labels.variantValuesSeparator) || undefined],
    [labels.skuLabel, product.sku],
    ["Packaging", extendedProduct.packagingLabel],
    [labels.certificateLabel, product.certificate],
    [labels.hsCodeLabel, product.hsCode],
    [labels.countryLabel, product.countryOfManufacture, "country"],
    [labels.conditionLabel, formatOpsProductCondition(product.condition, labels.conditionLabels)],
    [labels.dateOfManufactureLabel, formatProductDate(product.dateOfManufacture, undefined, labels.formatLocale)],
    [labels.expiryDateLabel, formatProductDate(product.expiryDate, undefined, labels.formatLocale)],
    [labels.availableFromLabel, formatProductDate(product.itemAvailableFrom, product.itemAvailableFromTimezone, labels.formatLocale)],
    [labels.availableQuantityLabel, product.availableQuantity == null ? undefined : String(product.availableQuantity)],
    ["Min order quantity", extendedProduct.minOrderQuantity == null ? undefined : String(extendedProduct.minOrderQuantity)],
    ["Max order quantity", extendedProduct.maxOrderQuantity == null ? undefined : String(extendedProduct.maxOrderQuantity)],
    ["Return window", returnWindowDays == null ? undefined : `${returnWindowDays} days`],
  ].filter((entry): entry is ProductSubDetailsRow => Boolean(entry[1]));
  const dimensions = [product.length, product.breadth, product.height];
  const dimensionsLabel = dimensions.some((value) => value == null || value === "")
    ? undefined
    : `${dimensions.join(" × ")} ${labels.dimensionUnit}`;
  const colorValue = product.color;
  const modelAndUpc = [product.model, product.upc].filter(Boolean).join(labels.modelAndUpcSeparator);
  const specifications = [
    [labels.dimensionsLabel, dimensionsLabel],
    [labels.weightLabel, product.weightKgs == null || product.weightKgs === "" ? undefined : `${product.weightKgs} ${labels.weightUnit}`],
    ["Material", extendedProduct.material],
    [labels.colorValueLabel, colorValue, "color"],
    [labels.modelAndUpcLabel, modelAndUpc || undefined],
    [labels.modifiedLabel, product.itemModified == null ? undefined : product.itemModified ? labels.booleanTrueLabel : labels.booleanFalseLabel],
    ["Fragile", extendedProduct.isFragile == null ? undefined : extendedProduct.isFragile ? labels.booleanTrueLabel : labels.booleanFalseLabel],
    ["Requires shipping", extendedProduct.requiresShipping == null ? undefined : extendedProduct.requiresShipping ? labels.booleanTrueLabel : labels.booleanFalseLabel],
    [labels.alcoholLabel, product.isAlcohol == null ? undefined : product.isAlcohol ? labels.booleanTrueLabel : labels.booleanFalseLabel],
    [labels.hazardousMaterialLabel, product.isHazardous == null ? undefined : product.isHazardous ? labels.booleanTrueLabel : labels.booleanFalseLabel],
  ].filter((entry): entry is ProductSubDetailsRow => Boolean(entry[1]));
  const locationNameById = new Map<number | undefined, string | undefined>(
    (product.pickupLocations ?? []).map((location): [number | undefined, string | undefined] => [
      location.pickupLocation?.pickupLocationId,
      location.pickupLocation?.addressNickName,
    ]),
  );
  const resolveLocationName = (
    location: { pickupLocation?: { addressNickName?: string }; locationName?: string; name?: string },
    index: number,
  ) =>
    location.pickupLocation?.addressNickName?.trim() ||
    location.locationName?.trim() ||
    location.name?.trim() ||
    labels.pickupLocationIndexTemplate.replace("{index}", String(index + 1));

  const pickupLocations = product.pickupLocations?.length
    ? product.pickupLocations
        .filter((location) => location.availableStock != null)
        .map((location, index) => ({
          id: location.pickupLocationId,
          name: resolveLocationName(location as { pickupLocation?: { addressNickName?: string }; locationName?: string; name?: string }, index),
          quantity: Number(location.availableStock),
          packageQuantity: location.packageQuantity,
        }))
    : Object.entries(product.pickupLocationQuantities ?? {}).map(([id, quantity]) => ({
        id,
        name: locationNameById.get(Number(id))?.trim() || labels.pickupLocationIdTemplate.replace("{id}", id),
        quantity: Number(quantity),
      }));
  const productSubDetails: ProductSubDetailsComponentData = {
    productInformation,
    specifications,
    colorValue,
    pricing: product.price != null ? {
      listPrice: Number(product.price),
      discount: product.discount != null ? Number(product.discount) : undefined,
      isDiscountPercent: product.isDiscountPercent,
      currency: product.currency ?? "USD",
      locale: labels.formatLocale,
    } : undefined,
    flags: [
      ...(extendedProduct.isFragile != null ? [{ label: "Fragile", value: extendedProduct.isFragile, tone: extendedProduct.isFragile ? "amber" as const : "slate" as const }] : []),
      ...(extendedProduct.requiresShipping != null ? [{ label: "Requires shipping", value: extendedProduct.requiresShipping, tone: extendedProduct.requiresShipping ? "green" as const : "slate" as const }] : []),
      ...(product.isHazardous != null ? [{ label: "Hazardous", value: product.isHazardous, tone: product.isHazardous ? "amber" as const : "slate" as const }] : []),
      ...(product.isAlcohol != null ? [{ label: "Alcohol", value: product.isAlcohol, tone: product.isAlcohol ? "amber" as const : "slate" as const }] : []),
    ],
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
      productSubDetails.pricing ||
      productSubDetails.flags?.length ||
      productSubDetails.descriptionHtml?.trim() ||
      productSubDetails.notes?.trim() ||
      productSubDetails.modificationHtml?.trim() ||
      productSubDetails.pickupLocations?.length ||
      productSubDetails.warrantyInformation?.trim() ||
      productSubDetails.returnPolicy?.trim()
    );
  const moveToCartAction = (
    <View className="ops-storefront-favourite-product-card__actions" style={styles.actions} testID={`${cardTestId}-actions`}>
      <Pressable
        className="ops-storefront-favourite-product-card__move-button"
        style={[styles.moveButton, moveDisabled && styles.moveButtonDisabled]}
        disabled={moveDisabled}
        testID={`${cardTestId}-move-to-cart`}
        onPress={() => {
          onMoveToCart(item);
          onQuantityChange?.(currentInCart + 1, item);
          emitLog("moveToCart", { productId: product.productId, title: product.title, quantity: currentInCart + 1 });
        }}
        accessibilityLabel={
          isOutOfStock
            ? labels.outOfStockLabel
            : isAtMaxQuantity
              ? labels.maximumQuantityAriaLabel
              : labels.moveToCartActionLabel
        }
      >
        {!moveDisabled && (moveToCartIcon ?? <Text style={styles.plus} testID={`${cardTestId}-move-to-cart-icon`}>＋</Text>)}
        <Text style={[styles.moveText, moveDisabled && styles.moveTextDisabled]} testID={`${cardTestId}-move-to-cart-label`}>
          {isOutOfStock ? labels.outOfStockActionLabel : isAtMaxQuantity ? labels.maximumInCartActionLabel : (moveToCartLabel ?? labels.moveToCartActionLabel)}
        </Text>
      </Pressable>
    </View>
  );

  const packagingLabel = extendedProduct.packagingLabel ?? (product as { packageType?: string }).packageType;

  return (
    <StorefrontSurface className="ops-storefront-favourite-product-card" style={[styles.card, { width: "100%" }]} testID={cardTestId}>
      <View
        className="ops-storefront-favourite-product-card__layout"
        style={[styles.layout, isCompact ? styles.layoutCompact : styles.layoutWide]}
        testID={`${cardTestId}-layout`}
      >
        <View
          className="ops-storefront-favourite-product-card__image-frame"
          style={[styles.imageFrame, isCompact ? styles.imageCompact : styles.imageWide]}
          testID={`${cardTestId}-image-frame`}
        >
          {Platform.OS === "web" ? (
            <ProductImageGallery
              labels={imageGalleryLabels}
              images={resolvedImages}
              imageVariants={resolvedImageVariants}
              initialVariantId={resolvedImageVariants?.[0]?.id}
              variantModalType="tabs"
              productId={product.productId}
              title={product.title || labels.fallbackProductTitleTemplate.replace("{productId}", String(product.productId))}
              variantLabel={[product.sizeLabel, product.colorLabel, packagingLabel].filter(Boolean).join(" · ")}
              fallbackLabel={(product.brand || product.title || labels.fallbackImageInitial).trim().charAt(0).toUpperCase()}
              onImageClick={(image) => {
                onImageClick?.(image, item);
                emitLog("imageClick", { productId: product.productId, ...image });
              }}
              className="ops-storefront-favourite-product-card__gallery"
              testId={`${cardTestId}-gallery`}
            />
          ) : rawImageUrls.length > 0 ? (
            <Image source={{ uri: rawImageUrls[0] }} style={styles.image} resizeMode="cover" testID={`${cardTestId}-image`} />
          ) : (
            <View style={styles.placeholder} testID={`${cardTestId}-image-placeholder`}>
              <View style={styles.placeholderMark} testID={`${cardTestId}-image-placeholder-mark`}>
                <Text style={styles.placeholderLetter} testID={`${cardTestId}-image-placeholder-initial`}>
                  {(product.brand || product.title || labels.fallbackImageInitial).trim().charAt(0).toUpperCase()}
                </Text>
              </View>
              <Text style={styles.placeholderCaption} testID={`${cardTestId}-image-caption`}>{labels.savedImageCaption}</Text>
            </View>
          )}
        </View>

        <View
          className="ops-storefront-favourite-product-card__details"
          style={[styles.details, isCompact && styles.detailsCompact]}
          testID={`${cardTestId}-details`}
        >
          {Platform.OS === "web" ? (
            <GridProductDetailsCell
              imageGalleryLabels={imageGalleryLabels}
              framed={false}
              data={{
                productId: product.productId,
                title: product.title || labels.fallbackProductTitleTemplate.replace("{productId}", String(product.productId)),
                brand: product.brand,
                sizeLabel: product.sizeLabel,
                colorLabel: product.colorLabel,
                color: product.color,
                packagingLabel,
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
              testId={`${cardTestId}-details`}
            />
          ) : (
            <>
              {Boolean(product.brand) && <Text style={styles.brand} testID={`${cardTestId}-brand`}>{product.brand}</Text>}
              <Text style={styles.title} numberOfLines={2} testID={`${cardTestId}-title`}>
                {product.title || labels.fallbackProductTitleTemplate.replace("{productId}", String(product.productId))}
              </Text>
              {(product.sizeLabel || product.colorLabel) && (
                <View className="ops-storefront-favourite-product-card__variant" style={styles.variantSummary} testID={`${cardTestId}-variant-summary`}>
                  {product.sizeLabel && <Text style={styles.variantText} testID={`${cardTestId}-size`}>{product.sizeLabel}</Text>}
                  {product.colorLabel && (
                    <View style={styles.variantColor} testID={`${cardTestId}-color`}>
                      {product.color && <View style={[styles.variantDot, { backgroundColor: product.color }]} testID={`${cardTestId}-color-swatch`} />}
                      <Text style={styles.variantText} testID={`${cardTestId}-color-label`}>{product.colorLabel}</Text>
                    </View>
                  )}
                </View>
              )}
              <View className="ops-storefront-favourite-product-card__purchase-row" style={styles.purchaseRow} testID={`${cardTestId}-purchase-row`}>
                <View className="ops-storefront-favourite-product-card__price-stack" style={styles.priceStack} testID={`${cardTestId}-price-stack`}>
                  <View className="ops-storefront-favourite-product-card__price-row" style={styles.priceRow} testID={`${cardTestId}-price-row`}>
                    <Text style={styles.price} testID={`${cardTestId}-price`}>{priceLabel}</Text>
                    {originalPriceLabel && <Text style={styles.originalPrice} testID={`${cardTestId}-original-price`}>{originalPriceLabel}</Text>}
                    {discountLabel && (
                      <View style={styles.discountChip} accessibilityLabel={labels.discountAriaLabelTemplate.replace("{discountLabel}", discountLabel)} testID={`${cardTestId}-discount`}>
                        <Text style={styles.discountChipText} numberOfLines={1} ellipsizeMode="tail" testID={`${cardTestId}-discount-label`}>{discountLabel}</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.stockRow} testID={`${cardTestId}-stock-row`}>
                    <View style={[styles.stockBadge, stockBadgeStyle]} testID={`${cardTestId}-stock-badge`}>
                      <Text style={[styles.stockText, stockTextStyle]} testID={`${cardTestId}-stock-label`}>{stockLabel}</Text>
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
            data-test-id={`${cardTestId}-details-toggle`}
            data-testid={`${cardTestId}-details-toggle`}
            aria-expanded={detailsExpanded}
            aria-label={detailsExpanded ? labels.detailsExpandedAriaLabel : labels.detailsCollapsedAriaLabel}
            onClick={() => {
              const next = !detailsExpanded;
              setDetailsExpanded(next);
              emitLog("detailsToggle", { productId: product.productId, expanded: next });
            }}
          >
            <Icon name="chevron-right" size={19} />
            <Text testID={`${cardTestId}-details-toggle-label`}>{detailsExpanded ? labels.detailsExpandedLabel : labels.detailsCollapsedLabel}</Text>
          </OpsPressable>
          {detailsExpanded && (
            <ProductSubDetailsComponent
              framed={false}
              data={productSubDetails}
              labels={productDetailsLabels}
              inventoryDialog={inventoryDialog}
              chips={chips}
              onWarrantyClick={(w) => {
                onWarrantyClick?.(w, item);
                emitLog("warrantyClick", { productId: product.productId, warrantyInformation: w });
              }}
              onReturnPolicyClick={(r, days) => {
                onReturnPolicyClick?.(r, days, item);
                emitLog("returnPolicyClick", { productId: product.productId, returnPolicy: r, returnWindowDays: days });
              }}
              testId={`${cardTestId}-sub-details`}
              policyTestId={`${cardTestId}-policy`}
            />
          )}
        </View>
      )}
      <OpsPressable
        type="button"
        className="ops-line-item__remove"
        style={{
          position: "absolute",
          top: 12,
          right: 12,
          display: "inline-flex",
          minHeight: 32,
          alignItems: "center",
          gap: 6,
          padding: "0 10px",
          color: "#b42318",
          background: "#fff",
          border: "1px solid #fecaca",
          borderRadius: 9,
          fontSize: 12,
          fontWeight: 600,
          cursor: "pointer",
        }}
        data-test-id={`${cardTestId}-remove`}
        data-testid={`${cardTestId}-remove`}
        onClick={() => {
          onRemove(item);
          emitLog("removeFromFavourites", { productId: product.productId, title: product.title });
        }}
        aria-label={labels.removeFromFavouritesAriaLabel}
      >
        <span
          className="ops-line-item__remove-icon"
          data-test-id={`${cardTestId}-remove-icon`}
          data-testid={`${cardTestId}-remove-icon`}
          style={{
            display: "inline-grid",
            width: 16,
            height: 16,
            placeItems: "center",
            color: "currentColor",
            background: "transparent",
            border: 0,
            borderRadius: 0,
          }}
        >
          <Icon name="trash" size={16} />
        </span>
        <OpsText kind="inherit" component="span" data-test-id={`${cardTestId}-remove-label`} data-testid={`${cardTestId}-remove-label`}>{labels.removeLabel ?? "Remove"}</OpsText>
      </OpsPressable>
    </StorefrontSurface>
  );
};

export default StorefrontFavouriteProductCard;
