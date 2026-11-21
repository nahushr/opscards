import { OpsText } from "../Primitives/typography";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { ProductImage } from "../../types";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { OpsProductVariantModal } from "../Dialog/OpsProductVariantModal";
import { AppAvatar, AppBox, AppChip } from "../Primitives";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsPressable } from "../Primitives/inputs";

export interface ProductGalleryImageInput extends Partial<ProductImage> {
  url?: string;
  label?: string;
  key?: string;
}

export type ProductGalleryImageSource = Readonly<Record<string, string>> | readonly ProductGalleryImageInput[];
export type ProductGalleryDisplayMode = "details" | "thumbnail" | "carousel" | "grid";

export interface ProductGalleryVariantSource {
  id: string | number;
  label: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  sku?: string;
  upc?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  condition?: string;
  availableStock?: number;
  pickupLocations?: any[];
  weightKgs?: number;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  model?: string;
  countryOfManufacture?: string;
  certificate?: string;
  previewUrl?: string;
  image?: string;
  images?: ProductGalleryImageSource;
  fallbackLabel?: string;
  [key: string]: any;
}

export interface ProductImageGalleryProps {
  images?: ProductGalleryImageSource;
  /** Variant galleries appear as tabs in the shared modal. */
  imageVariants?: readonly ProductGalleryVariantSource[];
  /** Opens the modal on this variant; defaults to the first variant. */
  initialVariantId?: string | number;
  /** Modal presentation style: "tabs" for horizontal tabs, "picker" for searchable dropdowns, or "auto" */
  variantModalType?: "tabs" | "picker" | "auto";
  productId?: number;
  variantId?: number;
  variantLabel?: string;
  title?: string;
  displayMode?: ProductGalleryDisplayMode;
  size?: number;
  fallbackLabel?: string;
  /** Whether to show image names/labels in the modal. Defaults to true. */
  showImageLabels?: boolean;
  /** Render a read-only thumbnail for use inside another interactive control. */
  interactive?: boolean;
  className?: string;
  testId?: string;
}

interface GalleryImage {
  key: string;
  label: string;
  url: string;
}

const IMAGE_ORDER = [
  "main",
  "top",
  "bottom",
  "front",
  "back",
  "right",
  "left",
  "details",
  "defect",
  "additional1",
  "additional2",
  "additional3",
] as const;

const formatImageLabel = (key: string): string => {
  const additionalMatch = key.match(/^additional(?:Image)?(\d+)$/i);
  if (additionalMatch) return `Additional ${additionalMatch[1]}`;
  const imageType = key.replace(/image$/i, "").replace(/[-_]/g, " ");
  return imageType.charAt(0).toUpperCase() + imageType.slice(1);
};

const toGalleryId = (value: string): string =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";

const imageKeyFromLabel = (value: string): string | undefined => {
  const normalized = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  return IMAGE_ORDER.find((key) => normalized.includes(key.toLowerCase()));
};

const getGalleryImages = (images?: ProductGalleryImageSource): GalleryImage[] => {
  if (!images) return [];

  if (Array.isArray(images)) {
    return images.flatMap((image, index): GalleryImage[] => {
      const url = image.src?.trim() || image.url?.trim();
      if (!url) return [];
      const providedLabel = image.alt?.trim() || image.label?.trim();
      const key = image.key?.trim() || imageKeyFromLabel(providedLabel ?? "") || (index === 0 ? "main" : `additional${index}`);
      return [{ key: `${key}-${index}`, label: providedLabel || formatImageLabel(key), url }];
    });
  }

  const orderedKeys = [
    ...IMAGE_ORDER.filter((key) => key in images),
    ...Object.keys(images).filter((key) => !(IMAGE_ORDER as readonly string[]).includes(key)),
  ];
  const imageRecord = images as Readonly<Record<string, string>>;

  return orderedKeys.flatMap((key): GalleryImage[] => {
    const url = imageRecord[key]?.trim();
    return url ? [{ key, label: formatImageLabel(key), url }] : [];
  });
};

