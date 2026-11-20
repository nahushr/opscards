import type { DataSchemaDoc } from "../types";

export const COMPONENT_SCHEMAS: Record<string, DataSchemaDoc> = {
  // Product Feature
  ProductCard: {
    name: "ProductCardData",
    description: "Structured product catalog record rendered by ProductCard, featuring pricing, variant selectors, multi-image gallery, specs, and stock badges.",
    typescriptInterface: `export interface ProductCardVariantData {
  id?: string | number;
  label?: string;
  sizeLabel?: string;
  colorLabel?: string;
  color?: string;
  sku?: string;
  imageUrl?: string;
  images?: Array<{ src: string; alt?: string }>;
  price?: number;
  compareAtPrice?: number;
  discountPercent?: number;
  currency?: string;
  currencyCountryCode?: string;
  specs?: Record<string, string | number>;
  available?: boolean;
  alreadyAdded?: boolean;
  unavailableLabel?: string;
  locale?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  itemsAvailable?: number | null;
  /** @deprecated Prefer itemsAvailable. */
  availableQuantity?: number | null;
}

export interface ProductCardData {
  id?: string;
  title: string;
  brand?: string;
  category?: string;
  condition?: string;
  imageUrl?: string;
  images?: Array<{ src: string; alt?: string }>;
  description?: string;
  sku?: string;
  price?: number;
  compareAtPrice?: number;
  discountPercent?: number;
  currency?: string;
  currencyCountryCode?: string;
  addActionLabel?: string;
  unavailableLabel?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
  locale?: string;
  timeZone?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  badge?: string;
  specs?: Record<string, string | number>;
  variants?: ProductCardVariantData[];
}`,
    fields: [
      { name: "title", type: "string", required: true, description: "Primary product display title." },
      { name: "id", type: "string", required: false, description: "Unique product identifier or SKU code." },
      { name: "brand", type: "string", required: false, description: "Brand name displayed in the eyebrow header." },
      { name: "category", type: "string", required: false, description: "Product category tag overlaid on the visual gallery." },
      { name: "condition", type: "string", required: false, description: "Condition grade pill (e.g., 'Brand New', 'Refurbished')." },
      { name: "imageUrl", type: "string", required: false, description: "Fallback single hero image URL." },
      { name: "images", type: "Array<{ src: string; alt?: string }>", required: false, description: "List of carousel images with alt descriptions." },
      { name: "description", type: "string", required: false, description: "Short descriptive summary of technical specifications." },
      { name: "sku", type: "string", required: false, description: "Stock Keeping Unit string displayed with tag badge." },
      { name: "price", type: "number", required: false, description: "Current active selling price in standard currency units." },
      { name: "compareAtPrice", type: "number", required: false, description: "Original strike-through MSRP price for discount calculation." },
      { name: "discountPercent", type: "number", required: false, description: "Explicit or auto-computed percentage discount." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "ISO 4217 currency code (e.g. 'USD', 'EUR', 'GBP')." },
      { name: "currencyCountryCode", type: "string", required: false, description: "ISO 3166-1 alpha-2 country code associated with the displayed price." },
      { name: "addActionLabel", type: "string", required: false, description: "Optional custom label for the add action, such as 'Add to order'." },
      { name: "unavailableLabel", type: "string", required: false, description: "Optional label shown when the product cannot be added." },
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "BCP 47 formatting locale." },
      { name: "currencyDisplay", type: "'symbol' | 'narrowSymbol' | 'code'", required: false, description: "How the currency is rendered." },
      { name: "timeZone", type: "string", required: false, description: "Optional IANA time zone from the shared region format." },
      { name: "amountInMinorUnits", type: "boolean", required: false, default: "false", description: "Whether price amounts are supplied in minor currency units." },
      { name: "minorUnits", type: "number", required: false, default: "2", description: "Decimal places used when amounts are in minor units." },
      { name: "badge", type: "string", required: false, description: "Status or merchandising tag (e.g. 'High Velocity Stock')." },
      { name: "specs", type: "Record<string, string | number>", required: false, description: "Dynamic specification key-value pairs (Fabric, Weight, etc.)." },
      { name: "variants", type: "ProductCardVariantData[]", required: false, description: "Selectable color and size combinations. Each variant can provide its own image, SKU, price, and itemsAvailable stock count." },
      { name: "variants[].specs", type: "Record<string, string | number>", required: false, description: "Variant-specific metadata displayed with the selected option." },
      { name: "variants[].alreadyAdded", type: "boolean", required: false, description: "Marks a variant that is already in an order and disables adding it again." },
      { name: "variants[].itemsAvailable", type: "number | null", required: false, description: "Units available for this exact color/size variant; quantity controls cannot exceed this count." },
    ],
  },

  ProductSubDetailsComponent: {
    name: "ProductSubDetailsComponentData",
    description: "Variant information, specifications, location inventory, optional long-form descriptions, and warranty or return policy content.",
    typescriptInterface: `export interface ProductSubDetailsComponentData {
  productInformation: Array<[label: string, value: string]>;
  specifications: Array<[label: string, value: string]>;
  colorValue?: string;
  descriptionHtml?: string | null;
  notes?: string | null;
  modificationHtml?: string | null;
  pickupLocations?: Array<{ name: string; quantity: number; packageQuantity?: number | null }>;
  warrantyInformation?: string | null;
  returnPolicy?: string | null;
  returnWindowDays?: number;
}`,
    fields: [
      { name: "productInformation", type: "Array<[string, string]>", required: true, description: "Variant identifiers and catalog values such as SKU, certificate, HS code, country, condition, manufacture and expiry dates, availability, and quantity." },
      { name: "specifications", type: "Array<[string, string]>", required: true, description: "Dimensions, weight, color, model/UPC, and item handling flags." },
      { name: "colorValue", type: "string", required: false, description: "Color value used for the specification swatch." },
      { name: "descriptionHtml", type: "HTML string", required: false, description: "Sanitized rich-text description for this variant." },
      { name: "notes", type: "string", required: false, description: "Plain-text variant notes." },
      { name: "modificationHtml", type: "HTML string", required: false, description: "Sanitized modification or inspection details for this variant." },
      { name: "pickupLocations", type: "Array<{ name: string; quantity: number; packageQuantity?: number | null }>", required: false, description: "Location-specific product and optional package inventory rendered in a bounded, scrollable list." },
      { name: "warrantyInformation", type: "HTML string", required: false, description: "Sanitized HTML opened in the warranty dialog." },
      { name: "returnPolicy", type: "HTML string", required: false, description: "Sanitized HTML opened in the return policy dialog." },
      { name: "returnWindowDays", type: "number", required: false, description: "Optional return window shown on the policy button and dialog." },
    ],
  },

  ProductItemCard: {
    name: "PurchaseOrderLineItemData",
    description: "Purchase order line item record with thumbnail preview, variant tags, expandable metadata accordion, quantity editor, and remove actions.",
    typescriptInterface: `export interface PurchaseOrderLineItemData {
  productId: number | string;
  productVariantId?: number | string;
  title: string;
  variantLabel?: string;
  sku?: string;
  quantity: number;
  pricePerUnit: number;
  currency?: string;
  currencyCountryCode?: string;
  locale?: string;
  mainImageUrl?: string;
  lineTotal?: number;
}`,
    fields: [
      { name: "productId", type: "number | string", required: true, description: "Unique database ID of the parent product." },
      { name: "title", type: "string", required: true, description: "Display name of the line item." },
      { name: "quantity", type: "number", required: true, description: "Selected or ordered quantity." },
      { name: "pricePerUnit", type: "number", required: true, description: "Unit price for each item." },
      { name: "productVariantId", type: "number | string", required: false, description: "Optional specific variant ID." },
      { name: "variantLabel", type: "string", required: false, description: "Human-readable variant label (e.g. 'Black / XL')." },
      { name: "sku", type: "string", required: false, description: "Variant SKU string." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "ISO 4217 currency code shared by the unit price and item total." },
      { name: "currencyCountryCode", type: "string", required: false, description: "Optional ISO 3166-1 alpha-2 country code used to customize the currency flag in the price input." },
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "BCP 47 locale used to format the price and item total." },
      { name: "mainImageUrl", type: "string", required: false, description: "Thumbnail image URL." },
      { name: "lineTotal", type: "number", required: false, description: "Pre-computed line item total (quantity * pricePerUnit)." },
    ],
  },

  ProductPickerCard: {
    name: "ProductPickerItemData",
    description: "Item record used in product pickers, multi-select catalogs, and fulfillment line item selection.",
    typescriptInterface: `export interface ProductPickerItemData {
  productId: number | string;
  title: string;
  brand?: string;
  price: number;
  currency?: string;
  currencyCountryCode?: string;
  locale?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code";
  imageUrl?: string;
  sku?: string;
  category?: string;
  selected?: boolean;
}`,
    fields: [
      { name: "productId", type: "number | string", required: true, description: "Product identifier." },
      { name: "title", type: "string", required: true, description: "Item title." },
      { name: "price", type: "number", required: true, description: "Base product price." },
      { name: "brand", type: "string", required: false, description: "Brand name." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "ISO 4217 currency code used for the displayed price and editable price field." },
      { name: "currencyCountryCode", type: "string", required: false, description: "Optional ISO 3166-1 alpha-2 country code used to customize the flag in the price field." },
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "BCP 47 locale used for prices and quantities throughout the card." },
      { name: "currencyDisplay", type: "'symbol' | 'narrowSymbol' | 'code'", required: false, description: "How currency is shown consistently across the card." },
      { name: "imageUrl", type: "string", required: false, description: "Thumbnail image URL." },
      { name: "sku", type: "string", required: false, description: "Item SKU code." },
      { name: "category", type: "string", required: false, description: "Product category name." },
      { name: "selected", type: "boolean", required: false, default: "false", description: "Whether the card is currently selected." },
    ],
  },

  ProductImageGallery: {
    name: "ProductImageGalleryData",
    description: "Shared product image gallery with thumbnail, detail, and carousel layouts that use one photo modal.",
    typescriptInterface: `export interface ProductImageGalleryData {
  title?: string;
  images?: ProductGalleryImageSource;
  productId?: number;
  variantId?: number;
  variantLabel?: string;
  displayMode?: "details" | "thumbnail" | "carousel" | "grid";
  size?: number;
  fallbackLabel?: string;
  className?: string;
  testId?: string;
}`,
    fields: [
      { name: "title", type: "string", required: false, description: "Product name used in image labels and dialog text." },
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Images available in the thumbnail and modal gallery, provided as ordered records or a key-to-URL map." },
      { name: "productId", type: "number", required: false, description: "Product identifier used to associate the gallery with its record." },
      { name: "variantId", type: "number", required: false, description: "Variant identifier used to associate the gallery with its record." },
      { name: "variantLabel", type: "string", required: false, description: "Optional selected variant label." },
      { name: "displayMode", type: "'details' | 'thumbnail' | 'carousel' | 'grid'", required: false, default: "'thumbnail'", description: "Layout for a product detail view, compact thumbnail, carousel, or grid cell." },
      { name: "size", type: "number", required: false, description: "Optional square thumbnail size in pixels." },
      { name: "fallbackLabel", type: "string", required: false, default: "'P'", description: "Text shown when no image is available." },
      { name: "className", type: "string", required: false, description: "Optional embedding class." },
      { name: "testId", type: "string", required: false, description: "Optional stable test identifier." },
    ],
  },

  ProductVariantGridDetails: {
    name: "VariantGridItemData",
    description: "Tabular matrix data for SKU variant pricing, inventory availability, and weight.",
    typescriptInterface: `export interface VariantGridItemData {
  id: number | string;
  sku: string;
  label: string;
  price: number;
  weight?: string;
  available: number;
}`,
    fields: [
      { name: "id", type: "number | string", required: true, description: "Unique variant ID." },
      { name: "sku", type: "string", required: true, description: "Variant SKU." },
      { name: "label", type: "string", required: true, description: "Variant option label (e.g. Size/Color)." },
      { name: "price", type: "number", required: true, description: "Unit price for this specific variant." },
      { name: "available", type: "number", required: true, description: "Units available in stock." },
      { name: "weight", type: "string", required: false, description: "Formatted item weight." },
    ],
  },

  StorefrontFavouriteProductCard: {
    name: "StorefrontFavouriteProductData",
    description: "Customer wishlist and saved product card with quick-add variant selection.",
    typescriptInterface: `export interface StorefrontFavouriteProductData {
  productId: number | string;
  title: string;
  brand?: string;
  price: number;
  currency?: string;
  discount?: number;
  mainImageUrl?: string;
  sku?: string;
  certificate?: string;
  hsCode?: string;
  countryOfManufacture?: string;
  color?: string;
  colorLabel?: string;
  model?: string;
  upc?: string;
  length?: number;
  breadth?: number;
  height?: number;
  weightKgs?: number;
  warrantyInformation?: string;
  returnPolicy?: string;
  returnWindowDays?: number;
  variants?: Array<{ productVariantId: number; sizeLabel: string; price: number; availableQuantity: number }>;
}`,
    fields: [
      { name: "productId", type: "number | string", required: true, description: "Product identifier." },
      { name: "title", type: "string", required: true, description: "Product name." },
      { name: "price", type: "number", required: true, description: "Current price." },
      { name: "brand", type: "string", required: false, description: "Brand name." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency code." },
      { name: "discount", type: "number", required: false, description: "Discount percentage or amount." },
      { name: "mainImageUrl", type: "string", required: false, description: "Product thumbnail URL." },
      { name: "sku / certificate / hsCode / countryOfManufacture", type: "string", required: false, description: "Product information shown in the expandable details section." },
      { name: "length / breadth / height / weightKgs", type: "number", required: false, description: "Dimensions and weight shown under specifications." },
      { name: "color / colorLabel / model / upc", type: "string", required: false, description: "Color and product identifiers shown under specifications." },
      { name: "warrantyInformation / returnPolicy", type: "HTML string", required: false, description: "Policy content opened from the expanded product details." },
      { name: "returnWindowDays", type: "number", required: false, description: "Optional return-window label shown with the policy button." },
      { name: "variants", type: "Array<{ productVariantId: number; sizeLabel: string; price: number; availableQuantity: number }>", required: false, description: "Variants available for quick selection." },
    ],
  },

  // Order Feature
  OrderSummaryCard: {
    name: "OrderSummaryCardData",
    description: "Complete commercial order summary breakdown with subtotal, tax lines, shipping fees, discounts, and total.",
    typescriptInterface: `export interface OrderSummaryCardData {
  orderNumber: string;
  orderDate?: string;
  status?: string;
  itemsCount: number;
  subtotal: number;
  taxAmount: number;
  shippingAmount: number;
  discountAmount?: number;
  grandTotal: number;
  currency?: string;
}`,
    fields: [
      { name: "orderNumber", type: "string", required: true, description: "Unique order reference code (e.g. 'ORD-2026-9041')." },
      { name: "subtotal", type: "number", required: true, description: "Items subtotal before taxes and shipping." },
      { name: "taxAmount", type: "number", required: true, description: "Total calculated tax amount." },
      { name: "shippingAmount", type: "number", required: true, description: "Freight or courier delivery charge." },
      { name: "grandTotal", type: "number", required: true, description: "Final payable total." },
      { name: "itemsCount", type: "number", required: true, description: "Total line items in this order." },
      { name: "orderDate", type: "string", required: false, description: "Order creation timestamp." },
      { name: "status", type: "string", required: false, description: "Current order status (e.g. 'Processing', 'Delivered')." },
      { name: "discountAmount", type: "number", required: false, description: "Total promotional discount deducted." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "ISO currency code." },
    ],
  },

  StorefrontOrderSummary: {
    name: "StorefrontOrderSummaryData",
    description: "Storefront checkout sticky summary card showing item counts, tax, and order total.",
    typescriptInterface: `export interface StorefrontOrderSummaryData {
  itemsCount: number;
  subtotal: number;
  estimatedTax: number;
  shipping: number;
  orderTotal: number;
}`,
    fields: [
      { name: "itemsCount", type: "number", required: true, description: "Number of units in cart." },
      { name: "subtotal", type: "number", required: true, description: "Subtotal." },
      { name: "estimatedTax", type: "number", required: true, description: "Calculated sales tax." },
      { name: "shipping", type: "number", required: true, description: "Estimated shipping costs." },
      { name: "orderTotal", type: "number", required: true, description: "Total payable." },
    ],
  },

  // Order and billing cards
  StorefrontSavedPaymentMethodCard: {
    name: "StorefrontSavedPaymentMethodCardData",
    description: "Tokenized saved payment method metadata and its optional international billing contact details.",
    typescriptInterface: `export interface StorefrontSavedPaymentMethodBillingAddress {
  name?: string;
  email?: string;
  company?: string;
  line1?: string;
  line2?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
  phone?: string;
}

export interface StorefrontSavedPaymentMethodCardData {
  savedPaymentMethodId?: number | string;
  cardBrand?: string;
  cardNumber?: string | null;
  last4: string;
  expiryMonth?: number | string;
  expiryYear?: number | string;
  cardholderName?: string;
  nickname?: string;
  isDefault?: boolean;
  billingAddress?: StorefrontSavedPaymentMethodBillingAddress;
}`,
    fields: [
      { name: "savedPaymentMethodId", type: "number | string", required: false, description: "Unique ID for this tokenized wallet method." },
      { name: "cardBrand", type: "string", required: false, description: "Network brand (Visa, Mastercard, American Express, and others)." },
      { name: "cardNumber", type: "string", required: false, description: "Optional transient/demo card number for the show/hide control; use tokenized provider data in production." },
      { name: "last4", type: "string", required: true, description: "Last four digits from the tokenized payment method." },
      { name: "expiryMonth / expiryYear", type: "number | string", required: false, description: "Expiration month and year, formatted for display by the card." },
      { name: "cardholderName", type: "string", required: false, description: "Name displayed on the card." },
      { name: "nickname", type: "string", required: false, description: "User-friendly wallet label, such as Personal or Studio expenses." },
      { name: "isDefault", type: "boolean", required: false, default: "false", description: "Whether this is the default checkout method." },
      { name: "billingAddress", type: "StorefrontSavedPaymentMethodBillingAddress", required: false, description: "Billing name, email, company, address, region, postal code, country, and international phone." },
    ],
  },

  // Shipping Feature
  InventoryLocationCard: {
    name: "InventoryLocationCardData",
    description: "Warehouse facility stock summary card displaying available on-hand stock, reorder thresholds, and manager contact.",
    typescriptInterface: `export interface InventoryLocationCardData {
  id?: string;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  country?: string;
  onHand: number;
  reorderPoint?: number | null;
  maxStockLevel?: number | null;
  unitLabel?: string;
  restockDate?: string;
  contactName?: string;
  contactPhone?: string;
  contactEmail?: string;
  inventoryValue?: number;
  currency?: string;
  status?: string | null;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "Warehouse or fulfillment hub name." },
      { name: "onHand", type: "number", required: true, description: "Current inventory units physically in stock." },
      { name: "code", type: "string", required: false, description: "Warehouse facility code." },
      { name: "address", type: "string", required: false, description: "Street address." },
      { name: "city", type: "string", required: false, description: "City location." },
      { name: "country", type: "string", required: false, description: "Country name or ISO code." },
      { name: "reorderPoint", type: "number", required: false, description: "Minimum inventory threshold before trigger." },
      { name: "unitLabel", type: "string", required: false, default: "'units'", description: "Measurement unit label." },
      { name: "contactName", type: "string", required: false, description: "Facility manager name." },
      { name: "contactEmail", type: "string", required: false, description: "Contact email." },
      { name: "inventoryValue", type: "number", required: false, description: "Total financial valuation of on-hand inventory." },
      { name: "status", type: "string", required: false, description: "Operating status (e.g. 'Operational', 'Low Stock')." },
    ],
  },

  PackageCard: {
    name: "PackageCardData",
    description: "Shipping parcel container specification card showing physical dimensions, weight, capacity, and materials.",
    typescriptInterface: `export interface PackageCardData {
  id?: string;
  name: string;
  code?: string;
  quantity?: number;
  dimensions?: { length: number; width: number; height: number; unit?: string };
  weight?: number;
  weightUnit?: string;
  capacity?: number;
  capacityUnit?: string;
  price?: number;
  currency?: string;
  featured?: boolean;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "Package box or container model name." },
      { name: "dimensions", type: "{ length: number; width: number; height: number; unit?: string }", required: false, description: "Box length, width, and height with units." },
      { name: "weight", type: "number", required: false, description: "Tare weight of the empty box." },
      { name: "weightUnit", type: "string", required: false, default: "'kg'", description: "Unit of weight (kg, lbs)." },
      { name: "capacity", type: "number", required: false, description: "Maximum payload capacity." },
      { name: "capacityUnit", type: "string", required: false, default: "'kg'", description: "Capacity weight unit." },
      { name: "featured", type: "boolean", required: false, default: "false", description: "Highlights recommended packaging." },
    ],
  },

  PickupLocationCard: {
    name: "PickupLocationCardData",
    description: "Customer click-and-collect station overview card with opening hours and contact details.",
    typescriptInterface: `export interface PickupLocationCardData {
  id?: string;
  name: string;
  address: string;
  hours?: string;
  contactPhone?: string;
  status?: string;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "Pickup depot name." },
      { name: "address", type: "string", required: true, description: "Physical street address." },
      { name: "hours", type: "string", required: false, description: "Operating hours string." },
      { name: "contactPhone", type: "string", required: false, description: "Contact telephone." },
      { name: "status", type: "string", required: false, description: "Availability status." },
    ],
  },

  PickupLocationProductCard: {
    name: "PickupLocationProductData",
    description: "Product inventory availability breakdown for local store pickup.",
    typescriptInterface: `export interface PickupLocationProductData {
  id: number | string;
  locationName: string;
  availableQuantity: number;
  reservedQuantity?: number;
  leadTimeDays?: number;
}`,
    fields: [
      { name: "id", type: "number | string", required: true, description: "Location product relation ID." },
      { name: "locationName", type: "string", required: true, description: "Store name." },
      { name: "availableQuantity", type: "number", required: true, description: "Units in local stock." },
      { name: "reservedQuantity", type: "number", required: false, default: "0", description: "Units reserved by other orders." },
      { name: "leadTimeDays", type: "number", required: false, default: "0", description: "Days needed for transfer if out of stock." },
    ],
  },

  ShipmentHeader: {
    name: "ShipmentHeaderData",
    description: "Top-level dispatch banner card showing carrier tracking number, courier service, and delivery ETA.",
    typescriptInterface: `export interface ShipmentHeaderData {
  id: string;
  shipmentNumber: string;
  carrier: string;
  trackingNumber: string;
  status: string;
  dispatchDate?: string;
  estimatedDelivery?: string;
}`,
    fields: [
      { name: "id", type: "string", required: true, description: "Shipment ID." },
      { name: "shipmentNumber", type: "string", required: true, description: "Shipment reference code." },
      { name: "carrier", type: "string", required: true, description: "Logistics courier partner." },
      { name: "trackingNumber", type: "string", required: true, description: "Consignment tracking number." },
      { name: "status", type: "string", required: true, description: "Shipment status." },
      { name: "dispatchDate", type: "string", required: false, description: "Date of dispatch." },
      { name: "estimatedDelivery", type: "string", required: false, description: "Estimated delivery ETA." },
    ],
  },

  ShipmentPackagesList: {
    name: "ShipmentPackagesData",
    description: "Container list card itemizing boxes, parcels, weights, and items in a delivery shipment.",
    typescriptInterface: `export interface ShipmentPackagesData {
  shipmentId: string;
  packages: Array<{ id: number | string; packageNumber: string; weight: string; dimensions?: string; itemsCount: number }>;
}`,
    fields: [
      { name: "shipmentId", type: "string", required: true, description: "Parent shipment ID." },
      { name: "packages", type: "Array<{ id: number | string; packageNumber: string; weight: string; dimensions?: string; itemsCount: number }>", required: true, description: "List of packed parcels in shipment." },
    ],
  },

  // Customer Feature
  ClientCard: {
    name: "ClientCardData",
    description: "B2B client enterprise profile card displaying account tiers, industry, location, and key metrics.",
    typescriptInterface: `export interface ClientCardData {
  id?: string;
  name: string;
  clientCode?: string;
  description?: string;
  industry?: string;
  location?: string;
  logoUrl?: string;
  status?: string;
  plan?: string;
  accentColor?: string;
  metrics?: Array<{ label: string; value: string | number }>;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "Client enterprise company name." },
      { name: "clientCode", type: "string", required: false, description: "Short corporate client code." },
      { name: "description", type: "string", required: false, description: "Account overview." },
      { name: "industry", type: "string", required: false, description: "Industry sector." },
      { name: "location", type: "string", required: false, description: "Headquarters location." },
      { name: "status", type: "string", required: false, description: "Contract status (e.g. 'Active', 'Pending')." },
      { name: "plan", type: "string", required: false, description: "Subscription tier." },
      { name: "metrics", type: "Array<{ label: string; value: string | number }>", required: false, description: "Key account metrics (Orders, Revenue, etc.)." },
    ],
  },

  SupportTicketCard: {
    name: "SupportTicketCardData",
    description: "Customer service inquiry card showing ticket status, priority badges, requester, and assigned agent.",
    typescriptInterface: `export interface SupportTicketCardData {
  id?: string;
  ticketNumber: string;
  summary: string;
  status: "open" | "in-progress" | "waiting" | "resolved" | string;
  priority?: "low" | "normal" | "high" | "urgent" | string;
  createdAt: string | Date;
  requester?: { name: string; email?: string; phone?: string; phoneCountryCode?: string; avatarUrl?: string };
  assignee?: string;
  category?: string;
}`,
    fields: [
      { name: "ticketNumber", type: "string", required: true, description: "Unique ticket identifier (e.g. 'TKT-4819')." },
      { name: "summary", type: "string", required: true, description: "Short problem summary." },
      { name: "status", type: "string", required: true, description: "Resolution status." },
      { name: "createdAt", type: "string | Date", required: true, description: "Ticket creation date." },
      { name: "priority", type: "string", required: false, default: "'normal'", description: "Priority level." },
      { name: "requester", type: "{ name: string; email?: string; phone?: string; phoneCountryCode?: string; avatarUrl?: string }", required: false, description: "Customer contact info; phone and email render as links, and avatarUrl optionally displays the requester photo." },
      { name: "assignee", type: "string", required: false, description: "Support agent assigned to ticket." },
      { name: "category", type: "string", required: false, description: "Inquiry topic category." },
    ],
  },

  AddressCards: {
    name: "AddressCardsData",
    description: "Responsive read-only address cards with international contact details.",
    typescriptInterface: `export interface AddressCardsData {
  addresses: readonly AddressCardData[];
  emptyText?: string;
  minCardWidth?: string;
  maxCardWidth?: string;
}

export interface AddressCardData {
  id?: string | number;
  type?: string;
  nickname?: string;
  primary?: boolean;
  recipient?: string;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  email?: string;
  phone?: string;
}`,
    fields: [
      { name: "addresses", type: "readonly AddressCardData[]", required: true, description: "Address records rendered as cards." },
      { name: "emptyText", type: "string", required: false, default: "'No addresses on file.'", description: "Empty-list message." },
      { name: "minCardWidth", type: "string", required: false, default: "'24rem'", description: "Minimum width of each card." },
      { name: "maxCardWidth", type: "string", required: false, default: "'38rem'", description: "Maximum width of each card." },
    ],
  },

  ProspectFinderSearchPanel: {
    name: "ProspectFinderData",
    description: "B2B sales lead filter panel with query input, industry tags, and verified email toggles.",
    typescriptInterface: `export interface ProspectFinderData {
  query?: string;
  industry?: string;
  location?: string;
  minEmployees?: number;
  hasVerifiedEmail?: boolean;
}`,
    fields: [
      { name: "query", type: "string", required: false, description: "Keywords or company name." },
      { name: "industry", type: "string", required: false, description: "Industry filter." },
      { name: "location", type: "string", required: false, description: "Target geography." },
      { name: "minEmployees", type: "number", required: false, description: "Company size lower bound." },
      { name: "hasVerifiedEmail", type: "boolean", required: false, default: "true", description: "Filter to verified leads." },
    ],
  },

  StorefrontAddressBookCard: {
    name: "StorefrontAddressBookCardData",
    description: "Saved storefront address data rendered with recipient, postal address, contact links, and primary status.",
    typescriptInterface: `export interface StorefrontAddressBookCardData {
  addressId: number;
  addressType?: string | null;
  isPrimary?: boolean | null;
  streetAddress?: string | null;
  streetAddress2?: string | null;
  streetAddress3?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  countryCode?: string | null;
  nameOnAddress?: string | null;
  emailOnAddress?: string | null;
  phoneOnAddress?: string | null;
}`,
    fields: [
      { name: "addressId", type: "number", required: true, description: "Address identifier." },
      { name: "addressType", type: "string", required: false, description: "Address label used by the card when no typeLabel is provided." },
      { name: "isPrimary", type: "boolean", required: false, description: "Shows the primary-address badge." },
      { name: "streetAddress / streetAddress2 / streetAddress3", type: "string", required: false, description: "Street lines displayed in order." },
      { name: "city / state / postalCode / country", type: "string", required: false, description: "Locality and country lines." },
      { name: "countryCode", type: "string", required: false, description: "Optional ISO 3166-1 alpha-2 country code used to display a country flag." },
      { name: "nameOnAddress", type: "string", required: false, description: "Recipient displayed above the postal address." },
      { name: "emailOnAddress / phoneOnAddress", type: "string", required: false, description: "Contact values displayed as links when their href props are supplied." },
    ],
  },

  // User & Identity Feature
  LoginOpsCard: {
    name: "LoginOpsCardData",
    description: "Configurable sign-in form card with identity branding, field state, validation feedback, and submit actions.",
    typescriptInterface: `import type { ReactNode, FormEventHandler } from "react";

export interface LoginOpsCardData {
  logo?: ReactNode;
  tagline?: ReactNode;
  title?: ReactNode;
  subtitle?: ReactNode;
  email?: string;
  password?: string;
  rememberMe?: boolean;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  onForgotPassword?: () => void;
  isSubmitting?: boolean;
}`,
    fields: [
      { name: "logo / tagline", type: "ReactNode", required: false, description: "Optional brand content above the sign-in form." },
      { name: "title / subtitle", type: "ReactNode", required: false, description: "Sign-in heading and supporting copy." },
      { name: "email / password", type: "string", required: false, description: "Optional controlled values; the card can manage field values when omitted." },
      { name: "rememberMe", type: "boolean", required: false, description: "Current remember-me state; use defaultRememberMe for an uncontrolled initial value." },
      { name: "onSubmit", type: "FormEventHandler<HTMLFormElement>", required: false, description: "Application handler for a valid form submission." },
      { name: "onForgotPassword", type: "() => void", required: false, description: "Optional forgot-password action." },
      { name: "isSubmitting", type: "boolean", required: false, description: "Disables fields and actions while authentication is in progress." },
    ],
  },
  UserProfileCard: {
    name: "UserProfileCardData",
    description: "Profile fields rendered by UserProfileCard, including contact details and saved addresses.",
    typescriptInterface: `import type { AddressCardData } from "@simplishelf/opscards";

export interface UserProfileCardData {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  role?: string;
  dateOfBirth?: Date | string | null;
  profilePicture?: string | null;
  addresses: AddressCardData[];
  title?: string;
  subtitle?: string;
}`,
    fields: [
      { name: "firstName / lastName", type: "string", required: false, description: "User's display name and avatar initials." },
      { name: "email / phone", type: "string", required: false, description: "Contact details shown as actionable links." },
      { name: "role", type: "string", required: false, description: "Role or access level." },
      { name: "dateOfBirth", type: "Date | string", required: false, description: "Date of birth formatted for display." },
      { name: "profilePicture", type: "string", required: false, description: "Optional avatar image URL." },
      { name: "addresses", type: "AddressCardData[]", required: true, description: "Saved addresses displayed in address cards." },
      { name: "title / subtitle", type: "string", required: false, description: "Optional profile heading and supporting text." },
    ],
  },

  UserGroupCard: {
    name: "UserGroupCardData",
    description: "Team group identity card displaying its name, purpose, identifier, and membership count.",
    typescriptInterface: `export interface UserGroupCardData {
  name: string;
  description?: string;
  code?: string;
  memberCount?: number;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "Security group or team name." },
      { name: "description", type: "string", required: false, description: "Group responsibilities summary." },
      { name: "code", type: "string", required: false, description: "Internal group identifier." },
      { name: "memberCount", type: "number", required: false, description: "Number of assigned users." },
    ],
  },

  PermissionCard: {
    name: "PermissionCardData",
    description: "Granular access right toggle card showing permission key, scope, and grant switch.",
    typescriptInterface: `export interface PermissionCardData {
  id?: string;
  name: string;
  code: string;
  category?: string;
  granted: boolean;
  description?: string;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "Human-readable permission title." },
      { name: "code", type: "string", required: true, description: "Machine-readable RBAC slug (e.g. 'orders.edit')." },
      { name: "granted", type: "boolean", required: true, description: "Whether the permission is active." },
      { name: "category", type: "string", required: false, description: "Grouping module." },
      { name: "description", type: "string", required: false, description: "Explanation of security capabilities." },
    ],
  },

  PermissionCategoryCard: {
    name: "PermissionCategoryData",
    description: "Accordion section card holding a group of related RBAC permissions.",
    typescriptInterface: `export interface PermissionCategoryData {
  category: string;
  description?: string;
  permissions: PermissionCardData[];
}`,
    fields: [
      { name: "category", type: "string", required: true, description: "Category title (e.g. 'Catalog Management')." },
      { name: "permissions", type: "PermissionCardData[]", required: true, description: "Child permissions list." },
      { name: "description", type: "string", required: false, description: "Scope description." },
    ],
  },

  OpsStorefrontIdentityGuidance: {
    name: "IdentityGuidanceData",
    description: "Guidance banner card outlining multi-tenant auth and customer session scopes.",
    typescriptInterface: `export interface IdentityGuidanceData {
  tenantId: string;
  customerName?: string;
  authProvider?: string;
  ssoEnabled?: boolean;
}`,
    fields: [
      { name: "tenantId", type: "string", required: true, description: "Workspace tenant ID." },
      { name: "customerName", type: "string", required: false, description: "Signed-in user identity." },
      { name: "authProvider", type: "string", required: false, default: "'SAML / Okta'", description: "Identity provider name." },
      { name: "ssoEnabled", type: "boolean", required: false, default: "true", description: "Whether enterprise SSO is enforced." },
    ],
  },

  // Metrics Feature
  MetricCard: {
    name: "MetricCardData",
    description: "KPI telemetry card featuring numerical value, percentage trend delta, sparkline chart, and comparison period.",
    typescriptInterface: `export interface MetricCardData {
  id?: string;
  label: string;
  value: string | number;
  format?: "number" | "currency" | "percent" | "plain";
  currency?: string;
  prefix?: string;
  suffix?: string;
  change?: number;
  comparisonLabel?: string;
  detail?: string;
  trend?: number[];
}`,
    fields: [
      { name: "label", type: "string", required: true, description: "KPI metric title." },
      { name: "value", type: "string | number", required: true, description: "Current numerical or formatted value." },
      { name: "format", type: "string", required: false, default: "'number'", description: "Auto-formatting rule ('number', 'currency', 'percent')." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency symbol if formatting as currency." },
      { name: "change", type: "number", required: false, description: "Percentage delta from previous period." },
      { name: "comparisonLabel", type: "string", required: false, default: "'vs last month'", description: "Baseline period description." },
      { name: "trend", type: "number[]", required: false, description: "Historical data point array for SVG sparkline." },
    ],
  },

  // Content Feature
  OpsContentCard: {
    name: "OpsContentCardData",
    description: "Generic container card supporting header badges, body content, and action button slots.",
    typescriptInterface: `export interface OpsContentCardData {
  title: string;
  subtitle?: string;
  content: string;
  badge?: string;
  actions?: Array<{ label: string; primary?: boolean }>;
}`,
    fields: [
      { name: "title", type: "string", required: true, description: "Card header title." },
      { name: "content", type: "string", required: true, description: "Body text or markdown content." },
      { name: "subtitle", type: "string", required: false, description: "Supporting subtitle." },
      { name: "badge", type: "string", required: false, description: "Header pill tag." },
      { name: "actions", type: "Array<{ label: string; primary?: boolean }>", required: false, description: "Button actions array." },
    ],
  },

  EventDetailsCard: {
    name: "EventDetailsCardData",
    description: "Calendar scheduling card showing date, time, physical/virtual location, host, and attendees.",
    typescriptInterface: `export interface EventDetailsCardData {
  id?: string;
  title: string;
  startAt: string | Date;
  endAt?: string | Date;
  location?: string;
  organizer?: { name: string; email?: string; role?: string };
  attendees?: Array<{ name: string; avatarUrl?: string }>;
  attendeeCount?: number;
  priority?: string;
  status?: string;
}`,
    fields: [
      { name: "title", type: "string", required: true, description: "Event title." },
      { name: "startAt", type: "string | Date", required: true, description: "Start timestamp." },
      { name: "endAt", type: "string | Date", required: false, description: "End timestamp." },
      { name: "location", type: "string", required: false, description: "Meeting room or link." },
      { name: "organizer", type: "{ name: string; email?: string }", required: false, description: "Host details." },
      { name: "attendees", type: "Array<{ name: string; avatarUrl?: string }>", required: false, description: "Participant avatar list." },
    ],
  },

  // Chat Feature
  ReviewThread: {
    name: "ReviewThreadData",
    description: "Customer feedback thread with star rating, verified buyer badge, and community replies.",
    typescriptInterface: `export interface ReviewThreadData {
  id: string;
  rating: number;
  author: string;
  date: string;
  comment: string;
  verified?: boolean;
  replies?: Array<{ author: string; text: string; date: string }>;
}`,
    fields: [
      { name: "id", type: "string", required: true, description: "Review ID." },
      { name: "rating", type: "number", required: true, description: "Star count (1-5)." },
      { name: "author", type: "string", required: true, description: "Customer name." },
      { name: "comment", type: "string", required: true, description: "Review text." },
      { name: "date", type: "string", required: true, description: "Date of post." },
      { name: "verified", type: "boolean", required: false, default: "false", description: "Verified buyer flag." },
    ],
  },

  CommentThread: {
    name: "CommentThreadData",
    description: "Discussion comment thread supporting nested replies, timestamps, and emoji reactions.",
    typescriptInterface: `export interface CommentThreadData {
  id: number | string;
  author: string;
  avatarUrl?: string;
  createdAt: string;
  text: string;
  replies?: CommentThreadData[];
}`,
    fields: [
      { name: "id", type: "number | string", required: true, description: "Comment identifier." },
      { name: "author", type: "string", required: true, description: "Commenter name." },
      { name: "text", type: "string", required: true, description: "Message body." },
      { name: "createdAt", type: "string", required: true, description: "Timestamp." },
      { name: "avatarUrl", type: "string", required: false, description: "Avatar photo." },
      { name: "replies", type: "CommentThreadData[]", required: false, description: "Nested responses." },
    ],
  },

  // Toast Feature
  ToastContainer: {
    name: "ToastContainerConfig",
    description: "Configuration object for global toast alert dispatch and viewport positioning.",
    typescriptInterface: `export interface ToastContainerConfig {
  position?: "top-right" | "top-left" | "bottom-right" | "bottom-left" | "top-center" | "bottom-center";
  autoCloseMs?: number;
  limit?: number;
}`,
    fields: [
      { name: "position", type: "string", required: false, default: "'bottom-right'", description: "Screen anchor corner." },
      { name: "autoCloseMs", type: "number", required: false, default: "4000", description: "Milliseconds before automatic dismissal." },
      { name: "limit", type: "number", required: false, default: "5", description: "Maximum simultaneous notifications." },
    ],
  },

};

/**
 * Returns the documented DataSchemaDoc for any component by name or type,
 * or generates an inferred schema structure if not explicitly defined.
 */
export function getSchemaForComponent(componentName: string, props?: Array<{ name: string; type: string }>): DataSchemaDoc {
  if (COMPONENT_SCHEMAS[componentName]) {
    return COMPONENT_SCHEMAS[componentName];
  }

  // Look for a 'data' or 'item' prop
  const safeProps = Array.isArray(props) ? props : [];
  const dataProp = safeProps.find((p) => p && (p.name === "data" || p.name === "item" || p.name?.endsWith("Data")));
  const schemaName = dataProp ? dataProp.type : `${componentName}Data`;

  if (COMPONENT_SCHEMAS[schemaName]) {
    return COMPONENT_SCHEMAS[schemaName];
  }

  // Generate a clean default schema document
  return {
    name: schemaName,
    description: `Defines the expected input data record for ${componentName}.`,
    typescriptInterface: `export interface ${schemaName} {
  id?: string | number;
  [key: string]: unknown;
}`,
    fields: [
      { name: "id", type: "string | number", required: false, description: "Unique identifier for this record." },
      { name: "...", type: "unknown", required: false, description: "Custom fields configured for this component." },
    ],
  };
}

