import {
  defaultPackageAccordionLabels,
  type CustomAllocationPackageOption,
  type CustomAllocationPickupLocation,
  type CustomAllocationProduct,
  type CustomShipmentAllocationLabels,
  type PackageAccordionLabels,
} from "@simplishelf/opscards";
import type { CustomShipmentAllocationCardProps, FulfillmentCourier } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleFulfillmentCenterDetailsCardLabels } from "../../FulfillmentCenters/data/fulfillmentcenterdetailscard-data";
import { sampleProductAllocationQueueLabels } from "../../Products/data/productallocationqueue-data";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingTestAddresses } from "../shippingTestAddresses";
import { fetchShipmentRates } from "../../../services/mockShipmentService";

export const sampleAllocationPackageLabels: PackageAccordionLabels = {
  ...defaultPackageAccordionLabels,
};

export const sampleCustomShipmentAllocationLabels: CustomShipmentAllocationLabels = {
  rootAriaLabel: "Custom shipment allocation",
  editorAriaLabel: "Allocation editor",
  draftShipmentsAriaLabel: "Draft shipments",
  courierReviewAriaLabel: "Courier review",
  selectProductPlaceholderTitle: "Select a product",
  selectProductPlaceholderDescription: "Choose a product from the list on the left to review its fulfillment centers and packages.",
  productSelectedStep: "Product selected",
  pickupLocationStep: "Pickup location",
  packageQuantityStep: "Package & quantity",
  editingPlacement: "Editing placement",
  placed: "Placed",
  toPlaceTemplate: "{count} {unit} to place",
  boxesAtLocationTemplate: "Packages & contents at {location} ({packageCount} {package} · {units} {unit})",
  boxesInDraftTemplate: "Packages & contents in draft ({packageCount} {package} · {units} {unit})",
  boxNumberTemplate: "Box {boxNumber}",
  weightUnit: "kg",
  dimensionUnit: "cm",
  skuTemplate: "SKU: {sku}",
  unitSingular: "unit",
  unitPlural: "units",
  packageSingular: "package",
  packagePlural: "packages",
  pickupLocationPlural: "pickup locations",
  shipmentSingular: "shipment",
  shipmentPlural: "shipments",
  distanceUnit: "mi",
  approximateDistancePrefix: "Approx. ",
  pickupSearchTemplate: "Search {count} pickup locations",
  stockPackableTemplate: "{stock} in stock · {packable} packable",
  recommended: "Recommended",
  selectPackage: "Select package",
  noPickupMatches: "No eligible pickup locations match your search.",
  noCompatiblePickup: "No pickup location has both available stock and compatible packaging for this line.",
  rangeSummaryTemplate: "Showing {visible} of {count} {noun}",
  showMoreTemplate: "Show more {noun}",
  clearLine: "Clear line",
  useSuggestedPlacement: "Use suggested placement",
  choosePackageTitle: "Choose a package",
  choosePackageDescription: "Use a compatible open package or choose a new one.",
  changePickup: "Change pickup",
  searchPackages: "Search packages",
  packageChoicesAriaLabel: "Package choices",
  existingBoxTitleTemplate: "Box {boxNumber} · {packageName}",
  newBoxTitleTemplate: "New box{instanceNumber} · {packageName}",
  currentQuantityTemplate: "Currently {count} {unit}",
  partiallyFilledCanFitMore: "Partially filled · Can fit more",
  wontFit: "Won't fit",
  defaultWontFitReason: "Will not fit this product",
  fitReasonTemplates: {
    productWeightExceedsPackage: "Product weight ({productWeight} {weightUnit}) exceeds the package limit ({maxWeight} {weightUnit}).",
    packageWeightLimitReached: "Package weight ({currentWeight} {weightUnit}) would exceed the limit ({maxWeight} {weightUnit}).",
    packageAtMaximumCapacity: "This package is at its maximum of {maxUnits} units.",
    dimensionsExceedPackage: "Product dimensions ({productLength} × {productBreadth} × {productHeight} {dimensionUnit}) exceed package dimensions ({packageLength} × {packageBreadth} × {packageHeight} {dimensionUnit}).",
    packageCapacityReached: "This package has reached its capacity.",
    noRemainingSpaceInBox: "There is no remaining space in this box.",
    geometryPreventsFit: "The product cannot fit in this package orientation.",
    packageOutOfStockAtLocation: "No more of this package is available at this pickup location.",
  },
  placementErrorMessages: {
    quantityMustBeWholePositive: "Enter a whole quantity greater than zero.",
    productOrPickupUnavailable: "The selected product or pickup location is no longer available.",
    quantityExceedsRemaining: "The quantity exceeds the units remaining to place.",
    pickupLocationInsufficientStock: "The pickup location does not have enough product stock.",
    packageUnavailableAtLocation: "The selected package is unavailable at this pickup location.",
    packageOutOfStockAtLocation: "No more of the selected package is available at this pickup location.",
    quantityDoesNotFitPackage: "The selected quantity does not fit in this package.",
  },
  additionalUnitsTemplate: "Can fit up to {count} more {unit}",
  noAdditionalRoom: "No additional room",
  fitsUpToTemplate: "Fits up to {count} {unit}",
  fitNeedsConfirmation: "Fit needs confirmation",
  addAnotherBoxAriaTemplate: "Add another {packageName} box",
  addAnotherBoxAction: "Add another box of this type",
  removeBoxAriaTemplate: "Remove {title}",
  removeBoxAction: "Remove this box",
  quantityAriaTemplate: "Quantity for {title}",
  quantityPlaceholder: "0",
  quantityUnit: "units",
  noEligiblePackages: "No eligible packages match.",
  placeAndNext: "Place & next",
  placeOnly: "Place",
  allUnitsAllocatedTemplate: "All {count} {unit} allocated across selected packages",
  unitsRemainingTemplate: "{unit} remaining to place ({allocated} of {total} allocated)",
  overallocatedTemplate: "Overallocated by {count} {unit}. Total cannot exceed {total} units.",
  shipmentsTitle: "Shipments by pickup location",
  shipmentsDescription: "Review the packed draft. Unplaced units are excluded from quotes.",
  shipmentSearch: "Find a shipment or pickup location",
  shipmentSummaryTemplate: "{lines} lines · {units} {unit} · {packages} {package} · {weight} {weightUnit}",
  hideDetails: "Hide details",
  details: "Details",
  shipmentPackageSummaryTemplate: "{packages} {package} · {units} {unit}",
  shipmentBoxSummaryTemplate: "{count} {unit} · {weight} {weightUnit}{fitSuffix}",
  productInBoxTemplate: "{product}{variantSuffix} · {count}",
  removeShipment: "Remove shipment",
  noShipmentMatches: "No shipments match your search.",
  noShipmentsYet: "No packed shipments yet. Select a product to get started.",
  reviewCourierRates: "Review courier rates",
  quotedShipmentsTemplate: "{quoted} of {total} shipments quoted{suffix}",
  gettingRatesSuffix: "Getting rates…",
  retryRequiredTemplate: "{count} need a retry",
  lowestRateSelected: "Lowest valid rate selected",
  backToAllocation: "Back to allocation",
  retryFailedQuotes: "Retry failed quotes",
  productSingular: "product",
  productPlural: "products",
  packageShipmentSummaryTemplate: "{products} {product} ({units} {unit}) placed across {packages} {package} in {shipments} {shipment}",
  linesNeedReviewTemplate: "{count} lines still need review.",
  allLinesPlaced: "All order lines are placed.",
  undoAll: "Undo all",
  placeAllSuggested: "Auto-place all",
  viewShipments: "Review shipments",
  placedUnitsMessageTemplate: "{quantity} {unit} placed{locationSuffix}.{remainingSuffix}",
  suggestedPlacementMessageTemplate: "Placed {quantity} {unit} of {product} across {packageCount} {package}.",
  returnedLineMessageTemplate: "{product} returned to the unplaced queue.",
  previousDraftRestored: "Previous draft restored.",
  removedShipmentMessageTemplate: "Shipment at {location} removed. Its units are back in the queue.",
};

