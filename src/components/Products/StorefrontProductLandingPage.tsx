import { useEffect, useMemo, useState, type CSSProperties } from "react";
import AddIcon from "@mui/icons-material/Add";
import BoltRoundedIcon from "@mui/icons-material/BoltRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import ChevronRightRoundedIcon from "@mui/icons-material/ChevronRightRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import FavoriteBorderRoundedIcon from "@mui/icons-material/FavoriteBorderRounded";
import FavoriteRoundedIcon from "@mui/icons-material/FavoriteRounded";
import RemoveIcon from "@mui/icons-material/Remove";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import ZoomInRoundedIcon from "@mui/icons-material/ZoomInRounded";
import { AppButton } from "@simplishelf/polyform/mui";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";
import type { ProductImageGalleryLabels } from "./ProductImageGallery";
import { ProductReview, type ProductReviewProps } from "./ProductReview";
import {
  ProductSubDetailsComponent,
  type ProductSubDetailsComponentData,
  type ProductSubDetailsComponentLabels,
  type ProductSubDetailsFlag,
  type ProductSubDetailsRow,
} from "./ProductSubDetailsComponent";
import type { ViewProductDetailsData, ViewProductVariant } from "./productTypes";

export interface StorefrontProductSelectionPayload {
  productId: string | number;
  productVariantId?: string | number;
  sku?: string;
  quantity: number;
  unitPrice: number;
  currency: string;
  colorLabel?: string;
  sizeLabel?: string;
  packageType?: string;
}

export interface StorefrontProductLandingPageProps {
  /** Uses the exact same data shape as ViewProductDetails (no extra/invented data points). */
  data: ViewProductDetailsData;
  /** Optional initial variant ID to select. */
  initialVariantId?: string | number;
  /** Labels for ProductSubDetailsComponent (auto-falls back to standard labels). */
  subDetailsLabels?: ProductSubDetailsComponentLabels;
  /** Optional labels for ProductDetailsPhotoGallery. */
  imageGalleryLabels?: ProductImageGalleryLabels;
  /** Optional pickup location inventory dialog config passed to ProductSubDetailsComponent. */
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  /** Optional ProductReview component props rendered full-width below the product details. */
  productReviewProps?: ProductReviewProps;
  initialWishlisted?: boolean;
  accentColor?: string;
  addToCartLabel?: string;
  buyNowLabel?: string;
  onAddToCart?: (payload: StorefrontProductSelectionPayload) => void;
  onBuyNow?: (payload: StorefrontProductSelectionPayload) => void;
  onToggleWishlist?: (productId: string | number, wishlisted: boolean) => void;
  onShare?: (data: ViewProductDetailsData, variant?: ViewProductVariant) => void;
  testId?: string;
  style?: CSSProperties;
}

const DEFAULT_SUB_DETAILS_LABELS: ProductSubDetailsComponentLabels = {
  productInformationTitle: "Product information",
  specificationsTitle: "Specifications",
  inventoryTitle: "Inventory",
  variantDescriptionTitle: "Variant description",
  modificationDetailsTitle: "Modification details",
  variantNotesTitle: "Variant notes",
  policiesGroupLabel: "Product policies",
  warrantyLabel: "Warranty",
  warrantyTitle: "Warranty information",
  warrantySubtitle: "Coverage, service, and exclusions",
  returnPolicyLabel: "Return policy",
  returnPolicyLabelWithDays: "Return policy · {days} days",
  returnPolicyTitle: "Return policy",
  returnPolicySubtitle: "Product return terms",
  returnWindowSubtitle: "Return window · {days} days",
  returnsUnavailableSubtitle: "Returns are not available",
  openPolicyAriaLabel: "Open {title}",
  closePolicyAriaLabel: "Close {title}",
  fallbackPolicyTitle: "Product policy",
  descriptionTitle: "Description",
  variantDiscountAriaLabel: "Variant discount: {discount}",
  discountPercentTemplate: "{discount}% off",
  discountAmountTemplate: "{discount} off",
  countryFlagAriaLabel: "{country} flag",
  inventoryListLabels: {
    title: "Inventory",
    locationSingular: "location",
    locationPlural: "locations",
    productSingular: "product",
    productPlural: "products",
    packageSingular: "package",
    packagePlural: "packages",
    productsLabel: "Products",
    packagesLabel: "Packages",
    unavailableProductSummary: "Product count unavailable",
    incompletePackageSummary: "Package count incomplete",
    unknownCount: "—",
    emptyText: "No locations assigned",
    summarySeparator: " · ",
    inventoryAriaLabel: "Inventory",
    dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
    productCountAtLocationAriaLabel: "{count} products at {location}",
    unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
    packageCountAtLocationAriaLabel: "{count} packages at {location}",
  },
};

