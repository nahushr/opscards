import type { GridProductItemCellLabels, ProductImageGalleryLabels, ProductStockLocationListLabels, ProductVariantGridDetailsProps, ProductVariantGridInfo } from "@simplishelf/opscards";

const variantGridImageGalleryLabels: ProductImageGalleryLabels = {
  galleryTitle: "Product photos",
  variantInspectorTitle: "Product variant inspector",
  variantInspectorSubtitleTemplate: "Variant and package photo inspector · {count} combinations",
  emptyVariantsMessage: "No variants are available.",
  unprovidedAttributeLabel: "Not specified",
  singleUnitPackageLabel: "Single unit",
  packageQuantityTemplate: "{quantity}-Pack",
  colorSelectorLabel: "Color",
  sizeSelectorLabel: "Size",
  packagingSelectorLabel: "Packaging",
  selectPlaceholder: "Select an option",
  noSearchResultsTemplate: "No matches for ‘{query}’",
  optionCountTemplate: "{count} options",
  availableLabel: "Available",
  noMatchLabel: "No match",
  packageUnitBadgeTemplate: "{count} units",
  packageSearchTemplate: "Search {count} package types…",
  colorSearchTemplate: "Search {count} colors…",
  sizeSearchTemplate: "Search {count} sizes…",
  skuSearchPlaceholder: "Jump to SKU or UPC…",
  clearSkuSearchAriaLabel: "Clear SKU search",
  noPhotographyTemplate: "No photos provided for variant {variantLabel}.",
  productFallbackLabel: "Product",
  modalTabsAriaLabel: "Product image variants",
  photoTemplate: "Photo {index}",
  fallbackTabLabel: "Default",
  fallbackTabInitial: "D",
  closeModalLabel: "Close image modal",
  productFallbackInitial: "P",
  noImagesMessage: "No variant images provided",
  imageUnavailableTemplate: "{productLabel} image unavailable",
  productImagesAriaTemplate: "{productLabel} product images",
  openGalleryAriaTemplate: "Open {productLabel} image gallery",
  closeGalleryAriaTemplate: "Close {productLabel} image gallery",
  previousImageAriaLabel: "Previous product image",
  nextImageAriaLabel: "Next product image",
  thumbnailsAriaLabel: "Product image thumbnails",
  chooseImageAriaLabel: "Choose product image",
  showImageAriaTemplate: "Show {imageLabel} image",
  imageAltTemplate: "{productLabel} {imageLabel}",
  imageCountTemplate: "Image {current} of {total}",
  imageCollectionCountTemplate: "{count} images",
  openGalleryLabel: "Open gallery",
  openImageAriaTemplate: "Open {imageLabel} image in gallery",
  viewFullGalleryLabel: "View full gallery",
  additionalImageTemplate: "Additional {index}",
  imageTypeLabels: {
    main: "Main", top: "Top", bottom: "Bottom", front: "Front", back: "Back",
    right: "Right", left: "Left", details: "Details", defect: "Defect",
    additional1: "Additional 1", additional2: "Additional 2", additional3: "Additional 3",
  },
  keyboardNavigationHint: "Use ← → to browse",
  variantGalleryTitleTemplate: "Photos for {variantLabel}",
  variantPhotoPickerLabel: "Photos by variant",
};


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


export const sampleGridProductVariants = [
  {
    id: "variant-l-olive",
    label: "Large · Olive",
    fallbackLabel: "O",
    images: [
      { src: "/products/outerwear-rack.jpg", alt: "Olive jacket, warehouse" },
      { src: "/products/field-jacket.svg", alt: "Olive jacket, front" },
    ],
  },
  {
    id: "variant-m-black",
    label: "M · Black",
    fallbackLabel: "B",
    images: [
      { src: "/products/quilted-jacket.jpg", alt: "Black jacket, detail" },
      { src: "/products/outerwear-rack.jpg", alt: "Black jacket, studio" },
    ],
  },
  {
    id: "variant-s-stone",
    label: "S · Stone",
    fallbackLabel: "S",
    images: [
      { src: "/products/outerwear-rack.jpg", alt: "Stone jacket, warehouse" },
      { src: "/products/field-jacket.svg", alt: "Stone jacket, flat lay" },
    ],
  },
];


