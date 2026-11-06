import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  Text,
  View,
} from "react-native";
import type { GestureResponderEvent, PressableProps } from "react-native";
import type { ComponentType } from "react";
import { StorefrontCard } from "../common/StorefrontCard";
import type {
  CartActionState,
  Product,
  ProductVariant,
} from "../../types/storefront.types";
import type { StorefrontStyles } from "../../styles/common.styles";
import {
  asNumber,
  discountedPrice,
  formatMoney,
  safeRemoteUrl,
} from "../../api/storefrontApi";
import {
  cartLineKey,
  getActiveProductVariants,
  getVariantMainImageUrl,
} from "../../utils/cart";

export type ProductCardVisualProps = {
  styles: StorefrontStyles;
  PressableComponent: ComponentType<
    PressableProps & { cardSurface?: boolean; iconButton?: boolean }
  >;
  product: Product;
  favourite: boolean;
  cartQuantity?: number;
  cartVariantQuantities?: Record<number, number>;
  pendingCartActions?: Record<string, CartActionState>;
  onFavourite: () => void;
  onAdd: (quantity?: number, productVariantId?: number) => void;
  onChangeQuantity?: (delta: number, productVariantId?: number) => void;
  onRemoveFromCart?: (productVariantId?: number) => void;
  onSelect?: () => void;
};

function getVariantThumbnail(
  variant: ProductVariant,
  product: Product,
): string {
  const variantImage = safeRemoteUrl(getVariantMainImageUrl(variant));
  if (variantImage) return variantImage;

  const productImage = safeRemoteUrl(product.mainImageUrl);
  if (productImage) return productImage;

  if (Array.isArray(product.imageUrls)) {
    return (
      product.imageUrls
        .map((image) => safeRemoteUrl(image))
        .find((image): image is string => Boolean(image)) || ""
    );
  }

  return "";
}

function getVariantOptionLabel(variant: ProductVariant): string {
  return variant.sizeLabel?.trim() || "Standard";
}

