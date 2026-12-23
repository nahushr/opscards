import type { ProductItemCardLabels, ProductItemCardProps, ProductStockLocationListLabels, ProductSubDetailsComponentLabels, PurchaseOrderLineItemData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

const sampleProductStockLocationLabels: ProductStockLocationListLabels = {
  title: "Inventory",
  locationSingular: "location",
  locationPlural: "locations",
  productSingular: "product",
  productPlural: "products",
  packageSingular: "package",
  packagePlural: "packages",
  productsLabel: "Products",
  packagesLabel: "Packages",
  unavailableProductSummary: "Product count unavailable",
  incompletePackageSummary: "Package count incomplete",
  unknownCount: "—",
  emptyText: "No locations assigned",
  summarySeparator: " · ",
  inventoryAriaLabel: "Inventory",
  dualCountAtLocationAriaLabel: "{products} products and {packages} packages at {location}",
  productCountAtLocationAriaLabel: "{count} products at {location}",
  unavailableProductCountAtLocationAriaLabel: "Product count unavailable at {location}",
  packageCountAtLocationAriaLabel: "{count} packages at {location}",
};


import { fetchProducts } from "../../../mockservices";

export const productItemSubDetailsLabels: ProductSubDetailsComponentLabels = {
  productInformationTitle: "Product information",
  specificationsTitle: "Specifications",
  inventoryTitle: "Inventory",
  variantDescriptionTitle: "Variant description",
  modificationDetailsTitle: "Modification details",
  variantNotesTitle: "Variant notes",
  policiesGroupLabel: "Product policies",
  warrantyLabel: "Warranty",
  warrantyTitle: "Warranty information",
  warrantySubtitle: "Coverage, service, and exclusions",
  returnPolicyLabel: "Return policy",
  returnPolicyLabelWithDays: "Return policy · {days} days",
  returnPolicyTitle: "Return policy",
  returnPolicySubtitle: "Product return terms",
  returnWindowSubtitle: "Return window · {days} days",
  returnsUnavailableSubtitle: "Returns are not available",
  openPolicyAriaLabel: "Open {title}",
  closePolicyAriaLabel: "Close {title}",
  fallbackPolicyTitle: "Product policy",
  descriptionTitle: "Description",
  variantDiscountAriaLabel: "Variant discount: {discount}",
  discountPercentTemplate: "{discount}% off",
  discountAmountTemplate: "{discount} off",
  countryFlagAriaLabel: "{country} flag",
  inventoryListLabels: sampleProductStockLocationLabels,
};


/** Fetches sample line items from mockProductService (serverProducts.json). */
function getSampleLineItems(): PurchaseOrderLineItemData[] {
  const products = fetchProducts({ start: 0, end: 2, multiVariantOnly: true });
  return products.map((product, index) => {
    const variant = product.variants[0];
    const quantity = product.minOrderQuantity;
    const listPrice = Number(variant.price ?? 0);
    const hasSampleDiscount = index === 0;
    const discount = hasSampleDiscount ? 15 : variant.discount;
    const isDiscountPercent = hasSampleDiscount ? true : variant.isDiscountPercent;
    const pricePerUnit = hasSampleDiscount
      ? Number((listPrice * 0.85).toFixed(2))
      : variant.price;
    const variantImages = Object.entries(variant.images ?? {})
      .filter(([, url]) => typeof url === "string" && Boolean(url.trim()))
      .map(([key, url]) => ({ url: url as string, label: key }));
    return {
      productId: product.productId,
      productVariantId: variant.productVariantId,
      brand: product.brand,
      title: product.title,
      category: product.category,
      taxCategory: product.taxCategoryLabel ?? product.taxCategory,
      sku: variant.sku,
      upc: variant.upc,
      model: variant.model,
      hsCode: variant.hsCode,
      certificate: variant.certificate,
      condition: variant.condition,
      quantity,
      mainImageUrl: variant.images.main ?? product.images[0]?.url,
      images: variantImages.length > 0 ? variantImages : product.images,
      pickupLocations: variant.pickupLocations,
      packaging: {
        packageType: index === 0 ? "Standard carton" : "Protective mailer",
      },
      pricing: {
        pricePerUnit,
        listPrice,
        discount,
        isDiscountPercent,
        currency: product.currency,
        currencyCountryCode: "US",
        locale: "en-US",
      },
      specifications: {
        sizeLabel: variant.sizeLabel,
        colorLabel: variant.colorLabel,
        color: variant.color,
        length: variant.length,
        breadth: variant.breadth,
        height: variant.height,
        weightKgs: variant.weightKgs,
        itemModified: variant.itemModified,
      },
      availability: {
        totalAvailableStock: variant.availableQuantity,
        minOrderQuantity: product.minOrderQuantity,
        maxOrderQuantity: product.maxOrderQuantity,
        countryOfManufacture: variant.countryOfManufacture,
        dateOfManufacture: variant.dateOfManufacture,
        expiryDate: variant.expiryDate,
        itemAvailableFrom: variant.itemAvailableFrom,
        itemAvailableFromTimezone: variant.itemAvailableFromTimezone,
      },
      flags: {
        isFragile: product.isFragile,
        requiresShipping: product.requiresShipping,
        isHazardous: product.isHazardous,
        isAlcohol: product.isAlcohol,
      },
      description: {
        descriptionHtml: variant.descriptionHtml ?? product.descriptionHtml,
        modificationHtml: variant.modificationHtml,
        notes: variant.notes ?? product.notes,
        warrantyInformation: product.warrantyInformation,
        returnPolicy: product.returnPolicy,
        returnWindowDays: product.returnWindowDays,
      },
    };
  });
}

export const sampleLineItems: PurchaseOrderLineItemData[] = getSampleLineItems();
export const sampleLineItem: PurchaseOrderLineItemData = sampleLineItems[0];


export const sampleProductItemCardLabels: ProductItemCardLabels = {
  rootAriaLabelTemplate: "{productTitle}, quantity {quantity}",
  fallbackProductTitleTemplate: "Product #{productId}",
  pickupLocationIndexTemplate: "Pickup location {index}",
  pickupLocationIdTemplate: "Pickup location {id}",
  variantFallbackTemplate: "Variant {variantId}",
  dimensionUnit: "cm",
  dimensionsTemplate: "{length} × {breadth} × {height} {unit}",
  weightUnit: "kg",
  weightTemplate: "{value} {unit}",
  booleanTrueLabel: "Yes",
  booleanFalseLabel: "No",
  productInformationLabels: {
    variantId: "Variant ID", variant: "Variant", sku: "SKU", catalogPrice: "Catalog price",
    variantDiscount: "Variant discount", certificate: "Certificate", hsCode: "HS code",
    country: "Country", condition: "Condition", dateOfManufacture: "Date of manufacture",
    expiryDate: "Expiry date", availableFrom: "Available from", availableQuantity: "Available quantity",
  },
  specificationLabels: {
    dimensions: "Dimensions", weight: "Weight", colorValue: "Color value", modelAndUpc: "Model / UPC",
    modified: "Modified", alcohol: "Alcohol", hazardousMaterial: "Hazardous material",
  },
  availabilityLabels: { unavailable: "Stock unavailable", inStock: "In stock", outOfStock: "Out of stock" },
  removeItemLabel: "Remove",
  removeItemAriaLabel: "Remove item",
  quantityLabel: "Quantity",
  quantityAriaLabelTemplate: "{productTitle} quantity",
  decreaseQuantityAriaLabelTemplate: "Decrease {productTitle} quantity",
  increaseQuantityAriaLabelTemplate: "Increase {productTitle} quantity",
  pricePerUnitLabel: "Price per unit",
  unitPriceAriaLabelTemplate: "Unit price for {productTitle}",
  wasPriceTemplate: "Was {price}",
  discountTemplate: "{value} off",
  discountPercentTemplate: "{value}% off",
  discountAriaLabelTemplate: "Discount: {discount}",
  noDiscountLabel: "No discount applied per unit",
  discountAppliedTemplate: "Discount applied: {amount} / unit",
  itemTotalLabel: "Item total",
  subtotalLabel: "Subtotal",
  taxLabel: "Tax",
  taxRateLabelTemplate: "Tax ({rate}%)",
  taxPendingLabel: "Calculating…",
  totalDiscountLabel: "Total discount",
  totalLabel: "Total",
  showProductDetailsLabel: "Product details",
  hideProductDetailsLabel: "Hide details",
};


export const productItemCardTestId = "product-item-card";

export const productItemCardProps: ProductItemCardProps = {
  testId: productItemCardTestId,
  items: sampleLineItems,
  onItemsChange: (nextItems) => {
    logToShowcaseConsole(`[ProductItemCard] itemsChange (${nextItems.length} items)`);
  },
  labels: sampleProductItemCardLabels,
  productDetailsLabels: productItemSubDetailsLabels,
  inventoryDialog: pickupLocationInventoryDialog,
  isView: false,
  disabled: false,
};
