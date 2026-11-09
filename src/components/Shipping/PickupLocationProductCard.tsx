import {
  AppBox,
  AppCard,
  AppCardContent,
  AppChip,
  AppDivider,
  AppTooltip,
  AppTypography,
  AssignmentReturn as AssignmentReturnIcon,
  BodyText,
  Category as CategoryIcon,
  Comment as CommentIcon,
  LocalOffer as LocalOfferIcon,
  Scale as ScaleIcon,
  SecondaryFont,
  ShoppingCart as ShoppingCartIcon,
  Straighten as StraightenIcon,
} from "../Primitives";
import { ProductImageCarousel } from "../Product/ProductImageCarousel";
import { formatOpsCurrency } from "../../utils/formatters";

export interface ProductImageInfo {
  url: string;
  label: string;
}

export interface ProductMappingItem {
  productId: number;
  quantity: number;
  pricePerUnit?: number;
  productDetails?: {
    title?: string;
    upc?: string;
    brand?: string;
    price?: number;
    currency?: string;
    discount?: number;
    isDiscountPercent?: boolean;
    model?: string;
    condition?: string;
    countryOfManufacture?: string;
    weightKgs?: number;
    length?: number;
    breadth?: number;
    height?: number;
    category?: string;
    returnReason?: string;
    returnComments?: string;
    images: ProductImageInfo[];
  };
}

export interface PickupLocationProductCardProps {
  mapping?: ProductMappingItem;
  product?: any;
  locationName?: string;
  data?: any;
}

const getConditionLabel = (condition?: string): string => {
  if (!condition) return "Unknown";
  switch (condition.toUpperCase()) {
    case "NEW":
      return "New";
    case "LIKE_NEW":
      return "Like New";
    case "REFURBISHED":
      return "Refurbished";
    case "USED":
      return "Used";
    case "FOR_PARTS":
      return "For Parts";
    default:
      return condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase().replace(/_/g, " ");
  }
};

const getConditionColor = (
  condition?: string,
): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
  if (!condition) return "default";
  switch (condition.toUpperCase()) {
    case "NEW":
      return "success";
    case "LIKE_NEW":
      return "info";
    case "REFURBISHED":
      return "primary";
    case "USED":
      return "warning";
    case "FOR_PARTS":
      return "error";
    default:
      return "default";
  }
};

