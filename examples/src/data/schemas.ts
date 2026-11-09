import type { DataSchemaDoc } from "../types";

export const COMPONENT_SCHEMAS: Record<string, DataSchemaDoc> = {
  // Product Feature
  ProductCard: {
    name: "ProductCardData",
    description: "Structured product catalog record rendered by ProductCard, featuring pricing, multi-image gallery, specs, and stock badges.",
    typescriptInterface: `export interface ProductCardData {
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
  locale?: string;
  badge?: string;
  specs?: Record<string, string | number>;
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
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "BCP 47 formatting locale." },
      { name: "badge", type: "string", required: false, description: "Status or merchandising tag (e.g. 'High Velocity Stock')." },
      { name: "specs", type: "Record<string, string | number>", required: false, description: "Dynamic specification key-value pairs (Fabric, Weight, etc.)." },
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
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency code for formatting prices." },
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
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency code." },
      { name: "imageUrl", type: "string", required: false, description: "Thumbnail image URL." },
      { name: "sku", type: "string", required: false, description: "Item SKU code." },
      { name: "category", type: "string", required: false, description: "Product category name." },
      { name: "selected", type: "boolean", required: false, default: "false", description: "Whether the card is currently selected." },
    ],
  },

  ProductDetailsExpanded: {
    name: "ProductDetailsData",
    description: "Comprehensive product information payload for expanded drawers, modal views, and edit sheets.",
    typescriptInterface: `export interface ProductDetailsData {
  id: string;
  title: string;
  description: string;
  price: number;
  sku: string;
  category: string;
  variants?: Array<{ id: string; label: string; price: number; stock: number }>;
  images?: string[];
}`,
    fields: [
      { name: "id", type: "string", required: true, description: "Product ID." },
      { name: "title", type: "string", required: true, description: "Product name." },
      { name: "description", type: "string", required: true, description: "Detailed product description." },
      { name: "price", type: "number", required: true, description: "Base price." },
      { name: "sku", type: "string", required: true, description: "Base SKU." },
      { name: "category", type: "string", required: true, description: "Product category." },
      { name: "variants", type: "Array<{ id: string; label: string; price: number; stock: number }>", required: false, description: "Variants list." },
      { name: "images", type: "string[]", required: false, description: "Image gallery URLs." },
    ],
  },

  ProductBasicInfoSection: {
    name: "ProductBasicInfoData",
    description: "Core descriptive metadata for product editors and admin overview cards.",
    typescriptInterface: `export interface ProductBasicInfoData {
  title: string;
  brand?: string;
  category?: string;
  condition?: string;
  tags?: string[];
}`,
    fields: [
      { name: "title", type: "string", required: true, description: "Product title." },
      { name: "brand", type: "string", required: false, description: "Brand name." },
      { name: "category", type: "string", required: false, description: "Primary category." },
      { name: "condition", type: "string", required: false, description: "Condition status." },
      { name: "tags", type: "string[]", required: false, description: "Associated search and filter tags." },
    ],
  },

  ProductVariantsSection: {
    name: "ProductVariantsSectionData",
    description: "Configuration for product variant selection tabs and attribute chips.",
    typescriptInterface: `export interface ProductVariantsSectionData {
  variants: Array<{ id: number | string; label: string; price: number; stock: number }>;
  selectedVariantId?: number | string;
}`,
    fields: [
      { name: "variants", type: "Array<{ id: number | string; label: string; price: number; stock: number }>", required: true, description: "List of available product variants." },
      { name: "selectedVariantId", type: "number | string", required: false, description: "Currently active variant ID." },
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

  ProductItemsSection: {
    name: "ProductItemsSectionData",
    description: "Container model for rendering a list of order or invoice product items.",
    typescriptInterface: `export interface ProductItemsSectionData {
  items: PurchaseOrderLineItemData[];
  readOnly?: boolean;
}`,
    fields: [
      { name: "items", type: "PurchaseOrderLineItemData[]", required: true, description: "List of product line items." },
      { name: "readOnly", type: "boolean", required: false, default: "false", description: "Whether editing is disabled." },
    ],
  },

  ProductReviewsSection: {
    name: "ProductReviewData",
    description: "Customer review record with star rating, verified status, and feedback text.",
    typescriptInterface: `export interface ProductReviewData {
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified?: boolean;
}`,
    fields: [
      { name: "author", type: "string", required: true, description: "Reviewer full name or username." },
      { name: "rating", type: "number", required: true, description: "Numerical star rating (1 to 5)." },
      { name: "date", type: "string", required: true, description: "Review publication timestamp." },
      { name: "comment", type: "string", required: true, description: "Customer review text." },
      { name: "verified", type: "boolean", required: false, default: "false", description: "Whether the purchase was verified." },
    ],
  },

  ProductActionsSection: {
    name: "ProductActionsData",
    description: "Action toolbar buttons for add-to-cart, wishlist, or fulfillment actions.",
    typescriptInterface: `export interface ProductActionsData {
  primaryLabel?: string;
  secondaryLabel?: string;
  disabled?: boolean;
  loading?: boolean;
}`,
    fields: [
      { name: "primaryLabel", type: "string", required: false, default: "'Add to Order'", description: "Label on primary CTA button." },
      { name: "secondaryLabel", type: "string", required: false, default: "'Save Draft'", description: "Label on secondary button." },
      { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables button interactions." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Shows loading spinner state." },
    ],
  },

  ProductImageCarousel: {
    name: "ProductCarouselImageData",
    description: "Media gallery carousel data for cycling through high-resolution product photography.",
    typescriptInterface: `export interface ProductCarouselImageData {
  images: Array<{ src: string; alt?: string }>;
  activeIndex?: number;
}`,
    fields: [
      { name: "images", type: "Array<{ src: string; alt?: string }>", required: true, description: "List of image objects." },
      { name: "activeIndex", type: "number", required: false, default: "0", description: "Active zero-based image index." },
    ],
  },

  ProductDetailsImageGallery: {
    name: "ProductGalleryImageData",
    description: "Grid thumbnail strip and zoomable image gallery structure.",
    typescriptInterface: `export interface ProductGalleryImageData {
  images: Array<{ src: string; alt?: string }>;
  showThumbnails?: boolean;
}`,
    fields: [
      { name: "images", type: "Array<{ src: string; alt?: string }>", required: true, description: "List of image items." },
      { name: "showThumbnails", type: "boolean", required: false, default: "true", description: "Controls thumbnail bar visibility." },
    ],
  },

  ProductCardVisual: {
    name: "ProductVisualData",
    description: "Lightweight storefront product card focusing on clean image presentation and instant price checks.",
    typescriptInterface: `export interface ProductVisualData {
  title: string;
  brand?: string;
  imageUrl?: string;
  price: number;
  discountPercent?: number;
  currency?: string;
}`,
    fields: [
      { name: "title", type: "string", required: true, description: "Product name." },
      { name: "price", type: "number", required: true, description: "Price value." },
      { name: "brand", type: "string", required: false, description: "Brand name." },
      { name: "imageUrl", type: "string", required: false, description: "Cover image URL." },
      { name: "discountPercent", type: "number", required: false, description: "Percentage discount." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency symbol." },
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

  OrderLineItemCard: {
    name: "OrderLineItemCardData",
    description: "Detailed line item row card displaying product title, image, SKU, unit price, quantity, tax, and calculated subtotal.",
    typescriptInterface: `export interface OrderLineItemCardData {
  id?: string;
  productTitle: string;
  productImageUrl?: string;
  sku?: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  subtotal?: number;
  taxAmount?: number;
  currency?: string;
  status?: string;
}`,
    fields: [
      { name: "productTitle", type: "string", required: true, description: "Item title." },
      { name: "quantity", type: "number", required: true, description: "Quantity ordered." },
      { name: "unitPrice", type: "number", required: true, description: "Unit price per item." },
      { name: "sku", type: "string", required: false, description: "Stock keeping unit code." },
      { name: "variant", type: "string", required: false, description: "Variant specifications (color, size)." },
      { name: "subtotal", type: "number", required: false, description: "Computed item total." },
      { name: "taxAmount", type: "number", required: false, description: "Applicable tax amount." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency code." },
      { name: "status", type: "string", required: false, description: "Fulfillment status for this line." },
    ],
  },

  GrandTotalSummary: {
    name: "GrandTotalSummaryData",
    description: "Compact financial total calculation card for checkout steps and payment verification.",
    typescriptInterface: `export interface GrandTotalSummaryData {
  subtotal: number;
  shippingAmount: number;
  taxAmount: number;
  discountAmount?: number;
  grandTotal: number;
  currency?: string;
}`,
    fields: [
      { name: "subtotal", type: "number", required: true, description: "Gross sum of line items." },
      { name: "shippingAmount", type: "number", required: true, description: "Shipping delivery fee." },
      { name: "taxAmount", type: "number", required: true, description: "Sales tax total." },
      { name: "grandTotal", type: "number", required: true, description: "Final payable total amount." },
      { name: "discountAmount", type: "number", required: false, description: "Deducted promotional savings." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency code." },
    ],
  },

  PurchaseOrderProductCard: {
    name: "PurchaseOrderProductData",
    description: "B2B purchase order product verification card showing ordered vs received counts.",
    typescriptInterface: `export interface PurchaseOrderProductData {
  id: string;
  title: string;
  sku: string;
  orderedQuantity: number;
  receivedQuantity: number;
  unitCost: number;
  currency?: string;
}`,
    fields: [
      { name: "id", type: "string", required: true, description: "Item ID." },
      { name: "title", type: "string", required: true, description: "Product name." },
      { name: "sku", type: "string", required: true, description: "Product SKU." },
      { name: "orderedQuantity", type: "number", required: true, description: "Total quantity ordered on PO." },
      { name: "receivedQuantity", type: "number", required: true, description: "Quantity physically received in warehouse." },
      { name: "unitCost", type: "number", required: true, description: "Contractual purchase cost per unit." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency." },
    ],
  },

  PurchaseOrderFinancialsPanel: {
    name: "PurchaseOrderFinancialsData",
    description: "Detailed procurement financials panel showing line total, customs, shipping, and payment terms.",
    typescriptInterface: `export interface PurchaseOrderFinancialsData {
  subtotal: number;
  totalTax: number;
  freight: number;
  insurance?: number;
  grandTotal: number;
  currency?: string;
  paymentTerms?: string;
}`,
    fields: [
      { name: "subtotal", type: "number", required: true, description: "Goods subtotal." },
      { name: "totalTax", type: "number", required: true, description: "Taxes and duties." },
      { name: "freight", type: "number", required: true, description: "Freight shipping costs." },
      { name: "grandTotal", type: "number", required: true, description: "Net payable PO total." },
      { name: "insurance", type: "number", required: false, description: "Cargo insurance." },
      { name: "paymentTerms", type: "string", required: false, description: "Agreed terms (e.g. 'Net 30', 'Due upon receipt')." },
    ],
  },

  PurchaseOrderShipmentsPanel: {
    name: "PurchaseOrderShipmentsData",
    description: "Multi-shipment tracker panel for tracking incoming carrier dispatches.",
    typescriptInterface: `export interface PurchaseOrderShipmentsData {
  shipments: Array<{ id: string; trackingNumber: string; carrier: string; eta: string; status: string }>;
}`,
    fields: [
      { name: "shipments", type: "Array<{ id: string; trackingNumber: string; carrier: string; eta: string; status: string }>", required: true, description: "List of tracked shipment dispatches." },
    ],
  },

  FulfillmentPlannerDialog: {
    name: "FulfillmentPlannerData",
    description: "Modal planner data for allocating order items to carrier shipments and delivery dates.",
    typescriptInterface: `export interface FulfillmentPlannerData {
  orderId: string;
  items: Array<{ id: string; title: string; quantity: number }>;
  availableCarriers: string[];
  suggestedDate?: string;
}`,
    fields: [
      { name: "orderId", type: "string", required: true, description: "Order reference ID." },
      { name: "items", type: "Array<{ id: string; title: string; quantity: number }>", required: true, description: "Allocated items." },
      { name: "availableCarriers", type: "string[]", required: true, description: "Available logistics partners." },
      { name: "suggestedDate", type: "string", required: false, description: "Target dispatch date." },
    ],
  },

  StorefrontCartItemCard: {
    name: "StorefrontCartItemData",
    description: "Customer cart row card with quantity controls, image thumbnail, and remove action.",
    typescriptInterface: `export interface StorefrontCartItemData {
  id: string;
  title: string;
  variant?: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}`,
    fields: [
      { name: "id", type: "string", required: true, description: "Cart line item ID." },
      { name: "title", type: "string", required: true, description: "Product title." },
      { name: "price", type: "number", required: true, description: "Price." },
      { name: "quantity", type: "number", required: true, description: "Selected quantity." },
      { name: "variant", type: "string", required: false, description: "Variant descriptor." },
      { name: "imageUrl", type: "string", required: false, description: "Thumbnail image URL." },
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

  // Payments Feature
  StorefrontCreditCard: {
    name: "CreditCardData",
    description: "Realistic embossed credit card visual component with chip, brand logo, and masked account number.",
    typescriptInterface: `export interface CreditCardData {
  cardNumber: string;
  cardHolder: string;
  expiryMonth: string;
  expiryYear: string;
  brand?: "visa" | "mastercard" | "amex" | "discover" | string;
  cvv?: string;
}`,
    fields: [
      { name: "cardNumber", type: "string", required: true, description: "Full or masked 16-digit card number." },
      { name: "cardHolder", type: "string", required: true, description: "Cardholder name." },
      { name: "expiryMonth", type: "string", required: true, description: "2-digit expiry month." },
      { name: "expiryYear", type: "string", required: true, description: "2-digit or 4-digit expiry year." },
      { name: "brand", type: "string", required: false, default: "'visa'", description: "Card network brand." },
      { name: "cvv", type: "string", required: false, description: "3 or 4-digit security code." },
    ],
  },

  StorefrontSavedPaymentMethodCard: {
    name: "SavedPaymentMethodData",
    description: "Saved vault payment method card for fast one-click checkout.",
    typescriptInterface: `export interface SavedPaymentMethodData {
  id: string;
  brand: string;
  last4: string;
  expiryDate: string;
  isDefault?: boolean;
}`,
    fields: [
      { name: "id", type: "string", required: true, description: "Vault payment method ID." },
      { name: "brand", type: "string", required: true, description: "Network brand (Visa, Mastercard, etc.)." },
      { name: "last4", type: "string", required: true, description: "Last four digits of card." },
      { name: "expiryDate", type: "string", required: true, description: "Formatted expiration date (MM/YY)." },
      { name: "isDefault", type: "boolean", required: false, default: "false", description: "Whether this card is the default payment method." },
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
  requester?: { name: string; email?: string; phone?: string };
  assignee?: string;
  category?: string;
}`,
    fields: [
      { name: "ticketNumber", type: "string", required: true, description: "Unique ticket identifier (e.g. 'TKT-4819')." },
      { name: "summary", type: "string", required: true, description: "Short problem summary." },
      { name: "status", type: "string", required: true, description: "Resolution status." },
      { name: "createdAt", type: "string | Date", required: true, description: "Ticket creation date." },
      { name: "priority", type: "string", required: false, default: "'normal'", description: "Priority level." },
      { name: "requester", type: "{ name: string; email?: string; phone?: string }", required: false, description: "Customer contact info." },
      { name: "assignee", type: "string", required: false, description: "Support agent assigned to ticket." },
      { name: "category", type: "string", required: false, description: "Inquiry topic category." },
    ],
  },

  AddressCards: {
    name: "AddressCardsData",
    description: "Address selection grid card for billing and delivery location management.",
    typescriptInterface: `export interface AddressCardsData {
  addresses: Array<{
    id: string | number;
    type: "billing" | "shipping" | string;
    recipient: string;
    street: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    isDefault?: boolean;
  }>;
  selectedId?: string | number;
}`,
    fields: [
      { name: "addresses", type: "Array<AddressCardItem>", required: true, description: "List of address records." },
      { name: "selectedId", type: "string | number", required: false, description: "Currently selected address ID." },
    ],
  },

  AddressPopoverCard: {
    name: "AddressPopoverData",
    description: "Compact floating popover card for instant address preview and quick copying.",
    typescriptInterface: `export interface AddressPopoverData {
  recipient: string;
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone?: string;
  type?: string;
}`,
    fields: [
      { name: "recipient", type: "string", required: true, description: "Name on package." },
      { name: "street", type: "string", required: true, description: "Street and suite." },
      { name: "city", type: "string", required: true, description: "City." },
      { name: "postalCode", type: "string", required: true, description: "Postal or ZIP code." },
      { name: "country", type: "string", required: true, description: "Country." },
      { name: "phone", type: "string", required: false, description: "Contact number." },
    ],
  },

  AddressDetailsView: {
    name: "AddressDetailsData",
    description: "Read-only formatted address view card with Google Maps jump links.",
    typescriptInterface: `export interface AddressDetailsData {
  street: string;
  unit?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}`,
    fields: [
      { name: "street", type: "string", required: true, description: "Street address." },
      { name: "city", type: "string", required: true, description: "City." },
      { name: "postalCode", type: "string", required: true, description: "ZIP / Postal code." },
      { name: "country", type: "string", required: true, description: "Country." },
      { name: "unit", type: "string", required: false, description: "Apartment or suite number." },
      { name: "state", type: "string", required: false, description: "State or province code." },
    ],
  },

  ClientAddressesSection: {
    name: "ClientAddressesData",
    description: "Customer profile section managing verified corporate shipping and billing addresses.",
    typescriptInterface: `export interface ClientAddressesData {
  clientId: string;
  billingAddress?: AddressDetailsData;
  shippingAddresses: AddressDetailsData[];
}`,
    fields: [
      { name: "clientId", type: "string", required: true, description: "Client reference ID." },
      { name: "shippingAddresses", type: "AddressDetailsData[]", required: true, description: "List of delivery locations." },
      { name: "billingAddress", type: "AddressDetailsData", required: false, description: "Primary billing address." },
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
    name: "StorefrontAddressData",
    description: "Saved customer address card with edit, delete, and set-as-default actions.",
    typescriptInterface: `export interface StorefrontAddressData {
  id: number | string;
  recipient: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}`,
    fields: [
      { name: "id", type: "number | string", required: true, description: "Address identifier." },
      { name: "recipient", type: "string", required: true, description: "Full name." },
      { name: "addressLine1", type: "string", required: true, description: "Street address line." },
      { name: "city", type: "string", required: true, description: "City." },
      { name: "postalCode", type: "string", required: true, description: "ZIP or postal code." },
      { name: "country", type: "string", required: true, description: "Country." },
      { name: "isDefault", type: "boolean", required: false, default: "false", description: "Default shipping address." },
    ],
  },

  // User & Identity Feature
  UserProfileCard: {
    name: "UserProfileCardData",
    description: "Team member identity card with avatar, role badges, contact details, and department tags.",
    typescriptInterface: `export interface UserProfileCardData {
  id?: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role?: string;
  department?: string;
  status?: "active" | "invited" | "suspended" | string;
  lastActive?: string;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "User full display name." },
      { name: "email", type: "string", required: true, description: "Corporate email address." },
      { name: "avatarUrl", type: "string", required: false, description: "Profile photo URL." },
      { name: "role", type: "string", required: false, default: "'Member'", description: "Access level or job title." },
      { name: "department", type: "string", required: false, description: "Internal business unit." },
      { name: "status", type: "string", required: false, default: "'active'", description: "Account lifecycle status." },
    ],
  },

  UserGroupCard: {
    name: "UserGroupCardData",
    description: "Access control team group card displaying member count, permission count, and admin status.",
    typescriptInterface: `export interface UserGroupCardData {
  id?: string;
  name: string;
  description?: string;
  memberCount: number;
  permissionsCount?: number;
  isDefault?: boolean;
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "Security group or team name." },
      { name: "memberCount", type: "number", required: true, description: "Number of assigned users." },
      { name: "description", type: "string", required: false, description: "Group responsibilities summary." },
      { name: "permissionsCount", type: "number", required: false, description: "Total RBAC permissions assigned." },
      { name: "isDefault", type: "boolean", required: false, default: "false", description: "Auto-assigned to new joiners." },
    ],
  },

  UserAvatar: {
    name: "UserAvatarData",
    description: "Circular avatar with automatic fallback initials and online presence indicator.",
    typescriptInterface: `export interface UserAvatarData {
  name: string;
  src?: string;
  size?: "small" | "normal" | "large";
  status?: "online" | "offline" | "busy";
}`,
    fields: [
      { name: "name", type: "string", required: true, description: "User name used to compute initials." },
      { name: "src", type: "string", required: false, description: "Image source URL." },
      { name: "size", type: "string", required: false, default: "'normal'", description: "Display size token." },
      { name: "status", type: "string", required: false, description: "Live presence dot status." },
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

  ToastItem: {
    name: "ToastItemData",
    description: "Single toast notification alert with tone icons, title, and optional action link.",
    typescriptInterface: `export interface ToastItemData {
  id: string;
  title?: string;
  message: string;
  tone?: "info" | "success" | "warning" | "error";
  duration?: number;
}`,
    fields: [
      { name: "id", type: "string", required: true, description: "Toast instance ID." },
      { name: "message", type: "string", required: true, description: "Notification body copy." },
      { name: "tone", type: "string", required: false, default: "'info'", description: "Visual mood ('info', 'success', 'warning', 'error')." },
      { name: "title", type: "string", required: false, description: "Optional bold headline." },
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

