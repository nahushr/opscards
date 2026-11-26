import { ProductDetailsPhotoGallery } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleDetailsPhotoGalleryLabels,
  sampleDetailsPhotoSectionTitle,
  sampleDetailsPhotoTitle,
  sampleDetailsPhotoUrls,
} from "../data/productdetailsphotogallery-data";

export default function ProductDetailsPhotoGalleryExample(): JSX.Element {
  return (
    <ProductDetailsPhotoGallery
      images={sampleDetailsPhotoUrls}
      labels={sampleDetailsPhotoGalleryLabels}
      title={sampleDetailsPhotoTitle}
      sectionTitle={sampleDetailsPhotoSectionTitle}
      onImageClick={(img) =>
        logToShowcaseConsole(`[ProductDetailsPhotoGallery] imageClick: ${JSON.stringify(img)}`)
      }
      onCustomConsoleLog={(event, payload) =>
        logToShowcaseConsole(`[ProductDetailsPhotoGallery] ${event}: ${JSON.stringify(payload)}`)
      }
    />
  );
}