export const sample500PickupLocations: CustomAllocationPickupLocation[] = Array.from({ length: 500 }, (_, index) => {
  const address = shippingTestAddresses[index % shippingTestAddresses.length];
  const locationId = 701 + index;
  const isOutOfStock = index > 0 && index % 6 === 0;
  const stock = isOutOfStock ? 0 : 20 + ((index * 7) % 55);
  return {
    pickupLocationId: locationId,
    addressNickName: `${address.city} Fulfillment Hub #${index + 1}`,
    availableStock: stock,
    address: {
      streetAddress: address.streetAddress,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    },
  };
});

export const sampleCustomPackageOptions: CustomAllocationPackageOption[] = [
  {
    packageInfo: {
      packageId: 34,
      packageName: "Insulated shipping carton",
      packageType: "Fragile",
      pricePerUnit: 9.25,
      length: 72,
      breadth: 48,
      height: 40,
      maxWeight: 35,
      images: [
        { url: "/products/packing-kit.svg", label: "Insulated shipping carton - Exterior & seal" },
        { url: "/products/quilted-jacket.jpg", label: "Insulated shipping carton - Foam insulation layer" },
      ],
    },
    tareWeightKgs: 0.45,
    availableQuantity: 10,
  },
  {
    packageInfo: {
      packageId: 35,
      packageName: "Reinforced apparel carton",
      packageType: "Double-wall carton",
      pricePerUnit: 6.5,
      length: 50,
      breadth: 40,
      height: 32,
      maxWeight: 20,
      images: [
        { url: "/products/packing-kit.svg", label: "Reinforced apparel carton - Double-wall kraft finish" },
        { url: "/products/field-jacket.svg", label: "Reinforced apparel carton - Fluting structure" },
      ],
    },
    tareWeightKgs: 0.32,
    availableQuantity: 20,
  },
  {
    packageInfo: {
      packageId: 36,
      packageName: "Thermal accessory mailer",
      packageType: "Padded mailer",
      pricePerUnit: 2.75,
      length: 38,
      breadth: 28,
      height: 8,
      maxWeight: 5,
      images: [
        { url: "/products/packing-kit.svg", label: "Thermal accessory mailer - Moisture barrier" },
        { url: "/products/quilted-jacket.jpg", label: "Thermal accessory mailer - Bubble cushion lining" },
      ],
    },
    tareWeightKgs: 0.12,
    availableQuantity: 40,
  },
];

