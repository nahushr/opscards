import { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ProductCard,
  ProductItemCard,
  ProductPickerCard,
  ProductSubDetailsComponent,
  ProductImageGallery,
  ProductVariantGridDetails,
  StorefrontFavouriteProductCard,
  StorefrontPressable,
  type ProductSubDetailsComponentData,
} from "@simplishelf/opscards";
import { sampleProductData, sampleProductCards, sampleLineItem, sampleStorefrontProduct } from "./data";

const getProductPreviewAssetUrl = (path: string): string =>
  typeof window === "undefined" ? path : new URL(path, window.location.origin).toString();

const sampleProductSubDetailsData: ProductSubDetailsComponentData = {
  productInformation: [
    ["SKU", "ARC-TS-089-XL-BLK"],
    ["Certificate", "OEKO-TEX® STANDARD 100 · 23.HCA.84123"],
    ["HS code", "6201.40.90"],
    ["Country", "Canada"],
  ],
  specifications: [
    ["Dimensions", "42 × 32 × 8 cm"],
    ["Weight", "0.78 kg"],
    ["Color value", "#0f172a"],
    ["Model / UPC", "ARC-TS-089 / 850041239817"],
  ],
  colorValue: "#0f172a",
  warrantyInformation: sampleLineItem.product?.warrantyInformation,
  returnPolicy: sampleLineItem.product?.returnPolicy,
  returnWindowDays: sampleLineItem.product?.returnWindowDays,
};

