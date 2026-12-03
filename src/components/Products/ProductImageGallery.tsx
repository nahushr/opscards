import { OpsText } from "../Primitives/typography";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { OpsProductVariantModal } from "../Dialog/OpsProductVariantModal";
import { AppAvatar, AppBox, AppChip } from "../Primitives";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsPressable } from "../Primitives/inputs";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";

export type {
  ProductGalleryImageInput,
  ProductGalleryImageSource,
  ProductGalleryDisplayMode,
  ProductImageGalleryLabels,
  ProductGalleryVariantSource,
} from "./productTypes";
import type {
  ProductGalleryImageInput,
  ProductGalleryImageSource,
  ProductGalleryDisplayMode,
  ProductImageGalleryLabels,
  ProductGalleryVariantSource,
} from "./productTypes";

import type { OpsBaseComponentProps, OpsImageClickPayload } from "../../models";

export interface ProductImageGalleryProps extends OpsBaseComponentProps {
  /** All visible copy, fallback labels, and accessible names used by the gallery. */
  labels?: ProductImageGalleryLabels;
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
  /** Whether to show the `1/N` counter badge on thumbnail mode. Defaults to true. */
  showImageCounter?: boolean;
  /** Show the separate gallery button in details mode. */
  showOpenGalleryButton?: boolean;
  /** Allow the featured details image to open its gallery modal. Defaults to true. */
  allowGalleryModal?: boolean;
  /** Show the featured-image caption hint for opening the gallery. Defaults to true. */
  showViewFullGalleryLabel?: boolean;
  /** Render a read-only thumbnail for use inside another interactive control. */
  interactive?: boolean;
  /** Called when an image thumbnail or dot is clicked. */
  onImageClick?: (image: OpsImageClickPayload) => void;
  /** Called when the gallery modal opens. */
  onGalleryOpen?: (variantId?: string | number) => void;
  /** Called when the gallery modal closes. */
  onGalleryClose?: () => void;
  /** Called when the user switches variants inside the gallery modal. */
  onVariantTabChange?: (variant: ProductGalleryVariantSource) => void;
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
      const providedLabel = image.alt?.trim() || image.label?.trim() || image.name?.trim();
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
  labels = DEFAULT_IMAGE_GALLERY_LABELS,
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
  showImageCounter = true,
  showOpenGalleryButton = true,
  allowGalleryModal = true,
  showViewFullGalleryLabel = true,
  interactive = true,
  onImageClick,
  onGalleryOpen,
  onGalleryClose,
  onVariantTabChange,
  className = "",
  style,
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
  const galleryStyle: CSSProperties | undefined = useMemo(() => {
    const base: CSSProperties = {
      ...(size ? ({ "--ops-product-gallery-size": `${size}px` } as CSSProperties) : {}),
      ...style,
    };
    return Object.keys(base).length > 0 ? base : undefined;
  }, [size, style]);

