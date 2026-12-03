import { ProductImageGallery, type ProductImageGalleryProps } from "./ProductImageGallery";
import { AppBox, AppChip } from "../Primitives";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import styles from "../../styles/viewProductDetails.module.scss";

/** Photo gallery used in product details; image data and copy are caller supplied. */
export interface ProductDetailsPhotoGalleryProps extends Omit<ProductImageGalleryProps, "title" | "variantLabel"> {
  /** Optional size label shown above the gallery. */
  sizeLabel?: string;
  /** Optional color label shown above the gallery. */
  colorLabel?: string;
  /** Optional color hex/CSS value rendered as a swatch dot beside colorLabel. */
  color?: string;
  /** Optional packaging type shown above the gallery. */
  packageType?: string;
}

export function ProductDetailsPhotoGallery({
  sizeLabel,
  colorLabel,
  color,
  packageType,
  style,
  disabledBgCard = false,
  ...props
}: Readonly<ProductDetailsPhotoGalleryProps>) {
  const labels = props.labels ?? DEFAULT_IMAGE_GALLERY_LABELS;
  const rootTestId = props.testId ?? "product-details-photo-gallery";
  const hasVariantMeta = Boolean(sizeLabel?.trim() || colorLabel?.trim() || packageType?.trim());

  return (
    <section
      className={`${styles.variantSection} ${disabledBgCard ? styles.disabledBgCard : ""}`.trim()}
      style={style}
      data-test-id={rootTestId}
      data-testid={rootTestId}
    >
      {hasVariantMeta && (
        <AppBox
          data-test-id={`${rootTestId}-variant-meta`}
          data-testid={`${rootTestId}-variant-meta`}
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 8,
            marginBottom: 12,
          }}
        >
          {sizeLabel?.trim() && (
            <AppChip
              size="small"
              variant="outlined"
              label={`${labels.sizeSelectorLabel}: ${sizeLabel.trim()}`}
              data-test-id={`${rootTestId}-size`}
              data-testid={`${rootTestId}-size`}
            />
          )}
          {colorLabel?.trim() && (
            <AppChip
              size="small"
              variant="outlined"
              label={
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  {color?.trim() && (
                    <span
                      aria-hidden="true"
                      data-test-id={`${rootTestId}-color-swatch`}
                      data-testid={`${rootTestId}-color-swatch`}
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        backgroundColor: color.trim(),
                        border: "1px solid rgba(15, 23, 42, 0.18)",
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <span>{`${labels.colorSelectorLabel}: ${colorLabel.trim()}`}</span>
                </span>
              }
              data-test-id={`${rootTestId}-color`}
              data-testid={`${rootTestId}-color`}
            />
          )}
          {packageType?.trim() && (
            <AppChip
              size="small"
              variant="outlined"
              label={`${labels.packagingSelectorLabel}: ${packageType.trim()}`}
              data-test-id={`${rootTestId}-packaging`}
              data-testid={`${rootTestId}-packaging`}
            />
          )}
        </AppBox>
      )}
      <ProductImageGallery
        {...props}
        displayMode="details"
        className={styles.embeddedPhotoGallery}
        showOpenGalleryButton={false}
        allowGalleryModal={false}
        showViewFullGalleryLabel={false}
      />
    </section>
  );
}
