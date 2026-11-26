import type { ProductPackageAllocationBox, ProductPackageAllocationLabels, ProductStockLocationListLabels } from "@simplishelf/opscards";
import { sampleProductAllocationQueue } from "../../Products/data/productallocationqueue-data";
const pkgAllocLocationLabels: ProductStockLocationListLabels = {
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

const packageNames = [
  "Reinforced apparel carton",
  "Insulated shipping carton",
  "Corrugated fulfillment box",
  "Heavy-duty parcel carton",
  "Weather-resistant shipper",
];

const packageLocations = [
  "South Bend Depot",
  "Chicago Fulfillment Hub",
  "Austin Distribution Center",
  "Toronto North Warehouse",
  "Denver Fulfillment Hub",
];

const packageDimensions = [
  "50 × 40 × 32 cm",
  "60 × 40 × 35 cm",
  "48 × 36 × 30 cm",
  "55 × 42 × 34 cm",
  "52 × 38 × 28 cm",
];

/** Ten allocated boxes, each with a long 24-line contents list to demonstrate independent scrolling. */
export const sampleProductPackageAllocations: ProductPackageAllocationBox[] = Array.from({ length: 10 }, (_, boxIndex) => {
  const products = Array.from({ length: 24 }, (_, productIndex) => {
    const item = sampleProductAllocationQueue[(productIndex + boxIndex * 3) % sampleProductAllocationQueue.length];
    const variantLabel = [item.product.sizeLabel, item.product.colorLabel].filter(Boolean).join(" · ");
    const firstImage = (item.product.images as ReadonlyArray<{ url?: string; label?: string }> | undefined)?.[0];
    return {
      id: `box-${boxIndex + 1}-${item.id}-${productIndex + 1}`,
      title: item.product.title ?? "",
      quantity: 1 + ((boxIndex + productIndex * 3) % 4),
      variantLabel,
      sku: item.product.sku ?? undefined,
      imageUrl: firstImage?.url,
      imageAlt: firstImage?.label,
    };
  });

  return {
    id: `sample-box-${boxIndex + 1}`,
    boxNumber: boxIndex + 1,
    packageName: packageNames[boxIndex % packageNames.length],
    locationName: packageLocations[boxIndex % packageLocations.length],
    dimensions: packageDimensions[boxIndex % packageDimensions.length],
    totalWeightKgs: Number((2.62 + boxIndex * 0.38).toFixed(2)),
    totalUnits: products.reduce((total, product) => total + product.quantity, 0),
    products,
  };
});

export const sampleProductPackageAllocationLabels: ProductPackageAllocationLabels = {
  title: "Allocated packages",
  emptyState: "No packages have been allocated yet.",
  boxNumber: "Box {boxNumber}",
  boxAriaLabel: "Box {boxNumber}: {packageName}",
  productsAriaLabel: "Products in box {boxNumber}",
  unitSingular: "unit",
  unitPlural: "units",
  packageSingular: "package",
  packagePlural: "packages",
  productLineSingular: "product line",
  productLinePlural: "product lines",
  totalWeight: "Total weight: {weight} {unit}",
  weightUnit: "kg",
  sku: "SKU: {sku}",
};

