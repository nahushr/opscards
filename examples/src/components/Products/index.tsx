import { useEffect, useRef, useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { productGridDoc, packageGridDoc } from "../Tables";
import { packageDetailsDoc, photoGalleryDoc } from "../DetailViews";
import {
  ProductCard,
  ProductItemCard,
  ProductPickerCard,
  type ProductPickerCardLabels,
  type ProductPickerProduct,
  ProductAllocationQueue,
  type ProductAllocationQueueItem,
  type ProductAllocationQueueLabels,
  ProductPackageAllocationList,
  type ProductPackageAllocationListProps,
  ProductSubDetailsComponent,
  ProductStockLocationList,
  ProductImageGallery,
  ProductVariantGridDetails,
  ViewProductDetails,
  type ViewProductDetailsData,
  type ViewProductDetailsLabels,
  StorefrontFavouriteProductCard,
  type StorefrontFavouriteProductCardProps,
  StorefrontPressable,
  GridPackageDetailsCell,
  type GridPackageDetailsCellProps,
  GridProductDetailsCell,
  type GridProductDetailsCellProps,
  type GridProductItemCellLabels,
  InventoryLocationCard,
  type InventoryLocationCardData,
  type InventoryLocationCardProps,
  PackageCard,
  type PackageCardData,
  type PackageCardLabels,
  type ProductItemCardLabels,
  FulfillmentCenterDetailsCard,
  type FulfillmentCenterLocationData,
  type FulfillmentCenterDetailsCardLabels,
  OpsText,
  type ProductSubDetailsComponentData,
  type ProductSubDetailsComponentProps,
  type ProductStockLocationListProps,
} from "@simplishelf/opscards";
import {
  sampleProductData,
  sampleProductCards,
  sampleProductCardLabels,
  sampleLineItem,
  sampleStorefrontProduct,
  sampleGridPackageDetails,
  sampleGridProductDetailsProps,
  sampleGridProductDetails,
  sampleGridProductItemLabels,
  sampleInventoryLocationCardProps,
  sampleFulfillmentCenterDetailsCardLabels,
  samplePackage,
  samplePackageCardLabels,
  sampleGalleryImages,
  sampleGalleryImageVariants,
  sampleProductImageGalleryLabels,
  sampleProductAllocationQueue,
  sampleProductAllocationQueueLabels,
  sampleProductPackageAllocations,
  sampleProductPackageAllocationLabels,
  sampleProductVariantGridProps,
  sampleProductSubDetailsLabels,
  sampleStorefrontFavouriteProductCardLabels,
  sampleProductStockLocationLabels,
  sampleProductPickerCardLabels,
  sampleProductPickerProduct,
  sampleProductItemCardLabels,
} from "./data";

const sampleProductPackageAllocationProductLineCount = sampleProductPackageAllocations.reduce(
  (total, box) => total + box.products.length,
  0,
);

const sampleViewProductDetailsData: ViewProductDetailsData = {
  productId: 101,
  title: "Thermal Shell Heavyweight Parka",
  brand: "ARC-OPS APPAREL",
  taxCategory: "Standard",
  categoryFullPath: "Apparel / Outerwear / Insulated jackets",
  isFragile: false,
  requiresShipping: true,
  isHazardous: false,
  isAlcohol: false,
  minOrderQuantity: 1,
  maxOrderQuantity: 50,
  returnWindowDays: 30,
  warrantyInformation: "<h4>One-year limited warranty</h4><p>Coverage for <strong>manufacturing defects</strong>.</p><ul><li>Keep proof of purchase.</li><li>Normal wear is excluded.</li></ul>",
  returnPolicy: "<h4>30-day returns</h4><p>Return <strong>unworn items</strong> in their original packaging.</p><ul><li>Include proof of purchase.</li><li>Refunds return to the original payment method.</li></ul>",
  notes: "Store in a cool, dry place and protect from prolonged direct sunlight.",
  createdBy: { name: "Sofia Bennett", email: "catalog@example.com" },
  createdAt: "2026-09-01T14:00:00.000Z",
  modifiedBy: { name: "Maya Chen", email: "maya.chen@example.com" },
  modifiedAt: "2026-10-12T16:30:00.000Z",
  variants: (sampleProductVariantGridProps.variants ?? []).slice(0, 3).map((variant, index) => ({
    ...variant,
    countryOfManufactureFlag: "🇨🇦",
    images: Object.fromEntries(["main", "top", "bottom", "front", "back", "right", "left", "details", "defect", "additional1", "additional2", "additional3"].map((key, imageIndex) => [key, imageIndex % 2 ? "/products/outerwear-rack.jpg" : "/products/quilted-jacket.jpg"])),
    hsCode: "6201.40.90",
    dateOfManufacture: "2026-09-14",
    itemModified: index === 1,
    modificationHtml: index === 1 ? "<p>Zipper pull replaced after inspection.</p>" : "",
    descriptionHtml: "<p><strong>Weather-resistant shell</strong> made for demanding conditions.</p><ul><li>Reinforced panels</li><li>Adjustable cuffs</li></ul>",
    notes: "Inspect before packing.",
    pickupLocations: variant.pickupLocations?.slice(0, 3),
  })),
};

const sampleViewProductDetailsLabels: ViewProductDetailsLabels = {
  productTitle: "Product details", productSubtitle: "Basic information, requirements, and policies",
  variantsTitle: "Product variants", variantsSubtitle: "Variant specifications, pricing, availability, and inventory", variantDetailsTitle: "Variant details",
  notesTitle: "Product notes", notesSubtitle: "Additional information for this product",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  pricingTitle: "Pricing & dimensions", availabilityTitle: "Availability", imagesTitle: "Images",
  warrantyTitle: "Warranty information", returnPolicyTitle: "Return policy", descriptionTitle: "Description",
  modificationTitle: "Modification details", variantNotesTitle: "Variant notes",
  variantTemplate: "Variant {index} · {size} · {color}", expandVariantTemplate: "Expand {variant}",
  collapseVariantTemplate: "Collapse {variant}", locationTemplate: "Location {id}",
  emptyVariants: "No variants available", emptyValue: "—", yes: "Yes", no: "No",
  fields: {
    title: "Title", brand: "Brand", taxCategory: "Tax category", category: "Category",
    isFragile: "Fragile", requiresShipping: "Requires shipping", isHazardous: "Hazardous", isAlcohol: "Alcohol",
    minOrderQuantity: "Minimum order quantity", maxOrderQuantity: "Maximum order quantity", returnWindowDays: "Return window (days)",
    sizeLabel: "Size", sku: "SKU", color: "Color value", colorLabel: "Color", certificate: "Certificate", hsCode: "HS code",
    expiryDate: "Expiry date", dateOfManufacture: "Manufacture date", condition: "Condition", countryOfManufacture: "Country of manufacture",
    model: "Model", upc: "UPC", itemModified: "Modified", currency: "Currency", price: "Price", discount: "Discount",
    isDiscountPercent: "Discount is percent", length: "Length (cm)", breadth: "Width (cm)", height: "Height (cm)",
    weightKgs: "Weight (kg)", availableQuantity: "Available quantity", itemAvailableFrom: "Available from", itemAvailableFromTimezone: "Time zone",
  },
};

const sampleProductPackageAllocationProps: ProductPackageAllocationListProps = {
  packages: sampleProductPackageAllocations,
  labels: sampleProductPackageAllocationLabels,
  summary: `${sampleProductPackageAllocations.length} ${sampleProductPackageAllocations.length === 1 ? sampleProductPackageAllocationLabels.packageSingular : sampleProductPackageAllocationLabels.packagePlural} · ${sampleProductPackageAllocationProductLineCount} ${sampleProductPackageAllocationProductLineCount === 1 ? sampleProductPackageAllocationLabels.productLineSingular : sampleProductPackageAllocationLabels.productLinePlural}`,
  productListMaxHeight: 224,
  testId: "product-package-allocation-example",
};

const getProductPreviewAssetUrl = (path: string): string =>
  typeof window === "undefined" ? path : new URL(path, window.location.origin).toString();

const sampleStorefrontFavouriteProductProps: Omit<StorefrontFavouriteProductCardProps, "onMoveToCart" | "onRemove"> = {
  product: sampleStorefrontProduct,
  labels: sampleStorefrontFavouriteProductCardLabels,
  productDetailsLabels: sampleProductSubDetailsLabels,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  images: sampleStorefrontProduct.images,
  imageVariants: sampleStorefrontProduct.imageVariants,
  imageUrl: "/products/quilted-jacket.jpg",
  priceLabel: "$189.00",
  originalPriceLabel: "$236.25",
  stockState: "in-stock",
  currentInCart: 0,
  maxQuantity: 12,
};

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

function ProductAllocationQueueExamples(): JSX.Element {
  const [localSelectedProductId, setLocalSelectedProductId] = useState<string | number>("alloc-103");
  const [serverSelectedProductId, setServerSelectedProductId] = useState<string | number>("alloc-103");
  const [serverSearch, setServerSearch] = useState("");
  const [serverItems, setServerItems] = useState(sampleProductAllocationQueue);
  const [serverLoading, setServerLoading] = useState(false);
  const firstSearchEffect = useRef(true);

  useEffect(() => {
    if (firstSearchEffect.current) {
      firstSearchEffect.current = false;
      return undefined;
    }

    setServerLoading(true);
    const timeout = window.setTimeout(() => {
      const query = serverSearch.trim().toLocaleLowerCase();
      const matchingItems = query
        ? sampleProductAllocationQueue.filter(item => [
          item.id,
          item.product.title,
          item.product.brand,
          item.product.sku,
          item.product.sizeLabel,
          item.product.colorLabel,
          item.product.variantLabel,
        ].filter(Boolean).join(" ").toLocaleLowerCase().includes(query))
        : sampleProductAllocationQueue;
      setServerItems(matchingItems);
      setServerLoading(false);
    }, 550);

    return () => window.clearTimeout(timeout);
  }, [serverSearch]);

  const columnStyle = {
    display: "grid",
    alignContent: "start",
    gap: 8,
    minWidth: 0,
  } as const;
  const labelStyle = { display: "grid", gap: 2 } as const;

  return (
    <div style={{ display: "grid", width: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: 16, alignItems: "start" }}>
      <div style={columnStyle}>
        <div style={labelStyle}>
          <strong style={{ color: "#193442", fontSize: 14 }}>Local filtering</strong>
          <span style={{ color: "#526a61", fontSize: 12 }}>Search filters the products already passed to the component.</span>
        </div>
        <ProductAllocationQueue
          items={sampleProductAllocationQueue}
          labels={sampleProductAllocationQueueLabels}
          imageGalleryLabels={sampleProductImageGalleryLabels}
          selectedProductId={localSelectedProductId}
          onSelectProduct={item => setLocalSelectedProductId(item.id)}
          maxListHeight={360}
          testId="product-allocation-queue-local-example"
        />
      </div>
      <div style={columnStyle}>
        <div style={labelStyle}>
          <strong style={{ color: "#193442", fontSize: 14 }}>Server-side filtering</strong>
          <span style={{ color: "#526a61", fontSize: 12 }}>The parent fetches matches and passes the results and loading state.</span>
        </div>
        <ProductAllocationQueue
          items={serverItems}
          labels={sampleProductAllocationQueueLabels}
          imageGalleryLabels={sampleProductImageGalleryLabels}
          filterMode="server"
          searchValue={serverSearch}
          onSearchChange={setServerSearch}
          loading={serverLoading}
          selectedProductId={serverSelectedProductId}
          onSelectProduct={item => setServerSelectedProductId(item.id)}
          maxListHeight={360}
          testId="product-allocation-queue-server-example"
        />
      </div>
    </div>
  );
}

const sampleProductSubDetailsData: ProductSubDetailsComponentData = {
  productInformation: [
    ["Variant ID", "8401"],
    ["Variant", "XL / Black"],
    ["SKU", "ARC-TS-089-XL-BLK"],
    ["Catalog price", "$245.00 USD", "catalogPrice"],
    ["Variant discount", "15% off", "variantDiscount"],
    ["Certificate", "OEKO-TEX® STANDARD 100 · 23.HCA.84123"],
    ["HS code", "6201.40.90"],
    ["Country", "Canada", "country"],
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
    ["Color value", "#0f172a", "color"],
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

const sampleProductSubDetailsProps: ProductSubDetailsComponentProps = {
  data: sampleProductSubDetailsData,
  labels: sampleProductSubDetailsLabels,
  testId: "product-sub-details-example",
};

const sampleProductStockLocationListProps: ProductStockLocationListProps = {
  labels: sampleProductStockLocationLabels,
  locations: samplePickupLocations,
  maxHeight: 280,
  showQuantity: true,
  testId: "product-inventory-by-location-example",
};

export const productComponents: ComponentDoc[] = [
  {
    id: "product-card",
    name: "ProductCard",
    category: "Product",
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
      { name: "onVariantChange", type: "(variant: ProductCardVariantData, data: ProductCardData) => void", required: false, description: "Called when color or size selection changes." },
      { name: "onAddToCart", type: "(data: ProductCardData, variant?: ProductCardVariantData) => void", required: false, description: "Optional. Adds a cart button and receives the selected product variant." },
      { name: "onQuantityChange", type: "(quantity: number, data: ProductCardData, variant?: ProductCardVariantData) => void", required: false, description: "Receives quantity changes for the selected variant; zero removes it from the cart." },
      { name: "promoChip", type: "{ label: string; color: string }", required: false, description: "Optional per-product promotional chip, such as Deal, Black Friday Deal, or Rollback. The card uses the supplied label and CSS color." },
      { name: "renderImageGallery", type: "(params: { data; variant?; images }) => ReactNode", required: false, description: "Optional custom image gallery renderer; the default uses ProductImageGallery with its shared modal." },
    ],
    dataSchema: {
      name: "ProductCardLabels",
      description: "Required visible and accessible copy for ProductCard. Templates interpolate the listed placeholders.",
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
  chooseColorTemplate: string; // {productTitle}
  selectColorTemplate: string; // {color}, {productTitle}
  colorUnavailableTemplate: string; // {color}
  selectionUnavailableTemplate: string; // {value}
  unavailableTemplate: string; // {value}
  sizeLabel: string;
  chooseSizeTemplate: string; // {productTitle}
  selectSizeTemplate: string; // {productTitle}, {size}
  packageQuantityLabel: string;
  choosePackageTemplate: string; // {productTitle}, {packageLabel}
  selectPackageTemplate: string; // {package}, {productTitle}
  chooseVariantTemplate: string; // {productTitle}
  removeFromCartTemplate: string; // {productTitle}
  removeLabel: string;
  viewProductTemplate: string; // {productTitle}
  discountAriaTemplate: string; // {discount}
  productSpecificationsLabel: string;
  specificationValueTemplate: string; // {label}, {value}
  skuLabel: string;
  quantityLabel: string;
  decreaseQuantityTemplate: string; // {productTitle}
  increaseQuantityTemplate: string; // {productTitle}
  productQuantityTemplate: string; // {productTitle}
  addToCartTemplate: string; // {productTitle}, {variantLabel}
  addActionLabel: string;
  unavailableLabel: string;
}`,
      fields: [
        { name: "addToFavoritesTemplate / removeFromFavoritesTemplate", type: "string", required: true, description: "Favorite action accessible names; each accepts {productTitle}." },
        { name: "colorLabel / sizeLabel / packageQuantityLabel / variantLabel", type: "string", required: true, description: "Visible selector headings supplied by the caller." },
        { name: "chooseColorTemplate / chooseSizeTemplate / choosePackageTemplate / chooseVariantTemplate", type: "string", required: true, description: "Accessible group names with product and selector placeholders." },
        { name: "selectColorTemplate / selectSizeTemplate / selectPackageTemplate", type: "string", required: true, description: "Accessible option selection names." },
        { name: "colorUnavailableTemplate / selectionUnavailableTemplate / unavailableTemplate", type: "string", required: true, description: "Caller supplied unavailable option copy for color and other variant values." },
        { name: "discountTemplate / discountAriaTemplate", type: "string", required: true, description: "Visible and accessible discount wording." },
        { name: "productSpecificationsLabel / specificationValueTemplate / skuLabel", type: "string", required: true, description: "Specification group name and each label/value title." },
        { name: "quantityLabel / productQuantityTemplate / decreaseQuantityTemplate / increaseQuantityTemplate", type: "string", required: true, description: "Visible quantity label and accessible quantity control names." },
        { name: "addToCartTemplate / addActionLabel / unavailableLabel / removeLabel / removeFromCartTemplate", type: "string", required: true, description: "Cart action labels and accessible action names." },
      ],
    },
    code: `import { ProductCard, type ProductCardData, type ProductCardLabels, type ProductImageGalleryLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const imageGalleryLabels: ProductImageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};
const labels: ProductCardLabels = ${JSON.stringify(sampleProductCardLabels, null, 2)};
const products: ProductCardData[] = ${JSON.stringify(sampleProductCards, null, 2)};

export default function ProductCardExample() {
  return <ProductCard data={products} labels={labels} imageGalleryLabels={imageGalleryLabels}
    onFavoriteToggle={() => undefined} onVariantChange={() => undefined} onAddToCart={() => undefined}
    onQuantityChange={() => undefined} onClick={() => undefined} onHover={() => undefined}
    className="product-card-example" style={{ width: "100%" }} />;
}`,
    render: () => (
      <ProductCard
        imageGalleryLabels={sampleProductImageGalleryLabels}
        labels={sampleProductCardLabels}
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
      { name: "labels", type: "ProductItemCardLabels", required: true, description: "All visible labels, unit text, fallback templates, and accessibility copy used by the line item." },
      { name: "productDetailsLabels", type: "ProductSubDetailsComponentLabels", required: true, description: "All copy used by the expanded product detail sections and policy dialogs." },
      { name: "labels.imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Gallery visible copy, image name translations, fallback text, and accessible labels nested in the required labels object." },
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
import { ProductItemCard, type ProductItemCardLabels, type ProductSubDetailsComponentLabels, type PurchaseOrderLineItemData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const labels: ProductItemCardLabels = ${JSON.stringify(sampleProductItemCardLabels, null, 2)};
const productDetailsLabels: ProductSubDetailsComponentLabels = ${JSON.stringify(sampleProductSubDetailsLabels, null, 2)};

export default function ProductItemCardExample() {
  const [expanded, setExpanded] = useState(true);
  const [qty, setQty] = useState(24);
  const [unitPrice, setUnitPrice] = useState(${sampleLineItem.pricePerUnit});
  const item: PurchaseOrderLineItemData = { ...${JSON.stringify(sampleLineItem, null, 2)}, quantity: qty, pricePerUnit: unitPrice };

  return (
    <ProductItemCard
      item={item}
      labels={labels}
      productDetailsLabels={productDetailsLabels}
      isExpanded={expanded}
      onToggleExpand={() => setExpanded(!expanded)}
      onQuantityChange={(newQty) => setQty(newQty)}
      onUpdateProduct={(_productId, _variantId, newQty, newPrice) => {
        setQty(newQty);
        setUnitPrice(newPrice);
      }}
      onRemove={() => alert("Item removed")}
      isView={false}
      disabled={false}
      taxAmount={qty * unitPrice * 0.0825}
      taxRatePercent={8.25}
      taxPending={false}
      taxMessage="Tax calculated for the selected shipping region."
      imageGalleryTrigger={null}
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
          labels={sampleProductItemCardLabels}
          productDetailsLabels={sampleProductSubDetailsLabels}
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
      { name: "labels", type: "ProductPickerCardLabels", required: true, description: "All visible, stock-state, field, button, and accessibility copy, plus image descriptions and interpolated text templates." },
      { name: "selectedProductLines", type: "Array<{ productId: number; productVariantId?: number }>", required: false, description: "List of currently selected product/variant lines." },
      { name: "onAdd", type: "(productId: number, variantId?: number, quantity?: number, price?: number) => void", required: true, description: "Callback when a variant is added." },
      { name: "renderImage", type: "(params: { variant; images }) => ReactNode", required: false, description: "Optional host-rendered image gallery for the selected variant." },
    ],
    code: `import React, { useState } from "react";
import { ProductPickerCard, type ProductPickerCardLabels, type ProductPickerProduct } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product: ProductPickerProduct = ${JSON.stringify(sampleProductPickerProduct, null, 2)};
const labels: ProductPickerCardLabels = ${JSON.stringify(sampleProductPickerCardLabels, null, 2)};

export default function ProductPickerCardExample() {
  const [selectedLines, setSelectedLines] = useState<Array<{ productId: number; productVariantId?: number }>>([]);

  return (
    <ProductPickerCard
      product={product}
      labels={labels}
      selectedProductLines={selectedLines}
      onAdd={(productId, variantId) => {
        setSelectedLines((previous) => [...previous, { productId, productVariantId: variantId }]);
      }}
    />
  );
}`,
    render: function RenderProductPicker() {
      const [selectedLines, setSelectedLines] = useState<Array<{ productId: number; productVariantId?: number }>>([]);
      return (
        <ProductPickerCard
          product={sampleProductPickerProduct}
          labels={sampleProductPickerCardLabels}
          selectedProductLines={selectedLines}
          onAdd={(productId, variantId) => {
            setSelectedLines((prev) => [...prev, { productId, productVariantId: variantId }]);
          }}
        />
      );
    },
  },
  {
    id: "product-allocation-queue",
    name: "ProductAllocationQueue",
    category: "Product",
    description: "Searchable fulfillment product queue with local or caller-controlled server filtering, an in-list loading state, compact product identity, and placement progress.",
    tags: ["Fulfillment", "Product Search", "Allocation", "Placement Progress"],
    props: [
      { name: "items", type: "ProductAllocationQueueItem[]", required: true, description: "Product lines with identity, requested quantity, placed quantity, and package count." },
      { name: "onSelectProduct", type: "(item: ProductAllocationQueueItem) => void", required: true, description: "Called with the complete product item on every card click, including the selected card, or when Enter chooses the first search result." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Complete image fallback, thumbnail, modal, and accessible copy used by each product row." },
      { name: "selectedProductId", type: "string | number", required: false, description: "ID of the currently selected product line." },
      { name: "filterMode", type: '"local" | "server"', required: false, default: "local", description: "Local filters items in the browser. Server displays the result items supplied by the caller without filtering them again." },
      { name: "searchValue / onSearchChange", type: "string / (value: string) => void", required: false, description: "Controlled query and change callback. In server mode, use the callback to fetch results and pass the updated items." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Shows a progress indicator inside the product list while the caller loads server results." },
      { name: "labels", type: "ProductAllocationQueueLabels", required: true, description: "All visible and accessible queue copy. Templates support {placed}, {quantity}, {packageSummary}, {status}, {count}, and {total}." },
      { name: "maxListHeight", type: "number | string", required: false, default: "520", description: "Maximum height of the independently scrollable product list. Server filtering keeps this height while results change." },
    ],
    dataSchema: {
      name: "ProductAllocationQueueProps",
      description: "JSON-compatible product queue data plus required caller-supplied localized visible and accessible labels.",
      typescriptInterface: `export interface ProductAllocationQueueLabels {
  queueAriaLabel: string;
  title: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  loadingAriaLabel: string;
  loadingText: string;
  updatingResults: string;
  noServerResults: string;
  noSearchMatches: string;
  noProducts: string;
  placedStatus: string;
  partialStatus: string;
  needsReviewStatus: string;
  packageSingular: string;
  packagePlural: string;
  singlePackageTemplate: string; // {count}, {package}
  multiplePackagesTemplate: string; // {count}, {package}
  placementTemplate: string; // {placed}, {quantity}, {packageSummary}, {status}
  resultsTemplate: string; // {count}
  matchingTemplate: string; // {count}, {total}
  productsTemplate: string; // {count}
}

export interface ProductAllocationQueueItem {
  id: string | number;
  product: GridProductDetailsData;
  quantity: number;
  placedQuantity?: number;
  packageCount?: number;
}`,
      props: [
        { name: "items", type: "ProductAllocationQueueItem[]", required: true, description: "Product lines with product identity and requested/placed quantities." },
        { name: "labels", type: "ProductAllocationQueueLabels", required: true, description: "Caller-provided copy for every visible and accessible label, status, and empty state." },
        { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Complete image fallback, thumbnail, modal, and accessible copy used by each product row." },
        { name: "onSelectProduct", type: "(item: ProductAllocationQueueItem) => void", required: true, description: "Called with the complete product item on every card click, including the selected card, or when Enter chooses the first search result." },
        { name: "filterMode", type: '"local" | "server"', required: false, default: "local", description: "Local filters in the browser. Server displays only results supplied by the caller." },
        { name: "searchValue / onSearchChange", type: "string / (value: string) => void", required: false, description: "Controlled search state and update callback." },
        { name: "loading", type: "boolean", required: false, default: "false", description: "Displays a loading state in the product list." },
        { name: "selectedProductId", type: "string | number", required: false, description: "Currently selected product line ID." },
        { name: "maxListHeight", type: "number | string", required: false, default: "520", description: "Maximum height of the independently scrollable product list. Server filtering keeps this height while results change." },
        { name: "rootRef / testId", type: "Ref<HTMLElement> / string", required: false, description: "Optional root ref and test identifier." },
      ],
    },
    code: (() => {
      const items = JSON.stringify(sampleProductAllocationQueue, null, 2);
      const labels = JSON.stringify(sampleProductAllocationQueueLabels, null, 2);
      return `import React from "react";
import { ProductAllocationQueue, type ProductAllocationQueueItem, type ProductAllocationQueueLabels, type ProductImageGalleryLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const orderLines: ProductAllocationQueueItem[] = ${items};
const labels: ProductAllocationQueueLabels = ${labels};
const imageGalleryLabels: ProductImageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};

export default function ProductAllocationQueueExamples() {
  const [localSelectedProductId, setLocalSelectedProductId] = React.useState<string | number>("alloc-103");
  const [serverSelectedProductId, setServerSelectedProductId] = React.useState<string | number>("alloc-103");
  const [serverSearch, setServerSearch] = React.useState("");
  const [serverItems, setServerItems] = React.useState(orderLines);
  const [serverLoading, setServerLoading] = React.useState(false);

  React.useEffect(() => {
    if (!serverSearch) { setServerItems(orderLines); return; }
    setServerLoading(true);
    const timer = window.setTimeout(() => {
      const query = serverSearch.trim().toLocaleLowerCase();
      setServerItems(orderLines.filter(item => [item.id, item.product.title, item.product.brand, item.product.sku,
        item.product.sizeLabel, item.product.colorLabel, item.product.variantLabel]
        .filter(Boolean).join(" ").toLocaleLowerCase().includes(query)));
      setServerLoading(false);
    }, 550);
    return () => window.clearTimeout(timer);
  }, [serverSearch]);

  return (
    <div style={{ display: "grid", width: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))", gap: 16, alignItems: "start" }}>
      <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
        <strong>Local filtering</strong><span>Search filters the products already passed to the component.</span>
        <ProductAllocationQueue items={orderLines} labels={labels} imageGalleryLabels={imageGalleryLabels} selectedProductId={localSelectedProductId}
          onSelectProduct={item => setLocalSelectedProductId(item.id)} maxListHeight={360} testId="product-allocation-queue-local-example" />
      </div>
      <div style={{ display: "grid", gap: 8, minWidth: 0 }}>
        <strong>Server-side filtering</strong><span>The parent fetches matches and passes the results and loading state.</span>
        <ProductAllocationQueue items={serverItems} labels={labels} imageGalleryLabels={imageGalleryLabels} filterMode="server" searchValue={serverSearch}
          onSearchChange={setServerSearch} loading={serverLoading} selectedProductId={serverSelectedProductId}
          onSelectProduct={item => setServerSelectedProductId(item.id)} maxListHeight={360} testId="product-allocation-queue-server-example" />
      </div>
    </div>
  );
}`;
    })(),
    render: () => <ProductAllocationQueueExamples />,
  },
  {
    id: "product-package-allocation-list",
    name: "ProductPackageAllocationList",
    category: "Product",
    description: "Responsive allocated-box cards with pickup location, package dimensions, total weight, unit totals, and independently scrollable product contents. Designed for packages containing 20–30 product lines.",
    tags: ["Packaging", "Fulfillment", "Allocation", "Package Contents"],
    props: [
      { name: "packages", type: "ProductPackageAllocationBox[]", required: true, description: "Array of allocated boxes, each with package, location, weight, unit, and product details." },
      { name: "labels", type: "ProductPackageAllocationLabels", required: true, description: "All visible and accessible copy, including section title, empty state, package labels, quantity units, weight wording, product line wording, and SKU prefix. Templates accept {boxNumber}, {packageName}, {weight}, {unit}, and {sku} placeholders as documented in the schema." },
      { name: "summary", type: "string", required: false, description: "Caller-provided summary displayed in the section header. Omit it to hide the summary; no summary text is generated internally." },
      { name: "productListMaxHeight", type: "number | string", required: false, default: "224", description: "Maximum height of each box's independently scrollable product list." },
      { name: "testId", type: "string", required: false, default: "product-package-allocation-list", description: "Base test identifier for the component and rendered box cards." },
    ],
    dataSchema: {
      name: "ProductPackageAllocationListProps",
      description: "JSON-compatible package allocation records and required caller-supplied labels for the package list. Each package contains its own product-line array; long arrays scroll inside their package card.",
      typescriptInterface: `export interface ProductPackageAllocationProduct {
  id: string | number;
  title: string;
  quantity: number;
  variantLabel?: string;
  sku?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface ProductPackageAllocationBox {
  id: string | number;
  boxNumber: string | number;
  packageName: string;
  locationName?: string;
  dimensions?: string;
  totalWeightKgs?: number;
  totalUnits?: number;
  products: ProductPackageAllocationProduct[];
}

export interface ProductPackageAllocationLabels {
  title: string;
  emptyState: string;
  /** Supports {boxNumber}. */
  boxNumber: string;
  /** Supports {boxNumber} and {packageName}. */
  boxAriaLabel: string;
  /** Supports {boxNumber}. */
  productsAriaLabel: string;
  unitSingular: string;
  unitPlural: string;
  packageSingular: string;
  packagePlural: string;
  productLineSingular: string;
  productLinePlural: string;
  /** Supports {weight} and {unit}. */
  totalWeight: string;
  weightUnit: string;
  /** Supports {sku}. */
  sku: string;
}

export interface ProductPackageAllocationListProps {
  packages: ProductPackageAllocationBox[];
  labels: ProductPackageAllocationLabels;
  summary?: string;
  productListMaxHeight?: number | string;
  testId?: string;
}`,
      fields: [
        { name: "packages", type: "ProductPackageAllocationBox[]", required: true, description: "Package records to render. Each record contains a product array; the example passes 10 packages with 24 product lines each." },
        { name: "packages[].id", type: "string | number", required: true, description: "Stable unique key for the package record." },
        { name: "packages[].boxNumber", type: "string | number", required: true, description: "Caller-defined box identifier displayed using labels.boxNumber." },
        { name: "packages[].packageName", type: "string", required: true, description: "Package type or display name." },
        { name: "packages[].locationName", type: "string", required: false, description: "Pickup or fulfillment location associated with this box." },
        { name: "packages[].dimensions", type: "string", required: false, description: "Preformatted package dimensions, such as 50 × 40 × 32 cm." },
        { name: "packages[].totalWeightKgs", type: "number", required: false, description: "Weight value formatted to two decimal places. The unit suffix comes from labels.weightUnit." },
        { name: "packages[].totalUnits", type: "number", required: false, description: "Optional package unit total. If omitted, the component derives it from products[].quantity." },
        { name: "packages[].products", type: "ProductPackageAllocationProduct[]", required: true, description: "Product lines allocated to this package. Independently scrollable when the list exceeds productListMaxHeight." },
        { name: "packages[].products[].id", type: "string | number", required: true, description: "Stable unique key for the product line within its package." },
        { name: "packages[].products[].title", type: "string", required: true, description: "Product display title." },
        { name: "packages[].products[].quantity", type: "number", required: true, description: "Units of this product in the package." },
        { name: "packages[].products[].variantLabel", type: "string", required: false, description: "Variant details, such as size and color, formatted by the caller." },
        { name: "packages[].products[].sku", type: "string", required: false, description: "Product SKU; its prefix is provided by labels.sku." },
        { name: "packages[].products[].imageUrl", type: "string", required: false, description: "Product image URL. An icon placeholder is shown when omitted." },
        { name: "packages[].products[].imageAlt", type: "string", required: false, description: "Accessible image description. Falls back to the product title when omitted." },
        { name: "labels", type: "ProductPackageAllocationLabels", required: true, description: "Required localization and display-copy object. No UI label or empty-state sentence is embedded in the component." },
        { name: "labels.title", type: "string", required: true, description: "Section heading and accessible section name." },
        { name: "labels.emptyState", type: "string", required: true, description: "Message displayed when packages is an empty array." },
        { name: "labels.boxNumber", type: "string", required: true, description: "Box badge template; supports {boxNumber}." },
        { name: "labels.boxAriaLabel", type: "string", required: true, description: "Accessible package card name; supports {boxNumber} and {packageName}." },
        { name: "labels.productsAriaLabel", type: "string", required: true, description: "Accessible product-list name; supports {boxNumber}." },
        { name: "labels.unitSingular / labels.unitPlural", type: "string", required: true, description: "Quantity units for package and product counts." },
        { name: "labels.packageSingular / labels.packagePlural", type: "string", required: true, description: "Package-count nouns used by callers when preparing summary text." },
        { name: "labels.productLineSingular / labels.productLinePlural", type: "string", required: true, description: "Product-line count nouns." },
        { name: "labels.totalWeight", type: "string", required: true, description: "Weight caption template; supports {weight} and {unit}." },
        { name: "labels.weightUnit", type: "string", required: true, description: "Weight unit label (for example, kg or lb)." },
        { name: "labels.sku", type: "string", required: true, description: "SKU caption template; supports {sku}." },
        { name: "summary", type: "string", required: false, description: "Caller-computed section summary. Omit to hide the summary chip." },
        { name: "productListMaxHeight", type: "number | string", required: false, default: "224", description: "Maximum height of each package's product list before it scrolls." },
        { name: "testId", type: "string", required: false, default: "product-package-allocation-list", description: "Base test identifier used for the component and package rows." },
      ],
    },
    code: (() => {
      return `import React from "react";
import {
  ProductPackageAllocationList,
  type ProductPackageAllocationListProps,
} from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ProductPackageAllocationListProps = ${JSON.stringify(sampleProductPackageAllocationProps, null, 2)};

export default function ProductPackageAllocationListExample() {
  return <ProductPackageAllocationList {...props} />;
}`;
    })(),
    render: () => (
      <ProductPackageAllocationList {...sampleProductPackageAllocationProps} />
    ),
  },
  {
    id: "product-variant-grid-details",
    name: "ProductVariantGridDetails",
    category: "Product",
    description: "Variant detail rows with product specifications, pricing, availability, and scrollable inventory-by-location totals for locations, products, and packages.",
    tags: ["Variant Table", "Dimensions", "Pricing Matrix"],
    props: [
      { name: "productItemLabels", type: "GridProductItemCellLabels", required: true, description: "All visible variant row labels, fallback values, units, quantity and discount templates, and locale formatting." },
      { name: "locationLabels", type: "ProductStockLocationListLabels", required: true, description: "All inventory list nouns, summaries, empty state, heading, and accessibility templates." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "All variant gallery fallback, image, modal, and accessible copy." },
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
    dataSchema: {
      name: "ProductVariantGridDetailsProps",
      description: "Typed variant data plus required caller-owned labels for every visible caption, fallback, unit, condition name, and accessible inventory term.",
      typescriptInterface: `export interface GridProductItemCellLabels {
  emptyValue: string;
  defaultCurrency: string;
  dateLocale?: string;
  variantTemplate: string; // {index}
  skuTemplate: string; // {sku}
  skuLabel: string;
  upcLabel: string;
  dimensionsTemplate: string; // {length}, {breadth}, {height}, {unit}
  dimensionsUnit: string;
  weightTemplate: string; // {weight}, {unit}
  weightUnit: string;
  hsCodeLabel: string;
  hazardousLabel: string;
  alcoholLabel: string;
  modifiedLabel: string;
  standardConditionLabel: string;
  conditionLabels: Readonly<Record<string, string>>;
  pricingTitle: string;
  discountPercentTemplate: string; // {percent}
  discountAmountTemplate: string; // {amount}
  availabilityTitle: string;
  availableLabel: string;
  expiryLabel: string;
  stockTitle: string;
  notStockedPlaceholder: string;
  unitSingular: string;
  unitPlural: string;
  quantityTemplate: string; // {quantity}, {unit}
  locationNameTemplate: string; // {locationId}
  imageFallbackInitial: string;
}

export interface ProductVariantGridDetailsProps {
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  product?: ProductData;
  variants?: ProductVariantGridInfo[];
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean;
  bleedLeft?: boolean;
  quantityVisible?: boolean;
  quantityEditable?: boolean;
  columnVisibilityModel?: Record<string, boolean>;
  variantModalType?: "tabs" | "picker" | "auto";
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string;
}`,
      fields: [
        { name: "productItemLabels", type: "GridProductItemCellLabels", required: true, description: "Required user-facing strings and formatting templates. Its fields are listed below; templates replace the named brace tokens with data values." },
        { name: "productItemLabels.emptyValue", type: "string", required: true, description: "Caller-defined text shown when an optional product value is missing." },
        { name: "productItemLabels.defaultCurrency", type: "string", required: true, description: "ISO 4217 currency code used when a variant does not provide currency." },
        { name: "productItemLabels.dateLocale", type: "string", required: false, description: "BCP 47 locale used by built-in date formatting. A custom formatDate callback can replace the formatter." },
        { name: "productItemLabels.variantTemplate", type: "string", required: true, description: "Variant fallback template. Supports {index}." },
        { name: "productItemLabels.skuTemplate", type: "string", required: true, description: "Image title/fallback template. Supports {sku}." },
        { name: "productItemLabels.skuLabel / upcLabel", type: "string", required: true, description: "Captions for SKU and UPC metadata rows." },
        { name: "productItemLabels.dimensionsTemplate", type: "string", required: true, description: "Dimensions template. Supports {length}, {breadth}, {height}, and {unit}." },
        { name: "productItemLabels.dimensionsUnit", type: "string", required: true, description: "Dimensions unit supplied to the template." },
        { name: "productItemLabels.weightTemplate", type: "string", required: true, description: "Weight template. Supports {weight} and {unit}." },
        { name: "productItemLabels.weightUnit", type: "string", required: true, description: "Weight unit supplied to the template." },
        { name: "productItemLabels.hsCodeLabel / hazardousLabel / alcoholLabel / modifiedLabel", type: "string", required: true, description: "Captions for customs and compliance metadata." },
        { name: "productItemLabels.standardConditionLabel", type: "string", required: true, description: "Caption shown when the condition and compliance flags are all absent." },
        { name: "productItemLabels.conditionLabels", type: "Readonly<Record<string, string>>", required: true, description: "Map from condition codes to user-facing badge text. Unmapped codes display their supplied code as data." },
        { name: "productItemLabels.pricingTitle / availabilityTitle / stockTitle", type: "string", required: true, description: "Section headings for price, availability, and stock." },
        { name: "productItemLabels.discountPercentTemplate", type: "string", required: true, description: "Percentage discount template. Supports {percent}." },
        { name: "productItemLabels.discountAmountTemplate", type: "string", required: true, description: "Fixed-amount discount template. Supports {amount}." },
        { name: "productItemLabels.availableLabel / expiryLabel", type: "string", required: true, description: "Captions for availability and expiry dates." },
        { name: "productItemLabels.notStockedPlaceholder", type: "string", required: true, description: "Placeholder in an editable stock input without a quantity." },
        { name: "productItemLabels.unitSingular / unitPlural", type: "string", required: true, description: "Quantity nouns used by the read-only stock value." },
        { name: "productItemLabels.quantityTemplate", type: "string", required: true, description: "Read-only quantity template. Supports {quantity} and {unit}." },
        { name: "productItemLabels.locationNameTemplate", type: "string", required: true, description: "Fallback location name. Supports {locationId}." },
        { name: "productItemLabels.imageFallbackInitial", type: "string", required: true, description: "Initial shown when a variant has no color, size, or image fallback label." },
        { name: "locationLabels", type: "ProductStockLocationListLabels", required: true, description: "Required inventory list terms, summary/empty copy, and accessible location-count templates." },
        { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Required gallery/modal copy and accessible names." },
        { name: "variants[].productVariantId / productId", type: "number", required: false, description: "Variant and product identifiers. Omit only when array order is an acceptable identity fallback." },
        { name: "variants[].sku / upc / sizeLabel / colorLabel / color", type: "string", required: false, description: "Variant identifiers and display values." },
        { name: "variants[].price / discount / isDiscountPercent / currency", type: "number / boolean / string", required: false, description: "Price and discount values. Currency may be inherited from productItemLabels.defaultCurrency." },
        { name: "variants[].length / breadth / height / weightKgs", type: "number", required: false, description: "Physical dimensions and weight." },
        { name: "variants[].condition / hsCode / isHazardous / isAlcohol / itemModified", type: "string / boolean", required: false, description: "Condition and compliance fields used by badges and metadata." },
        { name: "variants[].itemAvailableFrom / expiryDate / itemAvailableFromTimezone", type: "string", required: false, description: "Availability dates and optional IANA timezone." },
        { name: "variants[].images", type: "ProductGalleryImageSource", required: false, description: "Image source record or array passed into the shared gallery." },
        { name: "variants[].pickupLocations", type: "GridProductItemLocation[]", required: false, description: "Inventory rows; each location may include an ID/name, stock, and package quantity." },
        { name: "variants[].pickupLocationQuantities", type: "Record<number, number>", required: false, description: "Location-ID-to-stock mapping used for the selected location quantity." },
        { name: "pickupLocationId", type: "number", required: false, description: "Location ID whose stock is displayed in the quantity column." },
        { name: "quantityVisible / quantityEditable", type: "boolean", required: false, description: "Shows the selected location stock column and enables its input, respectively." },
        { name: "showZeroWhenUnmapped", type: "boolean", required: false, default: "false", description: "Shows 0 when the selected location has no mapped stock value." },
        { name: "columnVisibilityModel", type: "Record<string, boolean>", required: false, description: "Visibility overrides for specifications, pricing, availability, stock locations, quantity, and compliance columns." },
        { name: "getQuantity / onQuantityChange", type: "function", required: false, description: "Optional controlled quantity getter/change callback. Without getQuantity, the component stores edits locally." },
        { name: "formatDate", type: "function", required: false, description: "Optional date formatter; built-in output uses the supplied dateLocale and location timezone." },
        { name: "getConditionColor / getConditionLabel", type: "function", required: false, description: "Optional condition badge presentation overrides. Without getConditionLabel, the supplied conditionLabels map is used." },
        { name: "bleedLeft / variantModalType", type: "boolean / 'tabs' | 'picker' | 'auto'", required: false, description: "Layout alignment and shared image-gallery modal presentation." },
      ],
    },
    code: `import React from "react";
import { ProductVariantGridDetails, type ProductVariantGridDetailsProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ProductVariantGridDetailsProps = ${JSON.stringify(sampleProductVariantGridProps, null, 2)};

export default function ProductVariantGridDetailsExample() {
  return (
    <div style={{ width: "min(100%, 1240px)" }}>
      <ProductVariantGridDetails {...props} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 1240px)" }}>
        <ProductVariantGridDetails {...sampleProductVariantGridProps} />
      </div>
    ),
  },
  {
    id: "storefront-favourite-product-card",
    name: "StorefrontFavouriteProductCard",
    category: "Product",
    description: "Compact customer-facing wishlist card with a product image, brand, title, selected variant, price, stock status, and a 'Move to cart' action. Additional product and policy details expand on demand.",
    tags: ["Wishlist", "Favourites", "Storefront"],
    props: [
      { name: "product", type: "Product", required: true, description: "Product item in favorites list." },
      { name: "labels", type: "StorefrontFavouriteProductCardLabels", required: true, description: "Required copy for stock states, discount formatting, fallback product/image labels, detail-row names, units, actions, accessibility names, and detail toggles." },
      { name: "productDetailsLabels", type: "ProductSubDetailsComponentLabels", required: true, description: "All copy used by the expanded product detail sections and policy dialogs." },
      { name: "imageUrl", type: "string | null", required: false, description: "Optional main image URL shown first in the product gallery." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "All image gallery/modal labels and accessible names." },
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
    dataSchema: {
      name: "StorefrontFavouriteProductCardLabels",
      description: "Every display string owned by the favourite product card. Labels support {productId}, {quantity}, {discount}, {index}, and {variantId} placeholders as indicated by their field names. formatLocale affects numeric/date formatting only.",
      fields: [
        ...[
          "fallbackProductTitleTemplate", "fallbackImageInitial", "savedImageCaption", "inStockLabel", "lowStockLabel", "outOfStockLabel", "onlyLeftTemplate", "discountPercentTemplate", "discountAmountTemplate", "discountAriaLabelTemplate", "mainImageLabel", "imageNumberTemplate", "variantFallbackTemplate", "pickupLocationIndexTemplate", "pickupLocationIdTemplate", "variantInformationLabel", "skuLabel", "certificateLabel", "hsCodeLabel", "countryLabel", "conditionLabel", "dateOfManufactureLabel", "expiryDateLabel", "availableFromLabel", "availableQuantityLabel", "dimensionsLabel", "weightLabel", "colorValueLabel", "modelAndUpcLabel", "modifiedLabel", "alcoholLabel", "hazardousMaterialLabel", "dimensionUnit", "weightUnit", "booleanTrueLabel", "booleanFalseLabel", "variantValuesSeparator", "modelAndUpcSeparator", "outOfStockActionLabel", "maximumInCartActionLabel", "moveToCartActionLabel", "maximumQuantityAriaLabel", "detailsExpandedAriaLabel", "detailsCollapsedAriaLabel", "detailsExpandedLabel", "detailsCollapsedLabel", "removeFromFavouritesAriaLabel",
        ].map((name) => ({ name, type: "string", required: true, description: "Caller-owned display copy, unit label, or template used by the corresponding card field." })),
        { name: "formatLocale", type: "string", required: false, description: "Locale used only to format numeric discounts and dates." },
      ],
    },
    code: `import React from "react";
import { StorefrontFavouriteProductCard, type StorefrontFavouriteProductCardProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: Omit<StorefrontFavouriteProductCardProps, "onMoveToCart" | "onRemove"> = ${JSON.stringify(sampleStorefrontFavouriteProductProps, null, 2)};

export default function FavouriteProductCardExample() {
  return (
    <div style={{ width: "100%" }}>
      <StorefrontFavouriteProductCard
        {...props}
        onMoveToCart={() => alert("Moved to cart")}
        onRemove={() => alert("Removed from wishlist")}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <StorefrontFavouriteProductCard
          {...sampleStorefrontFavouriteProductProps}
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
      { name: "labels", type: "ProductImageGalleryLabels", required: true, description: "All visible gallery text, fallback copy, image labels, and accessible names. Pass the full label object so the live preview and copied example render the same copy." },
      { name: "initialVariantId", type: "string | number", required: false, description: "Opens the modal on this variant; defaults to the first variant." },
      { name: "title", type: "string", required: false, description: "Product title used in image labels and the gallery dialog." },
      { name: "productId", type: "number", required: false, description: "Product identifier used to associate the gallery with its record." },
      { name: "variantId", type: "number", required: false, description: "Variant identifier used to associate the gallery with its record." },
      { name: "variantLabel", type: "string", required: false, description: "Optional variant name shown in the gallery dialog." },
      { name: "displayMode", type: "'details' | 'thumbnail' | 'carousel' | 'grid'", required: false, default: "'thumbnail'", description: "Layout for a product detail view, compact thumbnail, carousel, or grid cell." },
      { name: "showOpenGalleryButton", type: "boolean", required: false, default: "true", description: "Shows the separate gallery button in details mode." },
      { name: "allowGalleryModal", type: "boolean", required: false, default: "true", description: "Allows the featured details image and gallery button to open the modal." },
      { name: "showViewFullGalleryLabel", type: "boolean", required: false, default: "true", description: "Shows the featured-image caption hint for opening the gallery." },
      { name: "size", type: "number", required: false, description: "Optional square thumbnail size in pixels." },
      { name: "fallbackLabel", type: "string", required: false, description: "Caller-supplied one-character image fallback; defaults to labels.productFallbackInitial." },
      { name: "className", type: "string", required: false, description: "Optional class for embedding layout adjustments." },
      { name: "testId", type: "string", required: false, description: "Optional stable base identifier for the thumbnail and gallery." },
    ],
    dataSchema: {
      name: "ProductImageGalleryLabels",
      description: "Required localization and accessible-copy contract for ProductImageGallery. It extends OpsProductVariantModalLabels, so it also includes the variant selector, image modal, search, count, and empty-state labels documented under OpsProductVariantModal.",
      typescriptInterface: `export interface ProductImageGalleryLabels extends OpsProductVariantModalLabels {
  productFallbackInitial: string;
  noImagesMessage: string;
  imageUnavailableTemplate: string; // {productLabel}
  productImagesAriaTemplate: string; // {productLabel}
  openGalleryAriaTemplate: string; // {productLabel}
  closeGalleryAriaTemplate: string; // {productLabel}
  thumbnailsAriaLabel: string;
  imageCollectionCountTemplate: string; // {count}
  openGalleryLabel: string;
  openImageAriaTemplate: string; // {imageLabel}
  viewFullGalleryLabel: string;
}`,
      fields: [
        { name: "OpsProductVariantModalLabels fields", type: "OpsProductVariantModalLabels", required: true, description: "Required inherited labels for fallback images, modal controls and counts, selector copy, search prompts, package and quantity wording, and empty states." },
        { name: "productFallbackInitial", type: "string", required: true, description: "Short visual fallback shown when an image URL is unavailable." },
        { name: "noImagesMessage", type: "string", required: true, description: "Message shown in details mode when no gallery images are supplied." },
        { name: "imageUnavailableTemplate", type: "string", required: true, description: "Accessible description for the image placeholder; supports {productLabel}." },
        { name: "productImagesAriaTemplate / openGalleryAriaTemplate / closeGalleryAriaTemplate", type: "string", required: true, description: "Accessible group, open, and close names; each supports {productLabel}." },
        { name: "thumbnailsAriaLabel", type: "string", required: true, description: "Accessible group name for thumbnail navigation." },
        { name: "imageCollectionCountTemplate", type: "string", required: true, description: "Image total chip for details mode; supports {count}. This is separate from the modal's current-image counter." },
        { name: "openGalleryLabel / viewFullGalleryLabel", type: "string", required: true, description: "Visible button and image-caption copy for opening the gallery." },
        { name: "openImageAriaTemplate", type: "string", required: true, description: "Accessible name for the featured-image control; supports {imageLabel}." },
      ],
    },
    code: `import { ProductImageGallery, type ProductImageGalleryLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const labels: ProductImageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};
const images = ${JSON.stringify(sampleGalleryImages, null, 2)};
const imageVariants = ${JSON.stringify(sampleGalleryImageVariants, null, 2)};

export default function ProductImageGalleryExample() {
  return (
    <div style={{ width: 160, maxWidth: "100%" }}>
      <ProductImageGallery
        labels={labels}
        title="Thermal Shell Heavyweight Parka"
        variantLabel="Small · Black"
        images={images}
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
          labels={sampleProductImageGalleryLabels}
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
      { name: "labels", type: "ProductSubDetailsComponentLabels", required: true, description: "Every section title, policy label/title/subtitle, discount template, accessibility phrase, and empty inventory message rendered by this component." },
      { name: "testId", type: "string", required: false, description: "Optional test identifier for the details region." },
      { name: "policyTestId", type: "string", required: false, description: "Optional test identifier prefix for policy buttons and dialog." },
    ],
    code: (() => `import { ProductSubDetailsComponent, type ProductSubDetailsComponentProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ProductSubDetailsComponentProps = ${JSON.stringify(sampleProductSubDetailsProps, null, 2)};

export default function ProductSubDetailsExample() {
  return <ProductSubDetailsComponent {...props} />;
}`)(),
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
        <ProductSubDetailsComponent {...sampleProductSubDetailsProps} />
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
      { name: "labels", type: "ProductStockLocationListLabels", required: true, description: "Inventory title, count terms, summary words, empty state, and accessible count templates." },
      { name: "title", type: "string", required: false, description: "Optional heading displayed in the same row as the inventory summary." },
      { name: "showSummary", type: "boolean", required: false, default: "true", description: "Show the total location count, combined product quantity, and combined package quantity when supplied for every location." },
      { name: "showQuantity", type: "boolean", required: false, default: "true", description: "Show the product count chip, or the dual product/package chip when packageQuantity is supplied." },
      { name: "maxHeight", type: "number", required: false, default: "116", description: "Maximum list height in pixels before the list scrolls." },
      { name: "testId", type: "string", required: false, description: "Optional test identifier for the list." },
      { name: "className", type: "string", required: false, description: "Optional class applied to the list container on web." },
    ],
    code: `import { ProductStockLocationList, type ProductStockLocationListProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ProductStockLocationListProps = ${JSON.stringify(sampleProductStockLocationListProps, null, 2)};

export default function InventoryByLocationExample() {
  return (
    // The card wrapper belongs to the example; ProductStockLocationList renders no card.
    <div style={{ width: "min(100%, 780px)", padding: 20, border: "1px solid #e5e9e5", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
      <ProductStockLocationList {...props} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 780px)", padding: 20, border: "1px solid #e5e9e5", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <ProductStockLocationList {...sampleProductStockLocationListProps} />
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
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "All gallery fallback, image, modal, and accessibility copy required by the shared gallery." },
      { name: "labels", type: "GridProductDetailsCellLabels", required: false, description: "Caller-owned product fallback title/initial, SKU template, and accessible price/discount wording. Any omitted label is suppressed or the raw SKU is shown." },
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
    dataSchema: {
      name: "GridProductDetailsCellProps",
      description: "Typed product identity data and optional caller-owned accessible copy used by the shared product renderer.",
      typescriptInterface: `export interface GridProductDetailsData {
  productId?: number;
  title?: string | null;
  brand?: string | null;
  sku?: string | null;
  category?: string | null;
  categories?: readonly string[];
  sizeLabel?: string | null;
  colorLabel?: string | null;
  color?: string | null;
  variantLabel?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
}

export interface GridProductDetailsCellLabels {
  productFallbackTitle?: string;
  productFallbackInitial?: string;
  /** Supports {sku}; absent means the SKU is shown without a prefix. */
  skuTemplate?: string;
  priceAriaLabel?: string;
  /** Supports {discountLabel}. */
  discountAriaLabelTemplate?: string;
}

export interface GridProductDetailsCellProps {
  data: GridProductDetailsData;
  imageGalleryLabels: ProductImageGalleryLabels;
  labels?: GridProductDetailsCellLabels;
  price?: ReactNode;
  compareAtPrice?: ReactNode;
  discountLabel?: string | null;
  availabilityLabel?: string | null;
  action?: ReactNode;
  density?: "regular" | "compact";
  showImage?: boolean;
  showTitle?: boolean;
  showCategories?: boolean;
  showBrand?: boolean;
  showVariant?: boolean;
  showSku?: boolean;
  multilineTitle?: boolean;
}`,
      fields: [
        { name: "data.title / brand / sku", type: "string | null", required: false, description: "Caller-provided product identity and catalog values." },
        { name: "data.sizeLabel / colorLabel / variantLabel", type: "string | null", required: false, description: "Caller-formatted variant text. If size and color are supplied, the cell renders both." },
        { name: "data.color", type: "string", required: false, description: "CSS color used for the variant swatch; the color name remains caller-provided." },
        { name: "data.categories", type: "readonly string[]", required: false, description: "Caller-provided category labels; takes precedence over the single category value." },
        { name: "data.images / imageVariants", type: "ProductGalleryImageSource", required: false, description: "Caller-provided image URLs, descriptions, and variant image sets." },
        { name: "labels.productFallbackTitle / productFallbackInitial", type: "string", required: false, description: "Caller-owned fallback content for a product without a title or image. Omitted fallbacks stay empty." },
        { name: "labels.skuTemplate", type: "string", required: false, description: "Caller-owned SKU caption template supporting {sku}; without it only the SKU value is displayed." },
        { name: "labels.priceAriaLabel", type: "string", required: false, description: "Accessible name for the price and availability group; omitted when unavailable." },
        { name: "labels.discountAriaLabelTemplate", type: "string", required: false, description: "Accessible discount text template supporting {discountLabel}." },
      ],
    },
    code: `import React from "react";
import { GridProductDetailsCell, type GridProductDetailsCellProps, type ProductImageGalleryLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: GridProductDetailsCellProps = ${JSON.stringify(sampleGridProductDetailsProps, null, 2)};

export default function GridProductDetailsCellExample() {
  return <div style={{ width: "min(100%, 820px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
    <GridProductDetailsCell {...props} />
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 820px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <GridProductDetailsCell {...sampleGridProductDetailsProps} />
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
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "All gallery fallback, image, modal, and accessibility copy required by the shared gallery." },
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Optional image list or named image map; clicking the thumbnail opens the shared OpsCards gallery modal." },
      { name: "type", type: "string", required: false, description: "Package type shown in the built-in GridChip." },
      { name: "typeChip", type: "ReactNode", required: false, description: "Optional custom chip that replaces the built-in package type chip." },
      { name: "typeColor", type: "string", required: false, description: "Custom chip color." },
      { name: "typeTone", type: "GridChipTone", required: false, description: "Built-in chip tone when no custom color is supplied." },
      { name: "typeVariant", type: "'soft' | 'outlined' | 'solid'", required: false, description: "Built-in chip surface style." },
      { name: "dimensions", type: "GridPackageDimensions | string", required: false, description: "Dimension values or preformatted dimension text." },
      { name: "dimensionUnit / dimensionLabel", type: "string", required: false, description: "Caller-provided dimension unit and caption; both are omitted when absent." },
      { name: "labels", type: "GridPackageDetailsCellLabels", required: false, description: "Caller-owned captions for package price, total weight, and product capacity. Missing captions are omitted." },
      { name: "fallbackTitle / fallbackLabel / emptyText", type: "string", required: false, description: "Caller-provided gallery fallback title, fallback initial, and no-content text." },
      { name: "price", type: "number", required: false, description: "Package price, formatted as currency." },
      { name: "currency / locale", type: "string", required: false, description: "Caller-provided currency and locale used to format the package price." },
      { name: "weight", type: "number", required: false, description: "Total package weight." },
      { name: "weightUnit", type: "string", required: false, description: "Caller-provided unit displayed with total weight." },
      { name: "capacity", type: "number", required: false, description: "Number of products the package can hold." },
      { name: "capacityUnit", type: "string", required: false, description: "Caller-provided unit displayed with product capacity." },
      { name: "imageSize", type: "number", required: false, default: "72", description: "Thumbnail width and height in pixels." },
      { name: "showImage", type: "boolean", required: false, default: "true", description: "Shows or hides the image gallery thumbnail." },
      { name: "showTitle", type: "boolean", required: false, default: "true", description: "Shows or hides the package title." },
      { name: "showType", type: "boolean", required: false, default: "true", description: "Shows or hides the package type chip." },
      { name: "showDimensions", type: "boolean", required: false, default: "true", description: "Shows or hides the dimensions row." },
    ],
    dataSchema: {
      name: "GridPackageDetailsCellProps",
      description: "Typed package identity, measurements, metrics, and optional caller-owned captions.",
      typescriptInterface: `export interface GridPackageDimensions {
  length?: string | number | null;
  width?: string | number | null;
  breadth?: string | number | null;
  height?: string | number | null;
  unit?: string;
}

export interface GridPackageDetailsCellLabels {
  price?: string;
  totalWeight?: string;
  capacity?: string;
}

export interface GridPackageDetailsCellProps {
  title?: string | null;
  images?: ProductGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[];
  imageGalleryLabels: ProductImageGalleryLabels;
  type?: string | null;
  typeChip?: ReactNode;
  typeColor?: string;
  typeTone?: GridChipTone;
  typeVariant?: GridChipVariant;
  dimensions?: GridPackageDimensions | string | null;
  dimensionUnit?: string;
  dimensionLabel?: string;
  labels?: GridPackageDetailsCellLabels;
  price?: number | null;
  currency?: string;
  locale?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  weight?: number | null;
  weightUnit?: string;
  capacity?: number | null;
  capacityUnit?: string;
  fallbackTitle?: string;
  fallbackLabel?: string;
  emptyText?: string;
}`,
      fields: [
        { name: "title / type", type: "string | null", required: false, description: "Caller-owned package name and type value. The type is normalized for display and tone selection." },
        { name: "dimensions", type: "GridPackageDimensions | string", required: false, description: "Preformatted measurement string or individual dimensions. Empty measurements are omitted; units are appended only when supplied." },
        { name: "dimensionLabel / labels", type: "string / GridPackageDetailsCellLabels", required: false, description: "Caller-owned dimension caption and captions for package price, total weight, and capacity. Omitted labels are not generated." },
        { name: "price / currency / locale", type: "number / string / string", required: false, description: "Numeric amount with caller-provided currency and locale. Without a currency code, the number is rendered without a currency symbol." },
        { name: "weight / weightUnit", type: "number / string", required: false, description: "Package weight and optional caller-provided unit." },
        { name: "capacity / capacityUnit", type: "number / string", required: false, description: "Number of products the package can hold and optional caller-provided capacity unit." },
        { name: "fallbackTitle / fallbackLabel / emptyText", type: "string", required: false, description: "Caller-owned fallback gallery title, initial, and no-content text. No fallback copy is generated when omitted." },
      ],
    },
    code: `import React from "react";
import { GridPackageDetailsCell, type GridPackageDetailsCellProps, type ProductImageGalleryLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: GridPackageDetailsCellProps = ${JSON.stringify(sampleGridPackageDetails, null, 2)};

export default function GridPackageDetailsCellExample() {
  return <div style={{ width: "min(100%, 620px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
    <GridPackageDetailsCell {...props} />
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
    description: "Warehouse stock card whose location data, explicit inventory thresholds, status copy, captions, units, and accessible labels are caller supplied.",
    tags: ["Warehouse", "Inventory", "Restock", "Stock Location", "Logistics Hub"],
    props: [
      { name: "data", type: "InventoryLocationCardData", required: true, description: "Warehouse identity, address, stock counts, explicit critical/reorder/maximum thresholds, valuation, restock dates, unique SKU/package counts, logistics activity, and contact details." },
      { name: "labels", type: "InventoryLocationCardLabels", required: true, description: "All visible headings, captions, status words, units, missing-value content, tooltip text, and accessible names. See the typed label schema and supported template placeholders." },
      { name: "onClick", type: "(data: InventoryLocationCardData) => void", required: false, description: "Selection click handler with keyboard accessibility." },
      { name: "onHover", type: "(data: InventoryLocationCardData) => void", required: false, description: "Pointer-enter callback with the current location data." },
      { name: "className", type: "string", required: false, description: "Custom class applied to the card root." },
      { name: "testId", type: "string", required: false, default: "'inventory-location-card'", description: "Test identifier; this is an implementation hook, not displayed copy." },
    ],
    dataSchema: {
      name: "InventoryLocationCardProps",
      description: "Detailed warehouse stock data and caller-owned display labels. The live preview and copyable example use the same typed props object.",
      typescriptInterface: `export interface InventoryLocationCardData {
  id?: string;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  country?: string;
  onHand: number;
  reorderPoint?: number | null;
  criticalStockLevel?: number | null;
  maxStockLevel?: number | null;
  inventoryValue?: number;
  packageOnHand?: number;
  packageReorderPoint?: number | null;
  packageCriticalStockLevel?: number | null;
  packageMaxStockLevel?: number | null;
  packageInventoryValue?: number;
  packageRestockDate?: string;
  uniqueProductsCount?: number;
  uniquePackagesCount?: number;
  ordersPendingPickup?: number;
  ordersInTransit?: number;
  returnsInTransit?: number;
  restockDate?: string;
  contactName?: string;
  contactPhone?: string;
  contactCountryCode?: string;
  contactEmail?: string;
  currency?: string;
  currencyDisplay?: "symbol" | "narrowSymbol" | "code" | "name";
  locale?: string;
  timeZone?: string;
}

export interface InventoryLocationCardLabels {
  rootAriaLabelTemplate: string; // {name}, {interactiveHint}
  interactiveHint: string;
  criticalStock: string;
  reorderSoon: string;
  healthyStock: string;
  missingValue: string;
  uniqueProductsTitleTemplate: string; // {count}
  uniquePackagesTitleTemplate: string; // {count}
  uniqueProductLabelTemplate: string; // {label}
  uniquePackageLabelTemplate: string; // {label}
  uniqueProductSingular: string;
  uniqueProductsPlural: string;
  uniquePackageSingular: string;
  uniquePackagesPlural: string;
  productsOnHand: string;
  productsInStock: string;
  productStockValue: string;
  packagesOnHand: string;
  packagesInStock: string;
  packageStockValue: string;
  storageCapacity: string;
  maximumSuffix: string;
  capacityValueTemplate: string; // {percent}, {current}, {maximum}, {maximumSuffix}
  productCapacityAriaLabelTemplate: string; // {percent}
  packageCapacityAriaLabelTemplate: string; // {percent}
  reorderThreshold: string;
  maximumThreshold: string;
  productUnitSingular: string;
  productUnitPlural: string;
  packageUnitSingular: string;
  packageUnitPlural: string;
  thresholdTitleTemplate: string; // {label}, {value}
  lastRestockedTitleTemplate: string; // {date}
  restockedTemplate: string; // {date}
  ordersAndLogistics: string;
  pendingPickup: string;
  pendingPickupTitleTemplate: string; // {count}
  inTransit: string;
  inTransitTitleTemplate: string; // {count}
  returnsInTransit: string;
  returnsInTransitTitleTemplate: string; // {count}
}

export interface InventoryLocationCardProps {
  data: InventoryLocationCardData;
  labels: InventoryLocationCardLabels;
  className?: string;
  testId?: string;
  onClick?: (data: InventoryLocationCardData) => void;
  onHover?: (data: InventoryLocationCardData) => void;
}`,
      fields: [
        { name: "data.name / code / address / city / country", type: "string", required: true, description: "Caller-owned location identity and address. The optional code is displayed as the location eyebrow." },
        { name: "data.onHand", type: "number", required: true, description: "Current product quantity at this location." },
        { name: "data.reorderPoint / criticalStockLevel / maxStockLevel", type: "number | null", required: false, description: "Explicit product inventory thresholds. Critical stock is never inferred as a percentage of the reorder point; maximum stock drives the capacity meter." },
        { name: "data.packageOnHand / packageReorderPoint / packageCriticalStockLevel / packageMaxStockLevel", type: "number | null", required: false, description: "Packaging counts and explicit thresholds. Critical and maximum values are caller-provided." },
        { name: "data.inventoryValue / packageInventoryValue / currency / currencyDisplay", type: "number / string", required: false, description: "Optional product and packaging valuations. A value is shown only when the caller also supplies a currency code." },
        { name: "data.restockDate / packageRestockDate", type: "ISO date string", required: false, description: "Optional product and packaging restock timestamps; package date falls back to the product date. Formatting follows locale and timeZone, with fixed month/day/year display options as a formatting-only choice." },
        { name: "data.uniqueProductsCount / uniquePackagesCount", type: "number", required: false, description: "Optional unique catalog line and package-type totals." },
        { name: "data.ordersPendingPickup / ordersInTransit / returnsInTransit", type: "number", required: false, description: "Optional logistics activity counts. Each activity tile is omitted when its count is absent." },
        { name: "data.contactName / contactPhone / contactEmail / contactCountryCode", type: "string", required: false, description: "Optional location contact rendered through the shared user details cell." },
        { name: "labels", type: "InventoryLocationCardLabels", required: true, description: "All visible copy and accessible text. Template properties support only the documented placeholders in the interface comments." },
      ],
    },
    code: `import React from "react";
import { InventoryLocationCard, type InventoryLocationCardProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: InventoryLocationCardProps = ${JSON.stringify(sampleInventoryLocationCardProps, null, 2)};

export default function InventoryLocationCardExample() {
  return <InventoryLocationCard {...props} />;
}`,
    render: () => <InventoryLocationCard {...sampleInventoryLocationCardProps} />,
  },
  {
    id: "package-card",
    name: "PackageCard",
    category: "Product",
    description: "Packaging container card specifying box dimensions, tare weight, unit capacity, pickup locations, address, and inventory totals.",
    tags: ["Cartons", "Dimensions", "Packaging", "Shipper Box", "Warehouse", "Inventory"],
    props: [
      { name: "data", type: "PackageCardData", required: true, description: "Box specifications (dimensions, weight, item capacity, ECT rating), warehouse location, address, and inventory counts." },
      { name: "labels", type: "PackageCardLabels", required: true, description: "All visible package labels, units, fallback templates, and accessibility copy." },
      { name: "stockLocationLabels", type: "ProductStockLocationListLabels", required: true, description: "User-facing copy for the package's pickup-location inventory list." },
      { name: "onClick", type: "(data: PackageCardData) => void", required: false, description: "Card click handler with keyboard accessibility." },
      { name: "className", type: "string", required: false, description: "Custom class applied to the card root." },
      { name: "testId", type: "string", required: false, default: "'package-card'", description: "Test identifier." },
    ],
    code: `import React from "react";
import { PackageCard, type PackageCardData, type PackageCardLabels, type ProductStockLocationListLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const labels: PackageCardLabels = ${JSON.stringify(samplePackageCardLabels, null, 2)};
const stockLocationLabels: ProductStockLocationListLabels = ${JSON.stringify(sampleProductStockLocationLabels, null, 2)};
const pkg: PackageCardData = ${JSON.stringify(samplePackage, null, 2)};

export default function PackageCardExample() {
  return (
    <PackageCard
      data={pkg}
      labels={labels}
      stockLocationLabels={stockLocationLabels}
      onClick={(packageData) => console.log(packageData)}
    />
  );
}`,
    render: () => (
      <PackageCard
        data={samplePackage}
        labels={samplePackageCardLabels}
        stockLocationLabels={sampleProductStockLocationLabels}
      onClick={(packageData) => console.log(packageData.name)}
      />
    ),
  },
  {
    id: "fulfillment-center-details-card",
    name: "FulfillmentCenterDetailsCard",
    category: "Product",
    description: "Compact, modern operational card for fulfillment centers, warehouses, and pickup hubs. Features on-site contact identity with user avatar, communication links, and postal address.",
    tags: ["Fulfillment", "Warehouse", "Pickup Location", "Contact Avatar", "Logistics"],
    props: [
      { name: "location", type: "FulfillmentCenterLocationData", required: true, description: "Facility information including location name, address, contact name, email, phone, and optional avatar." },
      { name: "labels", type: "FulfillmentCenterDetailsCardLabels", required: true, description: "Caller-provided accessibility template, location fallback, contact fallback, facility badge, distance templates and unit, initials fallback, and phone formatting region." },
      { name: "proximityLabel", type: "string", required: false, description: "Optional proximity or distance badge (e.g. '0.9 mi away')." },
      { name: "showLocationName", type: "boolean", required: false, default: "true", description: "Whether to render the fulfillment center facility title." },
      { name: "avatarUrl", type: "string", required: false, description: "Optional image URL for the contact person or facility manager avatar." },
      { name: "tag", type: "string", required: false, description: "Optional facility type badge (e.g. 'Fulfillment Hub', 'Active Bay')." },
      { name: "className", type: "string", required: false, description: "Custom CSS class name." },
    ],
    code: `import { FulfillmentCenterDetailsCard, type FulfillmentCenterDetailsCardLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const labels: FulfillmentCenterDetailsCardLabels = ${JSON.stringify(sampleFulfillmentCenterDetailsCardLabels, null, 2)};

const location = {
  pickupLocationId: 701,
  addressNickName: "Chicago Fulfillment Hub",
  facilityType: "Fulfillment Hub",
  address: {
    streetAddress: "180 Logistics Way",
    streetAddress2: "Receiving bay 1",
    city: "Chicago",
    state: "IL",
    postalCode: "60605",
    country: "US",
    nameOnAddress: "Receiving desk",
    phoneOnAddress: "+1 312 555 0140",
    emailOnAddress: "receiving+60605@example.com",
  },
};

export default function Example() {
  return (
    <FulfillmentCenterDetailsCard
      location={location}
      labels={labels}
      proximityLabel="0.9 mi away"
    />
  );
}`,
    render: () => (
      <div style={{ maxWidth: 640, width: "100%" }}>
        <FulfillmentCenterDetailsCard
          location={{
            pickupLocationId: 701,
            addressNickName: "Chicago Fulfillment Hub",
            facilityType: "Fulfillment Hub",
            address: {
              streetAddress: "180 Logistics Way",
              streetAddress2: "Receiving bay 1",
              city: "Chicago",
              state: "IL",
              postalCode: "60605",
              country: "US",
              nameOnAddress: "Receiving desk",
              phoneOnAddress: "+1 312 555 0140",
              emailOnAddress: "receiving+60605@example.com",
            },
          }}
          labels={sampleFulfillmentCenterDetailsCardLabels}
          proximityLabel="0.9 mi away"
        />
      </div>
    ),
  },
  productGridDoc,
  packageGridDoc,
  photoGalleryDoc,
  {
    id: "view-product-details",
    name: "ViewProductDetails",
    category: "Product",
    description: "Read-only product, variant, policy, inventory, image, notes, and created/modified user audit details arranged in the same sections as the product editor.",
    tags: ["Product", "Details", "Variants", "Read-only"],
    props: [
      { name: "data", type: "ViewProductDetailsData", required: true, description: "Product information and variants, including prices, dimensions, availability, inventory, photos, policies, notes, creator/modifier identities, and timestamps." },
      { name: "labels", type: "ViewProductDetailsLabels", required: true, description: "All section titles, field labels, audit copy, empty values, and accessible variant controls, including the expanded variant details section." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: true, description: "Copy for the reusable product image gallery." },
      { name: "locationLabels", type: "ProductStockLocationListLabels", required: true, description: "Copy for inventory by pickup location." },
      { name: "expandedVariantIds / onExpandedVariantIdsChange", type: "readonly (string | number)[] / callback", required: false, description: "Optionally control which variants are expanded." },
      { name: "className", type: "string", required: false, description: "Additional class on the component root." },
    ],
    code: `import { ViewProductDetails, type ViewProductDetailsData, type ViewProductDetailsLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data: ViewProductDetailsData = ${JSON.stringify(sampleViewProductDetailsData, null, 2)};
const labels: ViewProductDetailsLabels = ${JSON.stringify(sampleViewProductDetailsLabels, null, 2)};
const imageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};
const locationLabels = ${JSON.stringify(sampleProductStockLocationLabels, null, 2)};

export default function Example() {
  return <ViewProductDetails data={data} labels={labels} imageGalleryLabels={imageGalleryLabels} locationLabels={locationLabels} />;
}`,
    render: () => <ViewProductDetails data={sampleViewProductDetailsData} labels={sampleViewProductDetailsLabels} imageGalleryLabels={sampleProductImageGalleryLabels} locationLabels={sampleProductStockLocationLabels} />,
  },
  packageDetailsDoc,
];

export const packagingIds = new Set(["product-package-allocation-list", "grid-package-details-cell", "package-card", "package-grid", "view-package-details"]);
export const fulfillmentIds = new Set(["product-inventory-by-location", "inventory-location-card", "fulfillment-center-details-card"]);

export const productCategory: FeatureGroup = {
  id: "Product",
  name: "Products",
  icon: "tag",
  badge: `${productComponents.filter(component => !packagingIds.has(component.id) && !fulfillmentIds.has(component.id)).length} Cards`,
  description: "Product cards, pricing, visual galleries, variants, and catalog grids.",
  components: productComponents.filter(component => !packagingIds.has(component.id) && !fulfillmentIds.has(component.id)),
};
