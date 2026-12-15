import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import AddOutlined from "@mui/icons-material/AddOutlined";
import ArrowForwardOutlined from "@mui/icons-material/ArrowForwardOutlined";
import AutoModeOutlined from "@mui/icons-material/AutoModeOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import { SearchInput, TextFieldInput } from "../Primitives/inputs";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import type { ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import {
  ProductAllocationQueue,
  type ProductAllocationQueueItem,
  type ProductAllocationQueueLabels,
} from "../Products/ProductAllocationQueue";
import { PackageAccordionList, type PackageAccordionLabels } from "../Packaging/PackageAccordionList";
import { FulfillmentShipmentCard } from "./FulfillmentShipmentCard";
import type { FulfillmentShipmentCardLabels } from "./FulfillmentShipmentCard";
import type { ShippingCarrierConfiguration } from "./ShippingCarrierSetup";
import { FulfillmentCenterDetailsCard, getFulfillmentCenterLabel } from "../FulfillmentCenters/FulfillmentCenterDetailsCard";
import type { FulfillmentCenterDetailsCardLabels } from "../FulfillmentCenters/FulfillmentCenterDetailsCard";
import type { FulfillmentCourier, FulfillmentShipment } from "./utils/FulfillmentTypes";
import { calculateInventoryAllocation, type AddressPoint } from "./utils/shippingHelper";
import {
  commitBoxes, createAllocationModel, createSuggestedAllocation, emptyAllocationDraft,
  createAllocationEditBaseline, getAllocationProgress, getAllocationShipments,
  getLocationChoices, getPackageChoices, placeAllocation, previewPacking,
  removeLineAllocation, removeLocationAllocation,
  type AllocationDraft, type AllocationLine, type AllocationPlacementErrorCode, type PackageFitReason,
} from "./utils/allocationEngine";
import { useAllocationQuotes, type AllocationQuoteRequest } from "./utils/useAllocationQuotes";
import styles from "../../styles/orders.module.scss";

export type CustomAllocationPickupLocation = NonNullable<FulfillmentShipment["pickupLocation"]> & {
  locationName?: string;
  name?: string;
  availableStock?: number;
  address?: NonNullable<NonNullable<FulfillmentShipment["pickupLocation"]>["address"]> & AddressPoint;
};

export type CustomAllocationProduct = Omit<FulfillmentShipment["products"][number], "product"> & {
  product: FulfillmentShipment["products"][number]["product"] & {
    sku?: string;
    brand?: string;
    category?: string;
    categories?: string[];
    images?: Array<{ url: string; label?: string; tag?: string }>;
    price?: number;
  };
  /** Stable line identifier. Supply for repeated lines for the same product variant. */
  lineId?: string | number;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
  packageWeightKgs?: number;
  packageLength?: number;
  packageBreadth?: number;
  packageHeight?: number;
  allowRotation?: boolean;
  /** Item weight before packaging, used to calculate the shipment quote weight. */
  unitWeightKgs: number;
  availableStock?: number;
  pickupLocationQuantities?: Record<number, number>;
};

export interface CustomAllocationPackageOption {
  packageInfo: FulfillmentShipment["packagesUsed"][number]["packageInfo"] & {
    images?: ReadonlyArray<{ url: string; label?: string }>;
  };
  /** Empty package weight, added once for each selected package. */
  tareWeightKgs: number;
  /** Restricts this package to a pickup location when inventory varies by origin. */
  pickupLocationId?: number;
  availableQuantity?: number;
  maxUnitsPerBox?: number;
}

export interface CustomShipmentAllocationRequest {
  shipmentId: string | number;
  pickupLocation: CustomAllocationPickupLocation;
  destination?: AddressPoint | string;
  products: CustomAllocationProduct[];
  packages: Array<{
    packageOption: CustomAllocationPackageOption;
    quantityUsed: number;
    unitsPerBox?: number;
    totalPackedUnits?: number;
    boxId?: string;
    totalWeightKgs?: number;
    fitVerified?: boolean;
    contents?: Array<{ lineId: string; productId: number; productVariantId?: number; quantity: number }>;
  }>;
  totalQuantity: number;
  totalWeightKgs: number;
}

/** Required caller-owned copy for every control, status, and message in the allocator. */
export interface CustomShipmentAllocationLabels {
  rootAriaLabel: string;
  editorAriaLabel: string;
  draftShipmentsAriaLabel: string;
  courierReviewAriaLabel: string;
  productSelectedStep: string;
  pickupLocationStep: string;
  packageQuantityStep: string;
  editingPlacement: string;
  placed: string;
  toPlaceTemplate: string;
  boxesAtLocationTemplate: string;
  boxesInDraftTemplate: string;
  boxNumberTemplate: string;
  weightUnit: string;
  dimensionUnit: string;
  skuTemplate: string;
  productSingular?: string;
  productPlural?: string;
  selectProductPlaceholderTitle: string;
  selectProductPlaceholderDescription: string;
  unitSingular: string;
  unitPlural: string;
  packageSingular: string;
  packagePlural: string;
  pickupLocationPlural: string;
  shipmentSingular: string;
  shipmentPlural: string;
  pickupSearchTemplate: string;
  approximateDistancePrefix: string;
  distanceUnit: string;
  stockPackableTemplate: string;
  recommended: string;
  selectPackage: string;
  noPickupMatches: string;
  noCompatiblePickup: string;
  rangeSummaryTemplate: string;
  showMoreTemplate: string;
  clearLine: string;
  useSuggestedPlacement: string;
  choosePackageTitle: string;
  choosePackageDescription: string;
  changePickup: string;
  searchPackages: string;
  packageChoicesAriaLabel: string;
  existingBoxTitleTemplate: string;
  newBoxTitleTemplate: string;
  currentQuantityTemplate: string;
  partiallyFilledCanFitMore: string;
  wontFit: string;
  defaultWontFitReason: string;
  additionalUnitsTemplate: string;
  noAdditionalRoom: string;
  fitsUpToTemplate: string;
  fitNeedsConfirmation: string;
  fitReasonTemplates: Record<PackageFitReason["code"], string>;
  placementErrorMessages: Record<AllocationPlacementErrorCode, string>;
  addAnotherBoxAriaTemplate: string;
  addAnotherBoxAction: string;
  removeBoxAriaTemplate: string;
  removeBoxAction: string;
  quantityAriaTemplate: string;
  quantityPlaceholder: string;
  quantityUnit: string;
  noEligiblePackages: string;
  placeAndNext: string;
  placeOnly?: string;
  allUnitsAllocatedTemplate: string;
  unitsRemainingTemplate: string;
  overallocatedTemplate: string;
  shipmentsTitle: string;
  shipmentsDescription: string;
  shipmentSearch: string;
  shipmentSummaryTemplate: string;
  hideDetails: string;
  details: string;
  shipmentPackageSummaryTemplate: string;
  productInBoxTemplate: string;
  shipmentBoxSummaryTemplate: string;
  removeShipment: string;
  noShipmentMatches: string;
  noShipmentsYet: string;
  reviewCourierRates: string;
  quotedShipmentsTemplate: string;
  gettingRatesSuffix: string;
  retryRequiredTemplate: string;
  lowestRateSelected: string;
  backToAllocation: string;
  retryFailedQuotes: string;
  packageShipmentSummaryTemplate: string;
  linesNeedReviewTemplate: string;
  allLinesPlaced: string;
  undoAll: string;
  placeAllSuggested?: string;
  viewShipments: string;
  /** @deprecated The shipment review action now uses `viewShipments`. */
  getCourierRatesForAll?: string;
  placedUnitsMessageTemplate: string;
  suggestedPlacementMessageTemplate: string;
  returnedLineMessageTemplate: string;
  previousDraftRestored: string;
  removedShipmentMessageTemplate: string;
}

export interface CustomShipmentAllocationCardProps<C extends FulfillmentCourier = FulfillmentCourier> {
  shipmentId?: string | number;
  pickupLocations: CustomAllocationPickupLocation[];
  products: CustomAllocationProduct[];
  packageOptions: CustomAllocationPackageOption[];
  /** Required visible and accessible copy for the allocator's own interface. */
  labels: CustomShipmentAllocationLabels;
  /** Required display copy for the product search and placement queue. */
  productQueueLabels: ProductAllocationQueueLabels;
  /** Required fallback, image, dialog, and accessible copy shared by product thumbnails. */
  imageGalleryLabels: ProductImageGalleryLabels;
  /** Display labels used by the package contents list inside the allocation editor. */
  packageAllocationLabels?: Partial<PackageAccordionLabels>;
  /** Display copy and formatting defaults used by each pickup location card. */
  fulfillmentCenterLabels: FulfillmentCenterDetailsCardLabels;
  /** Display copy for the shipment and courier review shown after quoting rates. */
  fulfillmentShipmentLabels: FulfillmentShipmentCardLabels;
  currency: string;
  couriers?: Record<number, C[]> | C[];
  initialCouriers?: Record<number, C[]> | C[];
  /** @deprecated Use the per-line pickupLocationQuantities stock map. */
  initialLocationQuantities?: Record<number, number>;
  onGetCarriers?: (
    request: CustomShipmentAllocationRequest,
    configuration?: ShippingCarrierConfiguration,
  ) => Promise<readonly C[]>;
  /** Current Shippo token value; kept controlled by the host application. */
  carrierConfiguration?: ShippingCarrierConfiguration;
  /** Refreshes courier rates automatically while the review view is open and shipment data or configuration changes. */
  autoFetchCarriers?: boolean;
  onSelectCourier?: (courier: C, request: CustomShipmentAllocationRequest) => void;
  /** Optional callback fired when a shipment origin is removed */
  onRemoveShipment?: (locationId: number) => void;
  initialPickupLocationId?: number;
  initialSelectedLocationIds?: number[];
  initialSelectedProductId?: number;
  /** Structured delivery details or a display address with a ZIP. Coordinates give the best ranking. */
  deliveryAddress?: AddressPoint | string;
  /** Set false to start with an empty draft and allocate lines individually. */
  autoSuggest?: boolean;
  /** Fires when the packed draft changes, including after undo. */
  onAllocationChange?: (shipments: readonly CustomShipmentAllocationRequest[]) => void;
}