const parkaImages = [
  { url: "/products/quilted-jacket.jpg", label: "Parka front view" },
  { url: "/products/outerwear-rack.jpg", label: "Parka color range" },
];

const alpineGloveImages = [
  { url: "/products/alpine-gloves.svg", label: "Insulated alpine gloves" },
];

const technicalPackImages = [
  { url: "/products/technical-pack.svg", label: "All-weather technical pack" },
];

export const sampleCustomAllocationProducts: CustomAllocationProduct[] = [
  {
    product: {
      productId: 101,
      title: "Thermal Shell Heavyweight Parka",
      brand: "Arc'teryx",
      category: "Outerwear",
      mainImageUrl: parkaImages[0].url,
      sku: "ARC-TS-089",
      images: parkaImages,
    },
    productVariantId: 202,
    variant: { productVariantId: 202, sizeLabel: "XL / Midnight Black", sku: "ARC-TS-089-XL-BLK", price: 289.0 },
    allocatedQuantity: 14,
    unitWeightKgs: 0.62,
    lengthCm: 44,
    breadthCm: 34,
    heightCm: 12,
    availableStock: 140,
  },
  {
    product: {
      productId: 102,
      title: "Insulated alpine gloves",
      brand: "Arc'teryx",
      category: "Accessories",
      mainImageUrl: alpineGloveImages[0].url,
      sku: "ARC-IG-032",
      images: alpineGloveImages,
    },
    productVariantId: 203,
    variant: { productVariantId: 203, sizeLabel: "Large / Black", sku: "ARC-IG-032-L-BLK", price: 95.0 },
    allocatedQuantity: 10,
    unitWeightKgs: 0.18,
    lengthCm: 24,
    breadthCm: 14,
    heightCm: 5,
    availableStock: 95,
  },
  {
    product: {
      productId: 103,
      title: "All-Weather Technical Pack",
      brand: "Arc'teryx",
      category: "Equipment",
      mainImageUrl: technicalPackImages[0].url,
      sku: "ARC-BP-550",
      images: technicalPackImages,
    },
    productVariantId: 204,
    variant: { productVariantId: 204, sizeLabel: "35L / Forest Green", sku: "ARC-BP-550-OLV", price: 185.0 },
    allocatedQuantity: 8,
    unitWeightKgs: 1.15,
    lengthCm: 48,
    breadthCm: 30,
    heightCm: 20,
    availableStock: 60,
  },
];

export const allocationPreviewLocations: CustomAllocationPickupLocation[] = Array.from({ length: 100 }, (_, index) => {
  const address = shippingTestAddresses[index % shippingTestAddresses.length];
  return {
    pickupLocationId: index + 701,
    addressNickName: `${address.city} Receiving Center ${index + 1}`,
    address: {
      streetAddress: address.streetAddress,
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      nameOnAddress: "Receiving desk",
      phoneOnAddress: "+1 312 555 0140",
      emailOnAddress: `receiving+${address.postalCode}@example.com`,
    },
  };
});

