import type { ComponentDoc } from "../../../types";

export const storefrontFavouriteProductCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-favourite-product-card",
  name: "StorefrontFavouriteProductCard",
  description: "Compact customer-facing wishlist card with product image, brand, title, selected variant, price, stock status, 'Move to cart' action, and full expandable ProductSubDetailsComponent specifications.",
  tags: ["Wishlist", "Favourites", "Storefront", "SubDetails"],
  props: [
    { name: "product", type: "Product", required: false, description: "Single product item in favorites list (or pass items array)." },
    { name: "items", type: "readonly StorefrontFavouriteProductItem[]", required: false, description: "Array of favourite items to render multiple cards." },
    { name: "labels", type: "StorefrontFavouriteProductCardLabels", required: true, description: "Required copy for stock states, discount formatting, detail rows, units, actions, and detail toggles." },
    { name: "productDetailsLabels", type: "ProductSubDetailsComponentLabels", required: true, description: "All copy used by the expanded ProductSubDetailsComponent sections and policy dialogs." },
    { name: "imageUrl / images / imageVariants", type: "string / ProductGalleryImageSource / ProductGalleryVariantSource[]", required: false, description: "Primary photo URL, multi-photo gallery records, and variant photo tabs." },
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Image gallery/modal labels and accessible names." },
    { name: "priceLabel / originalPriceLabel", type: "string / string | null", required: false, description: "Formatted current and compare-at prices." },
    { name: "stockState", type: "'in-stock' | 'low-stock' | 'out-of-stock'", required: false, description: "Stock status enabling or disabling cart additions." },
    { name: "currentInCart / maxQuantity", type: "number / number", required: false, description: "Current quantity in cart and upper purchase limit." },
    { name: "onMoveToCart / onRemove / onQuantityChange", type: "callbacks", required: true, description: "Move to cart, wishlist removal, and cart quantity change callbacks." },
    { name: "onImageClick / onWarrantyClick / onReturnPolicyClick", type: "callbacks", required: false, description: "Triggered when product images or policy chips inside expanded details are clicked." },
    { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Fires telemetry on every expand, move-to-cart, remove, image click, and policy click." },
  ],
  dataSchema: {
    name: "StorefrontFavouriteProductCardLabels & Item Data",
    description: "Required localized label contract plus full product/sub-detail fields exposed in the expandable details drawer.",
    typescriptInterface: `export interface StorefrontFavouriteProductItem {
  product: Product;
  imageUrl?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  priceLabel: string;
  originalPriceLabel?: string | null;
  stockState: "in-stock" | "low-stock" | "out-of-stock";
  currentInCart: number;
  maxQuantity: number;
}`,
    fields: [
      { name: "items[].product", type: "Product", required: true, description: "Full product record including brand, category, taxCategory, packagingLabel, dimensions, weight, safety flags, warrantyInformation, returnPolicy, and pickupLocations." },
      { name: "labels", type: "StorefrontFavouriteProductCardLabels", required: true, description: "Localized copy and templates for stock, discounts, and card actions." },
      { name: "productDetailsLabels", type: "ProductSubDetailsComponentLabels", required: true, description: "Required labels for the embedded ProductSubDetailsComponent drawer." },
    ],
  },
};