const getArrow = (direction: "previous" | "next"): JSX.Element => (
  <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" focusable="false">
    <path
      d={direction === "previous" ? "M15 18 9 12l6-6" : "m9 18 6-6-6-6"}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    />
  </svg>
);

export const ProductImageGallery = ({
  images,
  imageVariants,
  initialVariantId,
  variantModalType = "auto",
  productId,
  variantId,
  variantLabel,
  title,
  displayMode = "thumbnail",
  size,
  fallbackLabel = "P",
  showImageLabels = true,
  interactive = true,
  className = "",
  testId,
}: Readonly<ProductImageGalleryProps>): JSX.Element => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalIndex, setModalIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [activeVariantId, setActiveVariantId] = useState(() => {
    const requestedId = initialVariantId ?? variantId;
    return requestedId == null ? undefined : String(requestedId);
  });

  useEffect(() => {
    const requestedId = initialVariantId ?? variantId;
    if (requestedId != null) {
      setActiveVariantId(String(requestedId));
    }
  }, [initialVariantId, variantId]);

  const fallbackImages = useMemo(() => getGalleryImages(images), [images]);
  const galleryVariants = useMemo(() => (imageVariants ?? []).map((variant) => {
    const variantImages = getGalleryImages(variant.images);
    const previewUrl = variant.previewUrl || variant.image || variantImages[0]?.url || fallbackImages[0]?.url;
    return {
      ...variant,
      id: String(variant.id),
      previewUrl,
      images: variantImages,
    };
  }), [imageVariants, fallbackImages]);

  // If variants are provided, use them. Otherwise, synthesize a default tab from fallback images
  // so the tabbed modal stage and thumbnails render even when no multi-variant source is supplied.
  const modalTabs = useMemo(() => {
    if (galleryVariants.length > 0) {
      return galleryVariants;
    }
    if (fallbackImages.length > 0) {
      return [
        {
          id: "default",
          label: variantLabel || title || "Product photos",
          sizeLabel: variantLabel,
          title: title,
          previewUrl: fallbackImages[0]?.url,
          images: fallbackImages,
        },
      ];
    }
    return [];
  }, [galleryVariants, fallbackImages, variantLabel, title]);

  const activeVariant = modalTabs.find((variant) => variant.id === activeVariantId) ?? modalTabs[0];
  const galleryImages = activeVariant?.images.length ? activeVariant.images : fallbackImages;
  const selectedIndex = galleryImages.length ? activeIndex % galleryImages.length : 0;
  const selectedImage = galleryImages[selectedIndex];
  const currentModalIndex = galleryImages.length ? modalIndex % galleryImages.length : 0;
  const productLabel = title || variantLabel || "Product";
  const galleryId = toGalleryId(testId ?? [productId, variantId ?? variantLabel ?? title].filter(Boolean).join("-"));
  const galleryStyle = size ? ({ "--ops-product-gallery-size": `${size}px` } as CSSProperties) : undefined;

  const openGallery = (index = selectedIndex): void => {
    if (galleryImages.length === 0 && modalTabs.length === 0) return;
    setModalIndex(index);
    setModalOpen(true);
  };

  const moveActiveImage = (direction: -1 | 1): void => {
    if (galleryImages.length < 2) return;
    setActiveIndex((current) => (current + direction + galleryImages.length) % galleryImages.length);
  };

  const selectVariant = (id: string): void => {
    setActiveVariantId(id);
    setActiveIndex(0);
    setModalIndex(0);
  };

  if (galleryImages.length === 0) {
    if (displayMode === "details") {
      return <AppBox className="product-details-gallery__empty">No variant images provided</AppBox>;
    }
    return (
      <AppBox
        className={`ops-product-image-gallery ops-product-image-gallery--${displayMode} ops-product-image-gallery--empty ${className}`.trim()}
        style={galleryStyle}
        role="img"
        aria-label={`${productLabel} image unavailable`}
      >
        <AppAvatar className="ops-product-image-gallery__fallback">{fallbackLabel}</AppAvatar>
      </AppBox>
    );
  }

  if (!interactive) {
    return (
      <AppBox
        className={`ops-product-image-gallery ops-product-image-gallery--thumbnail ${className}`.trim()}
        style={galleryStyle}
        data-test-id={`${galleryId}-thumbnail`}
      >
        <img
          className="ops-product-image-gallery__static-thumbnail"
          src={selectedImage.url}
          alt={`${productLabel} ${selectedImage.label}`}
          loading="lazy"
        />
      </AppBox>
    );
  }

  const isPickerModal =
    variantModalType === "picker" ||
    (variantModalType !== "tabs" &&
      imageVariants &&
      imageVariants.length > 0 &&
      (imageVariants.length > 6 || imageVariants.some((v) => v.packageType || (v.packageQuantity && v.packageQuantity > 1))));

  const modal = isPickerModal && imageVariants && imageVariants.length > 0 ? (
    <OpsProductVariantModal
      open={modalOpen}
      onClose={() => setModalOpen(false)}
      maxWidth="lg"
      fullWidth
      dataTestId={`product-view-image-gallery-${galleryId}`}
      title={title ?? "Product photos"}
      closeButtonLabel={`Close ${productLabel} image gallery`}
      variants={imageVariants}
      selectedVariantId={activeVariant?.id}
      onVariantChange={(variant) => selectVariant(String(variant.id))}
      productLabel={productLabel}
    />
  ) : (
    <OpsModalWithTabs
      open={modalOpen}
      onClose={() => setModalOpen(false)}
      maxWidth="lg"
      fullWidth
      dataTestId={`product-view-image-gallery-${galleryId}`}
      title={title ?? "Product photos"}
      closeButtonLabel={`Close ${productLabel} image gallery`}
      tabs={modalTabs}
      activeTabId={activeVariant?.id}
      onTabChange={(id) => selectVariant(String(id))}
      activeImageIndex={currentModalIndex}
      onImageIndexChange={(index) => setModalIndex(index)}
      productLabel={productLabel}
      showImageLabels={showImageLabels}
    />
  );

  if (displayMode !== "details") {
    const isCarousel = displayMode === "carousel";
    return (
      <>
        <AppBox
          className={`ops-product-image-gallery ops-product-image-gallery--${displayMode} ${className}`.trim()}
          style={galleryStyle}
          role="group"
          aria-label={`${productLabel} product images`}
          data-test-id={`${galleryId}-thumbnail`}
        >
          <OpsPressable
            type="button"
            className="ops-product-image-gallery__trigger"
            aria-label={`Open ${productLabel} image gallery`}
            aria-haspopup="dialog"
            data-test-id={`${galleryId}-open`}
            onClick={(event) => {
              event.stopPropagation();
              openGallery();
            }}
          >
            <img src={selectedImage.url} alt={`${productLabel} ${selectedImage.label}`} />
            {galleryImages.length > 1 && !isCarousel && (
              <OpsText kind="inherit" component="span" className="ops-product-image-gallery__counter" aria-hidden="true">
                {selectedIndex + 1}/{galleryImages.length}
              </OpsText>
            )}
          </OpsPressable>

          {galleryImages.length > 1 && (
            <>
              <OpsPressable
                type="button"
                className="ops-product-image-gallery__thumb-nav ops-product-image-gallery__thumb-nav--previous"
                aria-label="Previous product image"
                onClick={(event) => { event.stopPropagation(); moveActiveImage(-1); }}
              >
                {getArrow("previous")}
              </OpsPressable>
              <OpsPressable
                type="button"
                className="ops-product-image-gallery__thumb-nav ops-product-image-gallery__thumb-nav--next"
                aria-label="Next product image"
                onClick={(event) => { event.stopPropagation(); moveActiveImage(1); }}
              >
                {getArrow("next")}
              </OpsPressable>
              {isCarousel ? (
                <AppBox className="product-details-gallery__inline-thumbnails" role="group" aria-label="Product image thumbnails">
                  {galleryImages.map((image, index) => (
                    <OpsPressable
                      key={image.key}
                      type="button"
                      className={`product-details-gallery__inline-thumbnail ${index === selectedIndex ? "product-details-gallery__inline-thumbnail--selected" : ""}`}
                      aria-label={`Show ${image.label} image`}
                      aria-pressed={index === selectedIndex}
                      onClick={(event) => { event.stopPropagation(); setActiveIndex(index); }}
                    >
                      <img src={image.url} alt="" />
                    </OpsPressable>
                  ))}
                </AppBox>
              ) : (
                <AppBox className="ops-product-image-gallery__dots" role="group" aria-label="Choose product image">
                  {galleryImages.map((image, index) => (
                    <OpsPressable
                      key={image.key}
                      type="button"
                      className={`ops-product-image-gallery__dot${index === selectedIndex ? " is-active" : ""}`}
                      aria-label={`Show ${image.label} image`}
                      aria-current={index === selectedIndex}
                      onClick={(event) => { event.stopPropagation(); setActiveIndex(index); }}
                    />
                  ))}
                </AppBox>
              )}
            </>
          )}
        </AppBox>
        {modal}
      </>
    );
  }

  return (
    <>
      <AppBox
        className={`product-details-gallery ${className}`.trim()}
        data-test-id={`product-view-image-gallery-${galleryId}`}
      >
        <AppBox className="product-details-gallery__header">
          <AppBox className="product-details-gallery__heading">
            <AppBox className="product-details-gallery__title">Product photos</AppBox>
            <AppChip label={`${galleryImages.length} images`} size="small" />
          </AppBox>
          <AppButton
            variant="outlined"
            size="small"
            data-test-id={`product-view-open-gallery-${galleryId}`}
            onClick={() => openGallery()}
          >
            Open gallery
          </AppButton>
        </AppBox>

        <AppBox className="product-details-gallery__content">
          <AppBox
            component="button"
            type="button"
            className="product-details-gallery__featured"
            data-test-id={`product-view-featured-image-${galleryId}`}
            aria-label={`Open ${selectedImage.label} image in gallery`}
            onClick={() => openGallery()}
          >
            <AppAvatar
              variant="square"
              src={selectedImage.url}
              alt={`${productLabel} ${selectedImage.label}`}
              className="product-details-gallery__featured-image"
            >
              {selectedImage.label.slice(0, 1)}
            </AppAvatar>
            <AppBox className="product-details-gallery__caption">
              <OpsText kind="inherit" component="span">{selectedImage.label}</OpsText>
              <OpsText kind="inherit" component="span">View full gallery</OpsText>
            </AppBox>
          </AppBox>

          <AppBox className="product-details-gallery__thumbnails" role="group" aria-label="Product image thumbnails">
            {galleryImages.map((image, index) => (
              <AppBox
                key={image.key}
                component="button"
                type="button"
                className={`product-details-gallery__thumbnail ${index === selectedIndex ? "product-details-gallery__thumbnail--selected" : ""}`}
                data-test-id={`product-view-image-${galleryId}-${image.key}`}
                aria-label={`Show ${image.label} image`}
                aria-pressed={index === selectedIndex}
                onClick={() => setActiveIndex(index)}
              >
                <AppAvatar
                  variant="square"
                  src={image.url}
                  alt=""
                  className="product-details-gallery__thumbnail-image"
                >
                  {image.label.slice(0, 1)}
                </AppAvatar>
                <OpsText kind="inherit" component="span" className="product-details-gallery__thumbnail-label">{image.label}</OpsText>
              </AppBox>
            ))}
          </AppBox>
        </AppBox>
      </AppBox>
      {modal}
    </>
  );
};

export default ProductImageGallery;
