import type { GridProductItemCellLabels, ProductStockLocationListLabels, ProductVariantGridDetailsProps, ProductVariantGridInfo } from "@simplishelf/opscards";
import { fetchProducts } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

const variantGridItemLabels: GridProductItemCellLabels = {
  emptyValue: "—",
  defaultCurrency: "USD",
  dateLocale: "en-US",
  variantTemplate: "Variant {index}",
  skuTemplate: "SKU: {sku}",
  skuLabel: "SKU",
  upcLabel: "UPC",
  dimensionsTemplate: "{length} × {breadth} × {height} {unit}",
  dimensionsUnit: "cm",
  weightTemplate: "{weight} {unit}",
  weightUnit: "kg",
  hsCodeLabel: "HS code",
  hazardousLabel: "Hazardous",
  alcoholLabel: "Alcohol",
  modifiedLabel: "Modified",
  standardConditionLabel: "Standard",
  pricingTitle: "Pricing",
  discountPercentTemplate: "{percent}% off",
  discountAmountTemplate: "{amount} off",
  availabilityTitle: "Availability",
  availableLabel: "Available:",
  expiryLabel: "Expiry:",
  stockTitle: "Stock",
  notStockedPlaceholder: "Not stocked",
  unitSingular: "unit",
  unitPlural: "units",
  quantityTemplate: "{quantity} {unit}",
  locationNameTemplate: "Location {locationId}",
  imageFallbackInitial: "V",
  conditionLabels: {
    NEW: "New",
    NEW_WITH_TAGS: "New with tags",
    LIKE_NEW: "Like new",
    USED_WITH_DEFECTS: "Used with defects",
  },
};

const variantGridStockLocationLabels: ProductStockLocationListLabels = {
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

/** Fetches sample variants with gallery & pickup locations from mockProductService (serverProducts.json). */
function getSampleProductVariantGridData() {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const firstLocationId = product.variants[0]?.pickupLocations[0]?.pickupLocationId ?? 100;
  return {
    pickupLocationId: firstLocationId,
    variants: product.variants.map((variant) => ({
      productId: product.productId,
      productVariantId: variant.productVariantId,
      sku: variant.sku,
      upc: variant.upc,
      sizeLabel: variant.sizeLabel,
      colorLabel: variant.colorLabel,
      color: variant.color,
      packageType: variant.packageType,
      packagingLabel: variant.packagingLabel,
      price: variant.price,
      discount: variant.discount,
      isDiscountPercent: variant.isDiscountPercent,
      currency: variant.currency,
      condition: variant.condition,
      length: variant.length,
      breadth: variant.breadth,
      height: variant.height,
      weightKgs: variant.weightKgs,
      hsCode: variant.hsCode,
      isHazardous: variant.isHazardous,
      isAlcohol: variant.isAlcohol,
      itemModified: variant.itemModified,
      itemAvailableFrom: variant.itemAvailableFrom,
      itemAvailableFromTimezone: variant.itemAvailableFromTimezone,
      expiryDate: variant.expiryDate,
      images: variant.images,
      pickupLocations: variant.pickupLocations,
      pickupLocationQuantities: variant.pickupLocationQuantities,
      testId: `product-variant-${variant.productVariantId}`,
    })),
  };
}

const sampleVariantGridData = getSampleProductVariantGridData();

export const sampleProductVariantGridProps: ProductVariantGridDetailsProps = {
  productItemLabels: variantGridItemLabels,
  locationLabels: variantGridStockLocationLabels,
  inventoryDialog: pickupLocationInventoryDialog,
  variants: sampleVariantGridData.variants as unknown as ProductVariantGridInfo[],
  pickupLocationId: sampleVariantGridData.pickupLocationId,
  showZeroWhenUnmapped: true,
  quantityVisible: false,
  quantityEditable: false,
};

export const sampleGridProductItemLabels = variantGridItemLabels;
export const productVariantGridDetailsTestId = "product-variant-grid-details";

export const productVariantGridDetailsProps: ProductVariantGridDetailsProps = {
  ...sampleProductVariantGridProps,
  testId: productVariantGridDetailsTestId,
  onQuantityChange: (productId, variantId, quantity) =>
    logToShowcaseConsole(
      `[ProductVariantGridDetails] quantityChange: product #${productId}, variant #${variantId} -> ${quantity}`,
    ),
};
