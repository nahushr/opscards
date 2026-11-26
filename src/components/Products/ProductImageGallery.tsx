import { OpsText } from "../Primitives/typography";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { ProductImage } from "../../types";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { OpsProductVariantModal } from "../Dialog/OpsProductVariantModal";
import type { OpsProductVariantModalLabels } from "../Dialog/OpsProductVariantModal";
import { AppAvatar, AppBox, AppChip } from "../Primitives";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsPressable } from "../Primitives/inputs";

export interface ProductGalleryImageInput extends Partial<ProductImage> {
  url?: string;
  label?: string;
  key?: string;
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];
export type ProductGalleryDisplayMode = "details" | "thumbnail" | "carousel" | "grid";

export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  galleryTitle: string;
  productFallbackLabel: string;
  productFallbackInitial: string;
  noImagesMessage: string;
  imageUnavailableTemplate: string;
  productImagesAriaTemplate: string;
  openGalleryAriaTemplate: string;
  closeGalleryAriaTemplate: string;
  previousImageAriaLabel: string;
  nextImageAriaLabel: string;
  thumbnailsAriaLabel: string;
  chooseImageAriaLabel: string;
  showImageAriaTemplate: string;
  imageAltTemplate: string;
  imageCountTemplate: string;
  imageCollectionCountTemplate: string;
  openGalleryLabel: string;
  openImageAriaTemplate: string;
  viewFullGalleryLabel: string;
  additionalImageTemplate: string;
  imageTypeLabels: Readonly<Record<string, string>>;
  /** Optional keyboard hint shown by compact grid image carousels. */
  keyboardNavigationHint?: string;
  /** Optional subtitle template for a selected variant's image gallery. */
  variantGalleryTitleTemplate?: string;
  /** Optional visible heading for the variant photo picker. */
  variantPhotoPickerLabel?: string;
}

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
  /** All visible copy, fallback labels, and accessible names used by the gallery. */
  labels: ProductImageGalleryLabels;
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
  /** Show the separate gallery button in details mode. */
  showOpenGalleryButton?: boolean;
  /** Allow the featured details image to open its gallery modal. Defaults to true. */
  allowGalleryModal?: boolean;
  /** Show the featured-image caption hint for opening the gallery. Defaults to true. */
  showViewFullGalleryLabel?: boolean;
  /** Render a read-only thumbnail for use inside another interactive control. */
  interactive?: boolean;
  /** Called when an image thumbnail or dot is clicked. */
  onImageClick?: (image: { key: string; label: string; url: string; index: number }) => void;
  /** Called when the gallery modal opens. */
  onGalleryOpen?: (variantId?: string | number) => void;
  /** Called when the gallery modal closes. */
  onGalleryClose?: () => void;
  /** Called when the user switches variants inside the gallery modal. */
  onVariantTabChange?: (variant: ProductGalleryVariantSource) => void;
  onCustomConsoleLog?: (event: string, payload: unknown) => void;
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

const formatImageLabel = (key: string, labels: ProductImageGalleryLabels): string => {
  const additionalMatch = key.match(/^additional(?:Image)?(\d+)$/i);
  if (additionalMatch) {
    return labels.additionalImageTemplate.replace("{index}", additionalMatch[1]);
  }
  return labels.imageTypeLabels[key] ?? key;
};

const toGalleryId = (value: string): string =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";

const imageKeyFromLabel = (value: string): string | undefined => {
  const normalized = value.toLowerCase().replace(/[^a-z0-9]/g, "");
  return IMAGE_ORDER.find((key) => normalized.includes(key.toLowerCase()));
};