export const productComponents: ComponentDoc[] = [
  {
    id: "product-card",
    name: "ProductCard",
    category: "Product",
    description: "Responsive product catalog with optional color and size selection, variant-specific images, pricing, specs, and add-to-cart actions.",
    tags: ["Catalog", "Merchandising", "B2B Storefront"],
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
    condition: "Brand New · Grade A",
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
    condition: "New · Grade A",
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
    condition: "New",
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
    productVariantId: 202,
    title: "Thermal Shell Heavyweight Parka",
    productTitle: "Thermal Shell Heavyweight Parka",
    variantLabel: "Midnight Black / XL",
    sku: "ARC-TS-089-XL-BLK",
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
      title: "Thermal Shell Heavyweight Parka",
      color: "#0f172a",
      model: "ARC-TS-089",
      upc: "850041239817",
      countryOfManufacture: "Canada",
      length: 42,
      breadth: 32,
      height: 8,
      weightKgs: 0.78,
      warrantyInformation:
        "<h2>Lifetime limited warranty</h2><p>Coverage applies to the original purchaser and protects the parka against defects in materials and workmanship under normal use.</p><h3>What is covered</h3><ul><li>Waterproof shell delamination and seam construction defects.</li><li>Manufacturing defects in zippers, snaps, and other hardware.</li><li>Repair or replacement after the product is inspected by our service team.</li></ul><h3>How to request service</h3><ol><li>Contact support with your order number and product SKU.</li><li>Share clear photos and a description of the issue.</li><li>Follow the care and shipping instructions provided with your case.</li></ol><h3>Exclusions</h3><p>Normal wear, accidental damage, improper care, unauthorized alterations, and repairs by unauthorized service providers are not covered.</p>",
      returnPolicy:
        "<h2>30-day return and exchange policy</h2><p>Start a return or size exchange within 30 calendar days of delivery. The item must be unworn, unwashed, and returned with its original tags and packaging.</p><h3>Eligible items</h3><ul><li>Standard catalog items in original, resalable condition.</li><li>Size exchanges for the same style, subject to available inventory.</li><li>Items with a verified manufacturing defect or shipping damage.</li></ul><h3>How to start a return</h3><ol><li>Contact support with your order number and reason for return.</li><li>Wait for a return authorization and warehouse instructions.</li><li>Pack the item securely and include the authorization details.</li></ol><h3>Refunds and exchanges</h3><p>Refunds are issued to the original payment method after warehouse inspection. Approved warehouse exchanges ship at no charge. Return shipping for non-defective items may be deducted from the refund.</p><h3>Not eligible</h3><p>Worn or washed items, missing tags, customized products, and items marked final sale cannot be returned.</p>",
      returnWindowDays: 30,
    },
    variant: {
      sku: "ARC-TS-089-XL-BLK",
      certificate: "OEKO-TEX® STANDARD 100 · 23.HCA.84123",
      hsCode: "6201.40.90",
      color: "#0f172a",
      model: "ARC-TS-089",
      upc: "850041239817",
      countryOfManufacture: "Canada",
      sizeLabel: "Midnight Black / XL",
      availableQuantity: 120,
      price: 245.0,
      length: 42,
      breadth: 32,
      height: 8,
      weightKgs: 0.78,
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
  const [selectedLines, setSelectedLines] = useState([{ productId: 101, productVariantId: 201 }]);

  return (
    <ProductPickerCard
      product={{
        productId: 101,
        title: "Thermal Shell Heavyweight Parka",
        sku: "ARC-TS-089",
        brand: "Arcteryx Pro",
        condition: "NEW",
        price: 245.0,
        currency: "USD",
        currencyCountryCode: "US",
        locale: "en-US",
        images: [
          { url: "/products/quilted-jacket.jpg", label: "Jacket detail" },
          { url: "/products/outerwear-rack.jpg", label: "Outerwear selection" },
        ],
        variants: [
          { productVariantId: 201, sizeLabel: "Size M / Black", sku: "ARC-089-M-BLK", availableQuantity: 14, price: 245.0 },
          { productVariantId: 202, sizeLabel: "Size L / Olive", sku: "ARC-089-L-OLV", availableQuantity: 8, price: 245.0 },
          { productVariantId: 203, sizeLabel: "Size XL / Navy", sku: "ARC-089-XL-NVY", availableQuantity: 11, price: 259.5, images: { main: "/products/outerwear-rack.jpg" } },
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
      const [selectedLines, setSelectedLines] = useState<Array<{ productId: number; productVariantId?: number }>>([
        { productId: 101, productVariantId: 201 },
      ]);
      return (
        <ProductPickerCard
          product={{
            productId: 101,
            title: "Thermal Shell Heavyweight Parka",
            sku: "ARC-TS-089",
            brand: "Arcteryx Pro",
            condition: "NEW",
            price: 245.0,
            currency: "USD",
            currencyCountryCode: "US",
            locale: "en-US",
            images: [
              { url: "/products/quilted-jacket.jpg", label: "Jacket detail" },
              { url: "/products/outerwear-rack.jpg", label: "Outerwear selection" },
            ],
            variants: [
              { productVariantId: 201, sizeLabel: "Size M / Black", sku: "ARC-089-M-BLK", availableQuantity: 14, price: 245.0 },
              { productVariantId: 202, sizeLabel: "Size L / Olive", sku: "ARC-089-L-OLV", availableQuantity: 8, price: 245.0 },
              { productVariantId: 203, sizeLabel: "Size XL / Navy", sku: "ARC-089-XL-NVY", availableQuantity: 11, price: 259.5, images: { main: "/products/outerwear-rack.jpg" } },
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
    description: "Detailed grid table viewer displaying SKU, UPC, Dimensions, Weight, and Pricing per individual variant row.",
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

const variants = [
  { productId: 101, productVariantId: 201, sku: "ARC-TS-S", sizeLabel: "Small", price: 245.0, weightKgs: 0.74, pickupLocationQuantities: { 701: 40 } },
  { productId: 101, productVariantId: 202, sku: "ARC-TS-M", sizeLabel: "Medium", price: 245.0, weightKgs: 0.78, pickupLocationQuantities: { 701: 120 } },
  { productId: 101, productVariantId: 203, sku: "ARC-TS-L", sizeLabel: "Large", price: 245.0, weightKgs: 0.82, pickupLocationQuantities: { 701: 95 } },
];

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
      const variants = [
        {
          productId: 101,
          productVariantId: 201,
          sizeLabel: "Small / Black",
          sku: "ARC-TS-S-BLK",
          upc: "850041239810",
          price: 245.0,
          currency: "USD",
          colorLabel: "Black",
          color: "#17191b",
          weightKgs: 0.74,
          length: 40,
          breadth: 30,
          height: 7,
          condition: "NEW",
          countryOfManufacture: "Canada",
          model: "ARC-TS-089",
          certificate: "OEKO-TEX® STANDARD 100",
          expiryDate: "2027-12-31",
          itemAvailableFrom: "2026-11-01T09:00:00Z",
          itemAvailableFromTimezone: "America/New_York",
          pickupLocationQuantities: { 701: 40 },
        },
        {
          productId: 101,
          productVariantId: 202,
          sizeLabel: "Medium / Black",
          sku: "ARC-TS-M-BLK",
          upc: "850041239811",
          price: 245.0,
          currency: "USD",
          colorLabel: "Black",
          color: "#17191b",
          weightKgs: 0.78,
          length: 42,
          breadth: 32,
          height: 8,
          condition: "NEW",
          countryOfManufacture: "Canada",
          model: "ARC-TS-089",
          certificate: "OEKO-TEX® STANDARD 100",
          expiryDate: "2027-12-31",
          itemAvailableFrom: "2026-11-01T09:00:00Z",
          itemAvailableFromTimezone: "America/New_York",
          pickupLocationQuantities: { 701: 120 },
        },
        {
          productId: 101,
          productVariantId: 203,
          sizeLabel: "Large / Olive",
          sku: "ARC-TS-L-OLV",
          upc: "850041239812",
          price: 245.0,
          currency: "USD",
          colorLabel: "Olive",
          color: "#5d684f",
          weightKgs: 0.82,
          length: 44,
          breadth: 34,
          height: 8,
          condition: "LIKE_NEW",
          countryOfManufacture: "Canada",
          model: "ARC-TS-089",
          certificate: "OEKO-TEX® STANDARD 100",
          expiryDate: "2027-12-31",
          itemAvailableFrom: "2026-11-01T09:00:00Z",
          itemAvailableFromTimezone: "America/New_York",
          pickupLocationQuantities: { 701: 95 },
        },
      ];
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
          getQuantity={(_productId, variantId) => variants.find((variant) => variant.productVariantId === variantId)?.pickupLocationQuantities?.[701]}
          onQuantityChange={(productId, variantId, quantity) => console.log("Variant quantity:", productId, variantId, quantity)}
          formatDate={(value, _format, timezone) => value ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: timezone ?? "America/New_York" }).format(new Date(value)) : "—"}
          getConditionColor={(condition) => condition.toLowerCase() === "new" ? "success" : "warning"}
          getConditionLabel={(condition) => condition.replaceAll("_", " ")}
        />
      );
    },
  },
  {
    id: "storefront-favourite-product-card",
    name: "StorefrontFavouriteProductCard",
    category: "Product",
    description: "Full-width wishlist card with a clickable product gallery, collapsible product specifications and policy dialogs, red delete action, pricing, and a 'Move to Cart' button.",
    tags: ["Wishlist", "Favourites", "Storefront"],
    props: [
      { name: "product", type: "Product", required: true, description: "Product item in favorites list." },
      { name: "imageUrl", type: "string | null", required: false, description: "Optional main image URL shown first in the product gallery." },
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
  color: "#65745b",
  colorLabel: "Olive",
  model: "AV-204",
  upc: "850041239817",
  length: 42,
  breadth: 32,
  height: 8,
  weightKgs: 0.78,
  warrantyInformation: "<h2>Two-year limited warranty</h2><p>Covers manufacturing defects in materials and workmanship for two years from purchase.</p>",
  returnPolicy: "<h2>30-day return policy</h2><p>Start a return within 30 days of delivery. Items must be unworn and returned with original tags.</p>",
  returnWindowDays: 30,
  mainImageUrl: "/products/quilted-jacket.jpg",
  condition: "Brand New",
};

export default function FavouriteProductCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <StorefrontFavouriteProductCard
        product={product}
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

export default function ProductImageGalleryExample() {
  return (
    <ProductImageGallery
      title="Thermal Shell Heavyweight Parka"
      variantLabel="Midnight Black / XL"
      images={[
        { src: "/products/quilted-jacket.jpg", alt: "Jacket front" },
        { src: "/products/outerwear-rack.jpg", alt: "Warehouse display" },
      ]}
    />
  );
}`,
    render: () => (
      <div style={{ width: 150, maxWidth: "100%" }}>
        <ProductImageGallery
          title="Thermal Shell Heavyweight Parka"
          variantLabel="Midnight Black / XL"
          images={[
            { src: "/products/quilted-jacket.jpg", alt: "Jacket front" },
            { src: "/products/outerwear-rack.jpg", alt: "Warehouse display" },
          ]}
          testId="product-image-gallery-preview"
        />
      </div>
    ),
  },
  {
    id: "product-sub-details-component",
    name: "ProductSubDetailsComponent",
    category: "Product",
    description: "Shared product information, specification rows, and warranty or return policy dialogs used by product cards.",
    tags: ["Product details", "Specifications", "Warranty", "Returns"],
    props: [
      { name: "data", type: "ProductSubDetailsComponentData", required: true, description: "Product information, specifications, and optional warranty and return policy HTML." },
      { name: "testId", type: "string", required: false, description: "Optional test identifier for the details region." },
      { name: "policyTestId", type: "string", required: false, description: "Optional test identifier prefix for policy buttons and dialog." },
    ],
    code: `import { ProductSubDetailsComponent, type ProductSubDetailsComponentData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const details: ProductSubDetailsComponentData = {
  productInformation: [
    ["SKU", "ARC-TS-089-XL-BLK"],
    ["Certificate", "OEKO-TEX® STANDARD 100"],
    ["HS code", "6201.40.90"],
    ["Country", "Canada"],
  ],
  specifications: [
    ["Dimensions", "42 × 32 × 8 cm"],
    ["Weight", "0.78 kg"],
    ["Color value", "#0f172a"],
    ["Model / UPC", "ARC-TS-089 / 850041239817"],
  ],
  colorValue: "#0f172a",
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

];

export const productCategory: FeatureGroup = {
  id: "Product",
  name: "Product & Catalog",
  icon: "tag",
  badge: "12 Cards",
  description: "Comprehensive product cards, line item calculators, visual image galleries, and variant managers.",
  components: productComponents,
};
