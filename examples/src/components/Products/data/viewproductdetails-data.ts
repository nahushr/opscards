import {
  OpsViewFieldType,
  type OpsViewCardConfig,
  type ViewProductDetailsProps,
  type ViewProductDetailsData,
} from "@simplishelf/opscards";
import { additionalReviews, productReviewProps } from "./productreview-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

export const viewProductDetailsCards: OpsViewCardConfig[] = [
  {
    id: "product-details",
    title: "Product details",
    subtitle: "Basic information, requirements, and policies",
    icon: "inventory",
    sections: [
      {
        borderless: true,
        fields: [
          { name: "title", label: "Title", type: OpsViewFieldType.Text },
          { name: "brand", label: "Brand", type: OpsViewFieldType.Text },
          { name: "taxCategory", label: "Tax category", type: OpsViewFieldType.Text },
          { name: "categoryFullPath", label: "Category", type: OpsViewFieldType.Text },
          { name: "minOrderQuantity", label: "Minimum order quantity", type: OpsViewFieldType.Number },
          { name: "maxOrderQuantity", label: "Maximum order quantity", type: OpsViewFieldType.Number },
          { name: "returnWindowDays", label: "Return window (days)", type: OpsViewFieldType.Number },
        ],
      },
      {
        layout: "chips",
        fields: [
          { name: "isFragile", label: "Fragile", type: OpsViewFieldType.Chip },
          { name: "requiresShipping", label: "Requires shipping", type: OpsViewFieldType.Chip },
          { name: "isHazardous", label: "Hazardous", type: OpsViewFieldType.Chip },
          { name: "isAlcohol", label: "Alcohol", type: OpsViewFieldType.Chip },
        ],
      },
      {
        layout: "rich",
        fields: [
          { name: "warrantyInformation", label: "Warranty information", icon: "warranty", type: OpsViewFieldType.RichText },
          { name: "returnPolicy", label: "Return policy", icon: "returns", type: OpsViewFieldType.RichText },
        ],
      },
    ],
  },
  {
    id: "product-variants",
    title: "Product variants",
    subtitle: "Variant specifications, pricing, availability, and inventory",
    icon: "sell",
    repeatable: {
      path: "variants",
      idField: "productVariantId",
      itemTitleTemplate: "Variant {index} · {size} · {color}",
      expandAriaTemplate: "Expand {variant}",
      collapseAriaTemplate: "Collapse {variant}",
      emptyMessage: "No variants available",
    },
    sections: [
      {
        title: "Variant details",
        icon: "info",
        fields: [
          { name: "sizeLabel", label: "Size", type: OpsViewFieldType.Text },
          { name: "sku", label: "SKU", type: OpsViewFieldType.Text },
          { name: "colorLabel", label: "Color", type: OpsViewFieldType.Text },
          { name: "color", label: "Color value", type: OpsViewFieldType.Color },
          { name: "hsCode", label: "HS code", type: OpsViewFieldType.Text },
          { name: "condition", label: "Condition", type: OpsViewFieldType.Text },
          { name: "price", label: "Price", type: OpsViewFieldType.Currency, currencyFieldName: "currency" },
          { name: "modificationHtml", label: "Modification details", icon: "editNote", type: OpsViewFieldType.RichText },
          { name: "descriptionHtml", label: "Description", icon: "description", type: OpsViewFieldType.RichText },
        ],
      },
      { fields: [{ name: "images", label: "Images", icon: "images", type: OpsViewFieldType.ImageGallery }] },
      { fields: [{ name: "pickupLocations", label: "Inventory", icon: "warehouse", type: OpsViewFieldType.Locations }] },
    ],
  },
  {
    id: "product-notes",
    title: "Internal notes",
    subtitle: "Additional internal information for this product",
    icon: "notes",
    sections: [{ fields: [{ name: "notes", label: "Internal notes", hideLabel: true, type: OpsViewFieldType.Text }] }],
  },
  {
    id: "product-audit",
    title: "Record activity",
    icon: "history",
    sections: [{ fields: [{ name: "", type: OpsViewFieldType.AuditTrail }] }],
  },
];