const sampleVariantLocationBases = [
  "Austin Distribution Center", "Denver Fulfillment Hub", "Toronto North Warehouse", "Seattle Regional Depot", "Chicago Lakeside Hub",
  "Atlanta Distribution Center", "Phoenix Valley Warehouse", "Boston Harbor Depot", "Portland Returns Center", "Miami South Logistics Hub",
];

const sampleVariantSeeds = [
  { sku: "ARC-TS-S-BLK", sizeLabel: "Small", colorLabel: "Black", color: "#17191b", price: 245, discount: 15, isDiscountPercent: true, weightKgs: 0.74, length: 40, breadth: 30, height: 7, condition: "NEW", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-01T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/quilted-jacket.jpg", front: "/products/outerwear-rack.jpg" }, locationCount: 50, firstStock: 40 },
  { sku: "ARC-TS-M-BLK", sizeLabel: "Medium", colorLabel: "Black", color: "#17191b", price: 245, discount: 40, isDiscountPercent: false, weightKgs: 0.78, length: 42, breadth: 32, height: 8, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-04T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/outerwear-rack.jpg", details: "/products/quilted-jacket.jpg" }, locationCount: 3, firstStock: 120 },
  { sku: "ARC-TS-L-OLV", sizeLabel: "Large", colorLabel: "Olive", color: "#5d684f", price: 259.5, weightKgs: 0.82, length: 44, breadth: 34, height: 8, condition: "LIKE_NEW", countryOfManufacture: "Canada", model: "ARC-TS-089", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-08T09:00:00Z", expiryDate: "2027-12-31", images: { main: "/products/field-jacket.svg", front: "/products/outerwear-rack.jpg" }, locationCount: 3, firstStock: 95 },
  { sku: "ARC-TS-XS-NVY", sizeLabel: "Extra Small", colorLabel: "Navy", color: "#263b58", price: 229, discount: 10, isDiscountPercent: true, weightKgs: 0.68, length: 38, breadth: 28, height: 6, condition: "NEW", countryOfManufacture: "United States", model: "ARC-TS-090", certificate: "Bluesign® Approved", itemAvailableFrom: "2026-11-12T09:00:00Z", expiryDate: "2028-01-15", images: { main: "/products/quilted-jacket.jpg", front: "/products/field-jacket.svg" }, locationCount: 4, firstStock: 64 },
  { sku: "ARC-TS-XL-CHR", sizeLabel: "Extra Large", colorLabel: "Charcoal", color: "#45484c", price: 279, discount: 25, isDiscountPercent: false, weightKgs: 0.91, length: 46, breadth: 36, height: 9, condition: "LIKE_NEW", countryOfManufacture: "Vietnam", model: "ARC-TS-091", certificate: "RDS Certified", itemAvailableFrom: "2026-11-16T09:00:00Z", expiryDate: "2028-02-01", images: { main: "/products/outerwear-rack.jpg", details: "/products/field-jacket.svg" }, locationCount: 6, firstStock: 88 },
  { sku: "ARC-TS-XXL-RED", sizeLabel: "2X Large", colorLabel: "Red", color: "#a63d3d", price: 299, discount: 20, isDiscountPercent: true, weightKgs: 1.02, length: 48, breadth: 38, height: 10, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-092", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-11-20T09:00:00Z", expiryDate: "2028-03-01", images: { main: "/products/field-jacket.svg", front: "/products/quilted-jacket.jpg" }, locationCount: 5, firstStock: 47 },
  { sku: "ARC-TS-S-SND", sizeLabel: "Small", colorLabel: "Sand", color: "#c8b99b", price: 235, weightKgs: 0.7, length: 40, breadth: 29, height: 7, condition: "NEW_WITH_TAGS", countryOfManufacture: "Portugal", model: "ARC-TS-093", certificate: "Global Recycled Standard", itemAvailableFrom: "2026-11-24T09:00:00Z", expiryDate: "2028-04-01", images: { main: "/products/quilted-jacket.jpg", details: "/products/field-jacket.svg" }, locationCount: 5, firstStock: 73 },
  { sku: "ARC-TS-M-FOR", sizeLabel: "Medium", colorLabel: "Forest Green", color: "#315842", price: 269, discount: 30, isDiscountPercent: false, weightKgs: 0.81, length: 42, breadth: 32, height: 8, condition: "NEW", countryOfManufacture: "United States", model: "ARC-TS-094", certificate: "Bluesign® Approved", itemAvailableFrom: "2026-11-28T09:00:00Z", expiryDate: "2028-05-01", images: { main: "/products/field-jacket.svg", front: "/products/outerwear-rack.jpg" }, locationCount: 7, firstStock: 112 },
  { sku: "ARC-TS-L-BRG", sizeLabel: "Large", colorLabel: "Burgundy", color: "#71384c", price: 289, discount: 12, isDiscountPercent: true, weightKgs: 0.88, length: 44, breadth: 34, height: 8, condition: "LIKE_NEW", countryOfManufacture: "Italy", model: "ARC-TS-095", certificate: "RDS Certified", itemAvailableFrom: "2026-12-02T09:00:00Z", expiryDate: "2028-06-01", images: { main: "/products/outerwear-rack.jpg", front: "/products/quilted-jacket.jpg" }, locationCount: 4, firstStock: 59 },
  { sku: "ARC-TS-XL-SLT", sizeLabel: "Extra Large", colorLabel: "Slate Blue", color: "#66788e", price: 315, discount: 40, isDiscountPercent: false, weightKgs: 0.96, length: 46, breadth: 36, height: 9, condition: "USED_WITH_DEFECTS", countryOfManufacture: "Canada", model: "ARC-TS-096", certificate: "OEKO-TEX® STANDARD 100", itemAvailableFrom: "2026-12-06T09:00:00Z", expiryDate: "2028-07-01", images: { main: "/products/quilted-jacket.jpg", details: "/products/outerwear-rack.jpg" }, locationCount: 8, firstStock: 101 },
];

const sampleProductVariantGridVariants = sampleVariantSeeds.map(({ locationCount, firstStock, ...variant }, index) => ({
  ...variant,
  productId: 101,
  productVariantId: 201 + index,
  upc: String(850041239810 + index),
  packageType: ["Single Unit", "6-Pack Box", "24-Pack Master Carton"][index % 3],
  packageQuantity: [1, 6, 24][index % 3],
  packageUnit: ["unit", "box", "carton"][index % 3],
  currency: "USD",
  itemAvailableFromTimezone: "America/New_York",
  pickupLocations: Array.from({ length: index === 0 ? 50 : locationCount }, (_, locationIndex) => ({
    pickupLocationId: 701 + locationIndex,
    locationName: `${sampleVariantLocationBases[(locationIndex + index) % sampleVariantLocationBases.length]} · ${String(locationIndex + 1).padStart(2, "0")}`,
    availableStock: locationIndex === 0 ? firstStock : 8 + ((locationIndex * 17 + index * 11) % 89),
    packageQuantity: 1 + ((locationIndex * 5 + index) % 9),
  })),
  pickupLocationQuantities: { 701: firstStock },
}));

export const sampleProductVariantGridProps: ProductVariantGridDetailsProps = {
  productItemLabels: variantGridItemLabels,
  locationLabels: variantGridStockLocationLabels,
  imageGalleryLabels: variantGridImageGalleryLabels,
  product: { productId: 101 },
  variants: sampleProductVariantGridVariants as unknown as ProductVariantGridInfo[],
  pickupLocationId: 701,
  showZeroWhenUnmapped: true,
  bleedLeft: false,
  quantityVisible: true,
  quantityEditable: true,
  columnVisibilityModel: {},
};


export const sampleGridProductItemLabels = variantGridItemLabels;
