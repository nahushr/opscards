import { ProductImageGallery } from "@simplishelf/opscards";
import { sampleGalleryImageVariants } from "../data/productimagegallery-data";

export default function ProductImageGalleryExample(): JSX.Element {
  return (
    <ProductImageGallery
      imageVariants={sampleGalleryImageVariants}
      testId="product-image-gallery-preview"
    />
  );
}
