import { useState } from "react";
import { OpsPressable, ProductVariantModal } from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { sampleLargeProductVariants } from "../Dialog/data";
import { sampleProductImageGalleryLabels } from "./data";
import { propDrivenComponentCode } from "../propDrivenComponentCode";

import {
  addEditProductApiDoc,
  gridProductDetailsCellApiDoc,
  productAllocationQueueApiDoc,
  productCardApiDoc,
  productDetailsPhotoGalleryApiDoc,
  productGridApiDoc,
  productReviewApiDoc,
  productExecutiveDashboardApiDoc,
  productImageGalleryApiDoc,
  productItemCardApiDoc,
  productSearchCardApiDoc,
  productSubDetailsComponentApiDoc,
  productVariantGridDetailsApiDoc,
  storefrontFavouriteProductCardApiDoc,
  viewProductDetailsApiDoc,
} from "./apiDoc";

import {
  addEditProductProps,
  gridProductDetailsCellProps,
  productAllocationQueueProps,
  productCardProps,
  productDetailsPhotoGalleryProps,
  productGridProps,
  productReviewProps,
  productExecutiveDashboardDefaultSnapshot,
  productImageGalleryProps,
  productItemCardProps,
  productSearchCardProps,
  productSubDetailsComponentProps,
  productVariantGridDetailsProps,
  storefrontFavouriteProductCardProps,
  viewProductDetailsProps,
} from "./data";

import AddEditProductExample from "./components/AddEditProductExample";
import ProductCardExample from "./components/ProductCardExample";
import ProductItemCardExample from "./components/ProductItemCardExample";
import ProductSearchCardExample from "./components/ProductSearchCardExample";
import ProductAllocationQueueExample from "./components/ProductAllocationQueueExample";
import ProductVariantGridDetailsExample from "./components/ProductVariantGridDetailsExample";
import StorefrontFavouriteProductCardExample from "./components/StorefrontFavouriteProductCardExample";
import ProductImageGalleryExample from "./components/ProductImageGalleryExample";
import ProductDetailsPhotoGalleryExample from "./components/ProductDetailsPhotoGalleryExample";
import ProductSubDetailsComponentExample from "./components/ProductSubDetailsComponentExample";
import GridProductDetailsCellExample from "./components/GridProductDetailsCellExample";
import ViewProductDetailsExample from "./components/ViewProductDetailsExample";
import ProductReviewExample from "./components/ProductReviewExample";
import ProductGridExample from "./components/ProductGridExample";
import ProductExecutiveDashboardExample from "./components/ProductExecutiveDashboardExample";
import StorefrontProductLandingPageExample from "./components/StorefrontProductLandingPageExample";

import addEditProductCode from "./components/AddEditProductExample.tsx?raw";
import productCardCode from "./components/ProductCardExample.tsx?raw";
import productItemCardCode from "./components/ProductItemCardExample.tsx?raw";
import productSearchCardCode from "./components/ProductSearchCardExample.tsx?raw";
import productAllocationQueueCode from "./components/ProductAllocationQueueExample.tsx?raw";
import productVariantGridDetailsCode from "./components/ProductVariantGridDetailsExample.tsx?raw";
import storefrontFavouriteProductCardCode from "./components/StorefrontFavouriteProductCardExample.tsx?raw";
import productImageGalleryCode from "./components/ProductImageGalleryExample.tsx?raw";
import productDetailsPhotoGalleryCode from "./components/ProductDetailsPhotoGalleryExample.tsx?raw";
import productSubDetailsComponentCode from "./components/ProductSubDetailsComponentExample.tsx?raw";
import gridProductDetailsCellCode from "./components/GridProductDetailsCellExample.tsx?raw";
import viewProductDetailsCode from "./components/ViewProductDetailsExample.tsx?raw";
import productReviewCode from "./components/ProductReviewExample.tsx?raw";
import productGridCode from "./components/ProductGridExample.tsx?raw";
import productExecutiveDashboardCode from "./components/ProductExecutiveDashboardExample.tsx?raw";
import storefrontProductLandingPageCode from "./components/StorefrontProductLandingPageExample.tsx?raw";

