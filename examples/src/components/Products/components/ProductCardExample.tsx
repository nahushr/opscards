import { ProductCard } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  productCardImageGalleryLabelsExport,
  sampleProductCardLabels,
  sampleProductCards,
} from "../data/productcard-data";

export default function ProductCardExample(): JSX.Element {
  return (
    <ProductCard
      imageGalleryLabels={productCardImageGalleryLabelsExport}
      labels={sampleProductCardLabels}
      data={sampleProductCards}
      onCustomConsoleLog={(event, payload) =>
        logToShowcaseConsole(`[ProductCard] ${event}: ${JSON.stringify(payload)}`)
      }
      onFavoriteToggle={(isFavorite, product) =>
        logToShowcaseConsole(`[ProductCard] favoriteToggle: ${product.title} -> ${isFavorite}`)
      }
      onVariantChange={(variant, product) =>
        logToShowcaseConsole(`[ProductCard] variantChange: ${product.title} -> ${variant.sku ?? variant.label ?? "variant"}`)
      }
      onAddToCart={(product, variant) =>
        logToShowcaseConsole(`[ProductCard] addToCart: ${product.title} (${variant?.sku ?? "default"})`)
      }
      onQuantityChange={(quantity, product, variant) =>
        logToShowcaseConsole(`[ProductCard] quantityChange: ${product.title} (${variant?.sku ?? "default"}) -> ${quantity}`)
      }
      onClick={(product) =>
        logToShowcaseConsole(`[ProductCard] click: ${product.title}`)
      }
      style={{ width: "100%" }}
    />
  );
}