export const PickupLocationProductCard = ({
  mapping,
  product,
  data,
}: PickupLocationProductCardProps): JSX.Element => {
  const item: ProductMappingItem = mapping ?? (product ? {
    productId: product.id ?? product.productId ?? 1,
    quantity: product.stockAtLocation ?? product.quantity ?? 1,
    pricePerUnit: product.price ?? product.pricePerUnit ?? 0,
    productDetails: {
      title: product.title,
      upc: product.sku ?? product.upc,
      brand: product.brand,
      condition: product.condition ?? "NEW",
      price: product.price ?? product.pricePerUnit,
      currency: product.currency,
      images: product.images ?? (product.image ? [{ url: product.image, label: product.title ?? "Product" }] : []),
    },
  } : ((data as ProductMappingItem) ?? { productId: 1, quantity: 1 }));

  const { productId = 1, quantity = 0, pricePerUnit = 0, productDetails } = item;

  const getFinalPrice = (): {
    original: number;
    final: number;
    hasDiscount: boolean;
  } | null => {
    if (productDetails?.price == null) return null;
    const original = productDetails.price;
    if (!productDetails.discount || productDetails.discount <= 0) {
      return { original, final: original, hasDiscount: false };
    }
    const discountAmount = productDetails.isDiscountPercent
      ? (original * productDetails.discount) / 100
      : productDetails.discount;
    return {
      original,
      final: Math.max(0, original - discountAmount),
      hasDiscount: true,
    };
  };

  const priceInfo = getFinalPrice();
  const formattedReturnReason = productDetails?.returnReason
    ? productDetails.returnReason
        .replace(/[_-]+/g, " ")
        .replace(/\b\w/g, (character) => character.toUpperCase())
    : "";
  const returnComments = productDetails?.returnComments?.trim() ?? "";

  const formatPrice = (amount: number): string =>
    formatOpsCurrency(amount, {
      currency: productDetails?.currency ?? "USD",
      locale: typeof navigator !== "undefined" ? navigator.language : "en-US",
    });

  return (
    <AppCard
      variant="outlined"
      className="product-mapping-card"
      data-test-id={`pickup-location-product-card-${productId}`}
    >
      <AppBox
        className="product-mapping-card__image"
        data-test-id={`pickup-location-product-card-image-${productId}`}
      >
        <ProductImageCarousel
          images={productDetails?.images ?? []}
          variant="grid"
          size={180}
          fallbackLetter={productDetails?.title?.[0] ?? "P"}
        />
      </AppBox>

      <AppCardContent className="product-mapping-card__content">
        <AppTooltip
          title={productDetails?.title ?? `Product #${productId}`}
          placement="top"
        >
          <AppBox className="product-mapping-card__header">
            <ShoppingCartIcon color="primary" fontSize="small" />
            <BodyText className="product-mapping-card__title">
              {productDetails?.title ?? `Product #${productId}`}
            </BodyText>
          </AppBox>
        </AppTooltip>

        <AppBox className="product-mapping-card__chips">
          <AppChip label={`ID: ${productId}`} size="small" variant="outlined" />
          <AppChip label={`Qty: ${quantity}`} size="small" color="primary" />
          {formattedReturnReason && (
            <AppChip
              icon={<AssignmentReturnIcon />}
              label={`Reason: ${formattedReturnReason}`}
              size="small"
              color="warning"
              variant="outlined"
            />
          )}
          {pricePerUnit != null && (
            <AppChip
              label={`Price: ${formatPrice(pricePerUnit)}`}
              size="small"
              color="success"
              variant="outlined"
            />
          )}
        </AppBox>

        {returnComments && (
          <AppBox className="product-mapping-card__return-comments">
            <CommentIcon
              color="info"
              className="product-mapping-card__return-comments-icon"
            />
            <AppBox className="product-mapping-card__return-comments-content">
              <AppTypography
                variant="caption"
                color="text.secondary"
                className="product-mapping-card__return-comments-label"
              >
                Return comments
              </AppTypography>
              <AppTypography
                variant="body2"
                className="product-mapping-card__return-comments-text"
              >
                {returnComments}
              </AppTypography>
            </AppBox>
          </AppBox>
        )}

        {productDetails && (
          <>
            <AppDivider className="product-mapping-card__divider" />

            {priceInfo && pricePerUnit == null && (
              <AppBox className="product-mapping-card__price-section">
                <LocalOfferIcon color="success" fontSize="small" />
                <AppBox className="product-mapping-card__price-info">
                  {priceInfo.hasDiscount ? (
                    <>
                      <BodyText className="product-mapping-card__final-price">
                        {formatPrice(priceInfo.final)}
                      </BodyText>
                      <SecondaryFont className="product-mapping-card__original-price">
                        {formatPrice(priceInfo.original)}
                      </SecondaryFont>
                      <AppChip
                        label={
                          productDetails.isDiscountPercent
                            ? `${productDetails.discount}% OFF`
                            : `${formatPrice(productDetails.discount ?? 0)} OFF`
                        }
                        size="small"
                        color="error"
                        variant="outlined"
                        className="product-mapping-card__discount-chip"
                      />
                    </>
                  ) : (
                    <BodyText className="product-mapping-card__final-price">
                      {formatPrice(priceInfo.original)}
                    </BodyText>
                  )}
                </AppBox>
              </AppBox>
            )}

            <AppBox className="product-mapping-card__details-grid">
              {productDetails.brand && (
                <AppBox className="product-mapping-card__detail-item">
                  <SecondaryFont className="product-mapping-card__detail-label">
                    Brand
                  </SecondaryFont>
                  <BodyText className="product-mapping-card__detail-value">
                    {productDetails.brand}
                  </BodyText>
                </AppBox>
              )}
              {productDetails.model && (
                <AppBox className="product-mapping-card__detail-item">
                  <SecondaryFont className="product-mapping-card__detail-label">
                    Model
                  </SecondaryFont>
                  <BodyText className="product-mapping-card__detail-value">
                    {productDetails.model}
                  </BodyText>
                </AppBox>
              )}
              {productDetails.upc && (
                <AppBox className="product-mapping-card__detail-item">
                  <SecondaryFont className="product-mapping-card__detail-label">
                    UPC
                  </SecondaryFont>
                  <BodyText className="product-mapping-card__detail-value">
                    {productDetails.upc}
                  </BodyText>
                </AppBox>
              )}
              {productDetails.condition && (
                <AppBox className="product-mapping-card__detail-item">
                  <SecondaryFont className="product-mapping-card__detail-label">
                    Condition
                  </SecondaryFont>
                  <AppChip
                    label={getConditionLabel(productDetails.condition)}
                    size="small"
                    color={getConditionColor(productDetails.condition)}
                    className="product-mapping-card__condition-chip"
                  />
                </AppBox>
              )}
            </AppBox>

            {productDetails.category && (
              <AppBox className="product-mapping-card__category">
                <CategoryIcon fontSize="small" color="action" />
                <SecondaryFont>{productDetails.category}</SecondaryFont>
              </AppBox>
            )}

            {(productDetails.weightKgs != null ||
              (productDetails.length != null &&
                productDetails.breadth != null &&
                productDetails.height != null)) && (
              <AppBox className="product-mapping-card__specs">
                {productDetails.weightKgs != null && (
                  <AppTooltip title="Weight">
                    <AppChip
                      icon={<ScaleIcon />}
                      label={`${productDetails.weightKgs} kg`}
                      size="small"
                      variant="outlined"
                      className="product-mapping-card__spec-chip"
                    />
                  </AppTooltip>
                )}
                {productDetails.length != null &&
                  productDetails.breadth != null &&
                  productDetails.height != null && (
                    <AppTooltip title="Dimensions (L×B×H)">
                      <AppChip
                        icon={<StraightenIcon />}
                        label={`${productDetails.length}×${productDetails.breadth}×${productDetails.height} cm`}
                        size="small"
                        variant="outlined"
                        className="product-mapping-card__spec-chip"
                      />
                    </AppTooltip>
                  )}
              </AppBox>
            )}

            {productDetails.countryOfManufacture && (
              <SecondaryFont className="product-mapping-card__country">
                Made in {productDetails.countryOfManufacture}
              </SecondaryFont>
            )}
          </>
        )}
      </AppCardContent>
    </AppCard>
  );
};

export default PickupLocationProductCard;

