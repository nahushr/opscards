import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import ArrowForwardOutlined from "@mui/icons-material/ArrowForwardOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutline";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlined from "@mui/icons-material/LocalShippingOutlined";
import PlaceOutlined from "@mui/icons-material/PlaceOutlined";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import { GridProductDetailsCell } from "../Grid/GridProductDetailsCell";
import { AvailableCouriersCard, money } from "./AvailableCouriersCard";
import { getShipmentPickupLocationLabel, ShipmentPickupLocationDetails } from "./ShipmentPickupLocationCard";
import type { FulfillmentCourier, FulfillmentShipment } from "./FulfillmentTypes";
import { calculateInventoryAllocation, type AddressPoint } from "./shippingHelper";
import {
  createAllocationModel, createSuggestedAllocation, emptyAllocationDraft,
  getAllocationProgress, getAllocationShipments, getLocationChoices, getPackageChoices,
  placeAllocation, removeLineAllocation, removeLocationAllocation,
  type AllocationBox, type AllocationDraft, type AllocationLine, type RankedAllocationLocation,
} from "./allocationEngine";
import { useAllocationQuotes, type AllocationQuoteRequest } from "./useAllocationQuotes";
import styles from "../../styles/allocation.module.scss";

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

export interface CustomShipmentAllocationCardProps<C extends FulfillmentCourier = FulfillmentCourier> {
  shipmentId?: string | number;
  pickupLocations: CustomAllocationPickupLocation[];
  products: CustomAllocationProduct[];
  packageOptions: CustomAllocationPackageOption[];
  currency?: string;
  couriers?: Record<number, C[]> | C[];
  initialCouriers?: Record<number, C[]> | C[];
  /** @deprecated Use the per-line pickupLocationQuantities stock map. */
  initialLocationQuantities?: Record<number, number>;
  onGetCarriers?: (request: CustomShipmentAllocationRequest) => Promise<C[]>;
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

export const PRESET_US_DELIVERY_ADDRESSES: Record<string, AddressPoint & { label: string }> = {
  chicago: {
    label: "Chicago, IL (60605)",
    streetAddress: "1250 S Michigan Ave, Apt 14B",
    city: "Chicago",
    state: "IL",
    postalCode: "60605",
    country: "US",
  },
  austin: {
    label: "Austin, TX (78701)",
    streetAddress: "600 Congress Ave, Suite 1200",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "US",
  },
  ontario_ca: {
    label: "Ontario / LA, CA (91761)",
    streetAddress: "2855 E Guasti Rd",
    city: "Ontario",
    state: "CA",
    postalCode: "91761",
    country: "US",
  },
  seattle: {
    label: "Seattle, WA (98101)",
    streetAddress: "400 Pine St, Suite 400",
    city: "Seattle",
    state: "WA",
    postalCode: "98101",
    country: "US",
  },
  new_york: {
    label: "New York, NY (10001)",
    streetAddress: "350 Fifth Ave, Floor 27",
    city: "New York",
    state: "NY",
    postalCode: "10001",
    country: "US",
  },
};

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

function formatDestination(value?: AddressPoint | string): string {
  if (typeof value === "string") return value;
  return value ? [value.streetAddress, value.city, [value.state, value.postalCode].filter(Boolean).join(" "), value.country].filter(Boolean).join(", ") : "";
}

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

const pickupName = getShipmentPickupLocationLabel;

function rangeLabel(count: number, visible: number, noun: string) {
  return `Showing ${Math.min(visible, count)} of ${count.toLocaleString()} ${noun}`;
}

function SearchField({ id, label, value, onChange, onKeyDown }: {
  id: string; label: string; value: string; onChange: (value: string) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
}) {
  return <label className={styles.search}>
    <SearchOutlined aria-hidden="true" />
    <input type="search" aria-label={label} placeholder={label} value={value}
      data-testid={id} onChange={event => onChange(event.target.value)} onKeyDown={onKeyDown} />
  </label>;
}

function Badge({ children, tone }: { children: ReactNode; tone?: "green" | "amber" }) {
  return <span className={styles.badge} data-tone={tone}>{children}</span>;
}

function MoreRows({ count, limit, increase, noun }: { count: number; limit: number; increase: () => void; noun: string }) {
  if (!count) return null;
  return <div className={styles.more}><small>{rangeLabel(count, limit, noun)}</small>
    {count > limit && <button type="button" className={styles.secondary} onClick={increase}>Show more {noun}</button>}
  </div>;
}

type Shipment = ReturnType<typeof getAllocationShipments>[number];
type PackageChoice = ReturnType<typeof getPackageChoices>[number];

function packageChoiceId(choice: PackageChoice): string {
  return "boxId" in choice.target ? choice.target.boxId : choice.target.packageKey;
}

function makeQuote(shipment: Shipment, shipmentId: string | number, destination?: AddressPoint | string): AllocationQuoteRequest {
  const { location, products, boxes, totalQuantity, totalWeightKgs } = shipment;
  const productById = new Map(products.map(product => [String(product.lineId), product]));
  const request: CustomShipmentAllocationRequest = {
    shipmentId: `${shipmentId}-${location.pickupLocationId}`, pickupLocation: location, destination,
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
  shipmentId = "Allocation", pickupLocations, products, packageOptions, currency = "USD",
  couriers, initialCouriers, onGetCarriers, onSelectCourier, onRemoveShipment,
  initialPickupLocationId, initialSelectedLocationIds, initialSelectedProductId,
  deliveryAddress, autoSuggest = false, onAllocationChange,
}: CustomShipmentAllocationCardProps<C>): JSX.Element {
  const titleId = useId();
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
  const [activeLineId, setActiveLineId] = useState<string>();
  const [view, setView] = useState<"draft" | "edit" | "rates">("draft");
  const [step, setStep] = useState<"pickup" | "package">("pickup");
  const [locationId, setLocationId] = useState<number>();
  const [targetId, setTargetId] = useState<string>();
  const [packageQuantities, setPackageQuantities] = useState<Record<string, string>>({});
  const [editingPlacement, setEditingPlacement] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [locationSearch, setLocationSearch] = useState("");
  const [locationLimit, setLocationLimit] = useState(4);
  const [browseLocations, setBrowseLocations] = useState(false);
  const [packageSearch, setPackageSearch] = useState("");
  const [packageLimit, setPackageLimit] = useState(PAGE_SIZE);
  const [shipmentSearch, setShipmentSearch] = useState("");
  const [shipmentLimit, setShipmentLimit] = useState(PAGE_SIZE);
  const [quoteOnly, setQuoteOnly] = useState(false);
  const [detailsId, setDetailsId] = useState<number>();
  const [compareId, setCompareId] = useState<number>();
  const [comparedCourier, setComparedCourier] = useState<C>();
  const pendingFocus = useRef<"pickup" | "package" | "queue" | "rates" | "compare" | undefined>();
  const initialProductRef = useRef(initialSelectedProductId);

  const progress = useMemo(() => {
    const counts = new Map<string, number>();
    for (const box of draft.boxes) {
      for (const [id, count] of Object.entries(box.items)) counts.set(id, (counts.get(id) ?? 0) + count);
    }
    return counts;
  }, [draft]);
  const openLines = model.lines.filter(line => (progress.get(line.id) ?? 0) < line.quantity);
  const activeLine = model.lines.find(line => line.id === activeLineId);
  const activePlacements = useMemo(() => {
    if (!activeLine) return [];
    const placements: Array<{
      box: AllocationBox;
      location: RankedAllocationLocation | undefined;
      quantity: number;
      otherItems: Array<{ lineId: string; title: string; quantity: number }>;
    }> = [];
    for (const box of draft.boxes) {
      const qty = box.items[activeLine.id] ?? 0;
      if (qty > 0) {
        const loc = model.locationById.get(box.locationId);
        const otherItems = Object.entries(box.items)
          .filter(([id, count]) => id !== activeLine.id && count > 0)
          .map(([id, count]) => {
            const line = model.lineById.get(id);
            const title = line?.product.product.title ?? id;
            const variantDesc = line?.product.variant
              ? [line.product.variant.sizeLabel, line.product.variant.colorLabel].filter(Boolean).join(" · ")
              : "";
            return {
              lineId: id,
              title: variantDesc ? `${title} (${variantDesc})` : title,
              quantity: count,
            };
          });
        placements.push({ box, location: loc, quantity: qty, otherItems });
      }
    }
    return placements;
  }, [draft.boxes, activeLine, model]);
  const baseline = useMemo(() =>
    activeLineId && editingPlacement ? removeLineAllocation(draft, activeLineId) : draft,
  [activeLineId, editingPlacement, draft]);
  const lineProgress = activeLine ? getAllocationProgress(model, baseline, activeLine.id) : undefined;
  const lineLocation = lastLocation ?? (initialPickupLocationId !== undefined ? initialPickupLocationId : initialSelectedLocationIds?.[0]);

  const locationChoices = useMemo(() => activeLineId && view === "edit" && step === "pickup"
    ? getLocationChoices(model, baseline, activeLineId, lineLocation, locationSearch) : [],
  [model, baseline, activeLineId, lineLocation, locationSearch, view, step]);
  const recommendation = locationChoices.find(choice => choice.recommended) ?? locationChoices[0];
  const packageChoices = useMemo(() => activeLineId && locationId !== undefined && view === "edit" && step === "package"
    ? getPackageChoices(model, baseline, activeLineId, locationId) : [],
  [model, baseline, activeLineId, locationId, view, step]);
  const location = pickupLocations.find(entry => entry.pickupLocationId === locationId);
  const shipments = useMemo(() => getAllocationShipments(model, draft), [model, draft]);
  const quoteRequests = useMemo(() => shipments.map(shipment => makeQuote(shipment, shipmentId, quoteDestination)),
    [shipments, shipmentId, quoteDestination]);
  const requestByLocation = useMemo(() => new Map(quoteRequests.map(request => [request.locationId, request])), [quoteRequests]);
  const allocationChange = useRef(onAllocationChange);
  allocationChange.current = onAllocationChange;
  useEffect(() => { allocationChange.current?.(quoteRequests.map(quote => quote.request)); }, [quoteRequests]);

  const staticRates = couriers ?? initialCouriers;
  const canQuote = Boolean(onGetCarriers || staticRates);
  const quotes = useAllocationQuotes(quoteRequests, async request =>
    onGetCarriers ? onGetCarriers(request) : Array.isArray(staticRates) ? staticRates
      : staticRates?.[request.pickupLocation.pickupLocationId] ?? [], onSelectCourier);
  const activeQuoteRequest = compareId == null ? undefined : requestByLocation.get(compareId);
  const activeQuote = activeQuoteRequest ? quotes.matchingQuote(activeQuoteRequest) : undefined;
  const quoteCounts = quoteRequests.reduce((counts, request) => {
    const result = quotes.matchingQuote(request);
    if (result?.status === "quoted") { counts.quoted++; counts.cost += result.selected.rate; }
    if (result?.status === "failed") counts.failed++;
    return counts;
  }, { quoted: 0, failed: 0, cost: 0 });

  function selectProduct(line: AllocationLine, fromNext = false, currentDraft = draft) {
    setActiveLineId(line.id);
    setEditingPlacement(getAllocationProgress(model, currentDraft, line.id).remaining === 0);
    setLocationSearch("");
    setLocationLimit(4);
    setBrowseLocations(false);
    setPackageSearch("");
    setPackageLimit(PAGE_SIZE);
    setLocationId(undefined);
    setTargetId(undefined);
    setPackageQuantities({});
    setError("");
    if (!fromNext) setMessage("");
    setStep("pickup");
    setView("edit");
    pendingFocus.current = "pickup";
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
    const roots = { pickup: editorRef.current, package: editorRef.current, queue: queueRef.current, rates: quoteRef.current, compare: quoteRef.current };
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
    if (!options.length) return;
    const best = options.find(option => option.recommended) ?? options[0];
    setLocationId(id);
    setTargetId(packageChoiceId(best));
    setPackageSearch("");
    setPackageLimit(PAGE_SIZE);
    setStep("package");
    setError("");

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
    if (preAllocated === 0 && best) {
      initial[packageChoiceId(best)] = String(Math.min(toPlace, best.maxQuantity));
    }
    setPackageQuantities(initial);
    pendingFocus.current = "package";
  }

  function handlePackageQuantityChange(id: string, value: string, max: number) {
    setError("");
    const digitsOnly = value.replace(/[^\d]/g, "");
    if (digitsOnly === "") {
      setPackageQuantities(prev => ({ ...prev, [id]: "" }));
      return;
    }
    const num = parseInt(digitsOnly, 10);
    const clamped = Math.min(num, max);
    setPackageQuantities(prev => ({ ...prev, [id]: String(clamped) }));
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
    const nextDraft = currentDraft;
    const remaining = getAllocationProgress(model, nextDraft, activeLine.id).remaining;
    setDraft(nextDraft);
    setLastLocation(pickup);
    setAccepted(current => {
      const next = new Set(current);
      if (remaining === 0) next.add(activeLine.id);
      else next.delete(activeLine.id);
      return next;
    });
    const label = pickupLocations.find(entry => entry.pickupLocationId === pickup);
    setMessage(`${totalCount} units placed${label ? ` at ${pickupName(label)}` : ""}.${remaining ? ` ${remaining} still to place.` : ""}`);
    if (remaining > 0) { selectProduct(activeLine, true, nextDraft); return; }

    const at = model.lines.indexOf(activeLine);
    const later = model.lines.slice(at + 1);
    const next = later.find(line => getAllocationProgress(model, nextDraft, line.id).remaining > 0)
      ?? model.lines.slice(0, at).find(line => getAllocationProgress(model, nextDraft, line.id).remaining > 0)
      ?? later.find(line => !accepted.has(line.id));
    if (next) {
      setProductSearch("");
      selectProduct(next, true, nextDraft);
    } else {
      setActiveLineId(undefined);
      setView("draft");
      pendingFocus.current = "queue";
    }
  }

  const totalToPlace = activeLine ? getAllocationProgress(model, baseline, activeLine.id).remaining : 0;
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
    if (!recommendation || !activeLine) return;
    const id = recommendation.location.pickupLocationId;
    const options = getPackageChoices(model, baseline, activeLine.id, id);
    const best = options.find(option => option.recommended) ?? options[0];
    if (best) commitMulti(id, [{ choice: best, count: best.maxQuantity }]);
  }