export const allocationPreviewProducts: CustomAllocationProduct[] = Array.from({ length: 20 }, (_, index) => {
  const base = sampleCustomAllocationProducts[index % sampleCustomAllocationProducts.length];
  const sku = `${base.variant?.sku ?? base.product.sku ?? "SKU"}-${index + 1}`;
  const [size, color] = base.variant?.sizeLabel?.split(" / ") ?? [];
  const id = 10000 + index;
  const quantity = 2 + (index % 7);
  const primary = 703 + (index % 5);
  const secondary = 703 + ((index + 1) % 5);
  const tertiary = 703 + ((index + 2) % 5);
  // These lines intentionally need stock from two centers to fulfill the order.
  const needsMultipleCenters = index % 5 === 0;
  return {
    ...base,
    lineId: `line-${index + 1}`,
    lengthCm: base.lengthCm ?? 16 + (index % 8),
    breadthCm: base.breadthCm ?? 12 + (index % 4),
    heightCm: base.heightCm ?? 4 + (index % 3),
    allocatedQuantity: quantity,
    productVariantId: id,
    product: { ...base.product, productId: id, sku },
    variant: { ...base.variant, productVariantId: id, sku, sizeLabel: size, colorLabel: color ?? "Black", color: "#36423b" },
    pickupLocationQuantities: index === 0
      ? { 701: quantity, 702: quantity }
      : needsMultipleCenters
      ? {
          [primary]: Math.ceil(quantity / 2),
          [secondary]: Math.floor(quantity / 2),
        }
      : {
          [primary]: quantity + 25,
          [secondary]: quantity + 20,
          [tertiary]: quantity + 15,
        },
  };
});

export const allocationPreviewPackages: CustomAllocationPackageOption[] = [
  ...sampleCustomPackageOptions.map((option) => ({
    ...option,
    availableQuantity: 500,
    maxUnitsPerBox: option.packageInfo.packageId === 36 ? 8 : 24,
  })),
  ...allocationPreviewLocations.slice(0, 20).flatMap((location) =>
    sampleCustomPackageOptions.map((option) => ({
      ...option,
      pickupLocationId: location.pickupLocationId,
      availableQuantity: location.pickupLocationId === 701
        ? option.packageInfo.packageId === 35 ? 1 : 0
        : location.pickupLocationId === 702
          ? option.packageInfo.packageId === 34 ? 1 : 0
          : 200,
      maxUnitsPerBox: (location.pickupLocationId === 701 && option.packageInfo.packageId === 35) ||
        (location.pickupLocationId === 702 && option.packageInfo.packageId === 34)
        ? 1
        : option.packageInfo.packageId === 36 ? 8 : 24,
    })),
  ),
];

export const allocationDeliveryAddress = {
  streetAddress: shippingTestAddresses[3].streetAddress,
  city: shippingTestAddresses[3].city,
  state: shippingTestAddresses[3].state,
  postalCode: shippingTestAddresses[3].postalCode,
  country: shippingTestAddresses[3].country,
};

export const customShipmentAllocationCardProps: CustomShipmentAllocationCardProps<FulfillmentCourier> = {
  shipmentId: "SO-701",
  pickupLocations: allocationPreviewLocations,
  products: allocationPreviewProducts,
  packageOptions: allocationPreviewPackages,
  labels: sampleCustomShipmentAllocationLabels,
  productQueueLabels: sampleProductAllocationQueueLabels,
  imageGalleryLabels: sampleProductImageGalleryLabels,
  packageAllocationLabels: sampleAllocationPackageLabels,
  fulfillmentCenterLabels: sampleFulfillmentCenterDetailsCardLabels,
  fulfillmentShipmentLabels: sampleFulfillmentShipmentLabels,
  deliveryAddress: allocationDeliveryAddress,
  currency: "USD",
  initialSelectedProductId: 10000,
  autoSuggest: false,
  onGetCarriers: async (request) => {
    logToShowcaseConsole(`[CustomShipmentAllocationCard] getCarriers: shipmentId=${String(request.shipmentId)}, weight=${request.totalWeightKgs}kg`);
    const rates = await fetchShipmentRates(request);
    logToShowcaseConsole(`[CustomShipmentAllocationCard] shippoRates: shipmentId=${String(request.shipmentId)}, count=${rates.length}`);
    return rates;
  },
  onAllocationChange: (shipments) =>
    logToShowcaseConsole(`[CustomShipmentAllocationCard] allocationChange: ${shipments.length} draft shipment(s)`),
  onSelectCourier: (courier, request) =>
    logToShowcaseConsole(`[CustomShipmentAllocationCard] selectCourier: ${courier.courierName} for shipment ${String(request.shipmentId)}`),
};
