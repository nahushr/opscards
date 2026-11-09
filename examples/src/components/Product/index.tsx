import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ProductCard,
  ProductItemCard,
  ProductPickerCard,
  ProductDetailsExpanded,
  ProductBasicInfoSection,
  ProductActionsSection,
  ProductItemsSection,
  ProductReviewsSection,
  ProductVariantsSection,
  ProductVariantGridDetails,
  ProductDetailsImageGallery,
  ProductImageCarousel,
  ProductCardVisual,
  StorefrontFavouriteProductCard,
  StorefrontPressable,
} from "@simplishelf/opscards";
import { sampleProductData, sampleLineItem, sampleStorefrontProduct } from "./data";

export const productComponents: ComponentDoc[] = [
  {
    id: "product-card",
    name: "ProductCard",
    category: "Product",
    description: "Visual product presentation card featuring image gallery carousel, discount pills, dynamic spec grid, and pricing breakdown.",
    tags: ["Catalog", "Merchandising", "B2B Storefront"],
    props: [
      { name: "data", type: "ProductCardData", required: true, description: "Structured product record with title, SKU, images, prices, specs, and badges." },
      { name: "onClick", type: "(data: ProductCardData) => void", required: false, description: "Card click handler supporting mouse and keyboard navigation." },
      { name: "className", type: "string", required: false, description: "Custom CSS class for container overrides." },
    ],
    code: `import React from "react";
import { ProductCard, type ProductCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product: ProductCardData = {
  id: "PROD-101",
  title: "Thermal Shell Heavyweight Parka",
  brand: "ARC-OPS APPAREL",
  category: "Outerwear & Insulation",
  condition: "Brand New · Grade A",
  images: [
    { src: "/products/quilted-jacket.jpg", alt: "Thermal shell parka front view" },
    { src: "/products/outerwear-rack.jpg", alt: "Hanger view in warehouse" },
  ],
  description: "Durable waterproof shell engineered for cold chain warehouse logistics.",
  sku: "ARC-TS-089-BLK",
  price: 245.0,
  compareAtPrice: 289.0,
  currency: "USD",
  badge: "High Velocity Stock",
  discountPercent: 15,
  specs: {
    Fabric: "3-Layer GORE-TEX",
    Weight: "780 g",
    Rating: "-25°C Cold Rating",
  },
};

export default function ProductCardExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <ProductCard
        data={product}
        onClick={(p) => alert(\`Selected: \${p.title}\`)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <ProductCard data={sampleProductData} onClick={(p) => console.log("Clicked product:", p.title)} />
      </div>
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
      { name: "onToggleExpand", type: "() => void", required: false, description: "Triggered when user clicks the accordion header." },
      { name: "onRemove", type: "() => void", required: false, description: "Callback when the delete button is pressed." },
      { name: "onQuantityChange", type: "(quantity: number) => void", required: false, description: "Callback when quantity field changes." },
    ],
    code: `import React, { useState } from "react";
import { ProductItemCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductItemCardExample() {
  const [expanded, setExpanded] = useState(false);
  const [qty, setQty] = useState(24);

  return (
    <ProductItemCard
      item={{
        productId: 101,
        productVariantId: 202,
        title: "Thermal Shell Heavyweight Parka",
        variantLabel: "Midnight Black / XL",
        sku: "ARC-TS-089-XL-BLK",
        quantity: qty,
        pricePerUnit: 245.0,
        currency: "USD",
        lineTotal: qty * 245.0,
      }}
      isExpanded={expanded}
      onToggleExpand={() => setExpanded(!expanded)}
      onQuantityChange={(newQty) => setQty(newQty)}
      onRemove={() => alert("Item removed")}
    />
  );
}`,
    render: function RenderProductItemCard() {
      const [expanded, setExpanded] = useState(false);
      const [qty, setQty] = useState(24);
      return (
        <ProductItemCard
          item={{ ...sampleLineItem, quantity: qty, lineTotal: qty * sampleLineItem.pricePerUnit }}
          isExpanded={expanded}
          onToggleExpand={() => setExpanded(!expanded)}
          onQuantityChange={(newQty) => setQty(newQty)}
          onRemove={() => alert("Item removed")}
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
        variants: [
          { productVariantId: 201, sizeLabel: "Size M / Black", sku: "ARC-089-M-BLK", availableQuantity: 14, price: 245.0 },
          { productVariantId: 202, sizeLabel: "Size L / Olive", sku: "ARC-089-L-OLV", availableQuantity: 8, price: 245.0 },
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
            variants: [
              { productVariantId: 201, sizeLabel: "Size M / Black", sku: "ARC-089-M-BLK", availableQuantity: 14, price: 245.0 },
              { productVariantId: 202, sizeLabel: "Size L / Olive", sku: "ARC-089-L-OLV", availableQuantity: 8, price: 245.0 },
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
    id: "product-details-expanded",
    name: "ProductDetailsExpanded",
    category: "Product",
    description: "Multi-tab deep inspection panel showing SKU, barcode, dimensions, harmonized tariff codes, and fulfillment history.",
    tags: ["Inspection", "Accordion", "Metadata"],
    props: [
      { name: "item", type: "ProductDetailsExpandedItem", required: true, description: "Detailed physical and logistics specifications containing product and variant objects." },
    ],
    code: `import React from "react";
import { ProductDetailsExpanded } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductDetailsExpandedExample() {
  return (
    <ProductDetailsExpanded
      item={{
        productId: 101,
        productVariantId: 201,
        product: {
          color: "Black",
          model: "Pro Gen 3",
          countryOfManufacture: "Vietnam",
          warrantyInformation: "<p>Lifetime manufacturer warranty on seams and zippers.</p>",
          returnPolicy: "<p>30 days return in original unworn packaging.</p>",
        },
        variant: {
          sku: "ARC-TS-089-BLK",
          hsCode: "6201.93.00",
          certificate: "ISO-9001-C",
          length: 42,
          breadth: 32,
          height: 8,
          weightKgs: 0.78,
        },
      }}
    />
  );
}`,
    render: () => (
      <ProductDetailsExpanded
        item={{
          productId: 101,
          productVariantId: 201,
          product: {
            color: "Black",
            model: "Pro Gen 3",
            countryOfManufacture: "Vietnam",
            warrantyInformation: "<p>Lifetime manufacturer warranty on seams and zippers.</p>",
            returnPolicy: "<p>30 days return in original unworn packaging.</p>",
          },
          variant: {
            sku: "ARC-TS-089-BLK",
            hsCode: "6201.93.00",
            certificate: "ISO-9001-C",
            length: 42,
            breadth: 32,
            height: 8,
            weightKgs: 0.78,
          },
        }}
      />
    ),
  },
  {
    id: "product-basic-info-section",
    name: "ProductBasicInfoSection",
    category: "Product",
    description: "Section card grouping product title, brand, category, tags, and description with integrated editing controls.",
    tags: ["Form Section", "Catalog Management"],
    props: [
      { name: "header", type: "string", required: false, description: "Section headline label." },
      { name: "subtitle", type: "string", required: false, description: "Guidance subtitle text." },
      { name: "isView", type: "boolean", required: false, default: "false", description: "Switches to read-only summary badges." },
    ],
    code: `import React from "react";
import { ProductBasicInfoSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductBasicInfoSectionExample() {
  return (
    <ProductBasicInfoSection
      header="General Product Information"
      subtitle="Define catalog naming, brand associations, and primary taxonomy"
      isView
    >
      <div style={{ display: "grid", gap: "8px", color: "#334155", fontSize: "14px" }}>
        <div><strong>Title:</strong> Thermal Shell Heavyweight Parka</div>
        <div><strong>Brand:</strong> ARC-OPS APPAREL</div>
        <div><strong>Category:</strong> Outerwear & Insulation</div>
      </div>
    </ProductBasicInfoSection>
  );
}`,
    render: () => (
      <ProductBasicInfoSection
        header="General Product Information"
        subtitle="Define catalog naming, brand associations, and primary taxonomy"
        isView
      >
        <div style={{ display: "grid", gap: "8px", color: "#334155", fontSize: "14px" }}>
          <div><strong>Title:</strong> Thermal Shell Heavyweight Parka</div>
          <div><strong>Brand:</strong> ARC-OPS APPAREL</div>
          <div><strong>Category:</strong> Outerwear & Insulation</div>
        </div>
      </ProductBasicInfoSection>
    ),
  },
  {
    id: "product-variants-section",
    name: "ProductVariantsSection",
    category: "Product",
    description: "Inventory matrix section organizing multiple SKU sizes, colorways, and per-variant stock allocations.",
    tags: ["Variants", "SKU Matrix", "Stock Allocation"],
    props: [
      { name: "header", type: "string", required: false, description: "Section header text." },
      { name: "subtitle", type: "string", required: false, description: "Guidance note text." },
      { name: "isView", type: "boolean", required: false, default: "false", description: "Read-only summary view." },
    ],
    code: `import React from "react";
import { ProductVariantsSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductVariantsSectionExample() {
  return (
    <ProductVariantsSection
      header="Configured Product Variants"
      subtitle="Matrix of 4 active sizes with independent inventory thresholds"
      isView
    >
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", padding: "12px 0" }}>
        <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px" }}>S · 40 Units</span>
        <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px" }}>M · 120 Units</span>
        <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px" }}>L · 95 Units</span>
        <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px" }}>XL · 60 Units</span>
      </div>
    </ProductVariantsSection>
  );
}`,
    render: () => (
      <ProductVariantsSection
        header="Configured Product Variants"
        subtitle="Matrix of 4 active sizes with independent inventory thresholds"
        isView
      >
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", padding: "12px 0" }}>
          <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px", fontWeight: 600 }}>S · 40 Units</span>
          <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px", fontWeight: 600 }}>M · 120 Units</span>
          <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px", fontWeight: 600 }}>L · 95 Units</span>
          <span style={{ background: "#f1f5f9", padding: "6px 12px", borderRadius: "6px", fontSize: "13px", fontWeight: 600 }}>XL · 60 Units</span>
        </div>
      </ProductVariantsSection>
    ),
  },
  {
    id: "product-variant-grid-details",
    name: "ProductVariantGridDetails",
    category: "Product",
    description: "Detailed grid table viewer displaying SKU, UPC, Dimensions, Weight, and Pricing per individual variant row.",
    tags: ["Variant Table", "Dimensions", "Pricing Matrix"],
    props: [
      { name: "variants", type: "ProductVariant[]", required: true, description: "Array of variant objects with dimension and price metrics." },
      { name: "currency", type: "string", required: false, default: "'USD'", description: "Currency ISO code for formatting." },
    ],
    code: `import React from "react";
import { ProductVariantGridDetails } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const variants = [
  { id: 1, sku: "ARC-TS-S", label: "Small", price: 245.0, weight: "740g", available: 40 },
  { id: 2, sku: "ARC-TS-M", label: "Medium", price: 245.0, weight: "780g", available: 120 },
  { id: 3, sku: "ARC-TS-L", label: "Large", price: 245.0, weight: "820g", available: 95 },
];

export default function VariantGridDetailsExample() {
  return (
    <ProductVariantGridDetails
      variants={variants}
      currency="USD"
    />
  );
}`,
    render: () => (
      <ProductVariantGridDetails
        variants={[
          { id: 1, sku: "ARC-TS-S", label: "Small", price: 245.0, weight: "740g", available: 40 },
          { id: 2, sku: "ARC-TS-M", label: "Medium", price: 245.0, weight: "780g", available: 120 },
          { id: 3, sku: "ARC-TS-L", label: "Large", price: 245.0, weight: "820g", available: 95 },
        ]}
        currency="USD"
      />
    ),
  },
  {
    id: "product-items-section",
    name: "ProductItemsSection",
    category: "Product",
    description: "Order-level items section wrapper managing lists of added products, total counts, and item addition triggers.",
    tags: ["Order Lines", "Section Container"],
    props: [
      { name: "productItems", type: "ProductItemsSectionItem[]", required: true, description: "List of order item records with allocations and stock." },
      { name: "onProductItemsChange", type: "(items: ProductItemsSectionItem[]) => void", required: false, description: "Change handler when items are updated or removed." },
      { name: "onAddProduct", type: "() => void", required: false, description: "Action callback for adding new products." },
    ],
    code: `import React, { useState } from "react";
import { ProductItemsSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductItemsSectionExample() {
  const [items, setItems] = useState([
    {
      productId: 101,
      productVariantId: 201,
      title: "Thermal Shell Heavyweight Parka",
      sku: "ARC-TS-089-BLK",
      variantLabel: "Size M / Black",
      quantity: 2,
      pricePerUnit: 245.0,
      totalPrice: 490.0,
      currency: "USD",
    },
  ]);

  return (
    <ProductItemsSection
      productItems={items as any}
      onProductItemsChange={setItems as any}
      onAddProduct={() => alert("Add product clicked")}
    />
  );
}`,
    render: function RenderProductItemsSection() {
      const [items, setItems] = useState([
        {
          productId: 101,
          productVariantId: 201,
          title: "Thermal Shell Heavyweight Parka",
          sku: "ARC-TS-089-BLK",
          variantLabel: "Size M / Black",
          quantity: 2,
          pricePerUnit: 245.0,
          totalPrice: 490.0,
          currency: "USD",
        },
      ]);
      return (
        <ProductItemsSection
          productItems={items as any}
          onProductItemsChange={setItems as any}
          onAddProduct={() => alert("Add product clicked")}
        />
      );
    },
  },
  {
    id: "product-reviews-section",
    name: "ProductReviewsSection",
    category: "Product",
    description: "Integrated customer reviews panel with star rating break-outs, comment replies, and review author moderation.",
    tags: ["Reviews", "Social Proof", "Ratings"],
    props: [
      { name: "reviews", type: "ProductReviewItem[]", required: true, description: "List of customer feedback entries with ratings." },
      { name: "averageRating", type: "number", required: false, default: "4.8", description: "Overall 5-star score." },
      { name: "totalReviews", type: "number", required: false, default: "24", description: "Total review count." },
    ],
    code: `import React from "react";
import { ProductReviewsSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductReviewsSectionExample() {
  return (
    <ProductReviewsSection
      productId={101}
      initialReviews={[
        { reviewId: 1, author: "Sarah Jenkins", ratings: 5, comment: "Kept our cold chain dispatch team warm throughout winter.", createdAt: "2026-03-12" },
        { reviewId: 2, author: "Mark Chen", ratings: 5, comment: "Outstanding GORE-TEX waterproofing and durable zippers.", createdAt: "2026-03-08" },
      ]}
      averageScore={4.9}
      reviewCount={2}
    />
  );
}`,
    render: () => (
      <ProductReviewsSection
        productId={101}
        initialReviews={[
          { reviewId: 1, author: "Sarah Jenkins", ratings: 5, comment: "Kept our cold chain dispatch team warm throughout winter.", createdAt: "2026-03-12" },
          { reviewId: 2, author: "Mark Chen", ratings: 5, comment: "Outstanding GORE-TEX waterproofing and durable zippers.", createdAt: "2026-03-08" },
        ]}
        averageScore={4.9}
        reviewCount={2}
      />
    ),
  },
  {
    id: "product-actions-section",
    name: "ProductActionsSection",
    category: "Product",
    description: "Sticky action bar with primary action triggers (Save, Discard, Archive, Publish, Duplicate) with loading indicators.",
    tags: ["Action Bar", "Sticky", "Form Actions"],
    props: [
      { name: "onSave", type: "() => void", required: true, description: "Save submit callback." },
      { name: "onCancel", type: "() => void", required: false, description: "Cancel or back callback." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Indicates save in progress." },
    ],
    code: `import React from "react";
import { ProductActionsSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductActionsSectionExample() {
  return (
    <ProductActionsSection
      onSave={() => alert("Changes saved")}
      onCancel={() => alert("Cancelled")}
      saveLabel="Publish Product"
      cancelLabel="Discard"
    />
  );
}`,
    render: () => (
      <ProductActionsSection
        onSave={() => alert("Changes saved")}
        onCancel={() => alert("Cancelled")}
        saveLabel="Publish Product"
        cancelLabel="Discard"
      />
    ),
  },
  {
    id: "product-image-carousel",
    name: "ProductImageCarousel",
    category: "Product",
    description: "Compact carousel component for catalog cards and compact mobile cells with image dots and fallback avatars.",
    tags: ["Carousel", "Photos", "Mobile"],
    props: [
      { name: "images", type: "CarouselImage[]", required: false, description: "List of images with url and alt text." },
      { name: "size", type: "number", required: false, default: "48", description: "Width and height dimension in pixels." },
      { name: "variant", type: "'rounded' | 'circular' | 'square'", required: false, default: "'rounded'", description: "Shape styling." },
      { name: "fallbackLetter", type: "string", required: false, description: "Initial letter shown when image fails or is missing." },
    ],
    code: `import React from "react";
import { ProductImageCarousel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductImageCarouselExample() {
  return (
    <ProductImageCarousel
      images={[
        { url: "/products/quilted-jacket.jpg", alt: "Jacket" },
        { url: "/products/outerwear-rack.jpg", alt: "Rack" },
      ]}
      size={72}
      variant="rounded"
      fallbackLetter="P"
    />
  );
}`,
    render: () => (
      <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
        <ProductImageCarousel
          images={[
            { url: "/products/quilted-jacket.jpg", alt: "Jacket" },
            { url: "/products/outerwear-rack.jpg", alt: "Rack" },
          ]}
          size={80}
          variant="rounded"
        />
        <ProductImageCarousel
          images={[]}
          size={80}
          variant="rounded"
          fallbackLetter="K"
        />
      </div>
    ),
  },
  {
    id: "product-details-image-gallery",
    name: "ProductDetailsImageGallery",
    category: "Product",
    description: "High-resolution photo viewer with clickable angle thumbnails, aspect ratio locks, and image zoom indicators.",
    tags: ["Images", "Gallery", "Thumbnails"],
    props: [
      { name: "variantLabel", type: "string", required: true, description: "Label of the active variant (e.g. 'Midnight Black')." },
      { name: "images", type: "Record<string, string>", required: false, description: "Key-value pair of photo IDs and image URLs." },
    ],
    code: `import React from "react";
import { ProductDetailsImageGallery } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProductDetailsImageGalleryExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <ProductDetailsImageGallery
        variantLabel="Midnight Black Edition"
        images={{
          front: "/products/quilted-jacket.jpg",
          back: "/products/outerwear-rack.jpg",
        }}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 420 }}>
        <ProductDetailsImageGallery
          variantLabel="Midnight Black Edition"
          images={{
            front: "/products/quilted-jacket.jpg",
            back: "/products/outerwear-rack.jpg",
          }}
        />
      </div>
    ),
  },
  {
    id: "product-card-visual",
    name: "ProductCardVisual",
    category: "Product",
    description: "Full-fidelity e-commerce storefront card with responsive image display, size selector, favorite heart icon, and add to cart quantity controls.",
    tags: ["Storefront", "E-Commerce", "Consumer Facing"],
    props: [
      { name: "product", type: "Product", required: true, description: "Storefront product record with variants and pricing." },
      { name: "favourite", type: "boolean", required: true, description: "Whether the product is favorited." },
      { name: "onFavourite", type: "() => void", required: true, description: "Favorite toggle handler." },
      { name: "onAdd", type: "() => void", required: true, description: "Add to cart handler." },
      { name: "PressableComponent", type: "ComponentType", required: true, description: "Pressable component implementation." },
      { name: "styles", type: "any", required: true, description: "Storefront theme styles." },
    ],
    code: `import React, { useState } from "react";
import { ProductCardVisual, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product = {
  productId: 101,
  title: "AeroVent Minimalist Trench",
  brand: "ARC-OPS",
  price: 189.0,
  currency: "USD",
  discount: 20,
  isDiscountPercent: true,
  mainImageUrl: "/products/quilted-jacket.jpg",
  condition: "Brand New",
  variants: [
    { productVariantId: 201, sizeLabel: "Small", price: 189.0, availableQuantity: 12 },
    { productVariantId: 202, sizeLabel: "Medium", price: 189.0, availableQuantity: 28 },
  ],
};

export default function StorefrontProductCardExample() {
  const [fav, setFav] = useState(false);
  const [qty, setQty] = useState(0);

  return (
    <div style={{ maxWidth: 360 }}>
      <ProductCardVisual
        product={product}
        favourite={fav}
        cartQuantity={qty}
        onFavourite={() => setFav(!fav)}
        onAdd={() => setQty(qty + 1)}
        onChangeQuantity={(delta) => setQty(Math.max(0, qty + delta))}
        PressableComponent={StorefrontPressable}
        styles={{}}
      />
    </div>
  );
}`,
    render: function RenderProductCardVisual() {
      const [fav, setFav] = useState(false);
      const [qty, setQty] = useState(0);
      return (
        <div style={{ maxWidth: 360 }}>
          <ProductCardVisual
            product={sampleStorefrontProduct}
            favourite={fav}
            cartQuantity={qty}
            onFavourite={() => setFav(!fav)}
            onAdd={() => setQty(qty + 1)}
            onChangeQuantity={(delta) => setQty(Math.max(0, qty + delta))}
            PressableComponent={StorefrontPressable}
            styles={{}}
          />
        </div>
      );
    },
  },
  {
    id: "storefront-favourite-product-card",
    name: "StorefrontFavouriteProductCard",
    category: "Product",
    description: "Compact wishlist product card displaying photo thumbnail, quick remove button, price, and instant 'Move to Cart' action.",
    tags: ["Wishlist", "Favourites", "Storefront"],
    props: [
      { name: "product", type: "Product", required: true, description: "Product item in favorites list." },
      { name: "onRemove", type: "() => void", required: true, description: "Remove from wishlist callback." },
      { name: "onAddToCart", type: "() => void", required: true, description: "Add to cart callback." },
      { name: "PressableComponent", type: "ComponentType", required: true, description: "Pressable component implementation." },
      { name: "styles", type: "any", required: true, description: "Storefront theme styles." },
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
  mainImageUrl: "/products/quilted-jacket.jpg",
  condition: "Brand New",
};

export default function FavouriteProductCardExample() {
  return (
    <div style={{ maxWidth: 380 }}>
      <StorefrontFavouriteProductCard
        product={product}
        onRemove={() => alert("Removed from wishlist")}
        onAddToCart={() => alert("Added to cart")}
        PressableComponent={StorefrontPressable}
        styles={{}}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 380 }}>
        <StorefrontFavouriteProductCard
          product={sampleStorefrontProduct}
          onRemove={() => alert("Removed from wishlist")}
          onAddToCart={() => alert("Added to cart")}
          PressableComponent={StorefrontPressable}
          styles={{}}
        />
      </div>
    ),
  },
];

export const productCategory: FeatureGroup = {
  id: "Product",
  name: "Product & Catalog",
  icon: "tag",
  badge: "14 Cards",
  description: "Comprehensive product cards, line item calculators, visual image galleries, and variant managers.",
  components: productComponents,
};