  function clearLine() {
    if (!activeLine) return;
    remember();
    const nextDraft = removeLineAllocation(draft, activeLine.id);
    setDraft(nextDraft);
    setAccepted(previous => new Set([...previous].filter(id => id !== activeLine.id)));
    setMessage(`${activeLine.product.product.title} returned to the unplaced queue.`);
    setPackageQuantities({});
    selectProduct(activeLine, true, nextDraft);
  }

  function undoPlacement() {
    if (!undo) return;
    setDraft(undo.draft);
    setAccepted(undo.accepted);
    setLastLocation(undo.lastLocation);
    setUndo(undefined);
    setMessage("Previous draft restored.");
    const previous = model.lines.find(line => line.id === undo.lineId);
    if (previous) selectProduct(previous, true, undo.draft);
    else setView("draft");
  }

  function removeShipment(shipment: Shipment) {
    remember();
    const id = shipment.location.pickupLocationId;
    const next = removeLocationAllocation(draft, id);
    setDraft(next);
    setAccepted(previous => new Set([...previous].filter(lineId => getAllocationProgress(model, next, lineId).remaining === 0)));
    setDetailsId(undefined);
    setMessage(`Shipment at ${pickupName(shipment.location)} removed. Its units are back in the queue.`);
    onRemoveShipment?.(id);
  }

