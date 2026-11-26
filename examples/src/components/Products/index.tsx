import { addEditProductDataExample, addEditProductTestData } from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  addEditProductApiDoc,
  gridProductDetailsCellApiDoc,
  productAllocationQueueApiDoc,
  productCardApiDoc,
  productDetailsPhotoGalleryApiDoc,
  productGridApiDoc,
  productImageGalleryApiDoc,
  productItemCardApiDoc,
  productPickerCardApiDoc,
  productSearchCardApiDoc,
  productSubDetailsComponentApiDoc,
  productVariantGridDetailsApiDoc,
  storefrontFavouriteProductCardApiDoc,
  viewProductDetailsApiDoc,
} from "./apiDoc";

import {
  productGridVariantOptions,
  sampleDetailsPhotoSectionTitle,
  sampleDetailsPhotoTitle,
  sampleDetailsPhotoUrls,
  sampleGalleryImages,
  sampleGridProductDetailsProps,
  sampleLineItem,
  sampleProductAllocationQueue,
  sampleProductCards,
  sampleProductPickerPackagingOptions,
  sampleProductPickerProducts,
  sampleProductSubDetailsData,
  sampleProductVariantGridProps,
  sampleStorefrontProduct,
  sampleViewProductDetailsData,
} from "./data";

import AddEditProductExample from "./components/AddEditProductExample";
import ProductCardExample from "./components/ProductCardExample";
import ProductItemCardExample from "./components/ProductItemCardExample";
import ProductPickerCardExample from "./components/ProductPickerCardExample";
import ProductSearchCardExample from "./components/ProductSearchCardExample";
import ProductAllocationQueueExample from "./components/ProductAllocationQueueExample";
import ProductVariantGridDetailsExample from "./components/ProductVariantGridDetailsExample";
import StorefrontFavouriteProductCardExample from "./components/StorefrontFavouriteProductCardExample";
import ProductImageGalleryExample from "./components/ProductImageGalleryExample";
import ProductDetailsPhotoGalleryExample from "./components/ProductDetailsPhotoGalleryExample";
import ProductSubDetailsComponentExample from "./components/ProductSubDetailsComponentExample";
import GridProductDetailsCellExample from "./components/GridProductDetailsCellExample";
import ViewProductDetailsExample from "./components/ViewProductDetailsExample";
import ProductGridExample from "./components/ProductGridExample";

import addEditProductCode from "./components/AddEditProductExample.tsx?raw";
import productCardCode from "./components/ProductCardExample.tsx?raw";
import productItemCardCode from "./components/ProductItemCardExample.tsx?raw";
import productPickerCardCode from "./components/ProductPickerCardExample.tsx?raw";
import productSearchCardCode from "./components/ProductSearchCardExample.tsx?raw";
import productAllocationQueueCode from "./components/ProductAllocationQueueExample.tsx?raw";
import productVariantGridDetailsCode from "./components/ProductVariantGridDetailsExample.tsx?raw";
import storefrontFavouriteProductCardCode from "./components/StorefrontFavouriteProductCardExample.tsx?raw";
import productImageGalleryCode from "./components/ProductImageGalleryExample.tsx?raw";
import productDetailsPhotoGalleryCode from "./components/ProductDetailsPhotoGalleryExample.tsx?raw";
import productSubDetailsComponentCode from "./components/ProductSubDetailsComponentExample.tsx?raw";
import gridProductDetailsCellCode from "./components/GridProductDetailsCellExample.tsx?raw";
import viewProductDetailsCode from "./components/ViewProductDetailsExample.tsx?raw";
import productGridCode from "./components/ProductGridExample.tsx?raw";