export interface SmartAllocationPlan {
  locationProductMap: Record<number, number[]>;
  locationProductQuantities: Record<number, Record<number, number>>;
  selectedLocationIds: number[];
  totalAllocatedUnits: number;
  totalProductsCount: number;
}

/**
 * Intelligent Multi-Hub Optimization Algorithm:
 * Scans purchase order line items across all available pickup locations.
 * Consolidates products into minimal origin hubs based on stock availability,
 * prioritizing hubs with high multi-item inventory coverage to eliminate redundant shipments.
 */
export function computeSmartAllocation(
  products: CustomAllocationProduct[],
  pickupLocations: CustomAllocationPickupLocation[],
  preferredLocationIds?: number[],
  deliveryAddress?: AddressPoint,
): SmartAllocationPlan {
  return calculateInventoryAllocation({ products, pickupLocations, preferredLocationIds, deliveryAddress });
}

const PAGE_SIZE = 12;

function destinationPoint(value?: AddressPoint | string): AddressPoint {
  if (!value) return {};
  if (typeof value !== "string") return value;
  const match = /\b([A-Z]{2})\s+(\d{5})(?:-\d{4})?\b/i.exec(value);
  return { streetAddress: value, state: match?.[1]?.toUpperCase(), postalCode: match?.[2] ?? /\b\d{5}\b/.exec(value)?.[0] };
}

function productIdentity(line: AllocationLine) {
  const { product, variant } = line.product;
  const variantImages = Object.entries(variant?.images ?? {}).map(([label, url]) => ({ url, label }));
  const [size, color] = variant?.sizeLabel?.split(/\s+\/\s+/, 2) ?? [];
  return {
    productId: product.productId, title: product.title, brand: product.brand,
    sku: variant?.sku ?? product.sku, sizeLabel: size, colorLabel: variant?.colorLabel ?? color,
    color: variant?.color,
    images: variantImages.length ? variantImages : product.images?.length ? product.images
      : product.mainImageUrl ? [{ url: product.mainImageUrl }] : [],
  };
}

function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

function formatFitReason(reason: PackageFitReason | undefined, labels: CustomShipmentAllocationLabels): string {
  if (!reason) return labels.defaultWontFitReason;
  const { code, ...values } = reason;
  return interpolate(labels.fitReasonTemplates[code], {
    ...values,
    weightUnit: labels.weightUnit,
    dimensionUnit: labels.dimensionUnit,
  });
}

function SearchField({ id, label, value, onChange, onEnter }: {
  id: string; label: string; value: string; onChange: (value: string) => void;
  onEnter?: () => void;
}) {
  return <SearchInput
    value={value}
    onChange={onChange}
    onEnter={onEnter}
    minCharacters={0}
    placeholder={label}
    inputAriaLabel={label}
    testId={id}
    className={styles.searchField}
  />;
}

function Badge({ children, tone }: { children: ReactNode; tone?: "green" | "amber" }) {
  return <span className={styles.badge} data-tone={tone}>{children}</span>;
}

function MoreRows({ count, limit, increase, noun, summaryTemplate, buttonTemplate }: {
  count: number;
  limit: number;
  increase: () => void;
  noun: string;
  summaryTemplate: string;
  buttonTemplate: string;
}) {
  if (!count) return null;
  return <div className={styles.more}><small>{interpolate(summaryTemplate, { visible: Math.min(limit, count), count: count.toLocaleString(), noun })}</small>
    {count > limit && <button type="button" className={styles.secondary} onClick={increase}>
      {interpolate(buttonTemplate, { noun })}
    </button>}
  </div>;
}

type Shipment = ReturnType<typeof getAllocationShipments>[number];
type PackageChoice = ReturnType<typeof getPackageChoices>[number];

function packageChoiceId(choice: PackageChoice): string {
  return "boxId" in choice.target
    ? choice.target.boxId
    : choice.target.instanceId ?? choice.target.packageKey;
}

function makeQuote(shipment: Shipment, shipmentId: string | number | undefined, destination?: AddressPoint | string): AllocationQuoteRequest {
  const { location, products, boxes, totalQuantity, totalWeightKgs } = shipment;
  const productById = new Map(products.map(product => [String(product.lineId), product]));
  const request: CustomShipmentAllocationRequest = {
    shipmentId: `${shipmentId ?? location.pickupLocationId}-${location.pickupLocationId}`, pickupLocation: location, destination,
    products, totalQuantity, totalWeightKgs,
    packages: boxes.map(box => ({
      packageOption: box.option, quantityUsed: 1, unitsPerBox: box.quantity, totalPackedUnits: box.quantity,
      boxId: box.id, totalWeightKgs: box.totalWeightKgs, fitVerified: box.fitVerified,
      contents: Object.entries(box.items).map(([lineId, quantity]) => {
        const item = productById.get(lineId);
        return { lineId, quantity, productId: item!.product.productId, productVariantId: item?.productVariantId ?? item?.variant?.productVariantId };
      }),
    })),
  };
  const signature = JSON.stringify([destination, location, totalWeightKgs, request.packages, products.map(product => [
    product.lineId, product.product.productId, product.productVariantId ?? product.variant?.productVariantId,
    product.allocatedQuantity, product.unitWeightKgs,
  ])]);
  return { locationId: location.pickupLocationId, signature, request };
}

export function CustomShipmentAllocationCard<C extends FulfillmentCourier = FulfillmentCourier>(
  props: CustomShipmentAllocationCardProps<C>,
): JSX.Element {
  const { shipmentId, pickupLocations, products, packageOptions, deliveryAddress,
    initialPickupLocationId, initialSelectedLocationIds, autoSuggest = false } = props;
  const key = useMemo(() => JSON.stringify([
    shipmentId, pickupLocations, products, packageOptions, deliveryAddress,
    initialPickupLocationId, initialSelectedLocationIds, autoSuggest,
  ]), [shipmentId, pickupLocations, products, packageOptions, deliveryAddress,
    initialPickupLocationId, initialSelectedLocationIds, autoSuggest]);
  const [revision, setRevision] = useState({ key, number: 0 });
  if (key !== revision.key) setRevision({ key, number: revision.number + 1 });
  return <AllocationWorkspace key={revision.number} {...props} />;
}