  const productQuery = productSearch.trim().toLowerCase();
  const queue = model.lines.filter(line => {
    if (!productQuery) return true;
    const identity = productIdentity(line);
    return [identity.title, identity.sku, identity.brand, identity.sizeLabel, identity.colorLabel, line.id]
      .some(value => value?.toLowerCase().includes(productQuery));
  });
  const shipmentQuery = shipmentSearch.trim().toLowerCase();
  const filteredShipments = shipments.filter(shipment => {
    const id = shipment.location.pickupLocationId;
    const quote = quotes.matchingQuote(requestByLocation.get(id)!);
    return (!quoteOnly || view !== "rates" || quote?.status !== "quoted") &&
      (!shipmentQuery || [pickupName(shipment.location), shipment.location.address?.city, shipment.location.address?.postalCode, String(id)]
        .some(value => value?.toLowerCase().includes(shipmentQuery)));
  });
  const matchingPackages = packageChoices.filter(choice => !packageSearch.trim() ||
    choice.option.packageInfo.packageName.toLowerCase().includes(packageSearch.trim().toLowerCase()));

  function startQuotes() {
    setView("rates");
    setQuoteOnly(false);
    setCompareId(undefined);
    setShipmentSearch("");
    setShipmentLimit(PAGE_SIZE);
    pendingFocus.current = "rates";
    void quotes.run();
  }

