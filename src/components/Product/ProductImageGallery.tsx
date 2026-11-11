import { OpsText } from "../Primitives/typography";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { ProductImage } from "../../types";
import { OpsModal } from "../Dialog/OpsModal";
import { AppAvatar, AppBox, AppChip } from "../Primitives";
import { AppButton } from "@simplishelf/polyform/mui";
import { OpsPressable } from "../Primitives/inputs";

export interface ProductGalleryImageInput extends Partial<ProductImage> {
  url?: string;
  label?: string;
  key?: string;
}

export type ProductGalleryImageSource = Record<string, string> | ProductGalleryImageInput[];
export type ProductGalleryDisplayMode = "details" | "thumbnail" | "carousel" | "grid";

export interface ProductImageGalleryProps {
  images?: ProductGalleryImageSource;
  productId?: number;
  variantId?: number;
  variantLabel?: string;
  title?: string;
  displayMode?: ProductGalleryDisplayMode;
  size?: number;
  fallbackLabel?: string;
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

  return orderedKeys.flatMap((key): GalleryImage[] => {
    const url = images[key]?.trim();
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
  productId,
  variantId,
  variantLabel,
  title,
  displayMode = "thumbnail",
  size,
  fallbackLabel = "P",
  className = "",
  testId,
}: Readonly<ProductImageGalleryProps>): JSX.Element => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalIndex, setModalIndex] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);

  const galleryImages = useMemo(() => getGalleryImages(images), [images]);
  const selectedIndex = galleryImages.length ? activeIndex % galleryImages.length : 0;
  const selectedImage = galleryImages[selectedIndex];
  const currentModalIndex = galleryImages.length ? modalIndex % galleryImages.length : 0;
  const modalImage = galleryImages[currentModalIndex] ?? selectedImage;
  const productLabel = title || variantLabel || "Product";
  const galleryContext = [title, variantLabel]
    .filter((value, index, values): value is string => Boolean(value) && values.indexOf(value) === index)
    .join(" · ") || "Product";
  const galleryId = toGalleryId(testId ?? [productId, variantId ?? variantLabel ?? title].filter(Boolean).join("-"));
  const galleryStyle = size ? ({ "--ops-product-gallery-size": `${size}px` } as CSSProperties) : undefined;

  const openGallery = (index = selectedIndex): void => {
    if (galleryImages.length === 0) return;
    setModalIndex(index);
    setModalOpen(true);
  };

  const moveActiveImage = (direction: -1 | 1): void => {
    if (galleryImages.length < 2) return;
    setActiveIndex((current) => (current + direction + galleryImages.length) % galleryImages.length);
  };

  const moveModalImage = (direction: -1 | 1): void => {
    if (galleryImages.length < 2) return;
    setModalIndex((current) => (current + direction + galleryImages.length) % galleryImages.length);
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

  const modal = (
    <OpsModal
      open={modalOpen}
      onClose={() => setModalOpen(false)}
      maxWidth="lg"
      fullWidth
      classNames={{ content: "product-details-gallery__modal-content" }}
      dataTestId={`product-view-image-gallery-${galleryId}`}
      title="Product photos"
      subtitle={`${galleryContext} · ${galleryImages.length} ${galleryImages.length === 1 ? "image" : "images"}`}
      closeButtonLabel={`Close ${productLabel} image gallery`}
    >
      {modalImage && (
        <AppBox className="product-details-gallery__modal">
          <AppBox className="product-details-gallery__modal-stage">
            <AppButton
              variant="outlined"
              size="small"
              aria-label="Previous product image"
              data-test-id={`product-view-gallery-previous-${galleryId}`}
              disabled={galleryImages.length < 2}
              onClick={() => moveModalImage(-1)}
              className="product-details-gallery__modal-nav"
            >
              ‹
            </AppButton>
            <AppBox
              component="img"
              src={modalImage.url}
              alt={`${productLabel} ${modalImage.label}`}
              className="product-details-gallery__modal-image"
            />
            <AppButton
              variant="outlined"
              size="small"
              aria-label="Next product image"
              data-test-id={`product-view-gallery-next-${galleryId}`}
              disabled={galleryImages.length < 2}
              onClick={() => moveModalImage(1)}
              className="product-details-gallery__modal-nav"
            >
              ›
            </AppButton>
          </AppBox>
          <AppBox className="product-details-gallery__modal-meta" aria-live="polite">
            <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{modalImage.label}</OpsText>
            <OpsText kind="inherit" component="span">{currentModalIndex + 1} of {galleryImages.length}</OpsText>
          </AppBox>
          {galleryImages.length > 1 && (
            <AppBox
              className="product-details-gallery__modal-thumbnails"
              role="group"
              aria-label="Choose product image"
            >
              {galleryImages.map((image, index) => (
                <AppBox
                  key={image.key}
                  component="button"
                  type="button"
                  className={`product-details-gallery__modal-thumbnail ${index === currentModalIndex ? "product-details-gallery__modal-thumbnail--selected" : ""}`}
                  data-test-id={`product-view-gallery-thumbnail-${galleryId}-${image.key}`}
                  aria-label={`Show ${image.label} image`}
                  aria-pressed={index === currentModalIndex}
                  onClick={() => setModalIndex(index)}
                >
                  <AppAvatar
                    variant="square"
                    src={image.url}
                    alt=""
                    className="product-details-gallery__modal-thumbnail-image"
                  >
                    {image.label.slice(0, 1)}
                  </AppAvatar>
                  <OpsText kind="inherit" component="span">{image.label}</OpsText>
                </AppBox>
              ))}
            </AppBox>
          )}
        </AppBox>
      )}
    </OpsModal>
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
                {selectedIndex + 1} / {galleryImages.length}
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