import { fetchProducts } from "../../../mockservices";

/** Fetches sample view product details from mockProductService (serverProducts1000.json). */
function getSampleViewProductDetailsData(): ViewProductDetailsData {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  return {
    productId: product.productId,
    title: product.title,
    brand: product.brand,
    taxCategory: product.taxCategory,
    categoryFullPath: product.categoryFullPath,
    isFragile: product.isFragile,
    requiresShipping: product.requiresShipping,
    isHazardous: product.isHazardous,
    isAlcohol: product.isAlcohol,
    minOrderQuantity: product.minOrderQuantity,
    maxOrderQuantity: product.maxOrderQuantity,
    returnWindowDays: product.returnWindowDays,
    warrantyInformation: product.warrantyInformation,
    returnPolicy: product.returnPolicy,
    notes: product.notes,
    createdBy: product.createdBy,
    createdAt: product.createdAt,
    modifiedBy: product.modifiedBy,
    modifiedAt: product.modifiedAt,
    variants: product.variants.map((variant) => ({
      productVariantId: variant.productVariantId,
      sizeLabel: variant.sizeLabel,
      packageType: variant.packageType,
      packagingLabel: variant.packagingLabel,
      sku: variant.sku,
      color: variant.color,
      colorLabel: variant.colorLabel,
      certificate: variant.certificate,
      hsCode: variant.hsCode,
      condition: variant.condition,
      countryOfManufacture: variant.countryOfManufacture,
      model: variant.model,
      upc: variant.upc,
      price: variant.price,
      currency: variant.currency,
      discount: variant.discount,
      isDiscountPercent: variant.isDiscountPercent,
      length: variant.length,
      breadth: variant.breadth,
      height: variant.height,
      weightKgs: variant.weightKgs,
      availableQuantity: variant.availableQuantity,
      descriptionHtml: variant.descriptionHtml,
      modificationHtml: variant.modificationHtml,
      images: Object.values(variant.images),
      pickupLocations: variant.pickupLocations,
    })),
  };
}

export const sampleViewProductDetailsData: ViewProductDetailsData = getSampleViewProductDetailsData();

export const viewProductDetailsTestId = "view-product-details";

export const viewProductDetailsProps: ViewProductDetailsProps = {
  testId: viewProductDetailsTestId,
  cards: viewProductDetailsCards,
  data: sampleViewProductDetailsData,
  productReview: {
    ...productReviewProps,
    data: {
      ...productReviewProps.data,
      id: sampleViewProductDetailsData.productId,
      title: sampleViewProductDetailsData.title ?? productReviewProps.data.title,
      brandName: sampleViewProductDetailsData.brand ?? productReviewProps.data.brandName,
    },
    onLoadMore: async ({ offset, limit }) => {
      const start = Math.max(0, offset - productReviewProps.data.comments.length);
      const comments = additionalReviews.slice(start, start + limit);
      return { comments, hasMore: start + comments.length < additionalReviews.length };
    },
    onSubmitComment: payload => {
      logToShowcaseConsole(`[ViewProductDetails] review: ${JSON.stringify(payload)}`);
    },
    onReact: (comment, emoji) => logToShowcaseConsole(`[ViewProductDetails] review reaction ${emoji} on ${comment.id}`),
  },
  inventoryDialog: pickupLocationInventoryDialog,
  icons: {
    "product-details": "inventory",
    "product-variants": "sell",
    "product-notes": "notes",
    "product-audit": "history",
    warranty: "warranty",
    returns: "returns",
    title: "info",
    brand: "sell",
    taxCategory: "info",
    categoryFullPath: "inventory",
    minOrderQuantity: "items",
    maxOrderQuantity: "items",
    returnWindowDays: "returns",
    sizeLabel: "info",
    sku: "inventory",
    colorLabel: "info",
    color: "info",
    hsCode: "metadata",
    condition: "warranty",
    price: "pricing",
  },
  onExpandedVariantIdsChange: (ids) =>
    logToShowcaseConsole(`[ViewProductDetails] expandedVariantIds: ${JSON.stringify(ids)}`),
};