const formatMoney = (amount: number, currency = "USD"): string => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `$${amount.toFixed(2)}`;
  }
};

const textOrDash = (value: unknown): string =>
  value == null || value === "" ? "—" : String(value);

const getVariantPricing = (variant?: ViewProductVariant) => {
  const currency = variant?.currency || "USD";
  const listPrice = typeof variant?.price === "number" && Number.isFinite(variant.price) ? Math.max(0, variant.price) : 0;
  const rawDiscount = typeof variant?.discount === "number" && Number.isFinite(variant.discount) ? Math.max(0, variant.discount) : 0;
  const isPercent = Boolean(variant?.isDiscountPercent);
  const discountAmount = rawDiscount > 0
    ? isPercent
      ? (listPrice * rawDiscount) / 100
      : rawDiscount
    : 0;
  const finalPrice = Math.max(0, listPrice - discountAmount);
  const hasDiscount = discountAmount > 0;
  return { currency, listPrice, rawDiscount, isPercent, discountAmount, finalPrice, hasDiscount };
};

const getVariantStock = (variant?: ViewProductVariant): number => {
  if (!variant) return 0;
  if (typeof variant.availableQuantity === "number" && Number.isFinite(variant.availableQuantity)) {
    return Math.max(0, variant.availableQuantity);
  }
  const locations = variant.pickupLocations ?? [];
  return locations.reduce((sum, loc) => {
    const qty = typeof loc.availableStock === "number" && Number.isFinite(loc.availableStock)
      ? loc.availableStock
      : typeof loc.productCount === "number" && Number.isFinite(loc.productCount)
        ? loc.productCount
        : 0;
    return sum + Math.max(0, qty);
  }, 0);
};

/**
 * Customer-facing storefront product landing page (PDP) driven strictly by `ViewProductDetailsData`.
 * Reuses `ProductDetailsPhotoGallery`, `ProductSubDetailsComponent`, `GridChip`, and `ProductReview`.
 */