function AllocationWorkspace<C extends FulfillmentCourier>({
  shipmentId, pickupLocations, products, packageOptions, labels, productQueueLabels, imageGalleryLabels, packageAllocationLabels, fulfillmentCenterLabels, fulfillmentShipmentLabels, currency,
  couriers, initialCouriers, onGetCarriers, onSelectCourier, onRemoveShipment,
  carrierConfiguration,
  autoFetchCarriers = true,
  initialPickupLocationId, initialSelectedLocationIds, initialSelectedProductId,
  deliveryAddress, autoSuggest = false, onAllocationChange,
}: CustomShipmentAllocationCardProps<C>): JSX.Element {
  const pickupName = (location: CustomAllocationPickupLocation) => getFulfillmentCenterLabel(location, fulfillmentCenterLabels);
  const editorRef = useRef<HTMLElement>(null);
  const queueRef = useRef<HTMLElement>(null);
  const quoteRef = useRef<HTMLElement>(null);
  const [model] = useState(() => createAllocationModel({
    products, pickupLocations, packageOptions, deliveryAddress: destinationPoint(deliveryAddress),
    preferredLocationIds: [...new Set([
      ...(initialPickupLocationId == null ? [] : [initialPickupLocationId]),
      ...(initialSelectedLocationIds ?? []),
    ])],
  }));
  const [quoteDestination] = useState(deliveryAddress);
  const [draft, setDraft] = useState(() => autoSuggest ? createSuggestedAllocation(model) : emptyAllocationDraft());
  const [accepted, setAccepted] = useState<ReadonlySet<string>>(() => new Set());
  const [lastLocation, setLastLocation] = useState<number | undefined>();
  const [undo, setUndo] = useState<{ draft: AllocationDraft; accepted: ReadonlySet<string>; lastLocation?: number; lineId?: string }>();
  const initialSelectedLineId = initialSelectedProductId == null
    ? undefined
    : model.lines.find(line => line.product.product.productId === initialSelectedProductId)?.id;
  const [activeLineId, setActiveLineId] = useState<string | undefined>(initialSelectedLineId);
  const [view, setView] = useState<"draft" | "edit" | "rates">(initialSelectedLineId ? "edit" : "draft");
  const [step, setStep] = useState<"pickup" | "package">("pickup");
  const [locationId, setLocationId] = useState<number>();
  const [selectedPickupLocationId, setSelectedPickupLocationId] = useState<number | undefined>();
  const [packageQuantities, setPackageQuantities] = useState<Record<string, string>>({});
  const [additionalPackageInstances, setAdditionalPackageInstances] = useState<Array<{ id: string; packageKey: string }>>([]);
  const packageInstanceSequence = useRef(0);
  const [message, setMessage] = useState("");
  const [error, setError] = useState<AllocationPlacementErrorCode | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [locationLimit, setLocationLimit] = useState(PAGE_SIZE);
  const [packageSearch, setPackageSearch] = useState("");
  const [packageLimit, setPackageLimit] = useState(PAGE_SIZE);
  const [shipmentSearch, setShipmentSearch] = useState("");
  const [shipmentLimit, setShipmentLimit] = useState(PAGE_SIZE);
  const [detailsId, setDetailsId] = useState<number>();
  const pendingFocus = useRef<"pickup" | "package" | "queue" | "rates" | undefined>();
  const initialProductRef = useRef(initialSelectedProductId);

  const progress = useMemo(() => {
    const counts = new Map<string, number>();
    for (const box of draft.boxes) {
      for (const [id, count] of Object.entries(box.items)) counts.set(id, (counts.get(id) ?? 0) + count);
    }
    return counts;
  }, [draft]);
  const allocatedPackageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const box of draft.boxes) {
      for (const [lineId, quantity] of Object.entries(box.items)) {
        if (quantity > 0) counts.set(lineId, (counts.get(lineId) ?? 0) + 1);
      }
    }
    return counts;
  }, [draft.boxes]);
  const productQueueItems = useMemo<ProductAllocationQueueItem[]>(() => model.lines.map(line => ({
    id: line.id,
    product: productIdentity(line),
    quantity: line.quantity,
    placedQuantity: progress.get(line.id) ?? 0,
    packageCount: allocatedPackageCounts.get(line.id) ?? 0,
  })), [model.lines, progress, allocatedPackageCounts]);
  const openLines = model.lines.filter(line => (progress.get(line.id) ?? 0) < line.quantity);
  const activeLine = model.lines.find(line => line.id === activeLineId);
  const activeLineProgress = activeLineId ? getAllocationProgress(model, draft, activeLineId) : undefined;
  const editingPlacement = Boolean(activeLineProgress && activeLineProgress.requested > 0 &&
    activeLineProgress.placed >= activeLineProgress.requested);
  const baseline = useMemo(() =>
    activeLineId && editingPlacement ? createAllocationEditBaseline(model, draft, activeLineId) : draft,
  [model, activeLineId, editingPlacement, draft]);
  const lineProgress = activeLine ? getAllocationProgress(model, baseline, activeLine.id) : undefined;
  const lineLocation = lastLocation ?? (initialPickupLocationId !== undefined ? initialPickupLocationId : initialSelectedLocationIds?.[0]);

  const locationChoices = useMemo(() => activeLineId && view === "edit" && step === "pickup"
    ? getLocationChoices(model, baseline, activeLineId, lineLocation, locationSearch) : [],
  [model, baseline, activeLineId, lineLocation, locationSearch, view, step]);
  const recommendation = locationChoices.find(choice => choice.recommended) ?? locationChoices[0];
  const activePickupLocationId = useMemo(() => {
    if (locationChoices.length > 0) {
      if (selectedPickupLocationId != null && locationChoices.some(c => c.location.pickupLocationId === selectedPickupLocationId)) {
        return selectedPickupLocationId;
      }
      return recommendation?.location.pickupLocationId ?? locationChoices[0]?.location.pickupLocationId;
    }
    // When all units of the active line are placed, locationChoices is empty ([]).
    // In that case, use selectedPickupLocationId or the location where this product was placed in draft.boxes.
    if (selectedPickupLocationId != null) return selectedPickupLocationId;
    if (activeLine) {
      const placedBox = draft.boxes.find(b => (b.items[activeLine.id] ?? 0) > 0);
      if (placedBox) return placedBox.locationId;
    }
    return undefined;
  }, [selectedPickupLocationId, locationChoices, recommendation, activeLine, draft.boxes]);
  const packageChoices = useMemo(() => {
    if (!activeLineId || locationId === undefined || view !== "edit" || step !== "package") return [];
    const baseChoices = getPackageChoices(model, baseline, activeLineId, locationId);
    const instanceNumbers = new Map<string, number>();
    const extraChoicesById = new Map<string, PackageChoice>();

    for (const instance of additionalPackageInstances) {
      const baseChoice = baseChoices.find(choice => !choice.box &&
        "packageKey" in choice.target && choice.target.packageKey === instance.packageKey);
      if (!baseChoice || !("packageKey" in baseChoice.target)) continue;
      const instanceNumber = (instanceNumbers.get(instance.packageKey) ?? 1) + 1;
      instanceNumbers.set(instance.packageKey, instanceNumber);
      extraChoicesById.set(instance.id, {
        ...baseChoice,
        target: { packageKey: instance.packageKey, instanceId: instance.id, instanceNumber },
        recommended: false,
      });
    }

    return baseChoices.flatMap(choice => {
      if (choice.box || !("packageKey" in choice.target)) return [choice];
      const packageKey = choice.target.packageKey;
      const extras = additionalPackageInstances
        .filter(instance => instance.packageKey === packageKey)
        .map(instance => extraChoicesById.get(instance.id))
        .filter((extra): extra is PackageChoice => Boolean(extra));
      return [choice, ...extras];
    });
  }, [model, baseline, activeLineId, locationId, view, step, additionalPackageInstances]);
  const location = pickupLocations.find(entry => entry.pickupLocationId === locationId);

  const shipments = useMemo(() => getAllocationShipments(model, draft), [model, draft]);
  const selectedProductLocationIds = new Set(
    draft.boxes
      .filter(box => activeLine && (box.items[activeLine.id] ?? 0) > 0)
      .map(box => box.locationId)
  );
  const selectedProductShipments = shipments.filter(shipment =>
    selectedProductLocationIds.has(shipment.location.pickupLocationId)
  );
  const quoteRequests = useMemo(() => shipments.map(shipment => {
    const quote = makeQuote(shipment, shipmentId, quoteDestination);
    return {
      ...quote,
      signature: JSON.stringify([quote.signature, carrierConfiguration?.shippoApiToken ?? ""]),
    };
  }), [shipments, shipmentId, quoteDestination, carrierConfiguration?.shippoApiToken]);
  const autoQuoteSignature = JSON.stringify(quoteRequests.map(({ locationId, signature }) => [locationId, signature]));
  const lastAutoQuoteSignature = useRef<string>();
  const requestByLocation = useMemo(() => new Map(quoteRequests.map(request => [request.locationId, request])), [quoteRequests]);
  const allocationChange = useRef(onAllocationChange);
  allocationChange.current = onAllocationChange;
  useEffect(() => { allocationChange.current?.(quoteRequests.map(quote => quote.request)); }, [quoteRequests]);

  const staticRates = couriers ?? initialCouriers;
  const canQuote = Boolean(onGetCarriers || staticRates);
  const quotes = useAllocationQuotes(quoteRequests, async request =>
    onGetCarriers ? onGetCarriers(request, carrierConfiguration) : Array.isArray(staticRates) ? staticRates
      : staticRates?.[request.pickupLocation.pickupLocationId] ?? [], onSelectCourier);
  useEffect(() => {
    if (!autoFetchCarriers || !canQuote || view !== "rates" || quoteRequests.length === 0) return;
    if (lastAutoQuoteSignature.current === autoQuoteSignature) return;
    lastAutoQuoteSignature.current = autoQuoteSignature;
    void quotes.run();
  }, [autoFetchCarriers, canQuote, autoQuoteSignature, quoteRequests.length, view]);

  const fulfillmentShipments: Array<FulfillmentShipment<C>> = useMemo(() => {
    return shipments.map(shipment => {
      const locId = shipment.location.pickupLocationId;
      const quote = quotes.matchingQuote(requestByLocation.get(locId)!);
      const availableCouriers = (quote?.status === "quoted" ? quote.rates : []) as C[];
      const packagingCost = shipment.boxes.reduce((sum, b) => sum + (b.option.packageInfo.pricePerUnit ?? 0), 0);

      const packagesUsed = shipment.boxes.map(box => ({
        packageInfo: {
          packageId: box.option.packageInfo.packageId,
          packageName: box.option.packageInfo.packageName,
          packageType: box.option.packageInfo.packageType,
          pricePerUnit: box.option.packageInfo.pricePerUnit,
          length: box.option.packageInfo.length,
          breadth: box.option.packageInfo.breadth,
          height: box.option.packageInfo.height,
          maxWeight: box.option.packageInfo.maxWeight,
          packingWeightLimit: box.option.packageInfo.packingWeightLimit,
        },
        quantityUsed: 1,
        totalCost: box.option.packageInfo.pricePerUnit ?? 0,
        totalWeightKgs: Number(box.totalWeightKgs.toFixed(2)),
        productDetails: Object.entries(box.items).map(([lineId, qty]) => {
          const line = model.lineById.get(lineId);
          return {
            productId: line?.product.product.productId ?? 0,
            productVariantId: line?.product.productVariantId ?? line?.product.variant?.productVariantId,
            quantity: qty,
          };
        }),
      }));

      const products = shipment.products.map(p => ({
        product: {
          productId: p.product.productId,
          title: p.product.title,
          mainImageUrl: p.product.mainImageUrl,
        },
        productVariantId: p.productVariantId,
        variant: p.variant ? {
          productVariantId: p.variant.productVariantId,
          sizeLabel: p.variant.sizeLabel,
          color: p.variant.color,
          colorLabel: p.variant.colorLabel,
          sku: p.variant.sku,
          price: p.variant.price,
          currency: p.variant.currency,
          images: p.variant.images,
        } : undefined,
        allocatedQuantity: p.allocatedQuantity,
      }));

      return {
        pickupLocation: shipment.location,
        totalWeightKgs: Number(shipment.totalWeightKgs.toFixed(2)),
        totalQuantity: shipment.totalQuantity,
        products,
        packagesUsed,
        packagingCost,
        availableCouriers,
      };
    });
  }, [shipments, quotes, requestByLocation, model]);

  const selectedCouriers = useMemo(() => {
    return fulfillmentShipments.map(s => {
      const locId = s.pickupLocation?.pickupLocationId;
      if (locId === undefined) return undefined;
      const quote = quotes.matchingQuote(requestByLocation.get(locId)!);
      return quote?.status === "quoted" ? (quote.selected as C) : undefined;
    });
  }, [fulfillmentShipments, quotes, requestByLocation]);

  const quoteCounts = quoteRequests.reduce((counts, request) => {
    const result = quotes.matchingQuote(request);
    if (result?.status === "quoted") { counts.quoted++; counts.cost += result.selected.rate; }
    if (result?.status === "failed") counts.failed++;
    return counts;
  }, { quoted: 0, failed: 0, cost: 0 });
  const unitNoun = (quantity: number) => quantity === 1 ? labels.unitSingular : labels.unitPlural;
  const packageNoun = (quantity: number) => quantity === 1 ? labels.packageSingular : labels.packagePlural;
  const productNoun = (count: number) => count === 1 ? (labels.productSingular ?? "product") : (labels.productPlural ?? "products");

  function selectProduct(line: AllocationLine, fromNext = false) {
    setActiveLineId(line.id);
    setLocationSearch("");
    setLocationLimit(PAGE_SIZE);
    setPackageSearch("");
    setPackageLimit(PAGE_SIZE);
    setError(null);
    if (!fromNext) setMessage("");

    // Whenever navigating to a product (via product queue or place and next), ALWAYS land on the pickup location list page
    setLocationId(undefined);
    setSelectedPickupLocationId(undefined);
    setPackageQuantities({});
    setAdditionalPackageInstances([]);
    setStep("pickup");
    pendingFocus.current = "pickup";
    setView("edit");
  }

  function findNextUnallocatedProduct(currentLine: AllocationLine, currentDraft: AllocationDraft): AllocationLine | undefined {
    const currentIndex = model.lines.findIndex(line => line.id === currentLine.id);
    if (currentIndex < 0) return undefined;

    for (let offset = 1; offset < model.lines.length; offset += 1) {
      const candidate = model.lines[(currentIndex + offset) % model.lines.length];
      if (candidate && getAllocationProgress(model, currentDraft, candidate.id).remaining > 0) return candidate;
    }

    return getAllocationProgress(model, currentDraft, currentLine.id).remaining > 0 ? currentLine : undefined;
  }

  useEffect(() => {
    const requested = initialProductRef.current;
    initialProductRef.current = undefined;
    if (requested == null) return;
    const first = model.lines.find(line => line.product.product.productId === requested);
    if (first) selectProduct(first);
  }, [model]);

  useEffect(() => {
    const focus = pendingFocus.current;
    if (!focus) return;
    const roots = { pickup: editorRef.current, package: editorRef.current, queue: queueRef.current, rates: quoteRef.current };
    const selectors = {
      pickup: '[data-recommended="true"], [data-testid="allocation-location-search"]',
      package: '[data-testid="allocation-place-next"], input[type="number"]',
      queue: '[data-testid="allocation-product-search"]',
      rates: '[data-testid="allocation-rate-title"]',
      compare: 'input[type="radio"]',
    };
    const root = roots[focus];
    if (!root) return;
    const elected = focus === "pickup"
      ? root.querySelector<HTMLElement>('[data-recommended="true"]:not(:disabled)')
      : undefined;
    (elected ?? root.querySelector<HTMLElement>(selectors[focus]))?.focus({ preventScroll: true });
    pendingFocus.current = undefined;
  });

  function chooseLocation(id: number) {
    if (!activeLine) return;
    const options = getPackageChoices(model, baseline, activeLine.id, id);
    const best = options.find(option => option.recommended) ?? options.find(option => option.canFit) ?? options[0];
    setLocationId(id);
    setSelectedPickupLocationId(id);
    setPackageSearch("");
    setPackageLimit(PAGE_SIZE);
    setAdditionalPackageInstances([]);
    setStep("package");
    setError(null);

    // Initialize per-package quantities
    const toPlace = getAllocationProgress(model, baseline, activeLine.id).remaining;
    const initial: Record<string, string> = {};
    let preAllocated = 0;
    for (const opt of options) {
      const optId = packageChoiceId(opt);
      if (opt.box) {
        const draftBox = draft.boxes.find(b => b.id === opt.box?.id);
        const currentQty = draftBox?.items[activeLine.id] ?? 0;
        if (currentQty > 0) {
          initial[optId] = String(currentQty);
          preAllocated += currentQty;
        }
      }
    }
    if (preAllocated === 0 && best && best.canFit && best.maxQuantity > 0) {
      initial[packageChoiceId(best)] = String(Math.min(toPlace, best.maxQuantity));
    }
    setPackageQuantities(initial);
    pendingFocus.current = "package";
  }

  function handlePackageQuantityChange(id: string, value: string, max: number) {
    setError(null);
    const digitsOnly = value.replace(/[^\d]/g, "");
    if (digitsOnly === "") {
      setPackageQuantities(prev => ({ ...prev, [id]: "" }));
      return;
    }
    const num = parseInt(digitsOnly, 10);
    const clamped = Math.min(num, max);
    setPackageQuantities(prev => ({ ...prev, [id]: String(clamped) }));
  }

  function addPackageInstance(choice: PackageChoice) {
    if (choice.box || !("packageKey" in choice.target) || !choice.canFit) return;
    const packageKey = choice.target.packageKey;
    const available = choice.availablePackageCount ?? 0;
    const added = additionalPackageInstances.filter(instance => instance.packageKey === packageKey).length;
    if (added + 1 >= available) return;

    const id = `allocation-new-box-${packageInstanceSequence.current++}`;
    setAdditionalPackageInstances(previous => [...previous, { id, packageKey }]);
    setPackageQuantities(previous => ({ ...previous, [id]: "" }));
  }

  function removePackageInstance(id: string) {
    setAdditionalPackageInstances(previous => previous.filter(instance => instance.id !== id));
    setPackageQuantities(previous => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
  }

  function remember() {
    setUndo({ draft, accepted, lastLocation, lineId: activeLineId });
  }

  function commitMulti(pickup: number, allocations: Array<{ choice: PackageChoice; count: number }>) {
    if (!activeLine || !allocations.length) return;
    let currentDraft = baseline;
    let totalCount = 0;
    for (const { choice, count } of allocations) {
      if (count <= 0) continue;
      const result = placeAllocation(model, currentDraft, {
        lineId: activeLine.id, locationId: pickup, target: choice.target, quantity: count,
      });
      if (result.error) { setError(result.error); return; }
      currentDraft = result.draft;
      totalCount += count;
    }
    remember();
    // Editing a fully placed line temporarily keeps its emptied cartons available
    // as editable targets. Do not retain untouched empty boxes in the saved draft.
    const nextDraft = { ...currentDraft, boxes: currentDraft.boxes.filter(box => box.quantity > 0) };
    const remaining = getAllocationProgress(model, nextDraft, activeLine.id).remaining;
    setDraft(nextDraft);
    setAdditionalPackageInstances([]);
    setPackageQuantities({});
    setLastLocation(pickup);
    setAccepted(current => {
      const next = new Set(current);
      if (remaining === 0) next.add(activeLine.id);
      else next.delete(activeLine.id);
      return next;
    });
    const label = pickupLocations.find(entry => entry.pickupLocationId === pickup);
    setMessage(interpolate(labels.placedUnitsMessageTemplate, {
      quantity: totalCount,
      unit: unitNoun(totalCount),
      locationSuffix: label ? ` at ${pickupName(label)}` : "",
      remainingSuffix: remaining ? ` ${interpolate(labels.toPlaceTemplate, { count: remaining, unit: unitNoun(remaining) })}.` : "",
    }));
    const next = findNextUnallocatedProduct(activeLine, nextDraft);
    if (next) {
      setProductSearch("");
      selectProduct(next, true);
    } else {
      setActiveLineId(undefined);
      setView("draft");
      pendingFocus.current = "queue";
    }
  }

  const totalToPlace = activeLine ? getAllocationProgress(model, baseline, activeLine.id).remaining : 0;
  const hasOtherUnallocatedProducts = Boolean(activeLine && model.lines.some(line =>
    line.id !== activeLine.id && getAllocationProgress(model, baseline, line.id).remaining > 0,
  ));
  const totalAllocated = useMemo(() => {
    let sum = 0;
    for (const val of Object.values(packageQuantities)) {
      const n = parseInt(val, 10);
      if (!isNaN(n) && n > 0) sum += n;
    }
    return sum;
  }, [packageQuantities]);
  const remainder = totalToPlace - totalAllocated;
  const validMultiAllocation = totalAllocated > 0 && remainder >= 0;

  function handleSubmitAllocations(e?: React.FormEvent) {
    e?.preventDefault();
    if (!validMultiAllocation || locationId === undefined || !activeLine) return;
    const toCommit: Array<{ choice: PackageChoice; count: number }> = [];
    for (const choice of packageChoices) {
      const id = packageChoiceId(choice);
      const val = parseInt(packageQuantities[id] ?? "0", 10);
      if (!isNaN(val) && val > 0) {
        toCommit.push({ choice, count: val });
      }
    }
    if (!toCommit.length) return;
    commitMulti(locationId, toCommit);
  }

  function placeSuggested() {
    if (!activeLine) return;
    const targetChoice = (activePickupLocationId != null
      ? locationChoices.find(c => c.location.pickupLocationId === activePickupLocationId)
      : undefined) ?? recommendation;
    if (!targetChoice) return;
    const preferredLocationId = targetChoice.location.pickupLocationId;
    let suggestedDraft = baseline;
    let quantityPlaced = 0;
    let packageCount = 0;
    let lastPlacedLocationId: number | undefined;
    let remaining = getAllocationProgress(model, suggestedDraft, activeLine.id).remaining;
    const attemptedLocations = new Set<number>();

    while (remaining > 0 && attemptedLocations.size < model.locations.length) {
      const choices = getLocationChoices(model, suggestedDraft, activeLine.id, preferredLocationId);
      const nextChoice = choices.find(choice => !attemptedLocations.has(choice.location.pickupLocationId));
      if (!nextChoice) break;

      const id = nextChoice.location.pickupLocationId;
      attemptedLocations.add(id);
      const plan = previewPacking(model, suggestedDraft, activeLine, id, Math.min(remaining, nextChoice.packable));
      if (plan.quantity > 0 && plan.boxes.length > 0) {
        suggestedDraft = commitBoxes(suggestedDraft, plan.boxes, plan.nextBoxNumber);
        quantityPlaced += plan.quantity;
        packageCount += plan.boxes.length;
        remaining -= plan.quantity;
        lastPlacedLocationId = id;
        continue;
      }

      const options = getPackageChoices(model, suggestedDraft, activeLine.id, id);
      const best = options.find(option => option.recommended) ?? options.find(option => option.canFit);
      if (!best) continue;
      const result = placeAllocation(model, suggestedDraft, {
        lineId: activeLine.id,
        locationId: id,
        target: best.target,
        quantity: Math.min(remaining, best.maxQuantity),
      });
      if (result.error) continue;
      suggestedDraft = result.draft;
      quantityPlaced += Math.min(remaining, best.maxQuantity);
      packageCount += 1;
      lastPlacedLocationId = id;
      remaining = getAllocationProgress(model, suggestedDraft, activeLine.id).remaining;
    }

    if (quantityPlaced === 0) return;
    remember();
    const nextDraft = { ...suggestedDraft, boxes: suggestedDraft.boxes.filter(box => box.quantity > 0) };
    setDraft(nextDraft);
    setLastLocation(lastPlacedLocationId ?? preferredLocationId);
    const remainingAfter = getAllocationProgress(model, nextDraft, activeLine.id).remaining;
    setAccepted(prev => {
      const next = new Set(prev);
      if (remainingAfter === 0) next.add(activeLine.id);
      else next.delete(activeLine.id);
      return next;
    });
    setMessage(remainingAfter > 0 ? labels.noCompatiblePickup : interpolate(labels.suggestedPlacementMessageTemplate, {
      quantity: quantityPlaced,
      unit: unitNoun(quantityPlaced),
      product: activeLine.product.product.title,
      packageCount,
      package: packageNoun(packageCount),
    }));
    setPackageQuantities({});
    const next = findNextUnallocatedProduct(activeLine, nextDraft);
    if (next) {
      setProductSearch("");
      selectProduct(next, true);
    } else {
      setActiveLineId(undefined);
      setView("draft");
      pendingFocus.current = "queue";
    }
  }

  function placeAllSuggested() {
    remember();
    let currentDraft = draft;
    const placedLines: string[] = [];

    for (const line of model.lines) {
      let progress = getAllocationProgress(model, currentDraft, line.id);
      if (progress.remaining <= 0) {
        placedLines.push(line.id);
        continue;
      }

      let attempts = 0;
      while (progress.remaining > 0 && attempts++ < model.locations.length) {
        const remainingBefore = progress.remaining;
        const choices = getLocationChoices(model, currentDraft, line.id, undefined, "");
        if (!choices.length) break;

        const targetChoice = choices.find(c => c.recommended) ?? choices[0];
        const locId = targetChoice.location.pickupLocationId;
        const packableUnits = Math.min(targetChoice.packable, progress.remaining);
        const plan = previewPacking(model, currentDraft, line, locId, packableUnits);

        if (plan.quantity > 0 && plan.boxes.length > 0) {
          const suggestedDraft = commitBoxes(currentDraft, plan.boxes, plan.nextBoxNumber);
          currentDraft = { ...suggestedDraft, boxes: suggestedDraft.boxes.filter(box => box.quantity > 0) };
        } else {
          const options = getPackageChoices(model, currentDraft, line.id, locId);
          const best = options.find(option => option.recommended) ?? options.find(option => option.canFit) ?? options[0];
          if (best && best.canFit && best.maxQuantity > 0) {
            const count = Math.min(progress.remaining, best.maxQuantity);
            const result = placeAllocation(model, currentDraft, {
              lineId: line.id,
              locationId: locId,
              target: best.target,
              quantity: count,
            });
            if (result.error) break;
            currentDraft = { ...result.draft, boxes: result.draft.boxes.filter(box => box.quantity > 0) };
          } else {
            break;
          }
        }

        progress = getAllocationProgress(model, currentDraft, line.id);
        if (progress.remaining >= remainingBefore) break;
      }

      if (progress.remaining === 0) {
        placedLines.push(line.id);
      }
    }

    setDraft(currentDraft);
    setPackageQuantities({});
    setAdditionalPackageInstances([]);
    setAccepted(new Set(placedLines));

    const open = model.lines.filter(line => getAllocationProgress(model, currentDraft, line.id).remaining > 0);
    if (!open.length) {
      setActiveLineId(undefined);
      setView("draft");
      setMessage(labels.allLinesPlaced);
    } else {
      selectProduct(open[0], true);
      setMessage(labels.noCompatiblePickup);
    }
  }

  function clearLine() {
    if (!activeLine) return;
    remember();
    const nextDraft = removeLineAllocation(draft, activeLine.id);
    setDraft(nextDraft);
    setAccepted(previous => new Set([...previous].filter(id => id !== activeLine.id)));
    setMessage(interpolate(labels.returnedLineMessageTemplate, { product: activeLine.product.product.title }));
    setPackageQuantities({});
    selectProduct(activeLine, true);
  }

  function undoPlacement() {
    if (!undo) return;
    setDraft(undo.draft);
    setAccepted(undo.accepted);
    setLastLocation(undo.lastLocation);
    setUndo(undefined);
    setMessage(labels.previousDraftRestored);
    const previous = model.lines.find(line => line.id === undo.lineId);
    if (previous) selectProduct(previous, true);
    else setView("draft");
  }

  function removeShipment(shipment: Shipment) {
    remember();
    const id = shipment.location.pickupLocationId;
    const next = removeLocationAllocation(draft, id);
    setDraft(next);
    setAccepted(previous => new Set([...previous].filter(lineId => getAllocationProgress(model, next, lineId).remaining === 0)));
    setDetailsId(undefined);
    setMessage(interpolate(labels.removedShipmentMessageTemplate, { location: pickupName(shipment.location) }));
    onRemoveShipment?.(id);
  }

  const shipmentQuery = shipmentSearch.trim().toLowerCase();
  const filteredShipments = shipments.filter(shipment => {
    const id = shipment.location.pickupLocationId;
    return !shipmentQuery || [pickupName(shipment.location), shipment.location.address?.city, shipment.location.address?.postalCode, String(id)]
      .some(value => value?.toLowerCase().includes(shipmentQuery));
  });
  const matchingPackages = packageChoices.filter(choice => !packageSearch.trim() ||
    choice.option.packageInfo.packageName.toLowerCase().includes(packageSearch.trim().toLowerCase()));

  function startQuotes() {
    setView("rates");
    setShipmentSearch("");
    setShipmentLimit(PAGE_SIZE);
    pendingFocus.current = "rates";
    void quotes.run();
  }

  function renderLocationPlacedBoxes(targetLocationId: number | undefined) {
    if (targetLocationId == null || !activeLine) return null;
    const targetLoc = model.locationById.get(targetLocationId);
    const targetLocName = targetLoc ? pickupName(targetLoc) : undefined;
    const boxesAtTargetLocation = draft.boxes.filter(b =>
      b.locationId === targetLocationId && (b.items[activeLine.id] ?? 0) > 0
    );

    if (!boxesAtTargetLocation.length) return null;

    const displayDraftUnits = boxesAtTargetLocation.reduce((sum, b) => sum + (b.items[activeLine.id] ?? 0), 0);
    const placedDraftTitle = targetLocName
      ? interpolate(labels.boxesAtLocationTemplate, {
        location: targetLocName,
        packageCount: boxesAtTargetLocation.length,
        package: packageNoun(boxesAtTargetLocation.length),
        units: displayDraftUnits,
        unit: unitNoun(displayDraftUnits),
      })
      : interpolate(labels.boxesInDraftTemplate, {
        packageCount: boxesAtTargetLocation.length,
        package: packageNoun(boxesAtTargetLocation.length),
        units: displayDraftUnits,
        unit: unitNoun(displayDraftUnits),
      });

    const accordionPackages = boxesAtTargetLocation.map(box => {
      const info = box.option.packageInfo;
      const dimensions = [info.length, info.breadth, info.height].every(value => value != null)
        ? `${info.length} × ${info.breadth} × ${info.height} ${labels.dimensionUnit}`
        : undefined;
      const productsInBox = Object.entries(box.items)
        .filter(([, quantity]) => quantity > 0)
        .map(([lineId, quantity]) => {
          const line = model.lineById.get(lineId)?.product;
          const product = line?.product;
          const variant = line?.variant;
          return {
            productId: product?.productId,
            productVariantId: line?.productVariantId ?? variant?.productVariantId,
            productTitle: product?.title ?? lineId,
            variantTitle: variant?.sizeLabel,
            sizeLabel: variant?.sizeLabel,
            colorLabel: variant?.colorLabel,
            sku: variant?.sku ?? product?.sku,
            images: variant?.images ?? product?.images ?? (product?.mainImageUrl ? [product.mainImageUrl] : undefined),
            weightKgs: line?.unitWeightKgs,
            quantity,
          };
        });

      return {
        id: box.id,
        packageId: info.packageId,
        packageName: `${interpolate(labels.boxNumberTemplate, { boxNumber: box.packageNumber })} · ${info.packageName}`,
        packageType: info.packageType,
        packageInfo: info,
        images: info.images,
        quantityUsed: 1,
        totalCost: info.pricePerUnit ?? 0,
        totalWeightKgs: box.itemsWeightKgs,
        packedWeight: box.itemsWeightKgs,
        weightLimit: info.maxWeight,
        dimensions,
        totalUnits: box.quantity,
        products: productsInBox,
      };
    });

    return (
      <div key={`allocation-current-placements-${targetLocationId}`} className={styles.currentPlacements} data-testid={`allocation-current-placements-${targetLocationId}`}>
        <div className={styles.currentPlacementsHead}>
          <Inventory2Outlined aria-hidden="true" />
          <span>{placedDraftTitle}</span>
        </div>
        <PackageAccordionList
          key={`allocation-packages-${targetLocationId}`}
          packages={accordionPackages}
          currency={currency}
          labels={{
            ...packageAllocationLabels,
            boxSingular: packageAllocationLabels?.boxSingular ?? fulfillmentShipmentLabels.boxSingular,
            boxPlural: packageAllocationLabels?.boxPlural ?? fulfillmentShipmentLabels.boxPlural,
            unitSingular: packageAllocationLabels?.unitSingular ?? fulfillmentShipmentLabels.unitSingular,
            unitPlural: packageAllocationLabels?.unitPlural ?? fulfillmentShipmentLabels.unitPlural,
          }}
          accordionMode
          disabledBgCard
          testId={`allocation-current-placement-packages-${targetLocationId}`}
        />
      </div>
    );
  }

  const totalPlacedUnits = draft.boxes.reduce((sum, box) => sum + box.quantity, 0);
  const placedLineIds = new Set(
    draft.boxes.flatMap(box => Object.keys(box.items).filter(lineId => (box.items[lineId] ?? 0) > 0))
  );
  const totalPlacedProducts = placedLineIds.size;
  const subtitleMessage = message || (openLines.length === 0 ? labels.allLinesPlaced : "");
  const allocationFailed = openLines.length > 0 && message === labels.noCompatiblePickup;

  return (
    <section className={styles.workspace} data-testid="allocation-card" aria-label={labels.rootAriaLabel}>
      <div className={styles.bottom}>
        <div data-testid="allocation-status" role={allocationFailed ? "alert" : "status"}>
          <strong>{interpolate(labels.packageShipmentSummaryTemplate, {
            units: totalPlacedUnits,
            unit: unitNoun(totalPlacedUnits),
            products: totalPlacedProducts,
            product: productNoun(totalPlacedProducts),
            packages: draft.boxes.length,
            shipments: shipments.length,
            package: packageNoun(draft.boxes.length),
            shipment: shipments.length === 1 ? labels.shipmentSingular : labels.shipmentPlural,
          })}</strong>
          {subtitleMessage && <p className={allocationFailed ? styles.error : undefined}>{subtitleMessage}</p>}
        </div>
        {undo && <button type="button" className={styles.secondary} onClick={undoPlacement}>{labels.undoAll}</button>}
        {(view === "edit" || (view === "draft" && openLines.length > 0)) && (
          <button
            type="button"
            className={styles.secondary}
            disabled={openLines.length === 0}
            onClick={placeAllSuggested}
            data-testid="allocation-place-all-suggested"
          >
            <AutoModeOutlined aria-hidden="true" />
            {labels.placeAllSuggested ?? "Auto-place all"}
          </button>
        )}
        {view === "edit" && <button type="button" className={styles.primary}
          onClick={() => {
            setView("draft"); setShipmentSearch(""); setShipmentLimit(PAGE_SIZE);
          }} data-testid="allocation-view-shipments"><Inventory2Outlined aria-hidden="true" />{labels.viewShipments}</button>}
        {view === "draft" && canQuote && <button type="button" className={styles.primary} disabled={!shipments.length || quotes.running}
          onClick={startQuotes}><Inventory2Outlined aria-hidden="true" />{labels.viewShipments}</button>}
      </div>

      {view !== "rates" && <div className={styles.columns}>
        <ProductAllocationQueue
          rootRef={queueRef}
          items={productQueueItems}
          labels={productQueueLabels}
          imageGalleryLabels={imageGalleryLabels}
          iconOnlySearchButton
          selectedProductId={view === "edit" ? activeLineId : undefined}
          searchValue={productSearch}
          onSearchChange={setProductSearch}
          maxListHeight={640}
          testId="allocation-product"
          onSelectProduct={item => {
            const line = model.lines.find(candidate => candidate.id === String(item.id));
            if (line) selectProduct(line);
          }}
        />

        {view === "edit" && activeLine ? <section ref={editorRef} className={styles.panel} aria-label={labels.editorAriaLabel}>
          <div className={styles.editorHead}>
            <div className={styles.steps} data-testid="allocation-step">
              <span>{labels.productSelectedStep}</span><ArrowForwardOutlined aria-hidden="true" />
              <span aria-current={step === "pickup" ? "step" : undefined}>{labels.pickupLocationStep}</span><ArrowForwardOutlined aria-hidden="true" />
              <span aria-current={step === "package" ? "step" : undefined}>{labels.packageQuantityStep}</span>
            </div>
          </div>
          <div className={styles.active}>
            <GridProductDetailsCell
              imageGalleryLabels={imageGalleryLabels}
              framed={false}
              density="compact"
              imageSize={76}
              showCategories={false}
              multilineTitle
              labels={{ skuTemplate: labels.skuTemplate }}
              className={styles.activeProductCell}
              data={productIdentity(activeLine)}
            />
            <Badge tone={editingPlacement ? undefined : "green"}>{editingPlacement ? labels.editingPlacement : (lineProgress?.remaining ?? 0) === 0
              ? labels.placed
              : interpolate(labels.toPlaceTemplate, { count: lineProgress?.remaining ?? 0, unit: unitNoun(lineProgress?.remaining ?? 0) })}</Badge>
          </div>

          {step === "pickup" && selectedProductShipments.length > 0 && (
            <div className={styles.locationPlacementList} data-testid="allocation-location-placements">
              {selectedProductShipments.map(shipment => renderLocationPlacedBoxes(shipment.location.pickupLocationId))}
            </div>
          )}

          {step === "pickup" ? <>
            <SearchField id="allocation-location-search" label={interpolate(labels.pickupSearchTemplate, { count: pickupLocations.length.toLocaleString() })}
              value={locationSearch} onChange={value => { setLocationSearch(value); setLocationLimit(PAGE_SIZE); }}
              onEnter={() => {
                if (recommendation) chooseLocation(recommendation.location.pickupLocationId);
              }} />
            <div className={styles.locationResults}>
              {locationChoices.slice(0, locationLimit).map(choice => {
                const pickup = choice.location;
                const id = pickup.pickupLocationId;
                const isSelected = id === activePickupLocationId;
                return (
                  <button
                    type="button"
                    key={id}
                    className={styles.choice}
                    data-testid={`allocation-location-${id}`}
                    data-recommended={choice.recommended}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (isSelected) {
                        chooseLocation(id);
                      } else {
                        setSelectedPickupLocationId(id);
                      }
                    }}
                  >
                    <PlaceOutlined aria-hidden="true" />
                    <span>
                      <strong>{pickupName(pickup)}</strong>
                      <small>
                        {[pickup.address?.city, pickup.address?.state, pickup.address?.postalCode].filter(Boolean).join(" ")}
                        {pickup.distanceMiles != null && ` · ${pickup.estimatedDistance ? labels.approximateDistancePrefix : ""}${pickup.distanceMiles} ${labels.distanceUnit}`}
                        {` · ${interpolate(labels.stockPackableTemplate, { stock: choice.stock, packable: choice.packable })}`}
                      </small>
                    </span>
                    <div className={styles.choiceActions}>
                      {choice.recommended && <Badge tone="green">{labels.recommended}</Badge>}
                      {isSelected && (
                        <span
                          role="button"
                          tabIndex={0}
                          className={styles.choosePackageLink}
                          onClick={e => {
                            e.stopPropagation();
                            chooseLocation(id);
                          }}
                          onKeyDown={e => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.stopPropagation();
                              chooseLocation(id);
                            }
                          }}
                        >
                          {labels.selectPackage} &rarr;
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
              {!locationChoices.length && <p
                className={`${styles.empty} ${locationSearch ? "" : styles.error}`}
                role={locationSearch ? "status" : "alert"}
                data-testid="allocation-no-eligible-location"
              >
                {locationSearch ? labels.noPickupMatches : labels.noCompatiblePickup}
              </p>}
            </div>
            <MoreRows count={locationChoices.length} limit={locationLimit} noun={labels.pickupLocationPlural}
              summaryTemplate={labels.rangeSummaryTemplate} buttonTemplate={labels.showMoreTemplate}
              increase={() => setLocationLimit(value => value + PAGE_SIZE)} />
            <div className={styles.actions}>
              {(progress.get(activeLine.id) ?? 0) > 0 && <button type="button" className={styles.secondary} onClick={clearLine}>{labels.clearLine}</button>}
              {recommendation && <button type="button" className={styles.secondary} onClick={placeSuggested}>{labels.useSuggestedPlacement}</button>}
            </div>
          </> : <>
            {location && (
              <div className={styles.locationHeaderWrapper}>
                <FulfillmentCenterDetailsCard location={location} labels={fulfillmentCenterLabels} testId="allocation-pickup-details" />
                {renderLocationPlacedBoxes(location.pickupLocationId)}
              </div>
            )}
            <div className={styles.sectionHead}><div><h3>{labels.choosePackageTitle}</h3>
              <p>{labels.choosePackageDescription}</p></div>
              <button type="button" className={styles.secondary} onClick={() => {
                setStep("pickup");
                if (locationId != null) setSelectedPickupLocationId(locationId);
                setError(null);
                pendingFocus.current = "pickup";
              }}>{labels.changePickup}</button>
            </div>
            {packageChoices.length > PAGE_SIZE && <SearchField id="allocation-package-search" label={labels.searchPackages}
              value={packageSearch} onChange={value => { setPackageSearch(value); setPackageLimit(PAGE_SIZE); }} />}
            <div className={styles.packageChoices} aria-label={labels.packageChoicesAriaLabel}>
              {matchingPackages.slice(0, packageLimit).map(choice => {
                const id = packageChoiceId(choice);
                const info = choice.option.packageInfo;
                const dims = [info.length, info.breadth, info.height];
                const target = choice.target;
                const addedInstanceId = !choice.box && "packageKey" in target ? target.instanceId : undefined;
                const instanceNumber = !choice.box && "packageKey" in target ? target.instanceNumber : undefined;
                const title = choice.box
                  ? interpolate(labels.existingBoxTitleTemplate, { boxNumber: choice.box.packageNumber, packageName: info.packageName })
                  : interpolate(labels.newBoxTitleTemplate, { instanceNumber: instanceNumber ? ` ${instanceNumber}` : "", packageName: info.packageName });
                const packageKey = !choice.box && "packageKey" in target ? target.packageKey : undefined;
                const addedInstancesOfType = packageKey
                  ? additionalPackageInstances.filter(instance => instance.packageKey === packageKey).length
                  : 0;
                const canAddAnotherBox = Boolean(packageKey && !addedInstanceId && choice.canFit &&
                  (choice.availablePackageCount ?? 0) > addedInstancesOfType + 1);
                const existingLineQuantity = editingPlacement && choice.box
                  ? draft.boxes.find(box => box.id === choice.box?.id)?.items[activeLine.id] ?? 0
                  : 0;
                const qtyVal = packageQuantities[id] ?? "";
                const parsedQty = Number.parseInt(qtyVal || "0", 10);
                const enteredQuantity = Number.isSafeInteger(parsedQty) && parsedQty >= 0 ? parsedQty : 0;
                const hasEntered = id in packageQuantities;
                const currentQuantity = hasEntered
                  ? enteredQuantity
                  : (editingPlacement && choice.box ? existingLineQuantity : 0);
                const displayedLineQuantity = editingPlacement && choice.box ? currentQuantity : 0;
                const additionalCapacity = Math.max(0, choice.maxQuantity - currentQuantity);
                const isAllocated = parseInt(qtyVal, 10) > 0;
                const cannotFit = !choice.canFit;
                const canFitMore = additionalCapacity > 0;
                const isPartiallyFilled = Boolean(choice.isPartiallyFilled && choice.box && choice.canFit && canFitMore);

                return <div
                  key={id}
                  className={[
                    styles.choice,
                    cannotFit ? styles.choiceWontFit : "",
                    isPartiallyFilled ? styles.choicePartiallyFilled : "",
                  ].filter(Boolean).join(" ")}
                  data-testid={`allocation-package-${id}`}
                  data-allocated={isAllocated}
                  data-wont-fit={cannotFit}
                  data-partially-filled={isPartiallyFilled}
                  onClick={() => {
                    if (cannotFit) return;
                    const inputEl = document.getElementById(`pkg-qty-${id}`);
                    inputEl?.focus();
                  }}
                >
                  <Inventory2Outlined aria-hidden="true" />
                  <div className={styles.choiceBody}>
                    <div className={styles.choiceTitleRow}>
                      <strong>{title}</strong>
                      {displayedLineQuantity > 0 && (
                        <span className={styles.currentAllocationBadge}>
                          {interpolate(labels.currentQuantityTemplate, { count: displayedLineQuantity, unit: unitNoun(displayedLineQuantity) })}
                        </span>
                      )}
                      {isPartiallyFilled && (
                        <span className={styles.partiallyFilledBadge}>
                          {labels.partiallyFilledCanFitMore}
                        </span>
                      )}
                      {cannotFit && (
                        <span className={styles.wontFitBadge}>
                          {labels.wontFit}
                        </span>
                      )}
                    </div>
                    <small>
                      {dims.every(value => value != null) && `${dims.join(" × ")} ${labels.dimensionUnit} · `}
                      {cannotFit ? (
                        <span className={styles.wontFitReasonText}>
                          {formatFitReason(choice.wontFitReason, labels)}
                        </span>
                      ) : choice.box ? (
                        additionalCapacity > 0
                          ? interpolate(labels.additionalUnitsTemplate, { count: additionalCapacity, unit: unitNoun(additionalCapacity) })
                          : labels.noAdditionalRoom
                      ) : (
                        interpolate(labels.fitsUpToTemplate, { count: choice.maxQuantity, unit: unitNoun(choice.maxQuantity) })
                      )}
                      {!choice.fitVerified && choice.canFit && ` · ${labels.fitNeedsConfirmation}`}
                    </small>
                    {canAddAnotherBox && (
                      <button
                        type="button"
                        className={styles.packageInstanceAction}
                        aria-label={interpolate(labels.addAnotherBoxAriaTemplate, { packageName: info.packageName })}
                        onClick={event => {
                          event.stopPropagation();
                          addPackageInstance(choice);
                        }}
                      >
                        <AddOutlined aria-hidden="true" />{labels.addAnotherBoxAction}
                      </button>
                    )}
                    {addedInstanceId && (
                      <button
                        type="button"
                        className={`${styles.packageInstanceAction} ${styles.removePackageInstanceAction}`}
                        aria-label={interpolate(labels.removeBoxAriaTemplate, { title })}
                        onClick={event => {
                          event.stopPropagation();
                          removePackageInstance(addedInstanceId);
                        }}
                      >
                        {labels.removeBoxAction}
                      </button>
                    )}
                  </div>
                  <div className={styles.choiceActions} onClick={e => e.stopPropagation()}>
                    {choice.recommended && choice.canFit && <Badge tone="green">{labels.recommended}</Badge>}
                    {cannotFit ? (
                      <div className={styles.choiceQtyDisabledWrapper}>
                        <span className={styles.wontFitPill}>{labels.wontFit}</span>
                      </div>
                    ) : (
                      <div className={styles.choiceQtyInputWrapper}>
                        <TextFieldInput
                          id={`pkg-qty-${id}`}
                          type="number"
                          fullWidth={false}
                          inputProps={{
                            inputMode: "numeric",
                            min: 0,
                            max: choice.maxQuantity,
                            step: 1,
                            className: styles.choiceQtyInput,
                            "aria-label": interpolate(labels.quantityAriaTemplate, { title }),
                            placeholder: labels.quantityPlaceholder,
                          }}
                          value={qtyVal}
                          disabled={cannotFit}
                          onChange={e => handlePackageQuantityChange(id, e.target.value, choice.maxQuantity)}
                          onKeyDown={e => {
                            if (e.key === "Enter") handleSubmitAllocations(e);
                          }}
                          className={styles.choiceQtyField}
                        />
                        <span className={styles.choiceQtyUnit}>{labels.quantityUnit}</span>
                      </div>
                    )}
                  </div>
                </div>;
              })}
              {!matchingPackages.length && <p className={styles.empty}>{labels.noEligiblePackages}</p>}
            </div>
            <MoreRows count={matchingPackages.length} limit={packageLimit} noun={labels.packagePlural}
              summaryTemplate={labels.rangeSummaryTemplate} buttonTemplate={labels.showMoreTemplate}
              increase={() => setPackageLimit(value => value + PAGE_SIZE)} />

            <div className={styles.packageBottomBar}>
              <button
                type="button"
                className={styles.primary}
                disabled={!validMultiAllocation}
                onClick={handleSubmitAllocations}
                data-testid="allocation-place-next"
              >
                {hasOtherUnallocatedProducts ? labels.placeAndNext : labels.placeOnly ?? "Place"}
                {hasOtherUnallocatedProducts && <ArrowForwardOutlined aria-hidden="true" />}
              </button>
              <div className={styles.remainderBox} data-testid="allocation-remainder">
                {remainder === 0 ? (
                  <span className={styles.remainderSuccess}>
                    <CheckCircleOutline aria-hidden="true" />{interpolate(labels.allUnitsAllocatedTemplate, { count: totalToPlace, unit: unitNoun(totalToPlace) })}
                  </span>
                ) : remainder > 0 ? (
                  <span className={styles.remainderPending}>
                    <strong>{remainder}</strong> {interpolate(labels.unitsRemainingTemplate, {
                      unit: unitNoun(remainder), allocated: totalAllocated, total: totalToPlace,
                    })}
                  </span>
                ) : (
                  <span className={styles.remainderError}>
                    {interpolate(labels.overallocatedTemplate, { count: -remainder, unit: unitNoun(-remainder), total: totalToPlace })}
                  </span>
                )}
              </div>
            </div>
          </>}
          {error && <p className={styles.error} role="alert">{labels.placementErrorMessages[error]}</p>}
        </section> : activeLine ? <section className={styles.panel} data-testid="allocation-shipments" aria-label={labels.draftShipmentsAriaLabel}>
          <div className={styles.sectionHead}><div><h3>{labels.shipmentsTitle}</h3>
            <p>{labels.shipmentsDescription}</p></div></div>
          <SearchField id="allocation-shipment-search" label={labels.shipmentSearch} value={shipmentSearch}
            onChange={value => { setShipmentSearch(value); setShipmentLimit(PAGE_SIZE); }} />
          <div className={styles.results}>
            {filteredShipments.slice(0, shipmentLimit).map(shipment => {
              const id = shipment.location.pickupLocationId;
              return <div key={id} className={styles.shipment} data-testid={`allocation-shipment-${id}`}>
                <button type="button" className={styles.choice} aria-expanded={detailsId === id}
                  onClick={() => setDetailsId(detailsId === id ? undefined : id)}>
                  <PlaceOutlined aria-hidden="true" />
                  <span><strong>{pickupName(shipment.location)}</strong>
                    <small>{interpolate(labels.shipmentSummaryTemplate, {
                      lines: shipment.products.length,
                      units: shipment.totalQuantity,
                      packages: shipment.boxes.length,
                      weight: shipment.totalWeightKgs.toLocaleString(undefined, { maximumFractionDigits: 3 }),
                      weightUnit: labels.weightUnit,
                      unit: unitNoun(shipment.totalQuantity),
                      package: packageNoun(shipment.boxes.length),
                    })}</small></span>
                  <Badge>{detailsId === id ? labels.hideDetails : labels.details}</Badge>
                </button>
                {detailsId === id && <div className={styles.detail}>
                  <FulfillmentCenterDetailsCard location={shipment.location} labels={fulfillmentCenterLabels} testId={`allocation-origin-${id}`} />
                  <ul>{shipment.boxes.map(box => <li key={box.id}><strong>{box.option.packageInfo.packageName}</strong>
                    <span>{interpolate(labels.shipmentBoxSummaryTemplate, {
                      count: box.quantity,
                      unit: unitNoun(box.quantity),
                      weight: box.totalWeightKgs.toLocaleString(undefined, { maximumFractionDigits: 3 }),
                      weightUnit: labels.weightUnit,
                      fitSuffix: box.fitVerified ? "" : ` · ${labels.fitNeedsConfirmation}`,
                    })}</span>
                    <ul>{Object.entries(box.items).map(([lineId, units]) => {
                      const itemLine = model.lines.find(line => line.id === lineId);
                      const itemTitle = itemLine?.product.product.title ?? lineId;
                      const variantDesc = itemLine?.product.variant
                        ? [itemLine.product.variant.sizeLabel, itemLine.product.variant.colorLabel].filter(Boolean).join(" · ")
                        : "";
                      return <li key={lineId}>{interpolate(labels.productInBoxTemplate, {
                        product: itemTitle,
                        variantSuffix: variantDesc ? ` (${variantDesc})` : "",
                        count: units,
                      })}</li>;
                    })}</ul>
                  </li>)}</ul>
                  <button type="button" className={styles.secondary} onClick={() => removeShipment(shipment)}>{labels.removeShipment}</button>
                </div>}
              </div>;
            })}
            {!filteredShipments.length && <p className={styles.empty}>{shipmentSearch ? labels.noShipmentMatches : labels.noShipmentsYet}</p>}
          </div>
          <MoreRows count={filteredShipments.length} limit={shipmentLimit} noun={labels.shipmentPlural}
            summaryTemplate={labels.rangeSummaryTemplate} buttonTemplate={labels.showMoreTemplate}
            increase={() => setShipmentLimit(value => value + PAGE_SIZE)} />
        </section> : <section
          className={`${styles.panel} ${styles.selectProductPlaceholder}`}
          data-testid="allocation-select-product-placeholder"
          aria-label={labels.selectProductPlaceholderTitle}
        >
          <div className={styles.selectProductPlaceholderIcon}>
            <Inventory2Outlined aria-hidden="true" />
          </div>
          <h3>{labels.selectProductPlaceholderTitle}</h3>
          <p>{labels.selectProductPlaceholderDescription}</p>
        </section>}
      </div>}

      {view === "rates" && <section ref={quoteRef} className={styles.rates} aria-label={labels.courierReviewAriaLabel}>
        <div className={styles.summary}>
          <LocalShippingOutlined aria-hidden="true" />
          <div><strong tabIndex={-1} data-testid="allocation-rate-title">{labels.reviewCourierRates}</strong>
            <p aria-live="polite">{interpolate(labels.quotedShipmentsTemplate, {
              quoted: quoteCounts.quoted,
              total: shipments.length,
              suffix: quotes.running ? ` · ${labels.gettingRatesSuffix}` : quoteCounts.failed
                ? ` · ${interpolate(labels.retryRequiredTemplate, { count: quoteCounts.failed })}`
                : "",
            })}</p></div>
          <span><Badge tone="green">{labels.lowestRateSelected}</Badge></span>
          <button type="button" className={styles.secondary} onClick={() => {
            setView("draft"); setShipmentSearch(""); setShipmentLimit(PAGE_SIZE);
          }}>{labels.backToAllocation}</button>
          {quoteCounts.failed > 0 && <button type="button" className={styles.secondary}
            disabled={quotes.running} onClick={() => void quotes.run(true)}>{labels.retryFailedQuotes}</button>}
        </div>
        <FulfillmentShipmentCard
          shipments={fulfillmentShipments}
          currency={currency}
          labels={fulfillmentShipmentLabels}
          selectedCouriers={selectedCouriers}
          onSelectCourier={(courier, shipmentIndex) => {
            const target = fulfillmentShipments[shipmentIndex];
            if (target?.pickupLocation) {
              const req = requestByLocation.get(target.pickupLocation.pickupLocationId);
              if (req) {
                quotes.select(req, courier);
                onSelectCourier?.(courier, req.request);
              }
            }
          }}
          defaultExpanded={true}
          loading={quotes.running}
        />
      </section>}
    </section>
  );
}