const ProductCardComponent = ({
  styles,
  PressableComponent,
  product,
  favourite,
  cartQuantity = 0,
  cartVariantQuantities = {},
  pendingCartActions = {},
  onFavourite,
  onAdd,
  onChangeQuantity,
  onRemoveFromCart,
  onSelect,
}: ProductCardVisualProps): React.JSX.Element => {
  const Pressable = PressableComponent;
  const variants = useMemo(
    () => getActiveProductVariants(product),
    [product.variants],
  );
  const hasVariantChoices = variants.length > 1;
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null,
  );

  const defaultVariant = useMemo(
    () =>
      variants.find(
        (variant) =>
          variant.availableQuantity == null || variant.availableQuantity > 0,
      ) ?? variants[0],
    [variants],
  );

  useEffect(() => {
    if (!variants.length) {
      setSelectedVariantId(null);
      return;
    }

    if (
      !variants.some(
        (variant) => variant.productVariantId === selectedVariantId,
      )
    ) {
      setSelectedVariantId(defaultVariant?.productVariantId ?? null);
    }
  }, [defaultVariant, selectedVariantId, variants]);

  const selectedVariant =
    variants.find(
      (variant) => variant.productVariantId === selectedVariantId,
    ) ?? defaultVariant;
  const pendingCartAction = Object.entries(pendingCartActions).find(
    ([key]) =>
      key === cartLineKey(product.productId) ||
      key.startsWith(`${product.productId}:`),
  )?.[1];
  const pendingActionLabel =
    pendingCartAction === "removing"
      ? "Removing product from cart..."
      : "Updating product quantity...";

  const selectedProduct = selectedVariant
    ? {
        ...product,
        price: selectedVariant.price ?? product.price,
        currency: selectedVariant.currency ?? product.currency,
        discount: selectedVariant.discount ?? product.discount,
        isDiscountPercent:
          selectedVariant.isDiscountPercent ?? product.isDiscountPercent,
      }
    : product;
  const price = asNumber(selectedProduct.price);
  const salePrice = discountedPrice(selectedProduct);
  const hasDiscount = salePrice !== null && price !== null && salePrice < price;

  const images = useMemo(() => {
    const variantImages = selectedVariant?.images
      ? [
          getVariantMainImageUrl(selectedVariant),
          ...Object.values(selectedVariant.images),
        ]
          .map((image) => safeRemoteUrl(image))
          .filter(
            (image, index, allImages): image is string =>
              Boolean(image) && allImages.indexOf(image) === index,
          )
      : [];
    if (variantImages.length > 0) return variantImages;

    const list: string[] = [];
    const main = safeRemoteUrl(product.mainImageUrl);
    if (main) list.push(main);
    if (Array.isArray(product.imageUrls)) {
      for (const item of product.imageUrls) {
        const url = safeRemoteUrl(item);
        if (url && !list.includes(url)) {
          list.push(url);
        }
      }
    }
    return list;
  }, [product.imageUrls, product.mainImageUrl, selectedVariant?.images]);

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [product.productId, selectedVariant?.productVariantId]);

  const hasMultipleImages = images.length > 1;

  const handlePrevImage = (e?: { stopPropagation?: () => void }) => {
    if (e?.stopPropagation) e.stopPropagation();
    setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const handleNextImage = (e?: { stopPropagation?: () => void }) => {
    if (e?.stopPropagation) e.stopPropagation();
    setActiveImageIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  const currentImageUrl = images[activeImageIndex] || images[0];

  return (
    <>
      <StorefrontCard style={styles.productCard}>
        {pendingCartAction && (
          <View style={styles.productCardActionOverlay} pointerEvents="auto">
            <View style={styles.productCardActionLoader}>
              <ActivityIndicator size="small" color="#127c78" />
              <Text style={styles.productCardActionText}>
                {pendingActionLabel}
              </Text>
            </View>
          </View>
        )}
        <View style={styles.productImageFrame}>
          <Pressable
            style={{
              width: "100%",
              height: "100%",
              justifyContent: "center",
              alignItems: "center",
            }}
            onPress={onSelect}
          >
            {currentImageUrl ? (
              <Image
                source={{ uri: currentImageUrl }}
                style={styles.productImage}
                resizeMode="contain"
              />
            ) : (
              <View style={styles.imagePlaceholder}>
                <Text style={styles.placeholderText}>No image available</Text>
              </View>
            )}
          </Pressable>

          {/* Amazon-style Carousel Navigation & Indicators */}
          {hasMultipleImages && (
            <>
              <Pressable
                iconButton
                accessibilityLabel="Previous image"
                style={styles.carouselArrowLeft}
                onPress={handlePrevImage}
              >
                <Text style={styles.carouselArrowText}>‹</Text>
              </Pressable>
              <Pressable
                iconButton
                accessibilityLabel="Next image"
                style={styles.carouselArrowRight}
                onPress={handleNextImage}
              >
                <Text style={styles.carouselArrowText}>›</Text>
              </Pressable>
              <View style={styles.carouselPagination}>
                {images.map((_, idx) => (
                  <Pressable
                    key={idx}
                    onPress={(e: GestureResponderEvent) => {
                      if (e?.stopPropagation) e.stopPropagation();
                      setActiveImageIndex(idx);
                    }}
                    style={[
                      styles.carouselDot,
                      idx === activeImageIndex && styles.carouselDotActive,
                    ]}
                  />
                ))}
              </View>
              <View style={styles.carouselCounter}>
                <Text style={styles.carouselCounterText}>
                  {activeImageIndex + 1}/{images.length}
                </Text>
              </View>
            </>
          )}

          {!!product.condition && (
            <View
              style={[
                styles.conditionBadge,
                hasMultipleImages && styles.conditionBadgeWithCounter,
              ]}
            >
              <Text style={styles.conditionText}>
                {product.condition.replaceAll("_", " ")}
              </Text>
            </View>
          )}

          <Pressable
            iconButton
            accessibilityLabel={
              favourite ? "Remove from favourites" : "Add to favourites"
            }
            style={styles.favouriteButton}
            onPress={onFavourite}
          >
            <Text
              style={[
                styles.favouriteText,
                favourite && styles.favouriteTextActive,
              ]}
            >
              {favourite ? "♥" : "♡"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.productBody}>
          <View style={styles.productInfo}>
            <Pressable onPress={onSelect}>
              <Text style={styles.productBrand}>
                {product.brand || "Collection"}
              </Text>
              <Text style={styles.productTitle} numberOfLines={2}>
                {product.title || `Product #${product.productId}`}
              </Text>
            </Pressable>
            {!!product.categoryPath && (
              <Text style={styles.categoryPath}>{product.categoryPath}</Text>
            )}
            {product.requiresShipping === false && (
              <View
                style={styles.digitalDeliveryBadge}
                accessibilityLabel="Digital delivery product; no shipping required"
              >
                <Text style={styles.digitalDeliveryBadgeText}>
                  📧 Digital delivery · no shipping
                </Text>
              </View>
            )}
            {(product.sku || product.model) && (
              <View style={styles.tagRow}>
                <Text style={styles.tag}>
                  SKU {product.sku || product.model}
                </Text>
              </View>
            )}
            {hasVariantChoices && (
              <View style={styles.variantSelector}>
                <Text style={styles.variantSelectorLabel}>
                  Size:{" "}
                  <Text style={styles.variantSelectorLabelValue}>
                    {selectedVariant
                      ? getVariantOptionLabel(selectedVariant)
                      : "Select"}
                  </Text>
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.variantCardsRow}
                >
                  {variants.map((variant) => {
                    const isSelected =
                      variant.productVariantId ===
                      selectedVariant?.productVariantId;
                    const isOutOfStock = variant.availableQuantity === 0;
                    const optionLabel = getVariantOptionLabel(variant);
                    const thumbnail = getVariantThumbnail(variant, product);

                    return (
                      <Pressable
                        key={variant.productVariantId}
                        cardSurface
                        style={[
                          styles.variantCard,
                          isSelected && styles.variantCardActive,
                          isOutOfStock && styles.variantCardUnavailable,
                        ]}
                        onPress={() =>
                          setSelectedVariantId(variant.productVariantId)
                        }
                        accessibilityRole="button"
                        accessibilityLabel={`Size: ${optionLabel}`}
                        accessibilityState={{ selected: isSelected }}
                      >
                        <View style={styles.variantCardImgBox}>
                          {thumbnail ? (
                            <Image
                              source={{ uri: thumbnail }}
                              style={styles.variantCardImg}
                              resizeMode="contain"
                            />
                          ) : (
                            <View style={styles.variantCardImgFallback}>
                              <Text style={styles.variantCardImgFallbackText}>
                                📦
                              </Text>
                            </View>
                          )}
                        </View>
                        <View style={styles.variantCardTextBox}>
                          <Text
                            style={[
                              styles.variantCardSizeText,
                              isSelected && styles.variantCardSizeTextActive,
                            ]}
                          >
                            {optionLabel}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            )}
            <View style={styles.priceRow}>
              <Text style={styles.salePrice}>
                {formatMoney(salePrice ?? price, selectedProduct.currency)}
              </Text>
              {hasDiscount && (
                <Text style={styles.originalPrice}>
                  {formatMoney(price, selectedProduct.currency)}
                </Text>
              )}
              {hasDiscount && (
                <Text style={styles.discountLabel}>
                  {selectedProduct.isDiscountPercent
                    ? `${selectedProduct.discount}% off`
                    : `${formatMoney(asNumber(selectedProduct.discount), selectedProduct.currency)} off`}
                </Text>
              )}
            </View>
          </View>
          {(() => {
            const selectedVariantQuantity = selectedVariant
              ? (cartVariantQuantities[selectedVariant.productVariantId] ??
                (hasVariantChoices ? 0 : cartQuantity))
              : cartQuantity;
            const selectedVariantAvailableQuantity =
              selectedVariant?.availableQuantity ?? product.availableQuantity;
            const isOutOfStock =
              selectedVariantAvailableQuantity !== undefined &&
              selectedVariantAvailableQuantity !== null &&
              selectedVariantAvailableQuantity <= 0;
            const maxQuantity =
              selectedVariantAvailableQuantity != null &&
              selectedVariantAvailableQuantity > 0
                ? selectedVariantAvailableQuantity
                : 99;
            const isAtMaxQuantity = hasVariantChoices
              ? selectedVariantQuantity >= maxQuantity
              : cartQuantity >= maxQuantity;

            if (isOutOfStock) {
              return (
                <View style={styles.outOfStockBadge}>
                  <Text style={styles.outOfStockText}>Out of stock</Text>
                </View>
              );
            }

            if (selectedVariantQuantity > 0) {
              return (
                <View style={styles.quantityActionRow}>
                  <View style={styles.quantityRow}>
                    <Pressable
                      iconButton
                      style={styles.quantityBtn}
                      onPress={(e: GestureResponderEvent) => {
                        if (e?.stopPropagation) e.stopPropagation();
                        if (selectedVariant?.productVariantId != null) {
                          onChangeQuantity?.(
                            -1,
                            selectedVariant.productVariantId,
                          );
                        } else if (onChangeQuantity) {
                          onChangeQuantity(-1);
                        }
                      }}
                      accessibilityLabel="Decrease quantity"
                    >
                      <Text style={styles.quantityBtnText}>−</Text>
                    </Pressable>

                    <View style={styles.quantityValueContainer}>
                      <Text style={styles.quantityValueText}>
                        {selectedVariantQuantity}
                      </Text>
                    </View>

                    <Pressable
                      iconButton
                      style={[
                        styles.quantityBtn,
                        isAtMaxQuantity && styles.quantityBtnDisabled,
                      ]}
                      disabled={isAtMaxQuantity}
                      onPress={(e: GestureResponderEvent) => {
                        if (e?.stopPropagation) e.stopPropagation();
                        if (!isAtMaxQuantity) {
                          if (selectedVariant?.productVariantId != null) {
                            onChangeQuantity?.(
                              1,
                              selectedVariant.productVariantId,
                            );
                          } else if (onChangeQuantity) {
                            onChangeQuantity(1);
                          } else {
                            onAdd();
                          }
                        }
                      }}
                      accessibilityLabel={
                        isAtMaxQuantity
                          ? "Maximum available quantity reached"
                          : "Increase quantity"
                      }
                    >
                      <Text
                        style={[
                          styles.quantityBtnText,
                          isAtMaxQuantity && styles.quantityBtnTextDisabled,
                        ]}
                      >
                        +
                      </Text>
                    </Pressable>
                  </View>

                  <Pressable
                    iconButton
                    style={styles.quantityDeleteBtn}
                    onPress={(e: GestureResponderEvent) => {
                      if (e?.stopPropagation) e.stopPropagation();
                      if (selectedVariant?.productVariantId != null) {
                        onRemoveFromCart?.(selectedVariant.productVariantId);
                      } else if (onRemoveFromCart) {
                        onRemoveFromCart();
                      } else if (onChangeQuantity) {
                        onChangeQuantity(-cartQuantity);
                      }
                    }}
                    accessibilityLabel="Remove from cart"
                  >
                    <Text style={styles.quantityDeleteIcon}>🗑</Text>
                  </Pressable>
                </View>
              );
            }

            return (
              <Pressable
                style={styles.addButton}
                onPress={() => {
                  if (selectedVariant?.productVariantId != null) {
                    onAdd(undefined, selectedVariant.productVariantId);
                  } else {
                    onAdd();
                  }
                }}
              >
                <Text style={styles.addButtonText}>Add to cart</Text>
              </Pressable>
            );
          })()}
        </View>
      </StorefrontCard>
    </>
  );
};

export const ProductCardVisual = React.memo(ProductCardComponent, (prev, next) => {
  return (
    prev.PressableComponent === next.PressableComponent &&
    prev.product.productId === next.product.productId &&
    prev.cartQuantity === next.cartQuantity &&
    prev.cartVariantQuantities === next.cartVariantQuantities &&
    prev.pendingCartActions === next.pendingCartActions &&
    prev.favourite === next.favourite &&
    prev.product.availableQuantity === next.product.availableQuantity &&
    prev.product.variants === next.product.variants &&
    prev.product.price === next.product.price &&
    prev.product.discount === next.product.discount &&
    prev.styles === next.styles
  );
});

export const ProductCard = ProductCardVisual;
