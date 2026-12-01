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
    { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, default: "DEFAULT_IMAGE_GALLERY_LABELS", description: "Optional image gallery/modal labels and accessible names." },
    { name: "priceLabel / originalPriceLabel", type: "string / string | null", required: false, description: "Formatted current and compare-at prices." },
    { name: "stockState", type: "'in-stock' | 'low-stock' | 'out-of-stock'", required: false, description: "Stock status enabling or disabling cart additions." },
    { name: "currentInCart / maxQuantity", type: "number / number", required: false, description: "Current quantity in cart and upper purchase limit." },
    { name: "onMoveToCart / onRemove / onQuantityChange", type: "callbacks", required: true, description: "Move to cart, wishlist removal, and cart quantity change callbacks." },
    { name: "onImageClick / onWarrantyClick / onReturnPolicyClick", type: "callbacks", required: false, description: "Triggered when product images or policy chips inside expanded details are clicked." },
    { name: "testId", type: "string", required: false, description: "Root test id forwarded to child labels, images, inputs, and action buttons for Playwright testing." },
  ],
  dataSchema: {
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
  testId?: string;
}

export type Product = {
  productId: number;
  title?: string;
  descriptionHtml?: string;
  brand?: string;
  color?: string;
  colorLabel?: string;
  condition?: string;
  sizeLabel?: string;
  countryOfManufacture?: string;
  model?: string;
  upc?: string;
  price?: number | string;
  currency?: string;
  discount?: number | string;
  isDiscountPercent?: boolean;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  length?: number | string;
  breadth?: number | string;
  height?: number | string;
  weightKgs?: number | string;
  categoryPath?: string;
  mainImageUrl?: string;
  imageUrls?: string[];
  images?: Array<{ url?: string; src?: string; label?: string; alt?: string }> | Readonly<Record<string, string>>;
  imageVariants?: readonly any[];
  availableQuantity?: number | null;
  taxCategory?: string;
  sku?: string;
  hsCode?: string;
  certificate?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  modificationHtml?: string;
  isFragile?: boolean;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  requiresShipping?: boolean;
  warrantyInformation?: string;
  returnPolicy?: string;
  returnWindowDays?: number;
  notes?: string;
  returnPolicies?: Array<{
    productReturnPolicyId?: number;
    returnPolicy?: string;
    returnWindowDays?: number;
    effectiveDate?: string;
  }>;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: Array<{
    pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
    locationName?: string;
    availableStock?: number;
    packageQuantity?: number | null;
  }>;
  packagingLabel?: string;
  category?: {
    categoryId?: number;
    name?: string;
    notes?: string;
    fullPath?: string;
  };
  variants?: ProductVariant[];
}

export type ProductGalleryImageSource =
  | Readonly<Record<string, string>>
  | readonly (ProductGalleryImageInput | string)[];

export interface ProductGalleryVariantSource {
  id: string | number;
  label: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  colorHex?: string;
  packageType?: string;
  packageQuantity?: number;
  packageUnit?: string;
  sku?: string;
  upc?: string;
  price?: number;
  currency?: string;
  discount?: number;
  isDiscountPercent?: boolean;
  condition?: string;
  availableStock?: number;
  pickupLocations?: any[];
  weightKgs?: number;
  dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  model?: string;
  countryOfManufacture?: string;
  certificate?: string;
  previewUrl?: string;
  image?: string;
  images?: ProductGalleryImageSource;
  fallbackLabel?: string;
  [key: string]: any;
}

export type ProductVariant = {
  productVariantId: number;
  isDeleted?: boolean;
  productId?: number;
  sizeLabel?: string;
  availableQuantity?: number;
  descriptionHtml?: string;
  notes?: string;
  color?: string;
  colorLabel?: string;
  certificate?: string;
  sku?: string;
  hsCode?: string;
  expiryDate?: string;
  dateOfManufacture?: string;
  condition?: string;
  countryOfManufacture?: string;
  model?: string;
  itemModified?: boolean;
  isAlcohol?: boolean;
  isHazardous?: boolean;
  upc?: string;
  modificationHtml?: string;
  price?: number | string;
  currency?: string;
  discount?: number | string;
  isDiscountPercent?: boolean;
  pickupLocationQuantities?: Record<number, number>;
  pickupLocations?: Array<{
    pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
    locationName?: string;
    availableStock?: number;
    packageQuantity?: number | null;
  }>;
  packagingLabel?: string;
  length?: number | string;
  breadth?: number | string;
  height?: number | string;
  weightKgs?: number | string;
  itemAvailableFrom?: string;
  itemAvailableFromTimezone?: string;
  images?: Record<string, string>;
}`,
  },
};
