import { useMemo, useState } from "react";
import { AppAvatar, AppBox, AppChip } from "./admin-ui";
import { OpsModalDialog } from "./OpsModalDialog";
import { AppButton } from "@simplishelf/polyform/mui";

export interface ProductDetailsImageGalleryProps {
  images?: Record<string, string>;
  productId?: number;
  variantId?: number;
  variantLabel: string;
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
  const additionalMatch = key.match(/^additional(?:Image)?([1-3])$/i);
  if (additionalMatch) return `Additional ${additionalMatch[1]}`;
  const imageType = key.replace(/image$/i, "").replace(/[-_]/g, " ");
  return imageType.charAt(0).toUpperCase() + imageType.slice(1);
};

export const ProductDetailsImageGallery = ({
  images,
  productId,
  variantId,
  variantLabel,
}: ProductDetailsImageGalleryProps): JSX.Element => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalIndex, setModalIndex] = useState(0);
  const [carouselOpen, setCarouselOpen] = useState(false);

  const galleryImages = useMemo(() => {
    if (!images) return [];

    const orderedKeys = [
      ...IMAGE_ORDER.filter((key) => key in images),
      ...Object.keys(images).filter(
        (key) => !(IMAGE_ORDER as readonly string[]).includes(key),
      ),
    ];

    return orderedKeys.flatMap((key): GalleryImage[] => {
      const url = images[key]?.trim();
      return url ? [{ key, label: formatImageLabel(key), url }] : [];
    });
  }, [images]);

  if (galleryImages.length === 0) {
    return <AppBox className="product-details-gallery__empty">No variant images provided</AppBox>;
  }

  const selectedIndex = Math.min(activeIndex, galleryImages.length - 1);
  const selectedImage = galleryImages[selectedIndex];
  const modalImage = galleryImages[modalIndex] ?? selectedImage;
  const galleryId = [productId ?? "product", variantId ?? variantLabel]
    .toString()
    .replace(/\s+/g, "-");

  const openGallery = (): void => {
    setModalIndex(selectedIndex);
    setCarouselOpen(true);
  };

  const moveModalImage = (direction: -1 | 1): void => {
    setModalIndex((current) =>
      (current + direction + galleryImages.length) % galleryImages.length,
    );
  };

  return (
    <>
      <AppBox
        className="product-details-gallery"
        data-test-id={`product-view-image-gallery-${galleryId}`}
      >
        <AppBox className="product-details-gallery__header">
          <AppBox className="product-details-gallery__heading">
            <AppBox className="product-details-gallery__title">
              Variant photos
            </AppBox>
            <AppChip label={`${galleryImages.length} images`} size="small" />
          </AppBox>
          <AppButton
            variant="outlined"
            size="small"
            data-test-id={`product-view-open-gallery-${galleryId}`}
            onClick={openGallery}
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
            onClick={openGallery}
          >
            <AppAvatar
              variant="square"
              src={selectedImage.url}
              alt={`${variantLabel} ${selectedImage.label}`}
              className="product-details-gallery__featured-image"
            >
              {selectedImage.label.slice(0, 1)}
            </AppAvatar>
            <AppBox className="product-details-gallery__caption">
              <span>{selectedImage.label}</span>
              <span>View full gallery</span>
            </AppBox>
          </AppBox>

          <AppBox
            className="product-details-gallery__thumbnails"
            role="group"
            aria-label="Product image thumbnails"
          >
            {galleryImages.map((image, index) => (
              <AppBox
                key={image.key}
                component="button"
                type="button"
                className={`product-details-gallery__thumbnail ${
                  index === selectedIndex
                    ? "product-details-gallery__thumbnail--selected"
                    : ""
                }`}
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
                <span className="product-details-gallery__thumbnail-label">
                  {image.label}
                </span>
              </AppBox>
            ))}
          </AppBox>
        </AppBox>
      </AppBox>

      <OpsModalDialog
        open={carouselOpen}
        onClose={() => setCarouselOpen(false)}
        maxWidth="lg"
        fullWidth
        classNames={{
          content: "product-details-gallery__modal-content",
        }}
        dataTestId={`product-view-image-carousel-${galleryId}`}
        title="Product photos"
        subtitle={`${variantLabel} · ${galleryImages.length} images`}
        closeButtonLabel="Close product image gallery"
      >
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
              alt={`${variantLabel} ${modalImage.label}`}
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
          <AppBox className="product-details-gallery__modal-meta">
            <strong>{modalImage.label}</strong>
            <span>{modalIndex + 1} of {galleryImages.length}</span>
          </AppBox>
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
                className={`product-details-gallery__modal-thumbnail ${
                  index === modalIndex
                    ? "product-details-gallery__modal-thumbnail--selected"
                    : ""
                }`}
                data-test-id={`product-view-gallery-thumbnail-${galleryId}-${image.key}`}
                aria-label={`Show ${image.label} image`}
                aria-pressed={index === modalIndex}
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
                <span>{image.label}</span>
              </AppBox>
            ))}
          </AppBox>
        </AppBox>
      </OpsModalDialog>
    </>
  );
};

export default ProductDetailsImageGallery;

