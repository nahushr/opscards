import type { ProductStockLocationListLabels, ProductSubDetailsComponentData, ProductSubDetailsComponentLabels, ProductSubDetailsComponentProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationInventoryDialog } from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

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
function getSampleProductSubDetailsData(): ProductSubDetailsComponentData {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const variant = product.variants[0];
  const variantLabel = [variant.sizeLabel, variant.colorLabel]
    .filter(Boolean)
    .join(" / ");
  const text = (value: unknown): string =>
    value == null || value === "" ? "—" : String(value);
  const dimensions = (length?: number, breadth?: number, height?: number): string =>
    length == null || breadth == null || height == null
      ? "—"
      : length + " × " + breadth + " × " + height + " cm";
  return {
    productInformation: [
      ["Variant ID", text(variant.productVariantId), undefined, "tag"],
      ["Variant", text(variantLabel), undefined, "tag"],
      ["SKU", text(variant.sku), undefined, "barcode"],
      ["Brand", text(product.brand), undefined, "tag"],
      ["Category", text(product.categoryFullPath ?? product.category), undefined, "box"],
      ["Tax category", text(product.taxCategory), undefined, "percent"],
      ["Catalog price", new Intl.NumberFormat("en-US", { style: "currency", currency: variant.currency }).format(variant.price), "catalogPrice", "currency"],
      ["Certificate", text(variant.certificate), undefined, "shield-check"],
      ["HS Code", text(variant.hsCode), undefined, "barcode"],
      ["Country", text(variant.countryOfManufacture), "country", "globe"],
      ["Condition", text(variant.condition), undefined, "check"],
      ["Manufactured", text(variant.dateOfManufacture), undefined, "calendar"],
      ["Expiry date", text(variant.expiryDate), undefined, "calendar"],
      ["Available from", text(variant.itemAvailableFrom), undefined, "clock"],
      ["Available qty", text(variant.availableQuantity), undefined, "cube"],
      ["Min order qty", text(product.minOrderQuantity), undefined, "package"],
      ["Max order qty", text(product.maxOrderQuantity), undefined, "package"],
      ["Return window", product.returnWindowDays + " days", undefined, "clock"],
    ],
    specifications: [
      ["Dimensions", dimensions(variant.length, variant.breadth, variant.height), undefined, "ruler"],
      ["Weight", variant.weightKgs == null ? "—" : variant.weightKgs + " kg", undefined, "weight"],
      ["Color value", variant.colorLabel ? variant.colorLabel + " (" + text(variant.color) + ")" : text(variant.color), "color", "palette"],
      ["Model / UPC", [variant.model, variant.upc].filter(Boolean).join(" / ") || "—", undefined, "barcode"],
      ["Modified", variant.itemModified ? "Yes" : "No", undefined, "spark"],
      ["Alcohol", product.isAlcohol ? "Yes" : "No", undefined, "spark"],
      ["Hazardous material", product.isHazardous ? "Yes" : "No", undefined, "shield-check"],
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
      { label: "Fragile", value: product.isFragile, tone: product.isFragile ? "amber" : "slate" },
      { label: "Modified", value: Boolean(variant.itemModified), tone: variant.itemModified ? "info" : "slate" },
      { label: "Hazardous", value: Boolean(product.isHazardous), tone: product.isHazardous ? "error" : "slate" },
      { label: "Alcohol", value: Boolean(product.isAlcohol), tone: product.isAlcohol ? "amber" : "slate" },
    ],
    descriptionHtml: variant.descriptionHtml,
    modificationHtml: variant.modificationHtml,
    notes: variant.notes?.trim() || product.notes?.trim(),
    pickupLocations: variant.pickupLocations.map((location) => ({
      id: location.pickupLocationId,
      name: location.locationName,
      quantity: location.availableStock,
      packageQuantity: location.packageQuantity,
    })),
    warrantyInformation: product.warrantyInformation,
    returnPolicy: product.returnPolicy,
    returnWindowDays: product.returnWindowDays,
  };
}

export const sampleProductSubDetailsData: ProductSubDetailsComponentData = getSampleProductSubDetailsData();

export const productSubDetailsComponentProps: ProductSubDetailsComponentProps = {
  data: sampleProductSubDetailsData,
  labels: sampleProductSubDetailsLabels,
  inventoryDialog: pickupLocationInventoryDialog,
  onWarrantyClick: (warranty) =>
    logToShowcaseConsole(`[ProductSubDetailsComponent] warrantyClick: ${String(warranty ?? "").slice(0, 80)}`),
  onReturnPolicyClick: (policy, days) =>
    logToShowcaseConsole(
      `[ProductSubDetailsComponent] returnPolicyClick: days=${days}, len=${String(policy ?? "").length}`,
    ),
  testId: "product-sub-details-example",
};