export function StorefrontProductLandingPage({
  data,
  initialVariantId,
  subDetailsLabels = DEFAULT_SUB_DETAILS_LABELS,
  inventoryDialog,
  productReviewProps,
  initialWishlisted = false,
  accentColor = "#087d70",
  addToCartLabel = "Add to Cart",
  buyNowLabel = "Buy Now",
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  onShare,
  testId = "storefront-pdp",
  style,
}: Readonly<StorefrontProductLandingPageProps>): JSX.Element {
  const variants = data.variants ?? [];

  const [selectedVariantId, setSelectedVariantId] = useState<string | number | undefined>(
    initialVariantId ?? variants[0]?.productVariantId,
  );
  const minQty = Math.max(1, Number(data.minOrderQuantity ?? 1) || 1);
  const maxQtyProp = Number(data.maxOrderQuantity ?? 0) || 0;

  const [quantity, setQuantity] = useState<number>(minQty);
  const [wishlisted, setWishlisted] = useState(initialWishlisted);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const selectedVariant = useMemo(
    () => variants.find((v) => String(v.productVariantId) === String(selectedVariantId)) ?? variants[0],
    [selectedVariantId, variants],
  );

  useEffect(() => {
    setActiveImageIndex(0);
  }, [selectedVariant?.productVariantId]);

  const variantImages = useMemo<Array<{ url: string; label: string }>>(() => {
    const raw = selectedVariant?.images;
    if (!raw) return [];
    const list = Array.isArray(raw) ? raw : [raw];
    return list
      .map((img, idx) => {
        if (typeof img === "string") {
          return { url: img, label: idx === 0 ? "Main" : `Additional ${idx}` };
        }
        const obj = img as { url?: string; imageUrl?: string; src?: string; label?: string; caption?: string; alt?: string };
        return {
          url: obj.url ?? obj.imageUrl ?? obj.src ?? "",
          label: obj.label ?? obj.caption ?? obj.alt ?? (idx === 0 ? "Main" : `Additional ${idx}`),
        };
      })
      .filter((item) => Boolean(item.url));
  }, [selectedVariant?.images]);

  const safeImageIndex = variantImages.length > 0 ? Math.min(activeImageIndex, variantImages.length - 1) : 0;
  const activeImage = variantImages[safeImageIndex];
  const getImageUrl = (img?: { url: string; label: string }): string => img?.url ?? "";
  const getImageLabel = (img?: { url: string; label: string }, idx = 0): string => img?.label ?? (idx === 0 ? "Main" : `Image ${idx + 1}`);

  // Unique color options from real variants
  const uniqueColors = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ key: string; label: string; color?: string; variant: ViewProductVariant }> = [];
    for (const v of variants) {
      const label = v.colorLabel?.trim() || v.color?.trim() || "";
      if (!label || seen.has(label.toLowerCase())) continue;
      seen.add(label.toLowerCase());
      list.push({ key: label.toLowerCase(), label, color: v.color, variant: v });
    }
    return list;
  }, [variants]);

  // Unique size options from real variants
  const uniqueSizes = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ key: string; label: string; variant: ViewProductVariant }> = [];
    for (const v of variants) {
      const label = v.sizeLabel?.trim() || "";
      if (!label || seen.has(label.toLowerCase())) continue;
      seen.add(label.toLowerCase());
      list.push({ key: label.toLowerCase(), label, variant: v });
    }
    return list;
  }, [variants]);

  // Unique packaging options from real variants
  const uniquePackagingTypes = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{ key: string; label: string; variant: ViewProductVariant }> = [];
    for (const v of variants) {
      const label = (v.packagingLabel ?? v.packageType)?.trim() || "";
      if (!label || seen.has(label.toLowerCase())) continue;
      seen.add(label.toLowerCase());
      list.push({ key: label.toLowerCase(), label, variant: v });
    }
    return list;
  }, [variants]);

  const pricing = getVariantPricing(selectedVariant);
  const stockCount = getVariantStock(selectedVariant);
  const inStock = stockCount > 0;
  const effectiveMaxQty = inStock
    ? maxQtyProp > 0
      ? Math.min(stockCount, maxQtyProp)
      : stockCount
    : 1;

  const handleSelectVariantByColor = (colorLabel: string) => {
    const exact = variants.find(
      (v) =>
        (v.colorLabel?.trim() || v.color?.trim() || "").toLowerCase() === colorLabel.toLowerCase() &&
        (!selectedVariant?.sizeLabel || v.sizeLabel === selectedVariant.sizeLabel),
    );
    const fallback = variants.find(
      (v) => (v.colorLabel?.trim() || v.color?.trim() || "").toLowerCase() === colorLabel.toLowerCase(),
    );
    const next = exact ?? fallback;
    if (next) {
      setSelectedVariantId(next.productVariantId);
      setQuantity(minQty);
    }
  };

  const handleSelectVariantBySize = (sizeLabel: string) => {
    const exact = variants.find(
      (v) =>
        (v.sizeLabel?.trim() || "").toLowerCase() === sizeLabel.toLowerCase() &&
        (!selectedVariant?.colorLabel || v.colorLabel === selectedVariant.colorLabel),
    );
    const fallback = variants.find(
      (v) => (v.sizeLabel?.trim() || "").toLowerCase() === sizeLabel.toLowerCase(),
    );
    const next = exact ?? fallback;
    if (next) {
      setSelectedVariantId(next.productVariantId);
      setQuantity(minQty);
    }
  };

  const handleSelectVariantByPackaging = (packagingLabel: string) => {
    const match = (v: ViewProductVariant) =>
      ((v.packagingLabel ?? v.packageType)?.trim() || "").toLowerCase() === packagingLabel.toLowerCase();
    const exact = variants.find(
      (v) =>
        match(v) &&
        (!selectedVariant?.colorLabel || v.colorLabel === selectedVariant.colorLabel) &&
        (!selectedVariant?.sizeLabel || v.sizeLabel === selectedVariant.sizeLabel),
    );
    const fallback = variants.find(match);
    const next = exact ?? fallback;
    if (next) {
      setSelectedVariantId(next.productVariantId);
      setQuantity(minQty);
    }
  };

  const buildPayload = (): StorefrontProductSelectionPayload => ({
    productId: data.productId ?? "",
    productVariantId: selectedVariant?.productVariantId,
    sku: selectedVariant?.sku,
    quantity,
    unitPrice: pricing.finalPrice,
    currency: pricing.currency,
    colorLabel: selectedVariant?.colorLabel,
    sizeLabel: selectedVariant?.sizeLabel,
    packageType: selectedVariant?.packagingLabel ?? selectedVariant?.packageType,
  });

  const handleAddToCart = (): void => {
    if (!inStock) return;
    onAddToCart?.(buildPayload());
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  const handleBuyNow = (): void => {
    if (!inStock) return;
    onBuyNow?.(buildPayload());
  };

  const handleToggleWishlist = (): void => {
    const next = !wishlisted;
    setWishlisted(next);
    onToggleWishlist?.(data.productId ?? "", next);
  };

  // Breadcrumb strictly from ViewProductDetailsData.categoryFullPath
  const breadcrumbs = useMemo(() => {
    const parts = (data.categoryFullPath ?? "")
      .split(/\s*[>/›]\s*/)
      .map((s) => s.trim())
      .filter(Boolean);
    return [...parts, data.title].filter(Boolean);
  }, [data.categoryFullPath, data.title]);

  // Build flags strictly from ViewProductDetailsData
  const flags: ProductSubDetailsFlag[] = useMemo(() => {
    const list: ProductSubDetailsFlag[] = [];
    if (data.isFragile) list.push({ label: "Fragile", value: true, tone: "warning" });
    if (data.requiresShipping) list.push({ label: "Requires shipping", value: true, tone: "info" });
    if (data.isHazardous) list.push({ label: "Hazardous", value: true, tone: "error" });
    if (data.isAlcohol) list.push({ label: "Alcohol", value: true, tone: "warning" });
    return list;
  }, [data.isAlcohol, data.isFragile, data.isHazardous, data.requiresShipping]);

  // Build ProductSubDetailsComponent data strictly from ViewProductDetailsData + selectedVariant
  const subDetailsData: ProductSubDetailsComponentData = useMemo(() => {
    const v = selectedVariant;
    const variantLabel = [v?.sizeLabel, v?.colorLabel].filter(Boolean).join(" / ");
    const dimensions =
      v?.length != null && v?.breadth != null && v?.height != null
        ? `${v.length} × ${v.breadth} × ${v.height} cm`
        : "—";

    const productInformation: ProductSubDetailsRow[] = [
      ["Variant ID", textOrDash(v?.productVariantId), undefined, "tag"],
      ["Variant", textOrDash(variantLabel), undefined, "tag"],
      ["SKU", textOrDash(v?.sku), undefined, "barcode"],
      ["Brand", textOrDash(data.brand), undefined, "tag"],
      ["Category", textOrDash(data.categoryFullPath), undefined, "box"],
      ["Tax category", textOrDash(data.taxCategory), undefined, "percent"],
      ["Catalog price", formatMoney(pricing.listPrice, pricing.currency), "catalogPrice", "currency"],
      ["Certificate", textOrDash(v?.certificate), undefined, "shield-check"],
      ["HS Code", textOrDash(v?.hsCode), undefined, "barcode"],
      ["Country", textOrDash(v?.countryOfManufacture), "country", "globe"],
      ["Condition", textOrDash(v?.condition), undefined, "check"],
      ["Manufactured", textOrDash(v?.dateOfManufacture), undefined, "calendar"],
      ["Expiry date", textOrDash(v?.expiryDate), undefined, "calendar"],
      ["Available from", textOrDash(v?.itemAvailableFrom), undefined, "clock"],
      ["Available qty", String(stockCount), undefined, "cube"],
      ["Min order qty", textOrDash(data.minOrderQuantity), undefined, "package"],
      ["Max order qty", textOrDash(data.maxOrderQuantity), undefined, "package"],
      ["Return window", data.returnWindowDays != null ? `${data.returnWindowDays} days` : "—", undefined, "clock"],
    ];

    const specifications: ProductSubDetailsRow[] = [
      ["Dimensions", dimensions, undefined, "ruler"],
      ["Weight", v?.weightKgs != null ? `${v.weightKgs} kg` : "—", undefined, "weight"],
      ["Color value", v?.colorLabel ? `${v.colorLabel} (${textOrDash(v.color)})` : textOrDash(v?.color), "color", "palette"],
      ["Package type", textOrDash(v?.packagingLabel ?? v?.packageType), undefined, "box"],
      ["Model / UPC", [v?.model, v?.upc].filter(Boolean).join(" / ") || "—", undefined, "barcode"],
    ];

    return {
      productInformation,
      specifications,
      colorValue: v?.color,
      pricing: v
        ? {
            listPrice: v.price,
            currency: v.currency || "USD",
            discount: v.discount,
            isDiscountPercent: v.isDiscountPercent,
          }
        : undefined,
      locations: v?.pickupLocations ?? [],
      descriptionHtml: v?.descriptionHtml,
      modificationHtml: v?.modificationHtml,
      warrantyInformation: data.warrantyInformation,
      returnPolicy: data.returnPolicy,
      returnWindowDays: data.returnWindowDays,
      flags,
    };
  }, [data, flags, pricing.currency, pricing.listPrice, selectedVariant, stockCount]);

  return (
    <div
      data-testid={testId}
      style={{
        width: "100%",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        gap: 20,
        color: "#173e2c",
        ...style,
      }}
    >
      {/* Top Breadcrumb + Save/Share */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          padding: "10px 16px",
          borderRadius: 12,
          border: "1px solid #dce9df",
          background: "#ffffff",
        }}
      >
        <nav aria-label="Breadcrumb" style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", fontSize: 12.5, color: "#5c7268" }}>
          {breadcrumbs.map((crumb, idx) => (
            <span key={`${crumb}-${idx}`} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              {idx > 0 && <span style={{ color: "#9fb5a8" }}>/</span>}
              <span style={{ fontWeight: idx === breadcrumbs.length - 1 ? 650 : 500, color: idx === breadcrumbs.length - 1 ? "#173e2c" : "#5c7268" }}>
                {crumb}
              </span>
            </span>
          ))}
        </nav>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          {onShare && (
            <button
              type="button"
              onClick={() => onShare(data, selectedVariant)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                height: 32,
                padding: "0 10px",
                borderRadius: 8,
                border: "1px solid #dce9df",
                background: "#fff",
                color: "#365044",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <ShareOutlinedIcon sx={{ fontSize: 16 }} />
              Share
            </button>
          )}
          <button
            type="button"
            onClick={handleToggleWishlist}
            aria-pressed={wishlisted}
            data-testid={`${testId}-wishlist-btn`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              height: 32,
              padding: "0 10px",
              borderRadius: 8,
              border: wishlisted ? "1px solid #fca5a5" : "1px solid #dce9df",
              background: wishlisted ? "#fef2f2" : "#fff",
              color: wishlisted ? "#dc2626" : "#365044",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {wishlisted ? <FavoriteRoundedIcon sx={{ fontSize: 16 }} /> : <FavoriteBorderRoundedIcon sx={{ fontSize: 16 }} />}
            {wishlisted ? "Saved" : "Save"}
          </button>
        </div>
      </div>

      {/* Main 2-Column Hero: Reused ProductDetailsPhotoGallery + Buy Box */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
          gap: 20,
          alignItems: "start",
        }}
      >
        {/* Left: Full-width Modal-Style Gallery (large hero photo + bottom thumbnail strip) */}
        <section
          data-testid={`${testId}-gallery`}
          style={{
            border: "1px solid #dce9df",
            borderRadius: 16,
            background: "#ffffff",
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
            minWidth: 0,
          }}
        >
          {/* Main Large Selected Image */}
          <div
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "4 / 3",
              minHeight: 340,
              borderRadius: 12,
              overflow: "hidden",
              background: "#f4f7f5",
              border: "1px solid #e4ece6",
              cursor: activeImage ? "zoom-in" : "default",
            }}
            onClick={() => {
              if (activeImage) setLightboxOpen(true);
            }}
          >
            {activeImage ? (
              <img
                src={getImageUrl(activeImage)}
                alt={getImageLabel(activeImage, safeImageIndex)}
                style={{ width: "100%", height: "100%", objectFit: "contain", background: "#f7faf8", display: "block" }}
              />
            ) : (
              <div style={{ display: "grid", placeItems: "center", width: "100%", height: "100%", color: "#64756e", fontSize: 13 }}>
                No photos available
              </div>
            )}

            {variantImages.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: "rgba(18, 46, 34, 0.72)",
                  color: "#ffffff",
                  fontSize: 11.5,
                  fontWeight: 700,
                }}
              >
                <ZoomInRoundedIcon sx={{ fontSize: 14 }} />
                {safeImageIndex + 1} / {variantImages.length}
              </div>
            )}

            {variantImages.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={(event) => {
                    event.stopPropagation();
                    setActiveImageIndex((prev) => (prev - 1 + variantImages.length) % variantImages.length);
                  }}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    border: "1px solid #dce9df",
                    background: "rgba(255,255,255,0.92)",
                    color: "#173e2c",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgb(0 0 0 / 10%)",
                  }}
                >
                  <ChevronLeftRoundedIcon fontSize="small" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={(event) => {
                    event.stopPropagation();
                    setActiveImageIndex((prev) => (prev + 1) % variantImages.length);
                  }}
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: 36,
                    height: 36,
                    borderRadius: 999,
                    border: "1px solid #dce9df",
                    background: "rgba(255,255,255,0.92)",
                    color: "#173e2c",
                    display: "grid",
                    placeItems: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgb(0 0 0 / 10%)",
                  }}
                >
                  <ChevronRightRoundedIcon fontSize="small" />
                </button>
              </>
            )}
          </div>

          {activeImage && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontSize: 12.5, color: "#52695f", padding: "0 2px" }}>
              <span style={{ fontWeight: 600, color: "#173e2c" }}>{getImageLabel(activeImage, safeImageIndex)}</span>
              <span>Product photos</span>
            </div>
          )}

          {/* Bottom Horizontal Thumbnail Strip */}
          {variantImages.length > 1 && (
            <div
              role="listbox"
              aria-label="Product thumbnails"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                overflowX: "auto",
                paddingBottom: 4,
              }}
            >
              {variantImages.map((img, idx) => {
                const selected = idx === safeImageIndex;
                const url = getImageUrl(img);
                const label = getImageLabel(img, idx);
                return (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    title={label}
                    onClick={() => setActiveImageIndex(idx)}
                    style={{
                      flex: "0 0 72px",
                      width: 72,
                      height: 72,
                      padding: 2,
                      borderRadius: 10,
                      border: selected ? `2px solid ${accentColor}` : "1px solid #d5e5d9",
                      boxShadow: selected ? "0 0 0 2px rgb(8 125 112 / 14%)" : "none",
                      background: "#ffffff",
                      overflow: "hidden",
                      cursor: "pointer",
                      opacity: selected ? 1 : 0.78,
                      transition: "all 120ms ease",
                    }}
                  >
                    <img
                      src={url}
                      alt={label}
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 7, display: "block" }}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Fullscreen Lightbox Modal */}
        {lightboxOpen && activeImage && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Product photo preview"
            onClick={() => setLightboxOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1400,
              background: "rgba(15, 23, 42, 0.86)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              gap: 16,
            }}
          >
            <button
              type="button"
              aria-label="Close preview"
              onClick={() => setLightboxOpen(false)}
              style={{
                position: "absolute",
                top: 20,
                right: 20,
                width: 40,
                height: 40,
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.25)",
                background: "rgba(15,23,42,0.6)",
                color: "#fff",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <CloseRoundedIcon />
            </button>
            <img
              src={getImageUrl(activeImage)}
              alt={getImageLabel(activeImage, safeImageIndex)}
              onClick={(event) => event.stopPropagation()}
              style={{ maxWidth: "90vw", maxHeight: "74vh", objectFit: "contain", borderRadius: 12 }}
            />
            {variantImages.length > 1 && (
              <div
                onClick={(event) => event.stopPropagation()}
                style={{ display: "flex", gap: 8, overflowX: "auto", maxWidth: "90vw", padding: 6 }}
              >
                {variantImages.map((img, idx) => {
                  const selected = idx === safeImageIndex;
                  return (
                    <button
                      key={`modal-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      style={{
                        flex: "0 0 60px",
                        width: 60,
                        height: 60,
                        padding: 2,
                        borderRadius: 8,
                        border: selected ? `2px solid ${accentColor}` : "1px solid rgba(255,255,255,0.25)",
                        background: "#0f172a",
                        overflow: "hidden",
                        cursor: "pointer",
                        opacity: selected ? 1 : 0.65,
                      }}
                    >
                      <img
                        src={getImageUrl(img)}
                        alt={getImageLabel(img, idx)}
                        style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 5, display: "block" }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Right: Buy Box (strictly ViewProductDetailsData fields) */}
        <section
          style={{
            border: "1px solid #dce9df",
            borderRadius: 16,
            background: "#ffffff",
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 18,
            minWidth: 0,
          }}
        >
          {/* Brand, Title, SKU, Condition */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              {data.brand && (
                <span style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: accentColor }}>
                  {data.brand}
                </span>
              )}
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                {selectedVariant?.condition && (
                  <GridChip label={selectedVariant.condition} color={accentColor} variant="soft" size="small" />
                )}
                {selectedVariant?.sku && (
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: "#5c7268", padding: "3px 8px", borderRadius: 6, background: "#f2f7f4", border: "1px solid #e0ebe3" }}>
                    SKU: {selectedVariant.sku}
                  </span>
                )}
              </div>
            </div>

            <OpsText kind="heading" component="h1" sx={{ margin: 0, fontSize: 25, fontWeight: 800, color: "#122e22", lineHeight: 1.2, letterSpacing: "-0.02em" }}>
              {data.title}
            </OpsText>

            {data.taxCategory && (
              <div style={{ fontSize: 12.5, color: "#5c7268" }}>Tax category: {data.taxCategory}</div>
            )}
          </div>

          {/* Price Block */}
          <div
            style={{
              padding: "14px 16px",
              borderRadius: 12,
              background: "#f7fbf8",
              border: "1px solid #dce9df",
              display: "flex",
              alignItems: "baseline",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <span style={{ fontSize: 28, fontWeight: 800, color: "#122e22", letterSpacing: "-0.02em" }}>
              {formatMoney(pricing.finalPrice, pricing.currency)}
            </span>
            {pricing.hasDiscount && (
              <>
                <span style={{ fontSize: 15, color: "#7a8d84", textDecoration: "line-through", fontWeight: 500 }}>
                  {formatMoney(pricing.listPrice, pricing.currency)}
                </span>
                <GridChip
                  label={
                    pricing.isPercent
                      ? `${pricing.rawDiscount}% off`
                      : `${formatMoney(pricing.discountAmount, pricing.currency)} off`
                  }
                  color="#be123c"
                  variant="soft"
                  size="small"
                />
              </>
            )}
          </div>

          {/* Color Variants */}
          {uniqueColors.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>
                Color: <span style={{ fontWeight: 500, color: "#52695f" }}>{selectedVariant?.colorLabel ?? "—"}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                {uniqueColors.map((item) => {
                  const active = (selectedVariant?.colorLabel?.trim() || selectedVariant?.color?.trim() || "").toLowerCase() === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelectVariantByColor(item.label)}
                      aria-label={`Color ${item.label}`}
                      aria-pressed={active}
                      title={item.label}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        height: 34,
                        padding: "0 10px 0 6px",
                        borderRadius: 999,
                        border: active ? `1.5px solid ${accentColor}` : "1px solid #d5e5d9",
                        background: active ? "#eef8f3" : "#ffffff",
                        color: "#173e2c",
                        fontSize: 12.5,
                        fontWeight: active ? 700 : 500,
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 999,
                          background: item.color || "#94a3b8",
                          border: "1px solid rgba(15, 23, 42, 0.16)",
                          flexShrink: 0,
                        }}
                      />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Variants */}
          {uniqueSizes.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>
                Size: <span style={{ fontWeight: 500, color: "#52695f" }}>{selectedVariant?.sizeLabel ?? "—"}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {uniqueSizes.map((item) => {
                  const active = (selectedVariant?.sizeLabel?.trim() || "").toLowerCase() === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelectVariantBySize(item.label)}
                      aria-pressed={active}
                      style={{
                        minWidth: 52,
                        height: 38,
                        padding: "0 14px",
                        borderRadius: 9,
                        border: active ? `1.5px solid ${accentColor}` : "1px solid #d5e5d9",
                        background: active ? "#eef8f3" : "#ffffff",
                        color: active ? "#0b5248" : "#1e352b",
                        fontSize: 13,
                        fontWeight: active ? 700 : 600,
                        cursor: "pointer",
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Packaging Type Variants */}
          {uniquePackagingTypes.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>
                Packaging type:{" "}
                <span style={{ fontWeight: 500, color: "#52695f" }}>
                  {(selectedVariant?.packagingLabel ?? selectedVariant?.packageType) || "—"}
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                {uniquePackagingTypes.map((item) => {
                  const active = ((selectedVariant?.packagingLabel ?? selectedVariant?.packageType)?.trim() || "").toLowerCase() === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelectVariantByPackaging(item.label)}
                      aria-pressed={active}
                      style={{
                        height: 36,
                        padding: "0 12px",
                        borderRadius: 9,
                        border: active ? `1.5px solid ${accentColor}` : "1px solid #d5e5d9",
                        background: active ? "#eef8f3" : "#ffffff",
                        color: active ? "#0b5248" : "#1e352b",
                        fontSize: 12.5,
                        fontWeight: active ? 700 : 600,
                        cursor: "pointer",
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stock & Order Quantity Rules */}
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, fontWeight: 650 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: inStock ? "#16a34a" : "#dc2626",
                  display: "inline-block",
                }}
              />
              <span style={{ color: inStock ? "#15803d" : "#b91c1c" }}>
                {inStock ? `In stock (${stockCount} available)` : "Out of stock"}
              </span>
            </div>
            {(data.minOrderQuantity != null || data.maxOrderQuantity != null || data.returnWindowDays != null) && (
              <div style={{ fontSize: 12, color: "#5c7268", paddingLeft: 15 }}>
                {[
                  data.minOrderQuantity != null ? `Min order: ${data.minOrderQuantity}` : null,
                  data.maxOrderQuantity != null ? `Max order: ${data.maxOrderQuantity}` : null,
                  data.returnWindowDays != null ? `Return window: ${data.returnWindowDays} days` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            )}
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div
                aria-label="Quantity selector"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  height: 44,
                  borderRadius: 10,
                  border: "1px solid #cfdfd4",
                  background: "#fcfdfa",
                  overflow: "hidden",
                }}
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={!inStock || quantity <= minQty}
                  onClick={() => setQuantity((prev) => Math.max(minQty, prev - 1))}
                  style={{
                    width: 38,
                    height: "100%",
                    border: 0,
                    background: "transparent",
                    color: "#173e2c",
                    cursor: !inStock || quantity <= minQty ? "not-allowed" : "pointer",
                    opacity: !inStock || quantity <= minQty ? 0.4 : 1,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <RemoveIcon sx={{ fontSize: 18 }} />
                </button>
                <span style={{ minWidth: 36, textAlign: "center", fontSize: 14, fontWeight: 700, color: "#173e2c" }} data-testid={`${testId}-quantity`}>
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={!inStock || quantity >= effectiveMaxQty}
                  onClick={() => setQuantity((prev) => Math.min(effectiveMaxQty, prev + 1))}
                  style={{
                    width: 38,
                    height: "100%",
                    border: 0,
                    background: "transparent",
                    color: "#173e2c",
                    cursor: !inStock || quantity >= effectiveMaxQty ? "not-allowed" : "pointer",
                    opacity: !inStock || quantity >= effectiveMaxQty ? 0.4 : 1,
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <AddIcon sx={{ fontSize: 18 }} />
                </button>
              </div>

              <AppButton
                variant="contained"
                type="button"
                disabled={!inStock}
                startIcon={addedFeedback ? <CheckCircleRoundedIcon fontSize="small" /> : <ShoppingCartOutlinedIcon fontSize="small" />}
                onClick={handleAddToCart}
                data-testid={`${testId}-add-to-cart`}
                sx={{
                  flex: "1 1 180px",
                  height: 44,
                  backgroundColor: addedFeedback ? "#15803d" : accentColor,
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: "0.9375rem",
                  textTransform: "none",
                  borderRadius: "10px",
                  boxShadow: "0 2px 6px rgb(8 125 112 / 24%)",
                  "&:hover": {
                    backgroundColor: addedFeedback ? "#166534" : "#066a60",
                  },
                  "&.Mui-disabled": {
                    backgroundColor: "#cbd5e1",
                    color: "#ffffff",
                  },
                }}
              >
                {addedFeedback ? "Added to Cart!" : addToCartLabel}
              </AppButton>
            </div>

            <AppButton
              variant="outlined"
              type="button"
              disabled={!inStock}
              startIcon={<BoltRoundedIcon fontSize="small" />}
              onClick={handleBuyNow}
              data-testid={`${testId}-buy-now`}
              sx={{
                width: "100%",
                height: 44,
                borderColor: "#122e22",
                borderWidth: "1.5px",
                backgroundColor: "#122e22",
                color: "#ffffff",
                fontWeight: 700,
                fontSize: "0.9375rem",
                textTransform: "none",
                borderRadius: "10px",
                "&:hover": {
                  borderColor: "#1f4736",
                  backgroundColor: "#1f4736",
                },
                "&.Mui-disabled": {
                  borderColor: "#cbd5e1",
                  backgroundColor: "#f1f5f9",
                  color: "#94a3b8",
                },
              }}
            >
              {buyNowLabel}
            </AppButton>
          </div>

          {/* Product Flags (strictly ViewProductDetailsData booleans) */}
          {flags.length > 0 && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", paddingTop: 12, borderTop: "1px solid #e4ece6" }}>
              {flags.map((flag) => (
                <GridChip
                  key={flag.label}
                  label={flag.label}
                  color={flag.tone === "error" ? "#dc2626" : flag.tone === "warning" ? "#d97706" : accentColor}
                  variant="soft"
                  size="small"
                />
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Reused ProductSubDetailsComponent (all ViewProductDetailsData specs, info, policies, inventory, description HTML) */}
      <section
        style={{
          border: "1px solid #dce9df",
          borderRadius: 16,
          background: "#ffffff",
          padding: 24,
          minWidth: 0,
        }}
      >
        <ProductSubDetailsComponent
          data={subDetailsData}
          labels={subDetailsLabels}
          inventoryDialog={inventoryDialog}
          framed={false}
          testId={`${testId}-sub-details`}
        />
      </section>

      {/* Reused ProductReview */}
      {productReviewProps && (
        <section data-testid={`${testId}-reviews`} style={{ width: "100%", minWidth: 0 }}>
          <ProductReview {...productReviewProps} />
        </section>
      )}
    </div>
  );
}

export default StorefrontProductLandingPage;
