import type { ComponentDoc } from "../../../types";

export const productCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-card",
  name: "ProductCard",
  description: "Responsive product catalog with Amazon-style multi-pack options, color and size selections, dynamic combination pricing, out-of-stock cancel indicators, variant-specific images, specs, and add-to-cart actions.",
  tags: ["Catalog", "Merchandising", "B2B Storefront", "Multi-Pack", "Amazon Variants"],
  props: [
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Gallery visible copy, image name translations, fallback text, and accessible labels." },
    { name: "labels", type: "ProductCardLabels", required: true, description: "Every built-in label and accessible name used for favorites, variant selectors, stock states, pricing, SKU, quantity, and cart actions." },
    { name: "data", type: "ProductCardData | ProductCardData[]", required: false, description: "One product record or an array of products rendered as a responsive card grid." },
    { name: "products", type: "ProductCardData[]", required: false, description: "Array alias for data when rendering a responsive multi-product grid." },
    { name: "onClick", type: "(data: ProductCardData) => void", required: false, description: "Card click handler supporting mouse and keyboard navigation." },
    { name: "onHover", type: "(data: ProductCardData) => void", required: false, description: "Called when the pointer enters the product card." },
    { name: "className", type: "string", required: false, description: "Custom class for the single card or product grid container." },
    { name: "style", type: "CSSProperties", required: false, description: "Inline sizing and layout overrides for the single card or grid container." },
    { name: "isFavorite", type: "boolean", required: false, default: "false", description: "Controls the favorite state in single-product mode." },
    { name: "onFavoriteToggle", type: "(isFavorite: boolean, data: ProductCardData) => void", required: false, description: "Called for each card when its favorite state changes." },
    { name: "onRemoveFromCart", type: "(data: ProductCardData) => void", required: false, description: "Optional remove action for products already in a cart." },
    { name: "onVariantChange", type: "(variant: ProductCardVariantData, data: ProductCardData) => void", required: false, description: "Called when color, size, or package quantity selection changes." },
    { name: "onSizeChange", type: "(size: string, variant: ProductCardVariantData, data: ProductCardData) => void", required: false, description: "Called when a size option is clicked." },
    { name: "onColorChange", type: "(color: string, variant: ProductCardVariantData, data: ProductCardData) => void", required: false, description: "Called when a color swatch is clicked." },
    { name: "onPackageQuantityChange", type: "(packageQuantity: string | number, variant: ProductCardVariantData, data: ProductCardData) => void", required: false, description: "Called when a package quantity option is clicked." },
    { name: "onProductImageClick", type: "(image, data, variant?) => void", required: false, description: "Called when a product picture or gallery thumbnail is clicked." },
    { name: "onAddToCart", type: "(data: ProductCardData, variant?: ProductCardVariantData) => void", required: false, description: "Adds a cart button and receives the selected product variant." },
    { name: "onQuantityChange", type: "(quantity: number, data: ProductCardData, variant?: ProductCardVariantData) => void", required: false, description: "Receives quantity changes for the selected variant; zero removes it from the cart." },
    { name: "chips", type: "OpsChipConfig[]", required: false, description: "Optional custom OpsCard chips rendered via GridChip." },
    { name: "addToCartIcon / addToCartLabel", type: "ReactNode / string", required: false, description: "Optional custom icon and label for the Add to Cart button." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Fires console telemetry for every interactive card action." },
    { name: "promoChip", type: "{ label: string; color: string }", required: false, description: "Optional per-product promotional chip (Deal, Black Friday Deal, etc.)." },
    { name: "renderImageGallery", type: "(params: { data; variant?; images }) => ReactNode", required: false, description: "Optional custom image gallery renderer." },
  ],
  dataSchema: {
    name: "ProductCardLabels & ProductCardData",
    description: "Required visible and accessible copy contract plus product/variant combination payload for ProductCard.",
    typescriptInterface: `export interface ProductCardLabels {
  carouselRoleDescription: string;
  addToFavoritesTemplate: string; // {productTitle}
  removeFromFavoritesTemplate: string; // {productTitle}
  selectedVariantLabel: string;
  variantLabel: string;
  optionTemplate: string; // {index}
  currencyRegionTemplate: string; // {countryCode}
  discountTemplate: string; // {percent}
  colorLabel: string;
  chooseColorTemplate: string;
  selectColorTemplate: string;
  colorUnavailableTemplate: string;
  selectionUnavailableTemplate: string;
  unavailableTemplate: string;
  sizeLabel: string;
  chooseSizeTemplate: string;
  selectSizeTemplate: string;
  packageQuantityLabel: string;
  choosePackageTemplate: string;
  selectPackageTemplate: string;
  chooseVariantTemplate: string;
  removeFromCartTemplate: string;
  removeLabel: string;
  viewProductTemplate: string;
  discountAriaTemplate: string;
  productSpecificationsLabel: string;
  specificationValueTemplate: string;
  skuLabel: string;
  quantityLabel: string;
  decreaseQuantityTemplate: string;
  increaseQuantityTemplate: string;
  productQuantityTemplate: string;
  addToCartTemplate: string;
  addActionLabel: string;
  unavailableLabel: string;
}`,
    fields: [
      { name: "data / products", type: "ProductCardData | ProductCardData[]", required: true, description: "Product catalog record(s) with variants, multi-pack pricing, stock levels, and images." },
      { name: "labels", type: "ProductCardLabels", required: true, description: "Localized template strings for swatches, packs, discounts, stock states, and cart controls." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Shared gallery and modal copy." },
    ],
  },
};
