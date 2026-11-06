import { useEffect, useState } from "react";
import { ImageNotSupported as ImageNotSupportedIcon } from "@simplishelf/polyform/icons";

import {
  AppAvatar,
  AppBox,
  AppIconButton,
  AppTypography,
} from "./admin-ui";
import styles from "./ProductImageCarousel.module.scss";

const CarouselArrow = ({
  direction,
  className,
}: {
  direction: "left" | "right";
  className?: string;
}): JSX.Element => (
  <svg
    aria-hidden="true"
    className={className}
    focusable="false"
    height="1em"
    viewBox="0 0 24 24"
    width="1em"
  >
    <path
      d={
        direction === "left"
          ? "M15.41 7.41 14 6l-6 6 6 6 1.41-1.41L10.83 12z"
          : "M8.59 16.59 10 18l-6-6 6-6 1.41 1.41L13.17 12z"
      }
      fill="currentColor"
    />
  </svg>
);

export interface CarouselImage {
  url: string;
  label?: string;
}

export type CarouselVariant = "mini" | "full" | "grid";

export interface ProductImageCarouselProps {
  images?: CarouselImage[];
  variant?: CarouselVariant;
  size?: number;
  fallbackLetter?: string;
  className?: string;
}

/**
 * Unified Product Image Carousel Component
 *
 * Supports three variants:
 * - mini: Compact carousel for list items
 * - full: Full-size carousel for modals and detail views
 * - grid: Carousel for data grid cells
 */
