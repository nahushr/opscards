import type { ComponentDoc } from "../../../types";

export const gridProductDetailsCellApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "grid-product-details-cell",
  name: "GridProductDetailsCell",
  description: "Single-product summary cell extending OpsBaseComponentProps using CatalogItemSummary for thumbnail gallery, brand, title, variant/packaging, pricing, availability, and custom pills.",
  tags: ["Products", "Catalog", "Variants", "Images", "Grid Cells"],
  props: [
    { name: "data", type: "CatalogItemSummary (GridProductDetailsData)", required: true, description: "Single product identity object (title, brand, variant labels/color, packaging, SKU, images)." },
    { name: "imageGalleryLabels / labels", type: "ProductImageGalleryLabels / GridProductDetailsCellLabels", required: false, description: "Gallery/modal copy and SKU/price accessibility templates." },
    { name: "chips", type: "readonly OpsChipSpec[]", required: false, description: "Caller-controlled rounded chips ({ text, color }) rendered in array order (also supported on data.chips)." },
    { name: "price / compareAtPrice / discountLabel / discountColor", type: "ReactNode / ReactNode / string / string", required: false, description: "Current price, compare-at price, and optional discount pill." },
    { name: "availabilityLabel / availabilityTone", type: "string / 'success' | 'warning' | 'error' | 'neutral'", required: false, description: "Stock status badge below price." },
    { name: "action / imageSize / density", type: "ReactNode / number / 'regular' | 'compact'", required: false, description: "Optional action slot, thumbnail size, and layout density." },
    { name: "categoryColor / brandColor", type: "string / string", required: false, description: "Hex/CSS colors for category chips and brand label." },
    { name: "showImage / imageInteractive / showTitle / showCategories / showBrand / showVariant / showSku / multilineTitle / reserveVariantSpace", type: "boolean", required: false, description: "Field visibility, title clamping, and layout options." },
    { name: "onItemClick / onImageClick / onChipClick", type: "callbacks", required: false, description: "Click handlers for the cell, gallery image (OpsImageClickPayload), and custom chips." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, default: 'testId: "grid-product-details-cell"', description: "Standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "GridProductDetailsCell props and data",
    description: "Complete root props and expanded single-product summary, image sources, image variants, chips, image-click payload, and primitive value types.",
    typescriptInterface: `export interface GridProductDetailsCellProps extends OpsBaseComponentProps {
  data: GridProductDetailsData;
  imageGalleryLabels?: ProductImageGalleryLabels;
  labels?: GridProductDetailsCellLabels;
  chips?: readonly OpsChipSpec[];
  onItemClick?: (data: GridProductDetailsData) => void;
  onImageClick?: (image: OpsImageClickPayload, data: GridProductDetailsData) => void;
  onChipClick?: (chip: OpsChipSpec, data: GridProductDetailsData) => void;
  imageSize?: number; price?: ReactNode; compareAtPrice?: ReactNode; discountLabel?: string | null; discountColor?: string;
  availabilityLabel?: string | null; availabilityTone?: "success" | "warning" | "error" | "neutral";
  action?: ReactNode; density?: "regular" | "compact"; categoryColor?: string; brandColor?: string;
  showImage?: boolean; imageInteractive?: boolean; showTitle?: boolean; showCategories?: boolean; showBrand?: boolean;
  showVariant?: boolean; reserveVariantSpace?: boolean; showSku?: boolean; multilineTitle?: boolean; framed?: boolean;
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}
export interface GridProductDetailsData {
  productId?: number; title?: string | null; brand?: string | null; sku?: string | null;
  category?: string | null; categories?: readonly string[]; sizeLabel?: string | null; colorLabel?: string | null;
  color?: string | null; packagingLabel?: string | null; packageType?: string | null; variantLabel?: string | null;
  images?: OpsGalleryImageSource; imageVariants?: readonly OpsGalleryVariantBase[]; chips?: readonly OpsChipSpec[];
}
export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly (OpsGalleryImageInput | string)[];
export interface OpsGalleryImageInput { src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string; }
export interface OpsGalleryVariantBase extends Partial<CatalogVariantCore> {
  id: string | number; label: string; dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  pickupLocations?: OpsStockLocationEntry[]; previewUrl?: string; image?: string; images?: OpsGalleryImageSource; fallbackLabel?: string;
}
export interface OpsStockLocationEntry { pickupLocationId?: number; id?: string | number; locationName?: string; name?: string; quantity?: number; availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string; }
export interface CatalogVariantCore {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number; isDiscountPercent?: boolean;
  currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean; minorUnits?: number; currencyOptions?: CurrencyOption[]; locale?: string; timeZone?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code"; sizeLabel?: string; colorLabel?: string; color?: string; colorHex?: string;
  material?: string; length?: number; breadth?: number; height?: number; weightKgs?: number; itemModified?: boolean;
  packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string; packageLength?: number;
  packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number; availableQuantity?: number; availableStock?: number;
  totalAvailableStock?: number | null; minOrderQuantity?: number; maxOrderQuantity?: number; countryOfManufacture?: string;
  dateOfManufacture?: string; expiryDate?: string; itemAvailableFrom?: string; itemAvailableFromTimezone?: string;
  isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean; descriptionHtml?: string | null;
  modificationHtml?: string | null; notes?: string | null; warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number;
}
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export interface GridProductDetailsCellLabels { productFallbackTitle?: string; productFallbackInitial?: string; skuTemplate?: string; priceAriaLabel?: string; discountAriaLabelTemplate?: string; }
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: string; variant?: string; }
export interface OpsImageClickPayload { key: string; label: string; url: string; index: number; }
export interface OpsBaseComponentProps { className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Record<string, unknown>; key?: string | null; }`,
  },
};