export const productComponents: ComponentDoc[] = [
  {
    ...productExecutiveDashboardApiDoc,
    category: "Product",
    dataPreview: productExecutiveDashboardDefaultSnapshot,
    code: productExecutiveDashboardCode,
    render: () => <ProductExecutiveDashboardExample />,
  },
  {
    id: "storefront-product-landing-page",
    name: "StorefrontProductLandingPage",
    category: "Product",
    description: "Customer-facing product landing page (PDP) driven strictly by ViewProductDetailsData — reuses ProductDetailsPhotoGallery, ProductSubDetailsComponent, GridChip, and ProductReview with Add to Cart, Buy Now, variant selectors, and quantity stepper.",
    tags: ["Product Landing Page", "PDP", "Buy Now", "Add to Cart", "Storefront"],
    props: [
      { name: "data", type: "ViewProductDetailsData", required: true, description: "Exact same product & variants payload used by ViewProductDetails." },
      { name: "subDetailsLabels", type: "ProductSubDetailsComponentLabels", required: false, description: "Labels forwarded to ProductSubDetailsComponent." },
      { name: "imageGalleryLabels", type: "ProductImageGalleryLabels", required: false, description: "Labels forwarded to ProductDetailsPhotoGallery." },
      { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Optional inventory dialog config forwarded to ProductSubDetailsComponent." },
      { name: "productReviewProps", type: "ProductReviewProps", required: false, description: "Optional ProductReview props rendered full-width below ProductSubDetailsComponent." },
      { name: "accentColor", type: "string", required: false, description: "Optional brand accent hex color (defaults to OpsCards emerald #087d70)." },
      { name: "onAddToCart / onBuyNow", type: "(payload: StorefrontProductSelectionPayload) => void", required: false, description: "Fired with productId, productVariantId, sku, unitPrice, currency, and quantity." },
    ],
    dataPreview: { data: viewProductDetailsProps.data },
    code: storefrontProductLandingPageCode,
    render: () => <StorefrontProductLandingPageExample />,
  },
  {
    ...gridProductDetailsCellApiDoc,
    category: "Product",
    dataPreview: gridProductDetailsCellProps,
    code: gridProductDetailsCellCode,
    render: () => <GridProductDetailsCellExample />,
  },
  {
    ...productDetailsPhotoGalleryApiDoc,
    category: "Product",
    dataPreview: productDetailsPhotoGalleryProps,
    code: productDetailsPhotoGalleryCode,
    render: () => <ProductDetailsPhotoGalleryExample />,
  },
  {
    ...productImageGalleryApiDoc,
    category: "Product",
    dataPreview: productImageGalleryProps,
    code: productImageGalleryCode,
    render: () => <ProductImageGalleryExample />,
  },
  {
    ...productSubDetailsComponentApiDoc,
    category: "Product",
    dataPreview: productSubDetailsComponentProps,
    code: productSubDetailsComponentCode,
    render: () => <ProductSubDetailsComponentExample />,
  },
  {
    ...productVariantGridDetailsApiDoc,
    category: "Product",
    dataPreview: productVariantGridDetailsProps,
    code: productVariantGridDetailsCode,
    render: () => <ProductVariantGridDetailsExample />,
  },
  {
    ...productCardApiDoc,
    category: "Product",
    dataPreview: productCardProps,
    code: productCardCode,
    render: () => <ProductCardExample />,
  },
  {
    ...productItemCardApiDoc,
    category: "Product",
    dataPreview: productItemCardProps,
    code: productItemCardCode,
    render: () => <ProductItemCardExample />,
  },
  {
    ...productSearchCardApiDoc,
    category: "Product",
    dataPreview: productSearchCardProps,
    code: productSearchCardCode,
    render: () => <ProductSearchCardExample />,
  },
  {
    ...storefrontFavouriteProductCardApiDoc,
    category: "Product",
    dataPreview: storefrontFavouriteProductCardProps,
    code: storefrontFavouriteProductCardCode,
    render: () => <StorefrontFavouriteProductCardExample />,
  },
  {
    ...productAllocationQueueApiDoc,
    category: "Product",
    dataPreview: productAllocationQueueProps,
    code: productAllocationQueueCode,
    render: () => <ProductAllocationQueueExample />,
  },
  {
    ...productReviewApiDoc,
    category: "Product",
    dataPreview: productReviewProps,
    code: productReviewCode,
    render: () => <ProductReviewExample />,
  },
  {
    ...productGridApiDoc,
    category: "Product",
    dataPreview: productGridProps,
    code: productGridCode,
    render: () => <ProductGridExample />,
  },  {
    ...addEditProductApiDoc,
    category: "Product",
    dataPreview: addEditProductProps,
    code: addEditProductCode,
    render: () => <AddEditProductExample />,
  },
  {
    ...viewProductDetailsApiDoc,
    category: "Product",
    dataPreview: {
      data: viewProductDetailsProps.data,
      cards: viewProductDetailsProps.cards,
      icons: viewProductDetailsProps.icons,
      inventoryDialog: viewProductDetailsProps.inventoryDialog,
    },
    code: viewProductDetailsCode,
    render: () => <ViewProductDetailsExample />,
  },
  {
    id: "product-variant-modal",
    name: "ProductVariantModal",
    category: "Product",
    description: "Scalable multi-attribute product variant & packaging inspector modal (formerly OpsProductVariantModal) with searchable dropdowns for 50–100+ sizes, colors with swatches, packaging types, SKU search, high-res photo stage, and inventory breakdown.",
    tags: ["Modal", "Variants", "Packaging", "Colors", "Sizes", "Scale 100+"],
    props: [
      { name: "open", type: "boolean", required: true, description: "Whether modal is visible." },
      { name: "onClose", type: "() => void", required: true, description: "Dismiss callback for backdrop, escape, or close button." },
      { name: "variants", type: "ProductVariantModalItem[]", required: true, description: "Full list of variants (supports 100+ items) with size, color, packageType, sku, price, stock, and photos." },
      { name: "labels", type: "ProductVariantModalLabels", required: true, description: "Caller-owned selector names, empty states, image labels, search prompts, and fallback labels." },
      { name: "title / subtitle", type: "ReactNode", required: false, description: "Optional heading content." },
      { name: "selectedVariantId / onVariantChange", type: "string | number / (variant) => void", required: false, description: "Controlled active variant ID and change handler." },
      { name: "initialVariantId", type: "string | number", required: false, description: "Pre-selects color, size, and packaging to match this variant on open." },
    ],
    dataPreview: {
      open: true,
      title: "Thermal Shell Heavyweight Parka",
      subtitle: "Variant & Packaging Photo Inspector · 144 Combinations",
      labels: sampleProductImageGalleryLabels,
      variants: sampleLargeProductVariants,
      initialVariantId: "var-olv-m-1",
    },
    code: propDrivenComponentCode("ProductVariantModal"),
    render: function RenderProductVariantModal() {
      const [open, setOpen] = useState(false);
      return (
        <div style={{ padding: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "8px" }}>
            <OpsPressable
              type="button"
              className="sandbox-btn"
              style={{
                padding: "9px 18px",
                cursor: "pointer",
                backgroundColor: "#087d70",
                color: "#ffffff",
                border: "none",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "14px",
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                boxShadow: "0 2px 4px rgba(8, 125, 112, 0.2)",
              }}
              onClick={() => setOpen(true)}
              data-test-id="launch-product-variant-modal-btn"
            >
              <span>Launch ProductVariantModal</span>
              <span style={{ backgroundColor: "rgba(255,255,255,0.2)", padding: "1px 7px", borderRadius: "10px", fontSize: "12px" }}>
                144 SKUs
              </span>
            </OpsPressable>
          </div>
          <ProductVariantModal
            open={open}
            onClose={() => setOpen(false)}
            title="Thermal Shell Heavyweight Parka"
            subtitle="Variant & Packaging Photo Inspector · 144 Combinations"
            labels={sampleProductImageGalleryLabels}
            variants={sampleLargeProductVariants}
            initialVariantId="var-olv-m-1"
          />
        </div>
      );
    },
  },
];

export const productCategory: FeatureGroup = {
  id: "Product",
  name: "Products",
  icon: "product",
  badge: `${productComponents.length} Cards`,
  description: "Product cards, pricing, visual galleries, variants, and catalog grids.",
  mcpEnabled: true,
  mcpGuide: {
    scope: "products",
    serverName: "opscards-products",
    overview:
      "Products is the complete catalog module for OpsCards — covering 15 plug-and-play components (executive analytics dashboard, server-capable ProductGrid, AddEditProduct CRUD form, ViewProductDetails with linked Orders & POs, galleries, allocation queue, reviews, and storefront cards). Connect an AI agent to just Products using --scope products, or to the entire OpsCards project using --scope all.",
    moduleCommand: "npx -y -p @simplishelf/opscards opscards-mcp --scope products",
    globalCommand: "npx -y -p @simplishelf/opscards opscards-mcp --scope all",
    moduleConfigJson: JSON.stringify(
      {
        mcpServers: {
          "opscards-products": {
            command: "npx",
            args: ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "products"],
          },
        },
      },
      null,
      2,
    ),
    globalConfigJson: JSON.stringify(
      {
        mcpServers: {
          opscards: {
            command: "npx",
            args: ["-y", "-p", "@simplishelf/opscards", "opscards-mcp", "--scope", "all"],
          },
        },
      },
      null,
      2,
    ),
    tools: [
      "list_products_components",
      "get_product_component_info",
      "search_products_catalog",
      "get_product_details",
      "get_product_executive_metrics",
    ],
  },
  components: productComponents,
};
