import { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ProductCard,
  ProductItemCard,
  ProductPickerCard,
  ProductSubDetailsComponent,
  ProductStockLocationList,
  ProductImageGallery,
  ProductVariantGridDetails,
  StorefrontFavouriteProductCard,
  StorefrontPressable,
  GridPackageDetailsCell,
  GridProductDetailsCell,
  InventoryLocationCard,
  type InventoryLocationCardData,
  PackageCard,
  type PackageCardData,
  OpsText,
  type ProductSubDetailsComponentData,
  type ProductStockLocation,
} from "@simplishelf/opscards";
import {
  sampleProductData,
  sampleProductCards,
  sampleLineItem,
  sampleStorefrontProduct,
  sampleGridPackageDetails,
  sampleGridProductDetails,
  sampleInventoryHub,
  samplePackage,
  sampleGalleryImages,
  sampleGalleryImageVariants,
} from "./data";

const getProductPreviewAssetUrl = (path: string): string =>
  typeof window === "undefined" ? path : new URL(path, window.location.origin).toString();

const samplePickupLocationCities = [
  "Toronto", "Austin", "Vancouver", "Denver", "Chicago", "Atlanta", "Seattle", "Boston", "Miami", "Phoenix",
  "New York", "San Diego", "Portland", "Dallas", "Montreal", "Calgary", "Ottawa", "Quebec City", "Edmonton", "Winnipeg",
];
const samplePickupLocationFacilities = [
  "North Warehouse", "South Warehouse", "East Distribution Center", "West Distribution Center", "Central Fulfillment Hub",
  "Returns Depot", "Regional Logistics Center", "Lakeside Warehouse", "Harbor Fulfillment Center", "Valley Distribution Hub",
];

const samplePickupLocations = Array.from({ length: 200 }, (_, index) => ({
  name: `${samplePickupLocationCities[Math.floor(index / samplePickupLocationFacilities.length)]} ${samplePickupLocationFacilities[index % samplePickupLocationFacilities.length]}`,
  quantity: 8 + ((index * 17) % 93),
  packageQuantity: 1 + ((index * 7) % 12),
}));

const sampleProductSubDetailsData: ProductSubDetailsComponentData = {
  productInformation: [
    ["Variant ID", "8401"],
    ["Variant", "XL / Black"],
    ["SKU", "ARC-TS-089-XL-BLK"],
    ["Catalog price", "$245.00 USD"],
    ["Variant discount", "15% off"],
    ["Certificate", "OEKO-TEX® STANDARD 100 · 23.HCA.84123"],
    ["HS code", "6201.40.90"],
    ["Country", "Canada"],
    ["Condition", "New with Tags"],
    ["Date of manufacture", "Sep 14, 2026"],
    ["Expiry date", "Sep 14, 2031"],
    ["Available from", "Nov 24, 2026 · 9:00 AM · America/Toronto"],
    ["Available quantity", "186"],
  ],
  pricing: {
    listPrice: 245,
    discount: 15,
    isDiscountPercent: true,
    currency: "USD",
    locale: "en-US",
  },
  specifications: [
    ["Dimensions", "42 × 32 × 8 cm"],
    ["Weight", "0.78 kg"],
    ["Color value", "#0f172a"],
    ["Model / UPC", "ARC-TS-089 / 850041239817"],
    ["Modified", "No"],
    ["Alcohol", "No"],
    ["Hazardous material", "Yes"],
  ],
  colorValue: "#0f172a",
  descriptionHtml: "<p>Waterproof three-layer shell with sealed seams, breathable lining, and reinforced panels for daily warehouse and outdoor use.</p><ul><li>Weather-resistant outer fabric</li><li>Two reinforced utility pockets</li><li>Adjustable cuffs and hood</li></ul>",
  notes: "Keep away from open flame. Store in a cool, dry place between uses.",
  modificationHtml: "<p><strong>Inspection update:</strong> zipper pull replaced and seam integrity verified on Oct 2, 2026.</p>",
  pickupLocations: samplePickupLocations,
  warrantyInformation: sampleLineItem.product?.warrantyInformation,
  returnPolicy: sampleLineItem.product?.returnPolicy,
  returnWindowDays: sampleLineItem.product?.returnWindowDays,
};

