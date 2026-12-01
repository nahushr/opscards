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
function getSampleProductSubDetailsData(): ProductSubDetailsComponentData {
  const product = fetchProducts({ start: 0, end: 1, multiVariantOnly: true })[0];
  const variant = product.variants[0];
  const p = product as typeof product & {
    categoryName?: string;
    material?: string;
  };
  const v = variant as typeof variant & {
    material?: string;
    packageLength?: number;
    packageBreadth?: number;
    packageHeight?: number;
    packageWeightKgs?: number;
    availableStock?: number;
  };
  const variantLabel = [variant.sizeLabel, variant.colorLabel, variant.packageType]
    .filter(Boolean)
    .join(" / ");
  const pkgLen = v.packageLength ?? (variant.length ? variant.length + 4 : 38);
  const pkgBreadth = v.packageBreadth ?? (variant.breadth ? variant.breadth + 4 : 30);
  const pkgHeight = v.packageHeight ?? (variant.height ? variant.height + 2 : 8);
  const pkgWeight = v.packageWeightKgs ?? Number(((variant.weightKgs ?? 1) + 0.25).toFixed(2));

  return {
    productInformation: [
      ["Variant ID", String(variant.productVariantId), undefined, "tag"],
      ["Variant", variantLabel, undefined, "tag"],
      ["SKU", variant.sku, undefined, "barcode"],
      ["Brand", product.brand, undefined, "tag"],
      ["Category", product.categoryFullPath ?? p.categoryName ?? "Apparel & Gear", undefined, "box"],
      ["Tax category", product.taxCategory ?? "Standard", undefined, "percent"],
      ["Material", v.material ?? p.material ?? "Ripstop Nylon", undefined, "shirt"],
      ["Catalog price", `$${Number(variant.price).toFixed(2)}`, "catalogPrice", "currency"],
      ["Certificate", variant.certificate ?? "ISO-9001", undefined, "shield-check"],
      ["HS Code", variant.hsCode, undefined, "barcode"],
      ["Country", variant.countryOfManufacture, "country", "globe"],
      ["Condition", variant.condition, undefined, "check"],
      ["Manufactured", variant.dateOfManufacture ?? "2026-01-15", undefined, "calendar"],
      ["Expiry date", variant.expiryDate ?? "2029-01-15", undefined, "calendar"],
      ["Available from", variant.itemAvailableFrom ?? "2026-02-01", undefined, "clock"],
      ["Available qty", String(v.availableStock ?? variant.availableQuantity ?? product.totalAvailableStock ?? 120), undefined, "cube"],
      ["Min order qty", String(product.minOrderQuantity ?? 1), undefined, "package"],
      ["Max order qty", String(product.maxOrderQuantity ?? 50), undefined, "package"],
      ["Return window", `${product.returnWindowDays ?? 30} days`, undefined, "clock"],
    ],
    specifications: [
      ["Dimensions", `${variant.length} × ${variant.breadth} × ${variant.height} cm`, undefined, "ruler"],
      ["Weight", `${variant.weightKgs} kg`, undefined, "weight"],
      ["Package dimensions", `${pkgLen} × ${pkgBreadth} × ${pkgHeight} cm`, undefined, "box"],
      ["Package weight", `${pkgWeight} kg`, undefined, "weight"],
      ["Packaging type", variant.packageType ?? "Single Unit", undefined, "package"],
      ["Color value", variant.colorLabel ? `${variant.colorLabel} (${variant.color})` : variant.color, "color", "palette"],
      ["Model / UPC", `${variant.model} / ${variant.upc}`, undefined, "barcode"],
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
    notes: variant.notes?.trim() || product.notes?.trim() || "Handle with care; inspect outer carton seal before intake.",
    pickupLocations: variant.pickupLocations.map((loc) => ({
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
