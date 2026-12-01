import { ProductDetailsPhotoGallery } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  productDetailsPhotoGalleryTestId,
  sampleDetailsPhotoGalleryLabels,
  sampleDetailsPhotos,
  sampleDetailsPhotoVariant,
} from "../data/productdetailsphotogallery-data";

export default function ProductDetailsPhotoGalleryExample(): JSX.Element {
  return (
    <ProductDetailsPhotoGallery
      testId={productDetailsPhotoGalleryTestId}
      images={sampleDetailsPhotos}
      labels={sampleDetailsPhotoGalleryLabels}
      sizeLabel={sampleDetailsPhotoVariant.sizeLabel}
      colorLabel={sampleDetailsPhotoVariant.colorLabel}
      color={sampleDetailsPhotoVariant.color}
      packageType={sampleDetailsPhotoVariant.packageType}
      onImageClick={(img) =>
        logToShowcaseConsole(`[ProductDetailsPhotoGallery] imageClick: ${JSON.stringify(img)}`)
      }
    />
  );
}