  function openCompare(id: number, selected: C) {
    setCompareId(id);
    setComparedCourier(selected);
    pendingFocus.current = "compare";
  }

  return (
    <section className={styles.workspace} data-testid="allocation-card" aria-labelledby={titleId}>
      <div className={styles.context}>
        <Badge tone="green">{shipmentId}</Badge>
        {deliveryAddress && <span><PlaceOutlined aria-hidden="true" />Deliver to {formatDestination(deliveryAddress)}</span>}
      </div>
      <header className={styles.header}>
        <div><h2 id={titleId}>Custom shipment allocation</h2>
          <p>Allocate products to packages and pickup locations to build shipments.</p></div>
        {view !== "draft" && <button type="button" className={styles.secondary} onClick={() => {
          setView("draft"); setCompareId(undefined); setShipmentSearch(""); setShipmentLimit(PAGE_SIZE);
        }}>{view === "rates" ? "Back to allocation" : "Review shipments"}</button>}
      </header>

      {view !== "rates" && <div className={styles.columns}>
        <aside className={styles.panel} ref={queueRef} aria-label="Product queue">
          <div className={styles.sectionHead}><h3>Products</h3><Badge>{model.lines.length.toLocaleString()} lines</Badge></div>
          <SearchField id="allocation-product-search" label="Search by product or SKU" value={productSearch}
            onChange={value => setProductSearch(value)}
            onKeyDown={event => { if (event.key === "Enter" && queue[0]) selectProduct(queue[0]); }} />
          <div className={styles.queue}>
            {queue.map(line => {
              const placed = progress.get(line.id) ?? 0;
              const isFullyPlaced = placed >= line.quantity && line.quantity > 0;
              const selected = activeLineId === line.id && view === "edit";
              const lineBoxes = draft.boxes.filter(box => (box.items[line.id] ?? 0) > 0);
              const boxCount = lineBoxes.length;
              return <button type="button" key={line.id} className={styles.product}
                data-testid={`allocation-product-${line.id}`}
                data-fully-placed={isFullyPlaced}
                aria-pressed={selected}
                onClick={() => selectProduct(line)}>
                <GridProductDetailsCell
                  density="compact"
                  imageSize={42}
                  imageInteractive={false}
                  showCategories={false}
                  multilineTitle
                  showSku={false}
                  data={productIdentity(line)}
                  testId={`allocation-identity-${line.id}`}
                />
                <small className={isFullyPlaced ? styles.fullyPlacedMeta : undefined}>
                  {isFullyPlaced && <CheckCircleOutline aria-hidden="true" />}
                  {placed} / {line.quantity} placed{boxCount > 1 ? ` across ${boxCount} packages` : boxCount === 1 ? ` · 1 package` : ""} · {placed < line.quantity ? placed ? "Partial" : "Needs review" : "Placed"}
                </small>
              </button>;
            })}
            {queue.length === 0 && <p className={styles.empty}>{model.lines.length ? "No products match your search." : "No order lines to allocate."}</p>}
          </div>
          <div className={styles.queueFooter} data-testid="allocation-queue-footer">
            <span>{productSearch.trim() ? `${queue.length.toLocaleString()} matching of ${model.lines.length.toLocaleString()} products` : `${model.lines.length.toLocaleString()} products`}</span>
          </div>
        </aside>

        {view === "edit" && activeLine ? <section ref={editorRef} className={styles.panel} aria-label="Allocation editor">
          <div className={styles.steps} data-testid="allocation-step">
            <span>Product selected</span><ArrowForwardOutlined aria-hidden="true" />
            <span aria-current={step === "pickup" ? "step" : undefined}>Pickup location</span><ArrowForwardOutlined aria-hidden="true" />
            <span aria-current={step === "package" ? "step" : undefined}>Package & quantity</span>
          </div>
          <div className={styles.active}>
            <GridProductDetailsCell
              density="compact"
              imageSize={46}
              showCategories={false}
              multilineTitle
              data={productIdentity(activeLine)}
            />
            <Badge tone={editingPlacement ? undefined : "green"}>{editingPlacement ? "Editing placement" : `${lineProgress?.remaining ?? 0} to place`}</Badge>
          </div>
          <p className={styles.helper} data-testid="allocation-remaining">
            {lineProgress?.remaining ?? 0} units to place{editingPlacement ? " in this edit. The current placement stays in the draft until you save." : "."}
          </p>

          {activePlacements.length > 0 && (
            <div className={styles.currentPlacements} data-testid="allocation-current-placements">
              <div className={styles.currentPlacementsHead}>
                <Inventory2Outlined aria-hidden="true" />
                <span>
                  Current placement in draft ({activePlacements.reduce((sum, p) => sum + p.quantity, 0)} of {activeLine.quantity} units placed across {activePlacements.length} {activePlacements.length === 1 ? "package" : "packages"})
                </span>
              </div>
              <div className={styles.placementList}>
                {activePlacements.map(({ box, location: loc, quantity: placedQty, otherItems }) => (
                  <button
                    type="button"
                    key={box.id}
                    className={styles.placementItem}
                    onClick={() => {
                      chooseLocation(box.locationId);
                      setTargetId(box.id);
                    }}
                    title="Click to view or edit this package placement"
                  >
                    <div className={styles.placementTitleRow}>
                      <div className={styles.placementBoxHeader}>
                        <span className={styles.placementBoxBadge}>Box {box.packageNumber}</span>
                        <strong className={styles.placementBoxTitle}>{box.option.packageInfo.packageName}</strong>
                      </div>
                      <Badge tone="green">{placedQty} {placedQty === 1 ? "unit" : "units"}</Badge>
                    </div>
                    <div className={styles.placementMeta}>
                      <span className={styles.placementLocationRow}>
                        <PlaceOutlined aria-hidden="true" />
                        {loc ? pickupName(loc) : `Location #${box.locationId}`} · Package total: {box.quantity} items ({box.totalWeightKgs.toLocaleString(undefined, { maximumFractionDigits: 2 })} kg)
                      </span>
                      {otherItems.length > 0 && (
                        <span className={styles.placementOtherItems}>
                          Shared with: {otherItems.map(item => `${item.quantity} × ${item.title}`).join(", ")}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "pickup" ? <>
            <div className={styles.sectionHead}>
              <div><h3>Choose a pickup location</h3><p>Nearby locations with both product stock and packaging come first.</p></div>
              <button type="button" className={styles.secondary} onClick={() => {
                setBrowseLocations(!browseLocations); setLocationLimit(browseLocations ? 4 : PAGE_SIZE); setLocationSearch("");
              }}>{browseLocations ? "Show recommendations" : "Browse pickup locations"}</button>
            </div>
            <SearchField id="allocation-location-search" label={`Search ${pickupLocations.length.toLocaleString()} pickup locations`}
              value={locationSearch} onChange={value => { setLocationSearch(value); setLocationLimit(PAGE_SIZE); }}
              onKeyDown={event => {
                if (event.key === "Enter" && recommendation) chooseLocation(recommendation.location.pickupLocationId);
              }} />
            <div className={styles.results}>
              {locationChoices.slice(0, locationLimit).map(choice => {
                const pickup = choice.location;
                const id = pickup.pickupLocationId;
                const unitsPlacedHere = draft.boxes
                  .filter(b => b.locationId === id)
                  .reduce((sum, b) => sum + (b.items[activeLine.id] ?? 0), 0);
                return <button type="button" key={id} className={styles.choice}
                  data-testid={`allocation-location-${id}`} data-recommended={id === recommendation?.location.pickupLocationId}
                  onClick={() => chooseLocation(id)}>
                  <PlaceOutlined aria-hidden="true" />
                  <span><strong>{pickupName(pickup)}</strong>
                    <small>{[pickup.address?.city, pickup.address?.state, pickup.address?.postalCode].filter(Boolean).join(" ")}
                      {pickup.distanceMiles != null && ` · ${pickup.estimatedDistance ? "Approx. " : ""}${pickup.distanceMiles} mi`}
                      {` · ${choice.stock} in stock · ${choice.packable} packable`}
                      {unitsPlacedHere > 0 && ` · ${unitsPlacedHere} units already in draft here`}
                    </small>
                  </span>
                  {choice.recommended && <Badge tone="green">Recommended</Badge>}
                </button>;
              })}
              {!locationChoices.length && <p className={styles.empty}>
                {locationSearch ? "No eligible pickup locations match your search." : "No pickup location has both available stock and compatible packaging for this line."}
              </p>}
            </div>
            <MoreRows count={locationChoices.length} limit={locationLimit} noun="pickup locations" increase={() => setLocationLimit(value => value + PAGE_SIZE)} />
            <div className={styles.actions}>
              {(progress.get(activeLine.id) ?? 0) > 0 && <button type="button" className={styles.secondary} onClick={clearLine}>Clear line</button>}
              {recommendation && <button type="button" className={styles.secondary} onClick={placeSuggested}>Use suggested placement</button>}
            </div>
          </> : <>
            {location && <ShipmentPickupLocationDetails location={location} testId="allocation-pickup-details" />}
            <div className={styles.sectionHead}><div><h3>Choose a package</h3>
              <p>Use a compatible open package or choose a new one.</p></div>
              <button type="button" className={styles.secondary} onClick={() => {
                setStep("pickup"); setError(""); pendingFocus.current = "pickup";
              }}>Change pickup</button>
            </div>
            {packageChoices.length > PAGE_SIZE && <SearchField id="allocation-package-search" label="Search packages"
              value={packageSearch} onChange={value => { setPackageSearch(value); setPackageLimit(PAGE_SIZE); }} />}
            <div className={styles.results} aria-label="Package choices">
              {matchingPackages.slice(0, packageLimit).map(choice => {
                const id = packageChoiceId(choice);
                const info = choice.option.packageInfo;
                const dims = [info.length, info.breadth, info.height];
                const title = choice.box ? `Box ${choice.box.packageNumber} · ${info.packageName}` : info.packageName;
                const qtyVal = packageQuantities[id] ?? "";
                const isAllocated = parseInt(qtyVal, 10) > 0;

                return <div
                  key={id}
                  className={styles.choice}
                  data-testid={`allocation-package-${id}`}
                  data-allocated={isAllocated}
                  aria-pressed={id === targetId}
                  onClick={() => {
                    setTargetId(id);
                    const inputEl = document.getElementById(`pkg-qty-${id}`);
                    inputEl?.focus();
                  }}
                >
                  <Inventory2Outlined aria-hidden="true" />
                  <div className={styles.choiceBody}>
                    <strong>{title}</strong>
                    <small>
                      {dims.every(value => value != null) && `${dims.join(" × ")} cm · `}
                      {choice.box
                        ? `Can fit up to ${choice.maxQuantity} more ${choice.maxQuantity === 1 ? "unit" : "units"}`
                        : `Fits up to ${choice.maxQuantity} ${choice.maxQuantity === 1 ? "unit" : "units"}`}
                      {!choice.fitVerified && " · Fit needs confirmation"}
                    </small>
                  </div>
                  <div className={styles.choiceActions} onClick={e => e.stopPropagation()}>
                    {choice.recommended && <Badge tone="green">Recommended</Badge>}
                    <div className={styles.choiceQtyInputWrapper}>
                      <input
                        id={`pkg-qty-${id}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={choice.maxQuantity}
                        step={1}
                        value={qtyVal}
                        onChange={e => handlePackageQuantityChange(id, e.target.value, choice.maxQuantity)}
                        onKeyDown={e => {
                          if (e.key === "Enter") handleSubmitAllocations(e);
                        }}
                        className={styles.choiceQtyInput}
                        aria-label={`Quantity for ${title}`}
                        placeholder="0"
                      />
                      <span className={styles.choiceQtyUnit}>units</span>
                    </div>
                  </div>
                </div>;
              })}
              {!matchingPackages.length && <p className={styles.empty}>No eligible packages match.</p>}
            </div>
            <MoreRows count={matchingPackages.length} limit={packageLimit} noun="packages" increase={() => setPackageLimit(value => value + PAGE_SIZE)} />

            <div className={styles.packageBottomBar}>
              <button
                type="button"
                className={styles.primary}
                disabled={!validMultiAllocation}
                onClick={handleSubmitAllocations}
                data-testid="allocation-place-next"
              >
                Place &amp; next <ArrowForwardOutlined aria-hidden="true" />
              </button>
              <div className={styles.remainderBox} data-testid="allocation-remainder">
                {remainder === 0 ? (
                  <span className={styles.remainderSuccess}>
                    <CheckCircleOutline aria-hidden="true" /> All {totalToPlace} units allocated across selected packages
                  </span>
                ) : remainder > 0 ? (
                  <span className={styles.remainderPending}>
                    <strong>{remainder}</strong> {remainder === 1 ? "unit" : "units"} remaining to place ({totalAllocated} of {totalToPlace} allocated)
                  </span>
                ) : (
                  <span className={styles.remainderError}>
                    Overallocated by {-remainder} {remainder === -1 ? "unit" : "units"}. Total cannot exceed {totalToPlace} units.
                  </span>
                )}
              </div>
            </div>
          </>}
          {error && <p className={styles.error} role="alert">{error}</p>}
        </section> : <section className={styles.panel} data-testid="allocation-shipments" aria-label="Draft shipments">
          <div className={styles.sectionHead}><div><h3>Shipments by pickup location</h3>
            <p>Review the packed draft. Unplaced units are excluded from quotes.</p></div></div>
          <SearchField id="allocation-shipment-search" label="Find a shipment or pickup location" value={shipmentSearch}
            onChange={value => { setShipmentSearch(value); setShipmentLimit(PAGE_SIZE); }} />
          <div className={styles.results}>
            {filteredShipments.slice(0, shipmentLimit).map(shipment => {
              const id = shipment.location.pickupLocationId;
              return <div key={id} className={styles.shipment} data-testid={`allocation-shipment-${id}`}>
                <button type="button" className={styles.choice} aria-expanded={detailsId === id}
                  onClick={() => setDetailsId(detailsId === id ? undefined : id)}>
                  <PlaceOutlined aria-hidden="true" />
                  <span><strong>{pickupName(shipment.location)}</strong>
                    <small>{shipment.products.length} lines · {shipment.totalQuantity} units · {shipment.boxes.length} packages · {shipment.totalWeightKgs.toLocaleString(undefined, { maximumFractionDigits: 3 })} kg</small></span>
                  <Badge>{detailsId === id ? "Hide details" : "Details"}</Badge>
                </button>
                {detailsId === id && <div className={styles.detail}>
                  <ShipmentPickupLocationDetails location={shipment.location} testId={`allocation-origin-${id}`} />
                  <ul>{shipment.boxes.map(box => <li key={box.id}><strong>{box.option.packageInfo.packageName}</strong>
                    <span>{box.quantity} units · {box.totalWeightKgs.toLocaleString(undefined, { maximumFractionDigits: 3 })} kg{!box.fitVerified && " · Fit needs confirmation"}</span>
                    <ul>{Object.entries(box.items).map(([lineId, units]) => {
                      const itemLine = model.lines.find(line => line.id === lineId);
                      const itemTitle = itemLine?.product.product.title ?? lineId;
                      const variantDesc = itemLine?.product.variant
                        ? [itemLine.product.variant.sizeLabel, itemLine.product.variant.colorLabel].filter(Boolean).join(" · ")
                        : "";
                      return <li key={lineId}>
                        {variantDesc ? `${itemTitle} (${variantDesc})` : itemTitle} · {units}
                      </li>;
                    })}</ul>
                  </li>)}</ul>
                  <button type="button" className={styles.secondary} onClick={() => removeShipment(shipment)}>Remove shipment</button>
                </div>}
              </div>;
            })}
            {!filteredShipments.length && <p className={styles.empty}>{shipmentSearch ? "No shipments match your search." : "No packed shipments yet. Select a product to get started."}</p>}
          </div>
          <MoreRows count={filteredShipments.length} limit={shipmentLimit} noun="shipments" increase={() => setShipmentLimit(value => value + PAGE_SIZE)} />
        </section>}
      </div>}

      {view === "rates" && <section ref={quoteRef} className={styles.rates} aria-label="Courier review">
        <div className={styles.summary}>
          <LocalShippingOutlined aria-hidden="true" />
          <div><strong tabIndex={-1} data-testid="allocation-rate-title">Review courier rates</strong>
            <p aria-live="polite">{quoteCounts.quoted} of {shipments.length} shipments quoted{quotes.running ? " · Getting rates…" : quoteCounts.failed ? ` · ${quoteCounts.failed} need a retry` : ""}</p></div>
          <span><Badge tone="green">Lowest valid rate selected</Badge></span>
          {quoteCounts.failed > 0 && <button type="button" className={styles.secondary}
            disabled={quotes.running} onClick={() => void quotes.run(true)}>Retry failed quotes</button>}
        </div>
        {activeQuote?.status === "quoted" && activeQuoteRequest ? <AvailableCouriersCard
          card title={pickupName(activeQuoteRequest.request.pickupLocation)}
          subtitle={`${activeQuoteRequest.request.shipmentId} · ${activeQuoteRequest.request.packages.length} packages · ${activeQuoteRequest.request.totalWeightKgs} kg`}
          couriers={activeQuote.rates} selectedCourier={comparedCourier ?? activeQuote.selected}
          onSelectCourier={setComparedCourier} currency={currency} initialVisibleCount={0}
          showDeliveryEstimate={false} showMetadata={false} dataTestId="allocation-courier-comparison"
          footer={<div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={() => setCompareId(undefined)}>Cancel</button>
            <button type="button" className={styles.primary} onClick={() => {
              const chosen = comparedCourier ?? activeQuote.selected;
              if (chosen !== activeQuote.selected) quotes.select(activeQuoteRequest, chosen);
              setCompareId(undefined);
            }}>Use selected courier</button>
          </div>}
        /> : <div className={styles.panel}>
          <div className={styles.sectionHead}><h3>Courier selections</h3>
            <button type="button" className={styles.secondary} aria-pressed={quoteOnly}
              onClick={() => { setQuoteOnly(!quoteOnly); setShipmentLimit(PAGE_SIZE); }}>Needs a rate</button></div>
          <SearchField id="allocation-shipment-search" label="Search shipments for rates" value={shipmentSearch}
            onChange={value => { setShipmentSearch(value); setShipmentLimit(PAGE_SIZE); }} />
          <div className={styles.results}>
            {filteredShipments.slice(0, shipmentLimit).map(shipment => {
              const id = shipment.location.pickupLocationId;
              const quote = quotes.matchingQuote(requestByLocation.get(id)!);
              return <div key={id} className={styles.rateRow} data-testid={`allocation-quote-${id}`}>
                <div><strong>{pickupName(shipment.location)}</strong><small>{shipment.boxes.length} packages · {shipment.totalWeightKgs} kg</small></div>
                {quote?.status === "quoted" ? <>
                  <div><strong>{quote.selected.courierName}</strong><small>{quote.selected.estimatedDeliveryDays}</small></div>
                  <strong>{money(quote.selected.rate, currency)}</strong>
                  <button type="button" className={styles.secondary} onClick={() => openCompare(id, quote.selected)}>Compare services</button>
                </> : <Badge tone={quote?.status === "failed" ? "amber" : undefined}>
                  {quote?.status === "failed" ? quote.message : quote?.status === "loading" ? "Getting rates…" : "Needs a rate"}
                </Badge>}
              </div>;
            })}
            {!filteredShipments.length && <p className={styles.empty}>No shipments match this filter.</p>}
          </div>
          <MoreRows count={filteredShipments.length} limit={shipmentLimit} noun="shipments" increase={() => setShipmentLimit(value => value + PAGE_SIZE)} />
        </div>}
        <div className={styles.summary}><div><strong>{money(quoteCounts.cost, currency)} selected shipping total</strong>
          <p>Across {quoteCounts.quoted} quoted shipments.</p></div></div>
      </section>}

      <div className={styles.bottom}>
        <div data-testid="allocation-status" role="status">
          <strong>{draft.boxes.length} packages across {shipments.length} shipments</strong>
          <p>{message || (openLines.length ? `${openLines.length} lines still need review.` : "All order lines are placed.")}</p>
        </div>
        {undo && <button type="button" className={styles.secondary} onClick={undoPlacement}>Undo</button>}
        {canQuote && <button type="button" className={styles.primary} disabled={!shipments.length || quotes.running}
          onClick={startQuotes}><LocalShippingOutlined aria-hidden="true" />Get courier rates for all</button>}
      </div>
    </section>
  );
}
