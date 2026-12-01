import { memo } from "react";
import { ProductCard, type ProductCardData, type ProductCardVariantData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  productCardTestId,
  sampleProductCardLabels,
  sampleProductCards,
} from "../data/productcard-data";

const cardStyle = { width: "100%" } as const;

const handleFavoriteToggle = (isFavorite: boolean, product: ProductCardData) =>
  logToShowcaseConsole(`[ProductCard] favoriteToggle: ${product.title} -> ${isFavorite}`);

const handleVariantChange = (variant: ProductCardVariantData, product: ProductCardData) =>
  logToShowcaseConsole(`[ProductCard] variantChange: ${product.title} -> ${variant.sku ?? variant.label ?? "variant"}`);

const handleAddToCart = (product: ProductCardData, variant?: ProductCardVariantData) =>
  logToShowcaseConsole(`[ProductCard] addToCart: ${product.title} (${variant?.sku ?? "default"})`);

const handleQuantityChange = (quantity: number, product: ProductCardData, variant?: ProductCardVariantData) =>
  logToShowcaseConsole(`[ProductCard] quantityChange: ${product.title} (${variant?.sku ?? "default"}) -> ${quantity}`);

const handleClick = (product: ProductCardData) =>
  logToShowcaseConsole(`[ProductCard] click: ${product.title}`);

const ProductCardExample = memo(function ProductCardExample(): JSX.Element {
  return (
    <ProductCard
      testId={productCardTestId}
      labels={sampleProductCardLabels}
      data={sampleProductCards}
      onFavoriteToggle={handleFavoriteToggle}
      onVariantChange={handleVariantChange}
      onAddToCart={handleAddToCart}
      onQuantityChange={handleQuantityChange}
      onClick={handleClick}
      style={cardStyle}
    />
  );
});

export default ProductCardExample;