export const productComponents: ComponentDoc[] = [
  {
    ...addEditProductApiDoc,
    category: "Product",
    dataPreview: { ...addEditProductDataExample, testData: addEditProductTestData },
    code: addEditProductCode,
    render: () => <AddEditProductExample />,
  },
  {
    ...productCardApiDoc,
    category: "Product",
    dataPreview: { products: sampleProductCards },
    code: productCardCode,
    render: () => <ProductCardExample />,
  },
  {
    ...productItemCardApiDoc,
    category: "Product",
    dataPreview: {
      items: [
        sampleLineItem,
        {
          ...sampleLineItem,
          productId: 102,
          productVariantId: 202,
          title: "Insulated Alpine Gloves",
          sku: "GLV-ALP-002",
        },
      ],
    },
    code: productItemCardCode,
    render: () => <ProductItemCardExample />,
  },
  {
    ...productPickerCardApiDoc,
    category: "Product",
    dataPreview: {
      products: sampleProductPickerProducts,
      packagingOptions: sampleProductPickerPackagingOptions,
    },
    code: productPickerCardCode,
    render: () => <ProductPickerCardExample />,
  },
  {
    ...productSearchCardApiDoc,
    category: "Product",
    dataPreview: {
      endpoint: "/api/v1/warehouse/products",
      suggestionsEndpoint: "/api/v1/warehouse/suggestions",
      pageSize: 6,
    },
    code: productSearchCardCode,
    render: () => <ProductSearchCardExample />,
  },
  {
    ...productAllocationQueueApiDoc,
    category: "Product",
    dataPreview: {
      items: sampleProductAllocationQueue,
      filterMode: "server",
      endpoint: "/api/v1/warehouse/allocation-queue",
    },
    code: productAllocationQueueCode,
    render: () => <ProductAllocationQueueExample />,
  },
  {
    ...productVariantGridDetailsApiDoc,
    category: "Product",
    dataPreview: {
      product: sampleProductVariantGridProps.product,
      variants: sampleProductVariantGridProps.variants,
    },
    code: productVariantGridDetailsCode,
    render: () => <ProductVariantGridDetailsExample />,
  },
  {
    ...storefrontFavouriteProductCardApiDoc,
    category: "Product",
    dataPreview: { product: sampleStorefrontProduct },
    code: storefrontFavouriteProductCardCode,
    render: () => <StorefrontFavouriteProductCardExample />,
  },
  {
    ...productImageGalleryApiDoc,
    category: "Product",
    dataPreview: {
      title: "Thermal Shell Heavyweight Parka",
      variantLabel: "Small · Black",
      images: sampleGalleryImages,
    },
    code: productImageGalleryCode,
    render: () => <ProductImageGalleryExample />,
  },
  {
    ...productDetailsPhotoGalleryApiDoc,
    category: "Product",
    dataPreview: {
      title: sampleDetailsPhotoTitle,
      sectionTitle: sampleDetailsPhotoSectionTitle,
      images: sampleDetailsPhotoUrls,
    },
    code: productDetailsPhotoGalleryCode,
    render: () => <ProductDetailsPhotoGalleryExample />,
  },
  {
    ...productSubDetailsComponentApiDoc,
    category: "Product",
    dataPreview: sampleProductSubDetailsData,
    code: productSubDetailsComponentCode,
    render: () => <ProductSubDetailsComponentExample />,
  },
  {
    ...gridProductDetailsCellApiDoc,
    category: "Product",
    dataPreview: { data: sampleGridProductDetailsProps.data },
    code: gridProductDetailsCellCode,
    render: () => <GridProductDetailsCellExample />,
  },
  {
    ...viewProductDetailsApiDoc,
    category: "Product",
    dataPreview: { data: sampleViewProductDetailsData },
    code: viewProductDetailsCode,
    render: () => <ViewProductDetailsExample />,
  },
  {
    ...productGridApiDoc,
    category: "Product",
    dataPreview: {
      endpoint: "/api/v1/products",
      viewsEndpoint: "/api/v1/products/views",
      variantDetails: productGridVariantOptions,
    },
    code: productGridCode,
    render: () => <ProductGridExample />,
  },
];

export const productCategory: FeatureGroup = {
  id: "Product",
  name: "Products",
  icon: "inventory",
  badge: `${productComponents.length} Cards`,
  description: "Product cards, pricing, visual galleries, variants, and catalog grids.",
  components: productComponents,
};
