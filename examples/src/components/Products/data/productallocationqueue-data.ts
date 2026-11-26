import type { ProductAllocationQueueItem, ProductAllocationQueueLabels, ProductImageGalleryLabels } from "@simplishelf/opscards";

const queueImageGalleryLabels: ProductImageGalleryLabels = {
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


export const queueGalleryLabelsExport: ProductImageGalleryLabels = queueImageGalleryLabels;

type ProductAllocationQueueSeed = {
  id: string;
  title: string;
  brand: string;
  sku: string;
  sizeLabel: string;
  colorLabel: string;
  color: string;
  image: string;
  quantity: number;
  placedQuantity: number;
  packageCount: number;
};

const productAllocationQueueSeeds: ProductAllocationQueueSeed[] = [
  { id: "alloc-101", title: "Thermal Shell Heavyweight Parka", brand: "ARC'TERYX", sku: "ARC-TS-089-XL-BLK", sizeLabel: "XL", colorLabel: "Midnight Black", color: "#17191b", image: "/products/quilted-jacket.jpg", quantity: 2, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-102", title: "Insulated Alpine Gloves", brand: "ARC'TERYX", sku: "ARC-IG-032-L-BLK", sizeLabel: "Large", colorLabel: "Black", color: "#17191b", image: "/products/outerwear-rack.jpg", quantity: 3, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-103", title: "All-Weather Technical Pack", brand: "ARC'TERYX", sku: "ARC-BP-550-OLV-3", sizeLabel: "35L", colorLabel: "Forest Green", color: "#365846", image: "/products/packing-kit.svg", quantity: 4, placedQuantity: 4, packageCount: 2 },
  { id: "alloc-104", title: "Summit Series Hardshell Jacket", brand: "THE NORTH FACE", sku: "NF-SS-421-M-BLK", sizeLabel: "Medium", colorLabel: "Black", color: "#17191b", image: "/products/outerwear-rack.jpg", quantity: 5, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-105", title: "Merino Wool Thermal Base Layer", brand: "SMARTWOOL", sku: "SW-MW-104-L-GRY", sizeLabel: "Large", colorLabel: "Heather Grey", color: "#85847d", image: "/products/quilted-jacket.jpg", quantity: 6, placedQuantity: 2, packageCount: 1 },
  { id: "alloc-106", title: "Expedition 800-Fill Down Vest", brand: "PATAGONIA", sku: "PAT-DV-340-M-ORG", sizeLabel: "Medium", colorLabel: "Rust Orange", color: "#b45309", image: "/products/quilted-jacket.jpg", quantity: 7, placedQuantity: 7, packageCount: 3 },
  { id: "alloc-107", title: "Glacier Waterproof Alpine Pants", brand: "ARC'TERYX", sku: "ARC-GW-330-34-BLK", sizeLabel: "34W", colorLabel: "Black", color: "#17191b", image: "/products/outerwear-rack.jpg", quantity: 8, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-108", title: "Trailhead Mid Waterproof Boots", brand: "SALOMON", sku: "SAL-TH-208-10-EAR", sizeLabel: "US 10.5", colorLabel: "Dark Earth", color: "#66513e", image: "/products/outerwear-rack.jpg", quantity: 2, placedQuantity: 2, packageCount: 1 },
  { id: "alloc-109", title: "High-Altitude Climbing Helmet", brand: "BLACK DIAMOND", sku: "BD-HA-110-OS-WHT", sizeLabel: "One Size", colorLabel: "Matte White", color: "#f2f1eb", image: "/products/packing-kit.svg", quantity: 3, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-110", title: "Modular 70L Expedition Duffel", brand: "OSPREY", sku: "OSP-MD-700-70L-GRY", sizeLabel: "70L", colorLabel: "Storm Grey", color: "#64748b", image: "/products/packing-kit.svg", quantity: 4, placedQuantity: 4, packageCount: 1 },
  { id: "alloc-111", title: "Windproof Alpine Running Anorak", brand: "ARC'TERYX", sku: "ARC-WA-071-S-YLW", sizeLabel: "Small", colorLabel: "Solar Yellow", color: "#eab308", image: "/products/field-jacket.svg", quantity: 5, placedQuantity: 1, packageCount: 1 },
  { id: "alloc-112", title: "Thermal Polar Fleece Pullover", brand: "PATAGONIA", sku: "PAT-TP-603-XL-FOR", sizeLabel: "XL", colorLabel: "Deep Forest", color: "#1f5d42", image: "/products/quilted-jacket.jpg", quantity: 6, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-113", title: "Alpine Trekking Poles", brand: "BLACK DIAMOND", sku: "BD-AT-230-PAIR", sizeLabel: "Pair", colorLabel: "Slate", color: "#64748b", image: "/products/packing-kit.svg", quantity: 3, placedQuantity: 3, packageCount: 2 },
  { id: "alloc-114", title: "Summit Insulated Bottle", brand: "HYDRO FLASK", sku: "HF-SI-032-32OZ", sizeLabel: "32 oz", colorLabel: "Cobalt", color: "#2457c5", image: "/products/packing-kit.svg", quantity: 5, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-115", title: "Stormproof Shell Mitts", brand: "OUTDOOR RESEARCH", sku: "OR-SS-150-M-BLK", sizeLabel: "Medium", colorLabel: "Black", color: "#17191b", image: "/products/outerwear-rack.jpg", quantity: 7, placedQuantity: 7, packageCount: 2 },
  { id: "alloc-116", title: "Trail Running Hydration Vest", brand: "SALOMON", sku: "SAL-TR-310-M-RED", sizeLabel: "Medium", colorLabel: "Red Clay", color: "#b44b42", image: "/products/packing-kit.svg", quantity: 8, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-117", title: "Lightweight Hiking Socks", brand: "SMARTWOOL", sku: "SW-LH-044-L-SGE", sizeLabel: "Large", colorLabel: "Sage", color: "#9aa98d", image: "/products/quilted-jacket.jpg", quantity: 2, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-118", title: "Alpine Expedition Tent 2P", brand: "MSR", sku: "MSR-AE-220-2P-RED", sizeLabel: "2 Person", colorLabel: "Red", color: "#c2413a", image: "/products/field-jacket.svg", quantity: 4, placedQuantity: 2, packageCount: 1 },
  { id: "alloc-119", title: "Climbing Harness", brand: "PETZL", sku: "PTZ-CH-180-M-BLU", sizeLabel: "Medium", colorLabel: "Blue", color: "#2563a6", image: "/products/packing-kit.svg", quantity: 3, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-120", title: "Compact First Aid Kit", brand: "ADVENTURE MEDICAL", sku: "AMK-CF-020-STD", sizeLabel: "Standard", colorLabel: "Red", color: "#c2413a", image: "/products/packing-kit.svg", quantity: 6, placedQuantity: 6, packageCount: 3 },
  { id: "alloc-121", title: "Stormline Rain Shell", brand: "MARMOT", sku: "MAR-SR-441-L-BLU", sizeLabel: "Large", colorLabel: "Deep Blue", color: "#245b83", image: "/products/field-jacket.svg", quantity: 4, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-122", title: "Merino Trail Beanie", brand: "ICEBREAKER", sku: "ICE-MB-090-OS-GRY", sizeLabel: "One Size", colorLabel: "Granite", color: "#73777a", image: "/products/quilted-jacket.jpg", quantity: 5, placedQuantity: 2, packageCount: 1 },
  { id: "alloc-123", title: "Carbon Trekking Pole Set", brand: "LEKI", sku: "LEK-CT-260-PAIR-BLK", sizeLabel: "Pair", colorLabel: "Black", color: "#17191b", image: "/products/packing-kit.svg", quantity: 3, placedQuantity: 0, packageCount: 0 },
  { id: "alloc-124", title: "Alpine Insulated Sleeping Pad", brand: "THERM-A-REST", sku: "TAR-AI-720-LNG-ORG", sizeLabel: "Long", colorLabel: "Burnt Orange", color: "#c4622d", image: "/products/field-jacket.svg", quantity: 2, placedQuantity: 1, packageCount: 1 },
];

export const sampleProductAllocationQueue: ProductAllocationQueueItem[] = productAllocationQueueSeeds.map(item => ({
  id: item.id,
  product: {
    productId: Number(item.id.replace("alloc-", "")),
    title: item.title,
    brand: item.brand,
    sku: item.sku,
    sizeLabel: item.sizeLabel,
    colorLabel: item.colorLabel,
    color: item.color,
    images: [{ url: item.image, label: item.title }],
  },
  quantity: item.quantity,
  placedQuantity: item.placedQuantity,
  packageCount: item.packageCount,
}));

export const sampleProductAllocationQueueLabels: ProductAllocationQueueLabels = {
  queueAriaLabel: "Product allocation queue",
  title: "Products",
  searchPlaceholder: "Search by product or SKU",
  searchAriaLabel: "Search by product or SKU",
  loadingAriaLabel: "Loading products",
  loadingText: "Loading products…",
  updatingResults: "Updating results…",
  noServerResults: "No products returned.",
  noSearchMatches: "No products match your search.",
  noProducts: "No products to allocate.",
  placedStatus: "Placed",
  partialStatus: "Partial",
  needsReviewStatus: "Needs review",
  packageSingular: "package",
  packagePlural: "packages",
  singlePackageTemplate: " · {count} {package}",
  multiplePackagesTemplate: " across {count} {package}",
  placementTemplate: "{placed} / {quantity} placed{packageSummary} · {status}",
  resultsTemplate: "{count} results",
  matchingTemplate: "{count} matching of {total} products",
  productsTemplate: "{count} products",
};

