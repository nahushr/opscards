import type { ProductStockLocationListLabels, ProductSubDetailsComponentData, ProductSubDetailsComponentLabels } from "@simplishelf/opscards";

const subDetailsLocationLabels: ProductStockLocationListLabels = {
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


export const sampleProductSubDetailsLabels: ProductSubDetailsComponentLabels = {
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
  inventoryListLabels: subDetailsLocationLabels,
};


import { fetchProducts } from "../../../services";

/** Fetches sample sub-details data from mockProductService (serverProducts1000.json). */
export function getSampleProductSubDetailsData(): ProductSubDetailsComponentData {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const variant = product.variants[0];
  return {
    productInformation: [
      ["Variant", `${variant.sizeLabel} · ${variant.colorLabel}`],
      ["SKU", variant.sku],
      ["HS Code", variant.hsCode],
      ["Country", variant.countryOfManufacture, "country"],
      ["Condition", variant.condition],
    ],
    specifications: [
      ["Dimensions", `${variant.length} × ${variant.breadth} × ${variant.height} cm`],
      ["Weight", `${variant.weightKgs} kg`],
      ["Color value", variant.color, "color"],
      ["Model / UPC", `${variant.model} · ${variant.upc}`],
    ],
    colorValue: variant.color,
    pricing: {
      listPrice: variant.price,
      discount: variant.discount,
      isDiscountPercent: variant.isDiscountPercent,
      currency: variant.currency,
      locale: "en-US",
    },
    flags: [
      { label: "Requires shipping", value: product.requiresShipping, tone: "green" },
      { label: "Fragile", value: product.isFragile, tone: "slate" },
    ],
    descriptionHtml: variant.descriptionHtml,
    modificationHtml: variant.modificationHtml,
    notes: product.notes,
    pickupLocations: variant.pickupLocations.slice(0, 3).map((loc) => ({
      name: loc.locationName,
      quantity: loc.availableStock,
      packageQuantity: loc.packageQuantity,
    })),
    warrantyInformation: product.warrantyInformation,
    returnPolicy: product.returnPolicy,
    returnWindowDays: product.returnWindowDays,
  };
}

export const sampleProductSubDetailsData: ProductSubDetailsComponentData = getSampleProductSubDetailsData();
