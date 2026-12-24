import type { ComponentDoc, FeatureGroup } from "../../types";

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

export const productComponents: ComponentDoc[] = [
  {
    ...productExecutiveDashboardApiDoc,
    category: "Product",
    dataPreview: productExecutiveDashboardDefaultSnapshot,
    code: productExecutiveDashboardCode,
    render: () => <ProductExecutiveDashboardExample />,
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