export const productComponents: ComponentDoc[] = [
  {
    id: "product-card",
    name: "ProductCard",
    category: "Product",
    description: "Responsive product catalog with Amazon-style multi-pack options, color and size selections, dynamic combination pricing, out-of-stock cancel indicators, variant-specific images, specs, and add-to-cart actions.",
    tags: ["Catalog", "Merchandising", "B2B Storefront", "Multi-Pack", "Amazon Variants"],
    props: [
      { name: "data", type: "ProductCardData | ProductCardData[]", required: false, description: "One product record or an array of products rendered as a responsive card grid." },
      { name: "products", type: "ProductCardData[]", required: false, description: "Array alias for data when rendering a responsive multi-product grid." },
      { name: "onClick", type: "(data: ProductCardData) => void", required: false, description: "Card click handler supporting mouse and keyboard navigation." },
      { name: "onHover", type: "(data: ProductCardData) => void", required: false, description: "Called when the pointer enters the product card." },
      { name: "className", type: "string", required: false, description: "Custom class for the single card or product grid container." },
      { name: "style", type: "CSSProperties", required: false, description: "Inline sizing and layout overrides for the single card or grid container." },
      { name: "isFavorite", type: "boolean", required: false, default: "false", description: "Controls the favorite state in single-product mode." },
      { name: "onFavoriteToggle", type: "(isFavorite: boolean, data: ProductCardData) => void", required: false, description: "Called for each card when its favorite state changes." },
      { name: "onRemoveFromCart", type: "(data: ProductCardData) => void", required: false, description: "Optional remove action for products already in a cart." },
      { name: "onVariantChange", type: "(variant: ProductCardVariantData, data: ProductCardData) => void", required: false, description: "Called when color or size selection changes." },
      { name: "onAddToCart", type: "(data: ProductCardData, variant?: ProductCardVariantData) => void", required: false, description: "Optional. Adds a cart button and receives the selected product variant." },
      { name: "onQuantityChange", type: "(quantity: number, data: ProductCardData, variant?: ProductCardVariantData) => void", required: false, description: "Receives quantity changes for the selected variant; zero removes it from the cart." },
      { name: "promoChip", type: "{ label: string; color: string }", required: false, description: "Optional per-product promotional chip, such as Deal, Black Friday Deal, or Rollback. The card uses the supplied label and CSS color." },
      { name: "renderImageGallery", type: "(params: { data; variant?; images }) => ReactNode", required: false, description: "Optional custom image gallery renderer; the default uses ProductImageGallery with its shared modal." },
    ],
    code: `import { ProductCard, type ProductCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const products: ProductCardData[] = [
  {
    id: "PROD-101",
    title: "Thermal Shell Heavyweight Parka",
    brand: "ARC-OPS APPAREL",
    category: "Outerwear & Insulation",
    promoChip: { label: "Black Friday Deal", color: "#17191b" },
    imageUrl: "/products/quilted-jacket.jpg",
    description: "Durable waterproof shell engineered for cold chain warehouse logistics.",
    sku: "ARC-TS-089-BLK",
    price: 245,
    compareAtPrice: 289,
    currency: "USD",
    badge: "High Velocity Stock",
    specs: { Fabric: "3-Layer GORE-TEX", Weight: "780 g", Rating: "-25°C Cold Rating" },
    variants: [
      { id: "black-s", color: "#17191b", colorLabel: "Black", sizeLabel: "S", sku: "ARC-TS-089-S-BLK", imageUrl: "/products/quilted-jacket.jpg", itemsAvailable: 8 },
      { id: "black-m", color: "#17191b", colorLabel: "Black", sizeLabel: "M", sku: "ARC-TS-089-M-BLK", imageUrl: "/products/quilted-jacket.jpg", itemsAvailable: 12 },
      { id: "olive-s", color: "#65745b", colorLabel: "Olive", sizeLabel: "S", sku: "ARC-TS-089-S-OLV", imageUrl: "/products/outerwear-rack.jpg", itemsAvailable: 6 },
      { id: "olive-m", color: "#65745b", colorLabel: "Olive", sizeLabel: "M", sku: "ARC-TS-089-M-OLV", imageUrl: "/products/outerwear-rack.jpg", itemsAvailable: 9 },
    ],
  },
  {
    id: "PROD-102",
    title: "Field Utility Jacket",
    brand: "NORTHLINE SUPPLY",
    category: "Workwear",
    promoChip: { label: "Rollback", color: "#b45309" },
    imageUrl: "/products/field-jacket.svg",
    description: "Weather-ready canvas jacket with reinforced pockets for field teams.",
    sku: "NL-048-OLV",
    price: 148,
    compareAtPrice: 179,
    currency: "USD",
    specs: { Fabric: "Organic cotton canvas", Weight: "620 g", Fit: "Relaxed" },
    variants: [
      { id: "olive-s", color: "#65745b", colorLabel: "Olive", sizeLabel: "S", sku: "NL-048-S-OLV", imageUrl: "/products/field-jacket.svg", itemsAvailable: 14 },
      { id: "olive-m", color: "#65745b", colorLabel: "Olive", sizeLabel: "M", sku: "NL-048-M-OLV", imageUrl: "/products/field-jacket.svg", itemsAvailable: 10 },
      { id: "sand-s", color: "#c4ad8a", colorLabel: "Sand", sizeLabel: "S", sku: "NL-048-S-SND", imageUrl: "/products/outerwear-rack.jpg", itemsAvailable: 7 },
      { id: "sand-m", color: "#c4ad8a", colorLabel: "Sand", sizeLabel: "M", sku: "NL-048-M-SND", imageUrl: "/products/outerwear-rack.jpg", itemsAvailable: 5 },
    ],
  },
  {
    id: "PROD-103",
    title: "Mobile Packing Kit",
    brand: "OPSFIELD GEAR",
    category: "Packaging",
    imageUrl: "/products/packing-kit.svg",
    description: "A durable kit for mobile packing and warehouse handoffs.",
    sku: "OFG-PK-220",
    price: 86.5,
    currency: "USD",
    specs: { Material: "Recycled nylon", Capacity: "22 L", Compartments: 6 },
  },
];

export default function ProductCardExample() {
  return (
    <ProductCard
      data={products}
      onFavoriteToggle={(isFavorite, p) => console.log(p.title, isFavorite)}
      onVariantChange={(variant, p) => console.log("Selected variant:", p.title, variant)}
      onAddToCart={(p, variant) => console.log("Added to cart:", p.title, variant)}
      onQuantityChange={(quantity, p, variant) => console.log("Cart quantity changed:", p.title, variant, quantity)}
      onClick={(p) => alert(\`Selected: \${p.title}\`)}
      onHover={(p) => console.log("Hovered product:", p.title)}
      className="product-card-example"
      style={{ width: "100%" }}
    />
  );
}`,
    render: () => (
      <ProductCard
        data={sampleProductCards}
        onFavoriteToggle={(isFavorite, p) => console.log("Favorite:", p.title, isFavorite)}
        onVariantChange={(variant, p) => console.log("Selected variant:", p.title, variant)}
        onAddToCart={(p, variant) => console.log("Added to cart:", p.title, variant)}
        onQuantityChange={(quantity, p, variant) => console.log("Cart quantity changed:", p.title, variant, quantity)}
        onClick={(p) => console.log("Clicked product:", p.title)}
        onHover={(p) => console.log("Hovered product:", p.title)}
        className="product-card-example"
        style={{ width: "100%" }}
      />
    ),
  },
  {
    id: "product-item-card",
    name: "ProductItemCard",
    category: "Product",
    description: "Purchase order line item card with thumbnail preview, variant tags, expandable metadata accordion, quantity editor, and remove actions.",
    tags: ["Purchase Orders", "Invoicing", "Line Items"],
    props: [
      { name: "item", type: "PurchaseOrderLineItemData", required: true, description: "Order line item details (title, SKU, quantity, unit price, taxes)." },
      { name: "isExpanded", type: "boolean", required: false, default: "false", description: "Whether the collapsible variant and technical specs are open." },
      { name: "isView", type: "boolean", required: false, default: "false", description: "Read-only mode hiding edit triggers." },
      { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables editable controls and actions." },
      { name: "onToggleExpand", type: "() => void", required: false, description: "Triggered when user clicks the accordion header." },
      { name: "onRemove", type: "() => void", required: false, description: "Callback when the delete button is pressed." },
      { name: "onQuantityChange", type: "(quantity: number) => void", required: false, description: "Callback when quantity field changes." },
      { name: "onUpdateProduct", type: "(productId: number, variantId: number | undefined, quantity: number, pricePerUnit: number) => void", required: false, description: "Receives the edited quantity and unit price together." },
      { name: "taxAmount", type: "number", required: false, description: "Tax amount shown in the item total." },
      { name: "taxRatePercent", type: "number", required: false, description: "Tax rate shown beside the tax row." },
      { name: "taxPending", type: "boolean", required: false, default: "false", description: "Shows a calculating state while tax is pending." },
      { name: "taxMessage", type: "string", required: false, description: "Fallback tax text when no amount is available." },
      { name: "imageGalleryTrigger", type: "ReactNode", required: false, description: "Optional host-provided gallery trigger replacing the built-in image button." },
    ],
    code: `import React, { useState } from "react";
import { ProductItemCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductItemCardExample() {
  const [expanded, setExpanded] = useState(true);
  const [qty, setQty] = useState(24);
  const item = {
    productId: 101,
    productVariantId: 201,
    title: "Thermal Shell Heavyweight Parka",
    productTitle: "Thermal Shell Heavyweight Parka",
    variantLabel: "Small / Black",
    sku: "ARC-TS-089-S-BLK",
    quantity: qty,
    pricePerUnit: 229.5,
    currency: "USD",
    currencyCountryCode: "US",
    locale: "en-US",
    totalAvailableStock: 120,
    images: [
      { url: "/products/quilted-jacket.jpg", label: "Midnight Black parka" },
      { url: "/products/outerwear-rack.jpg", label: "Warehouse rack view" },
    ],
    product: {
      brand: "Arcteryx Pro",
      title: "Thermal Shell Heavyweight Parka",
      color: "#17191b",
      model: "ARC-TS-089",
      upc: "850041239817",
      countryOfManufacture: "Canada",
      length: 40,
      breadth: 30,
      height: 7,
      weightKgs: 0.74,
      warrantyInformation:
        "<h2>Lifetime limited warranty</h2><p>Coverage applies to the original purchaser and protects the parka against defects in materials and workmanship under normal use.</p><h3>What is covered</h3><ul><li>Waterproof shell delamination and seam construction defects.</li><li>Manufacturing defects in zippers, snaps, and other hardware.</li><li>Repair or replacement after the product is inspected by our service team.</li></ul><h3>How to request service</h3><ol><li>Contact support with your order number and product SKU.</li><li>Share clear photos and a description of the issue.</li><li>Follow the care and shipping instructions provided with your case.</li></ol><h3>Exclusions</h3><p>Normal wear, accidental damage, improper care, unauthorized alterations, and repairs by unauthorized service providers are not covered.</p>",
      returnPolicy:
        "<h2>30-day return and exchange policy</h2><p>Start a return or size exchange within 30 calendar days of delivery. The item must be unworn, unwashed, and returned with its original tags and packaging.</p><h3>Eligible items</h3><ul><li>Standard catalog items in original, resalable condition.</li><li>Size exchanges for the same style, subject to available inventory.</li><li>Items with a verified manufacturing defect or shipping damage.</li></ul><h3>How to start a return</h3><ol><li>Contact support with your order number and reason for return.</li><li>Wait for a return authorization and warehouse instructions.</li><li>Pack the item securely and include the authorization details.</li></ol><h3>Refunds and exchanges</h3><p>Refunds are issued to the original payment method after warehouse inspection. Approved warehouse exchanges ship at no charge. Return shipping for non-defective items may be deducted from the refund.</p><h3>Not eligible</h3><p>Worn or washed items, missing tags, customized products, and items marked final sale cannot be returned.</p>",
      returnWindowDays: 30,
    },
    variant: {
      sku: "ARC-TS-089-S-BLK",
      certificate: "OEKO-TEX® STANDARD 100 · 23.HCA.84123",
      hsCode: "6201.40.90",
      colorLabel: "Black",
      color: "#17191b",
      model: "ARC-TS-089",
      upc: "850041239817",
      countryOfManufacture: "Canada",
      sizeLabel: "Small",
      availableQuantity: 120,
      price: 245.0,
      length: 40,
      breadth: 30,
      height: 7,
      weightKgs: 0.74,
    },
  };

  return (
    <ProductItemCard
      item={item}
      isExpanded={expanded}
      onToggleExpand={() => setExpanded(!expanded)}
      onQuantityChange={(newQty) => setQty(newQty)}
      onRemove={() => alert("Item removed")}
      taxAmount={qty * item.pricePerUnit * 0.0825}
      taxRatePercent={8.25}
    />
  );
}`,
    render: function RenderProductItemCard() {
      const [expanded, setExpanded] = useState(true);
      const [qty, setQty] = useState(24);
      const [unitPrice, setUnitPrice] = useState(sampleLineItem.pricePerUnit);
      return (
        <ProductItemCard
          item={{ ...sampleLineItem, quantity: qty, pricePerUnit: unitPrice }}
          isExpanded={expanded}
          isView={false}
          disabled={false}
          onToggleExpand={() => setExpanded(!expanded)}
          onQuantityChange={(newQty) => setQty(newQty)}
          onUpdateProduct={(_productId, _variantId, newQty, newPrice) => {
            setQty(newQty);
            setUnitPrice(newPrice);
          }}
          onRemove={() => alert("Item removed")}
          taxAmount={qty * unitPrice * 0.0825}
          taxRatePercent={8.25}
          taxPending={false}
          taxMessage="Tax calculated for the selected shipping region."
          imageGalleryTrigger={null}
        />
      );
    },
  },
  {
    id: "product-picker-card",
    name: "ProductPickerCard",
    category: "Product",
    description: "Compact select-and-add card used inside purchase order builders and transfer requisitions.",
    tags: ["Selection", "Picker", "PO Builder"],
    props: [
      { name: "product", type: "ProductPickerProduct", required: true, description: "Product info with stock levels and available variants." },
      { name: "selectedProductLines", type: "Array<{ productId: number; productVariantId?: number }>", required: false, description: "List of currently selected product/variant lines." },
      { name: "onAdd", type: "(productId: number, variantId?: number, quantity?: number, price?: number) => void", required: true, description: "Callback when a variant is added." },
      { name: "renderImage", type: "(params: { variant; images }) => ReactNode", required: false, description: "Optional host-rendered image gallery for the selected variant." },
    ],
    code: `import React, { useState } from "react";
import { ProductPickerCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductPickerCardExample() {
  const [selectedLines, setSelectedLines] = useState<Array<{ productId: number; productVariantId?: number }>>([]);

  return (
    <ProductPickerCard
      product={{
        productId: 101,
        title: "Thermal Shell Heavyweight Parka",
        sku: "ARC-TS-089",
        brand: "Arcteryx Pro",
        condition: "NEW",
        price: 245.0,
        discount: 20,
        isDiscountPercent: true,
        currency: "USD",
        currencyCountryCode: "US",
        locale: "en-US",
        images: [
          { url: "/products/quilted-jacket.jpg", label: "Jacket detail" },
          { url: "/products/outerwear-rack.jpg", label: "Outerwear selection" },
        ],
        variants: [
          { productVariantId: 201, sizeLabel: "Small", colorLabel: "Black", color: "#17191b", sku: "ARC-089-S-BLK", availableQuantity: 14, price: 245.0, discount: 20, isDiscountPercent: true },
          { productVariantId: 202, sizeLabel: "Medium", colorLabel: "Olive", color: "#65745b", sku: "ARC-089-M-OLV", availableQuantity: 8, price: 245.0, discount: 20, isDiscountPercent: true },
          { productVariantId: 203, sizeLabel: "Large", colorLabel: "Navy", color: "#28384d", sku: "ARC-089-L-NVY", availableQuantity: 11, price: 259.5, discount: 20, isDiscountPercent: true, images: { main: "/products/outerwear-rack.jpg" } },
        ],
      }}
      selectedProductLines={selectedLines}
      onAdd={(productId, variantId) => {
        setSelectedLines([...selectedLines, { productId, productVariantId: variantId }]);
      }}
    />
  );
}`,
    render: function RenderProductPicker() {
      const [selectedLines, setSelectedLines] = useState<Array<{ productId: number; productVariantId?: number }>>([]);
      return (
        <ProductPickerCard
          product={{
            productId: 101,
            title: "Thermal Shell Heavyweight Parka",
            sku: "ARC-TS-089",
            brand: "Arcteryx Pro",
            condition: "NEW",
            price: 245.0,
            discount: 20,
            isDiscountPercent: true,
            currency: "USD",
            currencyCountryCode: "US",
            locale: "en-US",
            images: [
              { url: "/products/quilted-jacket.jpg", label: "Jacket detail" },
              { url: "/products/outerwear-rack.jpg", label: "Outerwear selection" },
            ],
            variants: [
              { productVariantId: 201, sizeLabel: "Small", colorLabel: "Black", color: "#17191b", sku: "ARC-089-S-BLK", availableQuantity: 14, price: 245.0, discount: 20, isDiscountPercent: true },
              { productVariantId: 202, sizeLabel: "Medium", colorLabel: "Olive", color: "#65745b", sku: "ARC-089-M-OLV", availableQuantity: 8, price: 245.0, discount: 20, isDiscountPercent: true },
              { productVariantId: 203, sizeLabel: "Large", colorLabel: "Navy", color: "#28384d", sku: "ARC-089-L-NVY", availableQuantity: 11, price: 259.5, discount: 20, isDiscountPercent: true, images: { main: "/products/outerwear-rack.jpg" } },
            ],
          }}
          selectedProductLines={selectedLines}
          onAdd={(productId, variantId) => {
            setSelectedLines((prev) => [...prev, { productId, productVariantId: variantId }]);
          }}
        />
      );
    },
  },
  {
    id: "product-variant-grid-details",
    name: "ProductVariantGridDetails",
    category: "Product",
    description: "Variant detail rows with product specifications, pricing, availability, and scrollable inventory-by-location totals for locations, products, and packages.",
    tags: ["Variant Table", "Dimensions", "Pricing Matrix"],
    props: [
      { name: "product", type: "ProductData", required: false, description: "Product wrapper containing product and variant identifiers." },
      { name: "variants", type: "ProductVariantGridInfo[]", required: false, description: "Variant rows with inventory, pricing, dates, and specifications." },
      { name: "pickupLocationId", type: "number", required: false, description: "Location ID used to show location-specific availability." },
      { name: "showZeroWhenUnmapped", type: "boolean", required: false, default: "false", description: "Shows zero for variants without a mapped quantity." },
      { name: "bleedLeft", type: "boolean", required: false, default: "true", description: "Aligns the grid with the parent section edge." },
      { name: "quantityVisible", type: "boolean", required: false, default: "false", description: "Shows variant quantity values." },
      { name: "quantityEditable", type: "boolean", required: false, default: "false", description: "Enables quantity editing when the quantity column is visible." },
      { name: "columnVisibilityModel", type: "Record<string, boolean>", required: false, description: "Column visibility overrides." },
      { name: "getQuantity", type: "(productId: number, variantId: number) => number | undefined", required: false, description: "Returns the displayed quantity for a variant." },
      { name: "onQuantityChange", type: "(productId: number, variantId: number, quantity: number) => void", required: false, description: "Called after a variant quantity changes." },
      { name: "formatDate", type: "(value?: string, format?: string, timezone?: string) => string", required: false, description: "Formats variant availability and expiry dates." },
      { name: "getConditionColor", type: "(condition: string) => ProductBadgeColor", required: false, description: "Maps a condition to its badge color." },
      { name: "getConditionLabel", type: "(condition: string) => string", required: false, description: "Formats the condition badge text." },
    ],
    code: `import React from "react";
import { ProductVariantGridDetails } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const locationBases = [
  "Austin Distribution Center", "Denver Fulfillment Hub", "Toronto North Warehouse", "Seattle Regional Depot", "Chicago Lakeside Hub",
  "Atlanta Distribution Center", "Phoenix Valley Warehouse", "Boston Harbor Depot", "Portland Returns Center", "Miami South Logistics Hub",
];
const locations50 = Array.from({ length: 50 }, (_, index) => ({
  pickupLocationId: 701 + index,
  locationName: locationBases[index % locationBases.length] + " · " + String(index + 1).padStart(2, "0"),
  availableStock: index === 0 ? 40 : 8 + ((index * 17) % 89),
  packageQuantity: 1 + ((index * 5) % 9),
}));

const variantSeeds = [
  { sku: "ARC-TS-S-BLK", sizeLabel: "Small", colorLabel: "Black", color: "#17191b", price: 245, discount: 15, isDiscountPercent: true, weightKgs: 0.74, length: 40, breadth: 30, height: 7, condition: "NEW", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-01T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/quilted-jacket.jpg", front: "/products/outerwear-rack.jpg" }, locationCount: 50, firstStock: 40 },
  { sku: "ARC-TS-M-BLK", sizeLabel: "Medium", colorLabel: "Black", color: "#17191b", price: 245, discount: 40, isDiscountPercent: false, weightKgs: 0.78, length: 42, breadth: 32, height: 8, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-04T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/outerwear-rack.jpg", details: "/products/quilted-jacket.jpg" }, locationCount: 3, firstStock: 120 },
  { sku: "ARC-TS-L-OLV", sizeLabel: "Large", colorLabel: "Olive", color: "#5d684f", price: 259.5, weightKgs: 0.82, length: 44, breadth: 34, height: 8, condition: "LIKE_NEW", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-08T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/field-jacket.svg", front: "/products/outerwear-rack.jpg" }, locationCount: 3, firstStock: 95 },
  { sku: "ARC-TS-XS-NVY", sizeLabel: "Extra Small", colorLabel: "Navy", color: "#263b58", price: 229, discount: 10, isDiscountPercent: true, weightKgs: 0.68, length: 38, breadth: 28, height: 6, condition: "NEW", countryOfManufacture: "United States", model: "ARC-TS-090", certificate: "Bluesign® Approved", itemAvailableFrom: "2026-11-12T09:00:00Z", expiryDate: "2028-01-15", images: { main: "/products/quilted-jacket.jpg", front: "/products/field-jacket.svg" }, locationCount: 4, firstStock: 64 },
  { sku: "ARC-TS-XL-CHR", sizeLabel: "Extra Large", colorLabel: "Charcoal", color: "#45484c", price: 279, discount: 25, isDiscountPercent: false, weightKgs: 0.91, length: 46, breadth: 36, height: 9, condition: "LIKE_NEW", countryOfManufacture: "Vietnam", model: "ARC-TS-091", certificate: "RDS Certified", itemAvailableFrom: "2026-11-16T09:00:00Z", expiryDate: "2028-02-01", images: { main: "/products/outerwear-rack.jpg", details: "/products/field-jacket.svg" }, locationCount: 6, firstStock: 88 },
  { sku: "ARC-TS-XXL-RED", sizeLabel: "2X Large", colorLabel: "Red", color: "#a63d3d", price: 299, discount: 20, isDiscountPercent: true, weightKgs: 1.02, length: 48, breadth: 38, height: 10, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-092", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-20T09:00:00Z", expiryDate: "2028-03-01", images: { main: "/products/field-jacket.svg", front: "/products/quilted-jacket.jpg" }, locationCount: 5, firstStock: 47 },
  { sku: "ARC-TS-S-SND", sizeLabel: "Small", colorLabel: "Sand", color: "#c8b99b", price: 235, weightKgs: 0.7, length: 40, breadth: 29, height: 7, condition: "NEW_WITH_TAGS", countryOfManufacture: "Portugal", model: "ARC-TS-093", certificate: "Global Recycled Standard", itemAvailableFrom: "2026-11-24T09:00:00Z", expiryDate: "2028-04-01", images: { main: "/products/quilted-jacket.jpg", details: "/products/field-jacket.svg" }, locationCount: 5, firstStock: 73 },
  { sku: "ARC-TS-M-FOR", sizeLabel: "Medium", colorLabel: "Forest Green", color: "#315842", price: 269, discount: 30, isDiscountPercent: false, weightKgs: 0.81, length: 42, breadth: 32, height: 8, condition: "NEW", countryOfManufacture: "United States", model: "ARC-TS-094", certificate: "Bluesign® Approved", itemAvailableFrom: "2026-11-28T09:00:00Z", expiryDate: "2028-05-01", images: { main: "/products/field-jacket.svg", front: "/products/outerwear-rack.jpg" }, locationCount: 7, firstStock: 112 },
  { sku: "ARC-TS-L-BRG", sizeLabel: "Large", colorLabel: "Burgundy", color: "#71384c", price: 289, discount: 12, isDiscountPercent: true, weightKgs: 0.88, length: 44, breadth: 34, height: 8, condition: "LIKE_NEW", countryOfManufacture: "Italy", model: "ARC-TS-095", certificate: "RDS Certified", itemAvailableFrom: "2026-12-02T09:00:00Z", expiryDate: "2028-06-01", images: { main: "/products/outerwear-rack.jpg", front: "/products/quilted-jacket.jpg" }, locationCount: 4, firstStock: 59 },
  { sku: "ARC-TS-XL-SLT", sizeLabel: "Extra Large", colorLabel: "Slate Blue", color: "#66788e", price: 315, discount: 40, isDiscountPercent: false, weightKgs: 0.96, length: 46, breadth: 36, height: 9, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-096", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-12-06T09:00:00Z", expiryDate: "2028-07-01", images: { main: "/products/quilted-jacket.jpg", details: "/products/outerwear-rack.jpg" }, locationCount: 8, firstStock: 101 },
];
const variants = variantSeeds.map(({ locationCount, firstStock, ...variant }, index) => ({
  ...variant,
  productId: 101,
  productVariantId: 201 + index,
  upc: String(850041239810 + index),
  currency: "USD",
  itemAvailableFromTimezone: "America/New_York",
  pickupLocations: index === 0 ? locations50 : Array.from({ length: locationCount }, (_, locationIndex) => ({
    pickupLocationId: 701 + locationIndex,
    locationName: locationBases[(locationIndex + index) % locationBases.length] + " · " + String(locationIndex + 1).padStart(2, "0"),
    availableStock: locationIndex === 0 ? firstStock : 8 + ((locationIndex * 17 + index * 11) % 89),
    packageQuantity: 1 + ((locationIndex * 5 + index) % 9),
  })),
  pickupLocationQuantities: { 701: firstStock },
}));

export default function VariantGridDetailsExample() {
  return (
    <ProductVariantGridDetails
      product={{ productId: 101, variants }}
      variants={variants}
      pickupLocationId={701}
      showZeroWhenUnmapped
      bleedLeft={false}
      quantityVisible
      quantityEditable
      columnVisibilityModel={{}}
      getQuantity={(productId, variantId) => variants.find((variant) => variant.productId === productId && variant.productVariantId === variantId)?.pickupLocationQuantities?.[701]}
      onQuantityChange={(productId, variantId, quantity) => console.log("Variant quantity:", productId, variantId, quantity)}
      formatDate={(value, _format, timezone) => value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: timezone ?? "America/New_York" }).format(new Date(value)) : "—"}
      getConditionColor={(condition) => condition.toLowerCase() === "new" ? "success" : "warning"}
      getConditionLabel={(condition) => condition.replaceAll("_", " ")}
    />
  );
}`,
    render: function RenderProductVariantGrid() {
      const locationBases = [
        "Austin Distribution Center", "Denver Fulfillment Hub", "Toronto North Warehouse", "Seattle Regional Depot", "Chicago Lakeside Hub",
        "Atlanta Distribution Center", "Phoenix Valley Warehouse", "Boston Harbor Depot", "Portland Returns Center", "Miami South Logistics Hub",
      ];
      const locations50 = Array.from({ length: 50 }, (_, index) => ({
        pickupLocationId: 701 + index,
        locationName: `${locationBases[index % locationBases.length]} · ${String(index + 11).padStart(2, "0")}`,
        availableStock: index === 0 ? 72 : 8 + ((index * 17) % 89),
        packageQuantity: index === 0 ? 1 : 1 + ((index * 5) % 9),
      }));
      const variantSeeds = [
        { sku: "ARC-TS-S-BLK", sizeLabel: "Small", colorLabel: "Black", color: "#17191b", price: 245, discount: 15, isDiscountPercent: true, weightKgs: 0.74, length: 40, breadth: 30, height: 7, condition: "NEW", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-01T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/field-jacket.svg", front: "/products/outerwear-rack.jpg" }, locationCount: 50, firstStock: 40 },
        { sku: "ARC-TS-M-BLK", sizeLabel: "Medium", colorLabel: "Black", color: "#17191b", price: 245, discount: 40, isDiscountPercent: false, weightKgs: 0.78, length: 42, breadth: 32, height: 8, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-04T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/quilted-jacket.jpg", details: "/products/outerwear-rack.jpg" }, locationCount: 3, firstStock: 120 },
        { sku: "ARC-TS-L-OLV", sizeLabel: "Large", colorLabel: "Olive", color: "#5d684f", price: 259.5, weightKgs: 0.82, length: 44, breadth: 34, height: 8, condition: "LIKE_NEW", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-08T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/outerwear-rack.jpg", front: "/products/field-jacket.svg" }, locationCount: 3, firstStock: 95 },
        { sku: "ARC-TS-XS-NVY", sizeLabel: "Extra Small", colorLabel: "Navy", color: "#263b58", price: 229, discount: 10, isDiscountPercent: true, weightKgs: 0.68, length: 38, breadth: 28, height: 6, condition: "NEW", countryOfManufacture: "United States", model: "ARC-TS-090", certificate: "Bluesign® Approved", itemAvailableFrom: "2026-11-12T09:00:00Z", expiryDate: "2028-01-15", images: { main: "/products/quilted-jacket.jpg", front: "/products/field-jacket.svg" }, locationCount: 4, firstStock: 64 },
        { sku: "ARC-TS-XL-CHR", sizeLabel: "Extra Large", colorLabel: "Charcoal", color: "#45484c", price: 279, discount: 25, isDiscountPercent: false, weightKgs: 0.91, length: 46, breadth: 36, height: 9, condition: "LIKE_NEW", countryOfManufacture: "Vietnam", model: "ARC-TS-091", certificate: "RDS Certified", itemAvailableFrom: "2026-11-16T09:00:00Z", expiryDate: "2028-02-01", images: { main: "/products/outerwear-rack.jpg", details: "/products/field-jacket.svg" }, locationCount: 6, firstStock: 88 },
        { sku: "ARC-TS-XXL-RED", sizeLabel: "2X Large", colorLabel: "Red", color: "#a63d3d", price: 299, discount: 20, isDiscountPercent: true, weightKgs: 1.02, length: 48, breadth: 38, height: 10, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-092", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-20T09:00:00Z", expiryDate: "2028-03-01", images: { main: "/products/field-jacket.svg", front: "/products/quilted-jacket.jpg" }, locationCount: 5, firstStock: 47 },
        { sku: "ARC-TS-S-SND", sizeLabel: "Small", colorLabel: "Sand", color: "#c8b99b", price: 235, weightKgs: 0.7, length: 40, breadth: 29, height: 7, condition: "NEW_WITH_TAGS", countryOfManufacture: "Portugal", model: "ARC-TS-093", certificate: "Global Recycled Standard", itemAvailableFrom: "2026-11-24T09:00:00Z", expiryDate: "2028-04-01", images: { main: "/products/quilted-jacket.jpg", details: "/products/field-jacket.svg" }, locationCount: 5, firstStock: 73 },
        { sku: "ARC-TS-M-FOR", sizeLabel: "Medium", colorLabel: "Forest Green", color: "#315842", price: 269, discount: 30, isDiscountPercent: false, weightKgs: 0.81, length: 42, breadth: 32, height: 8, condition: "NEW", countryOfManufacture: "United States", model: "ARC-TS-094", certificate: "Bluesign® Approved", itemAvailableFrom: "2026-11-28T09:00:00Z", expiryDate: "2028-05-01", images: { main: "/products/field-jacket.svg", front: "/products/outerwear-rack.jpg" }, locationCount: 7, firstStock: 112 },
        { sku: "ARC-TS-L-BRG", sizeLabel: "Large", colorLabel: "Burgundy", color: "#71384c", price: 289, discount: 12, isDiscountPercent: true, weightKgs: 0.88, length: 44, breadth: 34, height: 8, condition: "LIKE_NEW", countryOfManufacture: "Italy", model: "ARC-TS-095", certificate: "RDS Certified", itemAvailableFrom: "2026-12-02T09:00:00Z", expiryDate: "2028-06-01", images: { main: "/products/outerwear-rack.jpg", front: "/products/quilted-jacket.jpg" }, locationCount: 4, firstStock: 59 },
        { sku: "ARC-TS-XL-SLT", sizeLabel: "Extra Large", colorLabel: "Slate Blue", color: "#66788e", price: 315, discount: 40, isDiscountPercent: false, weightKgs: 0.96, length: 46, breadth: 36, height: 9, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-096", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-12-06T09:00:00Z", expiryDate: "2028-07-01", images: { main: "/products/quilted-jacket.jpg", details: "/products/outerwear-rack.jpg" }, locationCount: 8, firstStock: 101 },
      ];
      const variants = variantSeeds.map(({ locationCount, firstStock, ...variant }, index) => {
        const pkgTypes = ["Single Unit", "6-Pack Box", "24-Pack Master Carton"];
        const pkgQuantities = [1, 6, 24];
        const pkgIdx = index % pkgTypes.length;
        return {
          ...variant,
          productId: 101,
          productVariantId: 201 + index,
          upc: String(850041239810 + index),
          packageType: pkgTypes[pkgIdx],
          packageQuantity: pkgQuantities[pkgIdx],
          packageUnit: pkgIdx === 0 ? "unit" : pkgIdx === 1 ? "box" : "carton",
          currency: "USD",
          itemAvailableFromTimezone: "America/New_York",
          pickupLocations: index === 0 ? locations50 : Array.from({ length: locationCount }, (_, locationIndex) => ({
            pickupLocationId: 701 + locationIndex,
            locationName: `${locationBases[(locationIndex + index) % locationBases.length]} · ${String(locationIndex + 1).padStart(2, "0")}`,
            availableStock: locationIndex === 0 ? firstStock : 8 + ((locationIndex * 17 + index * 11) % 89),
            packageQuantity: 1 + ((locationIndex * 5 + index) % 9),
          })),
          pickupLocationQuantities: { 701: firstStock },
        };
      });
      return (
        <div style={{ width: "min(100%, 1240px)" }}>
          <ProductVariantGridDetails
            product={{ productId: 101, variants }}
            variants={variants}
            pickupLocationId={701}
            showZeroWhenUnmapped
            bleedLeft={false}
            quantityVisible
            quantityEditable
            columnVisibilityModel={{}}
            getQuantity={(_productId, variantId) => variants.find((variant) => variant.productVariantId === variantId)?.pickupLocationQuantities?.[701]}
            onQuantityChange={(productId, variantId, quantity) => console.log("Variant quantity:", productId, variantId, quantity)}
            formatDate={(value, _format, timezone) => value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: timezone ?? "America/New_York" }).format(new Date(value)) : "—"}
            getConditionColor={(condition) => condition.toLowerCase() === "new" ? "success" : "warning"}
            getConditionLabel={(condition) => condition.replaceAll("_", " ")}
          />
        </div>
      );
    },
  },
  {
    id: "storefront-favourite-product-card",
    name: "StorefrontFavouriteProductCard",
    category: "Product",
    description: "Compact customer-facing wishlist card with a product image, brand, title, selected variant, price, stock status, and a 'Move to cart' action. Additional product and policy details expand on demand.",
    tags: ["Wishlist", "Favourites", "Storefront"],
    props: [
      { name: "product", type: "Product", required: true, description: "Product item in favorites list." },
      { name: "imageUrl", type: "string | null", required: false, description: "Optional main image URL shown first in the product gallery." },
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Multi-photo gallery image records using src or url with optional alt text." },
      { name: "imageVariants", type: "ProductGalleryVariantSource[]", required: false, description: "Variant image records shown as tabs in the photo gallery modal." },
      { name: "priceLabel", type: "string", required: true, description: "Formatted current price." },
      { name: "originalPriceLabel", type: "string | null", required: false, description: "Formatted original price when discounted." },
      { name: "stockState", type: "'in-stock' | 'low-stock' | 'out-of-stock'", required: true, description: "Stock status used to enable or disable moving to cart." },
      { name: "currentInCart", type: "number", required: true, description: "Current quantity in the cart." },
      { name: "maxQuantity", type: "number", required: true, description: "Maximum quantity available to add." },
      { name: "onMoveToCart", type: "() => void", required: true, description: "Moves the saved product to the cart." },
      { name: "onRemove", type: "() => void", required: true, description: "Remove from wishlist callback." },
    ],
    code: `import React from "react";
import { StorefrontFavouriteProductCard, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product = {
  productId: 101,
  title: "AeroVent Minimalist Trench",
  brand: "ARC-OPS",
  price: 189.0,
  currency: "USD",
  sku: "ARC-AV-204-OLV",
  certificate: "OEKO-TEX® STANDARD 100 · 23.HCA.84123",
  hsCode: "6202.30.00",
  countryOfManufacture: "Canada",
  sizeLabel: "Large",
  color: "#5d684f",
  colorLabel: "Olive",
  model: "AV-204",
  upc: "850041239817",
  length: 40,
  breadth: 30,
  height: 7,
  weightKgs: 0.74,
  warrantyInformation: "<h2>Two-year limited warranty</h2><p>Covers manufacturing defects in materials and workmanship for two years from purchase.</p>",
  returnPolicy: "<h2>30-day return policy</h2><p>Start a return within 30 days of delivery. Items must be unworn and returned with original tags.</p>",
  returnWindowDays: 30,
  discount: 20,
  isDiscountPercent: true,
  mainImageUrl: "/products/quilted-jacket.jpg",
  images: [
    { src: "/products/quilted-jacket.jpg", alt: "AeroVent trench front profile" },
    { src: "/products/outerwear-rack.jpg", alt: "Warehouse outerwear rack" },
    { src: "/products/field-jacket.svg", alt: "Fabric structure diagram" },
    { src: "/products/quilted-jacket.jpg", alt: "Water-repellent finish detail" },
    { src: "/products/outerwear-rack.jpg", alt: "Folded packaged view" },
  ],
  imageVariants: [
    { id: "201", sizeLabel: "Small", colorLabel: "Black", color: "#17191b", label: "Small · Black", images: [{ src: "/products/quilted-jacket.jpg", alt: "Black trench" }] },
    { id: "202", sizeLabel: "Medium", colorLabel: "Olive", color: "#5d684f", label: "Medium · Olive", images: [{ src: "/products/field-jacket.svg", alt: "Olive trench" }] },
    { id: "203", sizeLabel: "Large", colorLabel: "Olive", color: "#5d684f", label: "Large · Olive", images: [{ src: "/products/outerwear-rack.jpg", alt: "Large olive trench" }] },
  ],
};

export default function FavouriteProductCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <StorefrontFavouriteProductCard
        product={product}
        images={product.images}
        imageVariants={product.imageVariants}
        imageUrl="/products/quilted-jacket.jpg"
        priceLabel="$189.00"
        originalPriceLabel="$236.25"
        stockState="in-stock"
        currentInCart={0}
        maxQuantity={12}
        onMoveToCart={() => alert("Moved to cart")}
        onRemove={() => alert("Removed from wishlist")}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <StorefrontFavouriteProductCard
          product={sampleStorefrontProduct}
          images={sampleStorefrontProduct.images}
          imageVariants={sampleStorefrontProduct.imageVariants}
          imageUrl={getProductPreviewAssetUrl("/products/quilted-jacket.jpg")}
          priceLabel="$189.00"
          originalPriceLabel="$236.25"
          stockState="in-stock"
          currentInCart={0}
          maxQuantity={12}
          onMoveToCart={() => alert("Moved to cart")}
          onRemove={() => alert("Removed from wishlist")}
        />
      </div>
    ),
  },
  {
    id: "product-image-gallery",
    name: "ProductImageGallery",
    category: "Product",
    description: "Shared product image gallery with reusable thumbnail, detail, and carousel layouts that open one consistent photo modal.",
    tags: ["Images", "Gallery", "Product"],
    props: [
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Gallery image records using src or url with optional alt text or label." },
      { name: "imageVariants", type: "ProductGalleryVariantSource[]", required: false, description: "Variant galleries appear as tabs in the shared modal." },
      { name: "initialVariantId", type: "string | number", required: false, description: "Opens the modal on this variant; defaults to the first variant." },
      { name: "title", type: "string", required: false, description: "Product title used in image labels and the gallery dialog." },
      { name: "productId", type: "number", required: false, description: "Product identifier used to associate the gallery with its record." },
      { name: "variantId", type: "number", required: false, description: "Variant identifier used to associate the gallery with its record." },
      { name: "variantLabel", type: "string", required: false, description: "Optional variant name shown in the gallery dialog." },
      { name: "displayMode", type: "'details' | 'thumbnail' | 'carousel' | 'grid'", required: false, default: "'thumbnail'", description: "Layout for a product detail view, compact thumbnail, carousel, or grid cell." },
      { name: "size", type: "number", required: false, description: "Optional square thumbnail size in pixels." },
      { name: "fallbackLabel", type: "string", required: false, default: "'P'", description: "Text shown when no image is available." },
      { name: "className", type: "string", required: false, description: "Optional class for embedding layout adjustments." },
      { name: "testId", type: "string", required: false, description: "Optional stable base identifier for the thumbnail and gallery." },
    ],
    code: `import { ProductImageGallery } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const imageVariants = [
  {
    id: "blk-s",
    sizeLabel: "Small",
    colorLabel: "Black",
    color: "#17191b",
    colorHex: "#17191b",
    label: "Small · Black",
    previewUrl: "/products/quilted-jacket.jpg",
    images: [
      { src: "/products/quilted-jacket.jpg", alt: "Midnight black parka front view" },
      { src: "/products/outerwear-rack.jpg", alt: "Midnight black parka warehouse hanger" },
      { src: "/products/field-jacket.svg", alt: "Midnight black parka blueprint" },
      { src: "/products/quilted-jacket.jpg", alt: "Midnight black parka storm flap" },
      { src: "/products/outerwear-rack.jpg", alt: "Midnight black parka folded inventory" },
    ],
  },
  {
    id: "olv-m",
    sizeLabel: "Medium",
    colorLabel: "Olive",
    color: "#5d684f",
    colorHex: "#5d684f",
    label: "Medium · Olive",
    previewUrl: "/products/field-jacket.svg",
    images: [
      { src: "/products/field-jacket.svg", alt: "Tactical olive parka studio flat lay" },
      { src: "/products/quilted-jacket.jpg", alt: "Tactical olive parka thermal down fill" },
      { src: "/products/outerwear-rack.jpg", alt: "Tactical olive parka hanger display" },
      { src: "/products/field-jacket.svg", alt: "Tactical olive parka seam sealing" },
      { src: "/products/outerwear-rack.jpg", alt: "Tactical olive parka storage box" },
    ],
  },
  {
    id: "snd-l",
    sizeLabel: "Large",
    colorLabel: "Sand",
    color: "#c8b99b",
    colorHex: "#c8b99b",
    label: "Large · Sand",
    previewUrl: "/products/outerwear-rack.jpg",
    images: [
      { src: "/products/outerwear-rack.jpg", alt: "Desert sand parka warehouse display" },
      { src: "/products/quilted-jacket.jpg", alt: "Desert sand parka reinforced zipper" },
      { src: "/products/field-jacket.svg", alt: "Desert sand parka pocket architecture" },
      { src: "/products/quilted-jacket.jpg", alt: "Desert sand parka internal harness" },
      { src: "/products/outerwear-rack.jpg", alt: "Desert sand parka shipment pallet" },
    ],
  },
];

export default function ProductImageGalleryExample() {
  return (
    <div style={{ width: 160, maxWidth: "100%" }}>
      <ProductImageGallery
        title="Thermal Shell Heavyweight Parka"
        variantLabel="Small · Black"
        images={[
          { src: "/products/quilted-jacket.jpg", alt: "Thermal shell parka front view" },
          { src: "/products/outerwear-rack.jpg", alt: "Warehouse hanger storage" },
          { src: "/products/field-jacket.svg", alt: "Technical blueprint and seams" },
          { src: "/products/quilted-jacket.jpg", alt: "Waterproof membrane close-up" },
          { src: "/products/outerwear-rack.jpg", alt: "Packaged retail presentation" },
        ]}
        imageVariants={imageVariants}
        initialVariantId="blk-s"
        testId="product-image-gallery-preview"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: 160, maxWidth: "100%" }}>
        <ProductImageGallery
          title="Thermal Shell Heavyweight Parka"
          variantLabel="Small · Black"
          images={sampleGalleryImages}
          imageVariants={sampleGalleryImageVariants}
          initialVariantId="blk-s"
          testId="product-image-gallery-preview"
        />
      </div>
    ),
  },
  {
    id: "product-sub-details-component",
    name: "ProductSubDetailsComponent",
    category: "Product",
    description: "Variant-level catalog details including condition, dates, availability, inventory by pickup location, structured discount pricing, safety flags, notes, and policy dialogs.",
    tags: ["Product details", "Variant data", "Inventory", "Warranty", "Returns"],
    props: [
      { name: "data", type: "ProductSubDetailsComponentData", required: true, description: "Variant information, specifications, location inventory, optional long-form detail, and warranty or return policy HTML." },
      { name: "testId", type: "string", required: false, description: "Optional test identifier for the details region." },
      { name: "policyTestId", type: "string", required: false, description: "Optional test identifier prefix for policy buttons and dialog." },
    ],
    code: `import { ProductSubDetailsComponent, type ProductSubDetailsComponentData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const details: ProductSubDetailsComponentData = {
  productInformation: [
    ["Variant ID", "8401"],
    ["Variant", "XL / Black"],
    ["SKU", "ARC-TS-089-XL-BLK"],
    ["Catalog price", "$245.00 USD"],
    ["Variant discount", "15% off"],
    ["Certificate", "OEKO-TEX® STANDARD 100"],
    ["HS code", "6201.40.90"],
    ["Country", "Canada"],
    ["Condition", "New with Tags"],
    ["Date of manufacture", "Sep 14, 2026"],
    ["Expiry date", "Sep 14, 2031"],
    ["Available from", "Nov 24, 2026 · 9:00 AM · America/Toronto"],
    ["Available quantity", "186"],
  ],
  pricing: {
    listPrice: 245,
    discount: 15,
    isDiscountPercent: true,
    currency: "USD",
    locale: "en-US",
  },
  specifications: [
    ["Dimensions", "42 × 32 × 8 cm"],
    ["Weight", "0.78 kg"],
    ["Color value", "#0f172a"],
    ["Model / UPC", "ARC-TS-089 / 850041239817"],
    ["Modified", "No"],
    ["Alcohol", "No"],
    ["Hazardous material", "Yes"],
  ],
  colorValue: "#0f172a",
  descriptionHtml: "<p>Waterproof three-layer shell with sealed seams, breathable lining, and reinforced panels for daily warehouse and outdoor use.</p>",
  notes: "Keep away from open flame. Store in a cool, dry place between uses.",
  modificationHtml: "<p><strong>Inspection update:</strong> zipper pull replaced and seam integrity verified.</p>",
  pickupLocations: Array.from({ length: 200 }, (_, index) => {
    const cities = [
      "Toronto", "Austin", "Vancouver", "Denver", "Chicago", "Atlanta", "Seattle", "Boston", "Miami", "Phoenix",
      "New York", "San Diego", "Portland", "Dallas", "Montreal", "Calgary", "Ottawa", "Quebec City", "Edmonton", "Winnipeg",
    ];
    const facilities = [
      "North Warehouse", "South Warehouse", "East Distribution Center", "West Distribution Center", "Central Fulfillment Hub",
      "Returns Depot", "Regional Logistics Center", "Lakeside Warehouse", "Harbor Fulfillment Center", "Valley Distribution Hub",
    ];
    return {
      name: \`\${cities[Math.floor(index / facilities.length)]} \${facilities[index % facilities.length]}\`,
      quantity: 8 + ((index * 17) % 93),
      packageQuantity: 1 + ((index * 7) % 12),
    };
  }),
  warrantyInformation: "<h2>Limited warranty</h2><p>Coverage details...</p>",
  returnPolicy: "<h2>30-day returns</h2><p>Return terms...</p>",
  returnWindowDays: 30,
};

export default function ProductSubDetailsExample() {
  return <ProductSubDetailsComponent data={details} />;
}`,
    render: () => (
      <div
        style={{
          width: "100%",
          padding: 22,
          border: "1px solid #e5e9e5",
          borderRadius: 16,
          background: "#fff",
        }}
      >
        <ProductSubDetailsComponent
          data={sampleProductSubDetailsData}
          testId="product-sub-details-example"
        />
      </div>
    ),
  },
  {
    id: "product-inventory-by-location",
    name: "ProductStockLocationList",
    category: "Product",
    description: "Scrollable, cardless pickup-location list with product counts and optional package counts in the shared dual chip.",
    tags: ["Inventory", "Pickup locations", "Scrollable list"],
    props: [
      { name: "locations", type: "ProductStockLocation[]", required: true, description: "Pickup locations with a name and optional ID, product quantity, and package quantity." },
      { name: "title", type: "string", required: false, description: "Optional heading displayed in the same row as the inventory summary." },
      { name: "showSummary", type: "boolean", required: false, default: "true", description: "Show the total location count, combined product quantity, and combined package quantity when supplied for every location." },
      { name: "showQuantity", type: "boolean", required: false, default: "true", description: "Show the product count chip, or the dual product/package chip when packageQuantity is supplied." },
      { name: "maxHeight", type: "number", required: false, default: "116", description: "Maximum list height in pixels before the list scrolls." },
      { name: "emptyText", type: "string", required: false, default: "No locations assigned", description: "Message displayed when the locations array is empty." },
      { name: "testId", type: "string", required: false, description: "Optional test identifier for the list." },
      { name: "className", type: "string", required: false, description: "Optional class applied to the list container on web." },
    ],
    code: `import { ProductStockLocationList, type ProductStockLocation } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const cities = [
  "Toronto", "Austin", "Vancouver", "Denver", "Chicago", "Atlanta", "Seattle", "Boston", "Miami", "Phoenix",
  "New York", "San Diego", "Portland", "Dallas", "Montreal", "Calgary", "Ottawa", "Quebec City", "Edmonton", "Winnipeg",
];
const facilities = [
  "North Warehouse", "South Warehouse", "East Distribution Center", "West Distribution Center", "Central Fulfillment Hub",
  "Returns Depot", "Regional Logistics Center", "Lakeside Warehouse", "Harbor Fulfillment Center", "Valley Distribution Hub",
];
const locations: ProductStockLocation[] = Array.from({ length: 200 }, (_, index) => ({
  id: "location-" + (index + 1),
  name: cities[Math.floor(index / facilities.length)] + " " + facilities[index % facilities.length],
  quantity: 8 + ((index * 17) % 93),
  packageQuantity: 1 + ((index * 7) % 12),
}));

export default function InventoryByLocationExample() {
  return (
    // The card wrapper belongs to the example; ProductStockLocationList renders no card.
    <div style={{ padding: 20, border: "1px solid #e5e9e5", borderRadius: 16, background: "#fff" }}>
      <ProductStockLocationList title="Inventory" locations={locations} maxHeight={280} showQuantity />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 780px)", padding: 20, border: "1px solid #e5e9e5", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <ProductStockLocationList
          title="Inventory"
          locations={samplePickupLocations}
          maxHeight={280}
          showQuantity
          testId="product-inventory-by-location-example"
        />
      </div>
    ),
  },
  {
    id: "grid-product-details-cell",
    name: "GridProductDetailsCell",
    category: "Product",
    description: "Shared product summary with a gallery, brand, title, variant, pricing, discount, and availability; used across catalog grids and product cards.",
    tags: ["Products", "Catalog", "Variants", "Images", "Grid Cells"],
    props: [
      { name: "data", type: "GridProductDetailsData", required: true, description: "Product title, brand, variant labels/color, images, and optional image sets for each variant." },
      { name: "price / compareAtPrice", type: "ReactNode", required: false, description: "Current price and optional original price, formatted by the caller." },
      { name: "discountLabel", type: "string", required: false, description: "Optional discount rendered in a red outlined chip." },
      { name: "discountColor", type: "string", required: false, default: "#be123c", description: "Outline and text color for the discount chip." },
      { name: "availabilityLabel / availabilityTone", type: "string / success | warning | error | neutral", required: false, description: "Optional stock status rendered below the price." },
      { name: "action", type: "ReactNode", required: false, description: "Optional action aligned beside the price and availability summary." },
      { name: "imageSize", type: "number", required: false, default: "72", description: "Square image size in pixels." },
      { name: "density", type: "regular | compact", required: false, default: "regular", description: "Use compact density when embedding the shared summary in existing cards." },
      { name: "categoryColor", type: "string", required: false, default: "#64748b", description: "Color used by category chips." },
      { name: "brandColor", type: "string", required: false, default: "#18815b", description: "Color used by the brand label." },
      { name: "showImage / showTitle / showCategories / showBrand", type: "boolean", required: false, default: "true", description: "Toggle each product detail field." },
    ],
    code: `import React from "react";
import { GridProductDetailsCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product = {
  productId: 2048,
  title: "AeroVent Minimalist Trench",
  brand: "ARC-OPS",
  sizeLabel: "Large",
  colorLabel: "Olive",
  color: "#5d684f",
  imageVariants: [
    {
      id: "large-olive",
      label: "Large · Olive",
      images: [
        { src: "/products/outerwear-rack.jpg", alt: "Olive jacket, warehouse" },
        { src: "/products/field-jacket.svg", alt: "Olive jacket, front" },
      ],
    },
    { id: "m-black", label: "M · Black", images: [{ src: "/products/quilted-jacket.jpg", alt: "Black jacket" }] },
    { id: "s-stone", label: "S · Stone", images: [{ src: "/products/outerwear-rack.jpg", alt: "Stone jacket" }] },
  ],
};

export default function GridProductDetailsCellExample() {
  return (
    <GridProductDetailsCell
      data={product}
      price="$189.00"
      compareAtPrice="$236.25"
      discountLabel="20% off"
      availabilityLabel="In stock"
    />
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 820px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <GridProductDetailsCell
          data={sampleGridProductDetails}
          price="$189.00"
          compareAtPrice="$236.25"
          discountLabel="20% off"
          availabilityLabel="In stock"
        />
      </div>
    ),
  },
  {
    id: "grid-package-details-cell",
    name: "GridPackageDetailsCell",
    category: "Product",
    description: "Compact package summary with a shared clickable image gallery, type chip, dimensions, price, total weight, and product capacity. It intentionally has no card wrapper.",
    tags: ["Packages", "Images", "Dimensions", "Pricing", "Grid Cells"],
    props: [
      { name: "title", type: "string", required: false, description: "Package title displayed beside the image." },
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Optional image list or named image map; clicking the thumbnail opens the shared OpsCards gallery modal." },
      { name: "type", type: "string", required: false, description: "Package type shown in the built-in GridChip." },
      { name: "typeChip", type: "ReactNode", required: false, description: "Optional custom chip that replaces the built-in package type chip." },
      { name: "typeColor", type: "string", required: false, description: "Custom chip color." },
      { name: "typeTone", type: "GridChipTone", required: false, description: "Built-in chip tone when no custom color is supplied." },
      { name: "typeVariant", type: "'soft' | 'outlined' | 'solid'", required: false, description: "Built-in chip surface style." },
      { name: "dimensions", type: "GridPackageDimensions | string", required: false, description: "Dimension values or preformatted dimension text." },
      { name: "dimensionUnit", type: "string", required: false, default: "'cm'", description: "Fallback unit for the dimensions object." },
      { name: "dimensionLabel", type: "string", required: false, default: "'Dims'", description: "Label displayed before the dimension values." },
      { name: "price", type: "number", required: false, description: "Package price, formatted as currency." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency code used to format the package price." },
      { name: "weight", type: "number", required: false, description: "Total package weight." },
      { name: "weightUnit", type: "string", required: false, default: "'kg'", description: "Unit displayed with the total weight." },
      { name: "capacity", type: "number", required: false, description: "Number of products the package can hold." },
      { name: "capacityUnit", type: "string", required: false, default: "'products'", description: "Unit displayed with the product capacity." },
      { name: "imageSize", type: "number", required: false, default: "72", description: "Thumbnail width and height in pixels." },
      { name: "showImage", type: "boolean", required: false, default: "true", description: "Shows or hides the image gallery thumbnail." },
      { name: "showTitle", type: "boolean", required: false, default: "true", description: "Shows or hides the package title." },
      { name: "showType", type: "boolean", required: false, default: "true", description: "Shows or hides the package type chip." },
      { name: "showDimensions", type: "boolean", required: false, default: "true", description: "Shows or hides the dimensions row." },
    ],
    code: `import React from "react";
import { GridPackageDetailsCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function GridPackageDetailsCellExample() {
  return <div style={{ width: "min(100%, 620px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
    <GridPackageDetailsCell
      title="Heavy-Duty Insulated Shipper"
      images={[
        { src: "/products/packing-kit.svg", alt: "Insulated shipping box, front" },
        { src: "/products/quilted-jacket.jpg", alt: "Insulated thermal liner" },
        { src: "/products/outerwear-rack.jpg", alt: "Warehouse pallet storage" },
        { src: "/products/field-jacket.svg", alt: "Reinforced structural edge" },
        { src: "/products/packing-kit.svg", alt: "Barcoded label detail" },
      ]}
      type="Fragile"
      typeColor="#e11d48"
      typeVariant="solid"
      dimensions={{ length: 67, width: 19, height: 52, unit: "cm" }}
      price={24.95}
      currency="USD"
      weight={18.5}
      weightUnit="kg"
      capacity={24}
      capacityUnit="products"
    />
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 620px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <GridPackageDetailsCell {...sampleGridPackageDetails} />
      </div>
    ),
  },
  {
    id: "inventory-location-card",
    name: "InventoryLocationCard",
    category: "Product",
    description: "Warehouse stock point card tracking on-hand volume, safety restock levels, reorder alerts, asset valuation, and contact details.",
    tags: ["Warehouse", "Inventory", "Restock", "Stock Location", "Logistics Hub"],
    props: [
      { name: "data", type: "InventoryLocationCardData", required: true, description: "Warehouse location with stock counts, valuation, and restock timeline." },
      { name: "onClick", type: "(data: InventoryLocationCardData) => void", required: false, description: "Selection click handler with keyboard accessibility." },
      { name: "className", type: "string", required: false, description: "Custom class applied to the card root." },
      { name: "testId", type: "string", required: false, default: "'inventory-location-card'", description: "Test identifier." },
    ],
    code: `import React from "react";
import { InventoryLocationCard, type InventoryLocationCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const hub: InventoryLocationCardData = {
  id: "loc-toronto-west",
  name: "Toronto West Logistics Hub",
  address: "88 Sterling Road, Building B",
  city: "Toronto",
  country: "Canada",
  onHand: 412,
  reorderPoint: 150,
  maxStockLevel: 800,
  restockDate: "2026-10-18T09:00:00-04:00",
  inventoryValue: 58940.0,
  currency: "USD",
  locale: "en-CA",
  contactName: "Elena Rostova",
  contactPhone: "+1 (416) 555-0184",
  contactCountryCode: "CA",
  contactEmail: "elena.rostova@simplishelf.com",
  packageOnHand: 185,
  packageReorderPoint: 80,
  packageMaxStockLevel: 300,
  packageInventoryValue: 4320.0,
  uniqueProductsCount: 142,
  uniquePackagesCount: 38,
  ordersPendingPickup: 24,
  ordersInTransit: 68,
  returnsInTransit: 12,
};

export default function InventoryLocationCardExample() {
  return (
    <InventoryLocationCard
      data={hub}
      onClick={(loc) => alert(\`Location: \${loc.name}\`)}
    />
  );
}`,
    render: () => (
      <InventoryLocationCard
        data={sampleInventoryHub}
        onClick={(loc) => console.log("Selected location:", loc.name)}
      />
    ),
  },
  {
    id: "package-card",
    name: "PackageCard",
    category: "Product",
    description: "Packaging container card specifying exact box dimensions, tare weight, capacity constraints, location address, manager contact, and inventory totals.",
    tags: ["Cartons", "Dimensions", "Packaging", "Shipper Box", "Warehouse", "Inventory"],
    props: [
      { name: "data", type: "PackageCardData", required: true, description: "Box specifications (dimensions, weight, item capacity, ECT rating), warehouse location, address, and inventory counts." },
      { name: "onClick", type: "(data: PackageCardData) => void", required: false, description: "Card click handler with keyboard accessibility." },
      { name: "className", type: "string", required: false, description: "Custom class applied to the card root." },
      { name: "testId", type: "string", required: false, default: "'package-card'", description: "Test identifier." },
    ],
    code: `import React from "react";
import { PackageCard, type PackageCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const pkg: PackageCardData = {
  id: "PKG-ECO-02",
  name: "Heavy-Duty Recycled Shipper",
  code: "BOX · MEDIUM · 32 ECT",
  quantity: 50,
  dimensions: { length: 36, width: 28, height: 18, unit: "cm" },
  weight: 0.55,
  weightUnit: "kg",
  capacity: 4,
  capacityUnit: "items",
  price: 32.5,
  currency: "USD",
  featured: true,
  locationName: "Toronto West Logistics Hub",
  streetAddress: "88 Sterling Road, Building B",
  city: "Toronto",
  state: "ON",
  postalCode: "M6R 2B7",
  country: "Canada",
  contactName: "Elena Rostova",
  contactPhone: "+1 (416) 555-0184",
  contactCountryCode: "CA",
  contactEmail: "elena.rostova@simplishelf.com",
  totalProducts: 604,
  totalPackages: 125,
  locations: [
    { id: "loc-toronto", name: "Toronto West Logistics Hub", quantity: 412, packageQuantity: 50 },
    { id: "loc-austin", name: "Austin Distribution Center", quantity: 72, packageQuantity: 35 },
    { id: "loc-denver", name: "Denver Fulfillment Hub", quantity: 120, packageQuantity: 40 },
  ],
};

export default function PackageCardExample() {
  return (
    <PackageCard
      data={pkg}
      onClick={(p) => alert(\`Selected package: \${p.name}\`)}
    />
  );
}`,
    render: () => (
      <PackageCard
        data={samplePackage}
        onClick={(p) => console.log("Selected package:", p.name)}
      />
    ),
  },
];

export const productCategory: FeatureGroup = {
  id: "Product",
  name: "Product & Packaging",
  icon: "tag",
  badge: `${productComponents.length} Cards`,
  description: "Comprehensive product cards, line item calculators, packaging carton specs, visual image galleries, and variant managers.",
  components: productComponents,
};
