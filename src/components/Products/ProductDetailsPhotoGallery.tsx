import { ProductImageGallery, type ProductImageGalleryProps } from "./ProductImageGallery";
import PhotoLibraryOutlinedIcon from "@mui/icons-material/PhotoLibraryOutlined";
import { OpsText } from "../Primitives/typography";
import { AppChip } from "../Primitives";
import styles from "../../styles/viewProductDetails.module.scss";

/** Photo gallery used in product details; image data and copy are caller supplied. */
export interface ProductDetailsPhotoGalleryProps extends ProductImageGalleryProps {
  /** Optional section heading; defaults to labels.galleryTitle. */
  sectionTitle?: string;
}

export function ProductDetailsPhotoGallery({ sectionTitle, ...props }: Readonly<ProductDetailsPhotoGalleryProps>) {
  const imageCount = Array.isArray(props.images)
    ? props.images.filter(image => Boolean(image.src?.trim() || image.url?.trim())).length
    : Object.values(props.images ?? {}).filter(url => typeof url === "string" && Boolean(url.trim())).length;

  return (
    <section className={styles.variantSection} data-test-id={props.testId ?? "product-details-photo-gallery"}>
      <OpsText kind="subtitle" component="h4" className={styles.sectionTitle}>
        <PhotoLibraryOutlinedIcon aria-hidden="true" />
        <span>{sectionTitle ?? props.labels.galleryTitle}</span>
        <AppChip label={props.labels.imageCollectionCountTemplate.replace("{count}", String(imageCount))} size="small" />
      </OpsText>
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