  const emitLog = (_event: string, _payload: unknown): void => {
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
      return <AppBox className="product-details-gallery__empty" style={galleryStyle} data-test-id={`${galleryId}-empty`} data-testid={`${galleryId}-empty`}>{labels.noImagesMessage}</AppBox>;
    }
    return (
      <AppBox
        className={`ops-product-image-gallery ops-product-image-gallery--${displayMode} ops-product-image-gallery--empty ${className}`.trim()}
        style={galleryStyle}
        role="img"
        aria-label={labels.imageUnavailableTemplate.replace("{productLabel}", productLabel)}
        data-test-id={`${galleryId}-empty`}
        data-testid={`${galleryId}-empty`}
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
        data-test-id={`${galleryId}-thumbnail`} data-testid={`${galleryId}-thumbnail`}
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
    variantModalType !== "tabs" &&
    Boolean(imageVariants && imageVariants.length > 0);

  const modalVariants = useMemo(
    () =>
      (imageVariants ?? []).map((v) => ({
        id: v.id,
        productId: v.productId ?? productId,
        sku: v.sku,
        upc: v.upc,
        sizeLabel: v.sizeLabel,
        colorLabel: v.colorLabel,
        color: v.color,
        colorHex: v.colorHex ?? v.color,
        packageType: v.packageType,
        packageQuantity: v.packageQuantity,
        packageUnit: v.packageUnit,
        images: v.images,
        previewUrl: v.previewUrl,
      })),
    [imageVariants, productId],
  );

  const modal = isPickerModal ? (
    <OpsProductVariantModal
      labels={labels}
      open={modalOpen}
      onClose={closeGallery}
      maxWidth="lg"
      fullWidth
      dataTestId={`product-view-image-gallery-${galleryId}`}
      productId={productId}
      title={title ?? labels.galleryTitle}
      closeButtonLabel={labels.closeGalleryAriaTemplate.replace("{productLabel}", productLabel)}
      variants={modalVariants}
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
          data-test-id={`${galleryId}-thumbnail`} data-testid={`${galleryId}-thumbnail`}
        >
          <OpsPressable
            type="button"
            className="ops-product-image-gallery__trigger"
            aria-label={labels.openGalleryAriaTemplate.replace("{productLabel}", productLabel)}
            aria-haspopup="dialog"
            data-test-id={`${galleryId}-open`} data-testid={`${galleryId}-open`}
            onClick={(event) => {
              event.stopPropagation();
              openGallery();
            }}
          >
            <img src={selectedImage.url} alt={labels.imageAltTemplate.replace("{productLabel}", productLabel).replace("{imageLabel}", selectedImage.label)} />
            {showImageCounter && galleryImages.length > 0 && !isCarousel && (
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
        data-test-id={`product-view-image-gallery-${galleryId}`} data-testid={`product-view-image-gallery-${galleryId}`}
      >
        <AppBox
          className="product-details-gallery__header"
          data-test-id={`product-view-image-gallery-header-${galleryId}`}
          data-testid={`product-view-image-gallery-header-${galleryId}`}
        >
          <AppBox className="product-details-gallery__heading">
            <AppBox
              className="product-details-gallery__title"
              data-test-id={`product-view-image-gallery-title-${galleryId}`}
              data-testid={`product-view-image-gallery-title-${galleryId}`}
            >
              {labels.galleryTitle}
            </AppBox>
            <AppChip
              label={labels.imageCollectionCountTemplate.replace("{count}", String(galleryImages.length))}
              size="small"
              data-test-id={`product-view-image-gallery-count-${galleryId}`}
              data-testid={`product-view-image-gallery-count-${galleryId}`}
            />
          </AppBox>
          {showOpenGalleryButton && allowGalleryModal && <AppButton
            variant="outlined"
            size="small"
            data-test-id={`product-view-open-gallery-${galleryId}`} data-testid={`product-view-open-gallery-${galleryId}`}
            onClick={() => openGallery()}
          >
            {labels.openGalleryLabel}
          </AppButton>}
        </AppBox>

        <AppBox
          className="product-details-gallery__content"
          data-test-id={`product-view-image-gallery-content-${galleryId}`}
          data-testid={`product-view-image-gallery-content-${galleryId}`}
        >
          {allowGalleryModal ? <OpsPressable
            type="button"
            className="product-details-gallery__featured"
            data-test-id={`product-view-featured-image-${galleryId}`} data-testid={`product-view-featured-image-${galleryId}`}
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
            data-test-id={`product-view-featured-image-${galleryId}`} data-testid={`product-view-featured-image-${galleryId}`}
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
            <AppBox
              className="product-details-gallery__caption"
              data-test-id={`product-view-featured-caption-${galleryId}`}
              data-testid={`product-view-featured-caption-${galleryId}`}
            >
              <OpsText kind="inherit" component="span">{selectedImage.label}</OpsText>
            </AppBox>
          </AppBox>}

          <AppBox
            className="product-details-gallery__thumbnails"
            role="group"
            aria-label={labels.thumbnailsAriaLabel}
            data-test-id={`product-view-thumbnails-${galleryId}`}
            data-testid={`product-view-thumbnails-${galleryId}`}
          >
            {galleryImages.map((image, index) => (
              <OpsPressable
                key={image.key}
                type="button"
                className={`product-details-gallery__thumbnail ${index === selectedIndex ? "product-details-gallery__thumbnail--selected" : ""}`}
                data-test-id={`product-view-image-${galleryId}-${image.key}`} data-testid={`product-view-image-${galleryId}-${image.key}`}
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
                <OpsText
                  kind="inherit"
                  component="span"
                  className="product-details-gallery__thumbnail-label"
                  data-test-id={`product-view-image-label-${galleryId}-${image.key}`}
                  data-testid={`product-view-image-label-${galleryId}-${image.key}`}
                >
                  {image.label}
                </OpsText>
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