const getGalleryImages = (images: ProductGalleryImageSource | undefined, labels: ProductImageGalleryLabels): GalleryImage[] => {
  if (!images) return [];

  if (Array.isArray(images)) {
    return images.flatMap((rawImage, index): GalleryImage[] => {
      if (typeof rawImage === "string") {
        const url = rawImage.trim();
        if (!url) return [];
        const key = index === 0 ? "main" : `additional${index}`;
        return [{ key: `${key}-${index}`, label: formatImageLabel(key, labels), url }];
      }
      const image = rawImage as ProductGalleryImageInput;
      const url = image.src?.trim() || image.url?.trim();
      if (!url) return [];
      const providedLabel = image.alt?.trim() || image.label?.trim();
      const key = image.key?.trim() || imageKeyFromLabel(providedLabel ?? "") || (index === 0 ? "main" : `additional${index}`);
      return [{ key: `${key}-${index}`, label: providedLabel || formatImageLabel(key, labels), url }];
    });
  }

  const orderedKeys = [
    ...IMAGE_ORDER.filter((key) => key in images),
    ...Object.keys(images).filter((key) => !(IMAGE_ORDER as readonly string[]).includes(key)),
  ];
  const imageRecord = images as Readonly<Record<string, string>>;

  return orderedKeys.flatMap((key): GalleryImage[] => {
    const url = imageRecord[key]?.trim();
    return url ? [{ key, label: formatImageLabel(key, labels), url }] : [];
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
  labels,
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
  fallbackLabel,
  showImageLabels = true,
  showOpenGalleryButton = true,
  allowGalleryModal = true,
  showViewFullGalleryLabel = true,
  interactive = true,
  onImageClick,
  onGalleryOpen,
  onGalleryClose,
  onVariantTabChange,
  onCustomConsoleLog,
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

  const fallbackImages = useMemo(() => getGalleryImages(images, labels), [images, labels]);
  const galleryVariants = useMemo(() => (imageVariants ?? []).map((variant) => {
    const variantImages = getGalleryImages(variant.images, labels);
    const previewUrl = variant.previewUrl || variant.image || variantImages[0]?.url || fallbackImages[0]?.url;
    return {
      ...variant,
      id: String(variant.id),
      previewUrl,
      images: variantImages,
    };
  }), [imageVariants, fallbackImages, labels]);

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
          label: variantLabel || title || labels.galleryTitle,
          sizeLabel: variantLabel,
          title: title,
          previewUrl: fallbackImages[0]?.url,
          images: fallbackImages,
        },
      ];
    }
    return [];
  }, [galleryVariants, fallbackImages, variantLabel, title, labels.galleryTitle]);

  const activeVariant = modalTabs.find((variant) => variant.id === activeVariantId) ?? modalTabs[0];
  const galleryImages = activeVariant?.images.length ? activeVariant.images : fallbackImages;
  const selectedIndex = galleryImages.length ? activeIndex % galleryImages.length : 0;
  const selectedImage = galleryImages[selectedIndex];
  const currentModalIndex = galleryImages.length ? modalIndex % galleryImages.length : 0;
  const productLabel = title || variantLabel || labels.productFallbackLabel;
  const galleryId = toGalleryId(testId ?? [productId, variantId ?? variantLabel ?? title].filter(Boolean).join("-"));
  const galleryStyle = size ? ({ "--ops-product-gallery-size": `${size}px` } as CSSProperties) : undefined;

  const emitLog = (event: string, payload: unknown): void => {
    onCustomConsoleLog?.(event, payload);
  };

  const selectImageIndex = (index: number): void => {
    setActiveIndex(index);
    const img = galleryImages[index];
    if (img) {
      const payload = { ...img, index };
      onImageClick?.(payload);
      emitLog("imageClick", payload);
    }
  };

  const openGallery = (index = selectedIndex): void => {
    if (galleryImages.length === 0 && modalTabs.length === 0) return;
    setModalIndex(index);
    setModalOpen(true);
    onGalleryOpen?.(activeVariant?.id);
    emitLog("galleryOpen", { variantId: activeVariant?.id, index });
  };

  const closeGallery = (): void => {
    setModalOpen(false);
    onGalleryClose?.();
    emitLog("galleryClose", { variantId: activeVariant?.id });
  };

  const moveActiveImage = (direction: -1 | 1): void => {
    if (galleryImages.length < 2) return;
    const next = (selectedIndex + direction + galleryImages.length) % galleryImages.length;
    selectImageIndex(next);
  };

  const selectVariant = (id: string): void => {
    setActiveVariantId(id);
    setActiveIndex(0);
    setModalIndex(0);
    const matched = (imageVariants ?? []).find((v) => String(v.id) === id);
    if (matched) {
      onVariantTabChange?.(matched);
      emitLog("variantChange", { variantId: matched.id, label: matched.label });
    }
  };

  if (galleryImages.length === 0) {
    if (displayMode === "details") {
      return <AppBox className="product-details-gallery__empty">{labels.noImagesMessage}</AppBox>;
    }
    return (
      <AppBox
        className={`ops-product-image-gallery ops-product-image-gallery--${displayMode} ops-product-image-gallery--empty ${className}`.trim()}
        style={galleryStyle}
        role="img"
        aria-label={labels.imageUnavailableTemplate.replace("{productLabel}", productLabel)}
      >
        <AppAvatar className="ops-product-image-gallery__fallback">{fallbackLabel ?? labels.productFallbackInitial}</AppAvatar>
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
          alt={labels.imageAltTemplate.replace("{productLabel}", productLabel).replace("{imageLabel}", selectedImage.label)}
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
      labels={labels}
      open={modalOpen}
      onClose={closeGallery}
      maxWidth="lg"
      fullWidth
      dataTestId={`product-view-image-gallery-${galleryId}`}
      title={title ?? labels.galleryTitle}
      closeButtonLabel={labels.closeGalleryAriaTemplate.replace("{productLabel}", productLabel)}
      variants={imageVariants}
      selectedVariantId={activeVariant?.id}
      onVariantChange={(variant) => selectVariant(String(variant.id))}
      productLabel={productLabel}
    />
  ) : (
    <OpsModalWithTabs
      open={modalOpen}
      onClose={closeGallery}
      maxWidth="lg"
      fullWidth
      dataTestId={`product-view-image-gallery-${galleryId}`}
      title={title ?? labels.galleryTitle}
      closeButtonLabel={labels.closeGalleryAriaTemplate.replace("{productLabel}", productLabel)}
      labels={labels}
      tabs={modalTabs}
      activeTabId={activeVariant?.id}
      onTabChange={(id) => selectVariant(String(id))}
      activeImageIndex={currentModalIndex}
      onImageIndexChange={(index) => {
        setModalIndex(index);
        const img = galleryImages[index];
        if (img) {
          onImageClick?.({ ...img, index });
          emitLog("modalImageClick", { ...img, index });
        }
      }}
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
          aria-label={labels.productImagesAriaTemplate.replace("{productLabel}", productLabel)}
          data-test-id={`${galleryId}-thumbnail`}
        >
          <OpsPressable
            type="button"
            className="ops-product-image-gallery__trigger"
            aria-label={labels.openGalleryAriaTemplate.replace("{productLabel}", productLabel)}
            aria-haspopup="dialog"
            data-test-id={`${galleryId}-open`}
            onClick={(event) => {
              event.stopPropagation();
              openGallery();
            }}
          >
            <img src={selectedImage.url} alt={labels.imageAltTemplate.replace("{productLabel}", productLabel).replace("{imageLabel}", selectedImage.label)} />
            {galleryImages.length > 0 && !isCarousel && (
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
                aria-label={labels.previousImageAriaLabel}
                onClick={(event) => { event.stopPropagation(); moveActiveImage(-1); }}
              >
                {getArrow("previous")}
              </OpsPressable>
              <OpsPressable
                type="button"
                className="ops-product-image-gallery__thumb-nav ops-product-image-gallery__thumb-nav--next"
                aria-label={labels.nextImageAriaLabel}
                onClick={(event) => { event.stopPropagation(); moveActiveImage(1); }}
              >
                {getArrow("next")}
              </OpsPressable>
              {isCarousel ? (
                <AppBox className="product-details-gallery__inline-thumbnails" role="group" aria-label={labels.thumbnailsAriaLabel}>
                  {galleryImages.map((image, index) => (
                    <OpsPressable
                      key={image.key}
                      type="button"
                      className={`product-details-gallery__inline-thumbnail ${index === selectedIndex ? "product-details-gallery__inline-thumbnail--selected" : ""}`}
                      aria-label={labels.showImageAriaTemplate.replace("{imageLabel}", image.label)}
                      aria-pressed={index === selectedIndex}
                      onClick={(event) => { event.stopPropagation(); selectImageIndex(index); }}
                    >
                      <img src={image.url} alt="" />
                    </OpsPressable>
                  ))}
                </AppBox>
              ) : (
                <AppBox className="ops-product-image-gallery__dots" role="group" aria-label={labels.chooseImageAriaLabel}>
                  {galleryImages.map((image, index) => (
                    <OpsPressable
                      key={image.key}
                      type="button"
                      className={`ops-product-image-gallery__dot${index === selectedIndex ? " is-active" : ""}`}
                      aria-label={labels.showImageAriaTemplate.replace("{imageLabel}", image.label)}
                      aria-current={index === selectedIndex}
                      onClick={(event) => { event.stopPropagation(); selectImageIndex(index); }}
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
            <AppBox className="product-details-gallery__title">{labels.galleryTitle}</AppBox>
            <AppChip label={labels.imageCollectionCountTemplate.replace("{count}", String(galleryImages.length))} size="small" />
          </AppBox>
          {showOpenGalleryButton && allowGalleryModal && <AppButton
            variant="outlined"
            size="small"
            data-test-id={`product-view-open-gallery-${galleryId}`}
            onClick={() => openGallery()}
          >
            {labels.openGalleryLabel}
          </AppButton>}
        </AppBox>

        <AppBox className="product-details-gallery__content">
          {allowGalleryModal ? <OpsPressable
            type="button"
            className="product-details-gallery__featured"
            data-test-id={`product-view-featured-image-${galleryId}`}
            aria-label={labels.openImageAriaTemplate.replace("{imageLabel}", selectedImage.label)}
            onClick={() => openGallery()}
          >
            <AppAvatar
              variant="square"
              src={selectedImage.url}
              alt={labels.imageAltTemplate.replace("{productLabel}", productLabel).replace("{imageLabel}", selectedImage.label)}
              className="product-details-gallery__featured-image"
            >
              {selectedImage.label.slice(0, 1)}
            </AppAvatar>
            <AppBox className="product-details-gallery__caption">
              <OpsText kind="inherit" component="span">{selectedImage.label}</OpsText>
              {showViewFullGalleryLabel && <OpsText kind="inherit" component="span">{labels.viewFullGalleryLabel}</OpsText>}
            </AppBox>
          </OpsPressable> : <AppBox
            className="product-details-gallery__featured"
            data-test-id={`product-view-featured-image-${galleryId}`}
            role="img"
            aria-label={labels.imageAltTemplate.replace("{productLabel}", productLabel).replace("{imageLabel}", selectedImage.label)}
          >
            <AppAvatar
              variant="square"
              src={selectedImage.url}
              alt={labels.imageAltTemplate.replace("{productLabel}", productLabel).replace("{imageLabel}", selectedImage.label)}
              className="product-details-gallery__featured-image"
            >
              {selectedImage.label.slice(0, 1)}
            </AppAvatar>
            <AppBox className="product-details-gallery__caption">
              <OpsText kind="inherit" component="span">{selectedImage.label}</OpsText>
            </AppBox>
          </AppBox>}

          <AppBox className="product-details-gallery__thumbnails" role="group" aria-label={labels.thumbnailsAriaLabel}>
            {galleryImages.map((image, index) => (
              <OpsPressable
                key={image.key}
                type="button"
                className={`product-details-gallery__thumbnail ${index === selectedIndex ? "product-details-gallery__thumbnail--selected" : ""}`}
                data-test-id={`product-view-image-${galleryId}-${image.key}`}
                aria-label={labels.showImageAriaTemplate.replace("{imageLabel}", image.label)}
                aria-pressed={index === selectedIndex}
                onClick={() => selectImageIndex(index)}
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
              </OpsPressable>
            ))}
          </AppBox>
        </AppBox>
      </AppBox>
        {allowGalleryModal && modal}
    </>
  );
};

export default ProductImageGallery;