export const ProductImageCarousel = ({
  images = [],
  variant = "mini",
  size = 72,
  fallbackLetter = "P",
  className = "",
}: Readonly<ProductImageCarouselProps>): JSX.Element => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setCurrentIndex(0);
    setImageError(false);
  }, [images]);

  useEffect(() => {
    setImageError(false);
  }, [currentIndex]);

  const hasImages = images.length > 0;
  const currentImage = hasImages ? images[currentIndex] : null;
  const isMultiple = images.length > 1;

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isMultiple) return;
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isMultiple) return;
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleThumbnailClick = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(index);
  };

  const handleImageError = () => {
    setImageError(true);
  };

  const containerStyle = {
    "--carousel-size": `${size}px`,
  } as React.CSSProperties;

  if (!hasImages) {
    if (variant === "grid") {
      return (
        <AppAvatar
          className={`${styles.carousel__empty} ${styles["carousel__empty--sized"]} ${styles["carousel__empty-avatar"]} ${className}`}
          style={containerStyle}
        >
          {fallbackLetter}
        </AppAvatar>
      );
    }

    return (
      <AppBox
        className={`${styles.carousel__empty} ${styles[`carousel__empty--${variant}`]} ${variant === "mini" ? styles["carousel__empty--sized"] : ""} ${className}`}
        style={variant === "mini" ? containerStyle : undefined}
      >
        <ImageNotSupportedIcon
          className={variant === "mini" ? styles["carousel__empty-icon--mini"] : undefined}
          fontSize={variant === "mini" ? "small" : "large"}
        />
        {variant === "full" && (
          <AppTypography variant="body2" color="text.secondary">
            No images available
          </AppTypography>
        )}
      </AppBox>
    );
  }

  if (variant === "mini") {
    return (
      <AppBox
        className={`${styles["carousel--mini"]} ${className}`}
        style={containerStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <AppBox className={styles["carousel--mini__image-container"]}>
          <AppBox className={styles["carousel--mini__image-wrapper"]}>
            {imageError ? (
              <AppAvatar className={styles["carousel__empty-avatar"]} style={containerStyle}>
                {fallbackLetter}
              </AppAvatar>
            ) : (
              <img
                src={currentImage?.url}
                alt={currentImage?.label || `Image ${currentIndex + 1}`}
                className={styles["carousel--mini__image"]}
                onError={handleImageError}
              />
            )}
          </AppBox>
        </AppBox>

        {isMultiple && (
          <AppBox className={styles["carousel--mini__nav-container"]}>
            <AppIconButton
              className={styles["carousel--mini__nav-button"]}
              onClick={handlePrev}
              size="small"
              aria-label="Previous image"
            >
              <CarouselArrow direction="left" className={styles["carousel--mini__nav-icon"]} />
            </AppIconButton>

            <span className={styles.carousel__counter}>
              {currentIndex + 1}/{images.length}
            </span>

            <AppIconButton
              className={styles["carousel--mini__nav-button"]}
              onClick={handleNext}
              size="small"
              aria-label="Next image"
            >
              <CarouselArrow direction="right" className={styles["carousel--mini__nav-icon"]} />
            </AppIconButton>
          </AppBox>
        )}

        {currentImage?.label && (
          <AppBox className={styles["carousel--mini__label-container"]}>
            <span className={styles.carousel__label} title={currentImage.label}>
              {currentImage.label}
            </span>
          </AppBox>
        )}
      </AppBox>
    );
  }

  if (variant === "full") {
    return (
      <AppBox
        className={`${styles["carousel--full"]} ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <AppBox className={styles["carousel--full__main-container"]}>
          <AppBox className={styles["carousel--full__image-wrapper"]}>
            {imageError ? (
              <AppBox className={`${styles.carousel__empty} ${styles["carousel__empty--full"]}`}>
                <ImageNotSupportedIcon fontSize="large" />
                <AppTypography variant="body2" color="text.secondary">
                  Failed to load image
                </AppTypography>
              </AppBox>
            ) : (
              <img
                src={currentImage?.url}
                alt={currentImage?.label || `Image ${currentIndex + 1}`}
                className={styles["carousel--full__image"]}
                onError={handleImageError}
              />
            )}
          </AppBox>

          {isMultiple && (
            <>
              <button
                type="button"
                className={`${styles["carousel--full__nav-button"]} ${styles["carousel--full__nav-button--prev"]}`}
                onClick={handlePrev}
                aria-label="Previous image"
              >
                <CarouselArrow direction="left" className={styles["carousel--full__nav-icon"]} />
              </button>
              <button
                type="button"
                className={`${styles["carousel--full__nav-button"]} ${styles["carousel--full__nav-button--next"]}`}
                onClick={handleNext}
                aria-label="Next image"
              >
                <CarouselArrow direction="right" className={styles["carousel--full__nav-icon"]} />
              </button>
              <span className={styles["carousel--full__counter-overlay"]}>
                {currentIndex + 1} / {images.length}
              </span>
            </>
          )}
        </AppBox>

        {isMultiple && (
          <AppBox className={styles["carousel--full__thumbnails-container"]}>
            {images.map((img, idx) => (
              <button
                key={`${img.url}-${idx}`}
                type="button"
                className={`${styles["carousel--full__thumbnail-button"]} ${idx === currentIndex ? styles["carousel--full__thumbnail-button--active"] : ""}`}
                onClick={(e) => handleThumbnailClick(idx, e)}
                aria-label={`Go to image ${idx + 1}`}
              >
                <img
                  src={img.url}
                  alt={img.label || `Thumbnail ${idx + 1}`}
                  className={styles["carousel--full__thumbnail-image"]}
                />
              </button>
            ))}
          </AppBox>
        )}
      </AppBox>
    );
  }

  // Grid variant
  return (
    <AppBox
      className={`${styles["carousel--grid"]} ${className}`}
      style={containerStyle}
      onClick={(e) => e.stopPropagation()}
    >
      <AppBox className={styles["carousel--grid__image-wrapper"]}>
        {imageError ? (
          <AppAvatar className={styles["carousel__empty-avatar"]} style={containerStyle}>
            {fallbackLetter}
          </AppAvatar>
        ) : (
          <img
            src={currentImage?.url}
            alt={currentImage?.label || `Image ${currentIndex + 1}`}
            className={styles["carousel--grid__image"]}
            onError={handleImageError}
          />
        )}
      </AppBox>

      {isMultiple && (
        <>
          <button
            type="button"
            className={`${styles["carousel--grid__nav-button"]} ${styles["carousel--grid__nav-button--prev"]}`}
            onClick={handlePrev}
            aria-label="Previous image"
          >
            <CarouselArrow direction="left" className={styles["carousel--grid__nav-icon"]} />
          </button>
          <button
            type="button"
            className={`${styles["carousel--grid__nav-button"]} ${styles["carousel--grid__nav-button--next"]}`}
            onClick={handleNext}
            aria-label="Next image"
          >
            <CarouselArrow direction="right" className={styles["carousel--grid__nav-icon"]} />
          </button>
          <div className={styles["carousel--grid__dots"]}>
            {images.map((_, idx) => (
              <button
                key={idx}
                type="button"
                className={`${styles["carousel--grid__dot"]} ${idx === currentIndex ? styles["carousel--grid__dot--active"] : ""}`}
                onClick={(e) => handleThumbnailClick(idx, e)}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </AppBox>
  );
};

export default ProductImageCarousel;
