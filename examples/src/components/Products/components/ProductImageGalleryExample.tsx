import { ProductImageGallery } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleGalleryImageVariants,
  sampleGalleryImages,
  sampleProductImageGalleryLabels,
} from "../data/productimagegallery-data";

export default function ProductImageGalleryExample(): JSX.Element {
  return (
    <div style={{ width: 160, maxWidth: "100%" }}>
      <ProductImageGallery
        labels={sampleProductImageGalleryLabels}
        title="Thermal Shell Heavyweight Parka"
        variantLabel="Small · Black"
        images={sampleGalleryImages}
        imageVariants={sampleGalleryImageVariants}
        initialVariantId="blk-s"
        onCustomConsoleLog={(event, payload) =>
          logToShowcaseConsole(`[ProductImageGallery] ${event}: ${JSON.stringify(payload)}`)
        }
        testId="product-image-gallery-preview"
      />
    </div>
  );
}
