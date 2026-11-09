import { useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { TextFieldInput } from "../Primitives";
import { PolyFormActionButton, PolyFormActionRow } from "../Content/PolyFormCards";
import { OpsModalDialog } from "../Dialog/OpsModalDialog";
import { AddressCards, type AddressCardData } from "../Customer/AddressCards";
import { FulfillmentShipmentCard } from "./FulfillmentShipmentCard";
import { Icon } from "../Content/shared";

export interface FulfillmentCourier {
  courierCompanyId: number;
  courierName: string;
  courierType: string;
  providerRateId?: string;
  providerImage?: string;
  description?: string;
  rate: number;
  estimatedDeliveryDays: string;
  etd?: string;
  etdHours?: number;
  edd?: string;
  rating?: number;
  deliveryPerformance?: number;
  pickupPerformance?: number;
  rtoPerformance?: number;
  trackingPerformance?: number;
  rank?: string;
  city?: string;
  state?: string;
  postcode?: string;
  zone?: string;
  chargeWeight?: number;
  minWeight?: number;
  baseWeight?: string;
  airMaxWeight?: string;
  surfaceMaxWeight?: string;
  isSurface?: boolean;
  isHyperlocal?: boolean;
  realtimeTracking?: string;
  callBeforeDelivery?: string;
  podAvailable?: string;
  isRtoAddressAvailable?: boolean;
  pickupAvailability?: string;
  cutoffTime?: string;
  blocked?: number;
  cod?: number;
  courierOption?: Record<string, unknown>;
}

export interface FulfillmentProduct {
  productId: number;
  productVariantId?: number;
  title: string;
  variantLabel?: string;
  quantity: number;
  mainImageUrl?: string;
}

export interface FulfillmentPackage {
  packageId: number;
  packageName: string;
  length?: number;
  breadth?: number;
  height?: number;
  packingWeightLimit?: number;
  pricePerUnit?: number;
  availableQuantity: number;
}

export interface FulfillmentStock {
  productId: number;
  productVariantId?: number;
  locations: Array<{
    pickupLocationId: number;
    name: string;
    address: AddressCardData;
    availableStock: number;
    packages: FulfillmentPackage[];
  }>;
}

export interface FulfillmentShipment<C extends FulfillmentCourier = FulfillmentCourier> {
  pickupLocation?: {
    pickupLocationId: number;
    addressNickName?: string;
    address?: {
      streetAddress?: string; streetAddress2?: string; streetAddress3?: string;
      city?: string; state?: string; postalCode?: string; country?: string;
      nameOnAddress?: string; emailOnAddress?: string; phoneOnAddress?: string;
    };
  };
  totalWeightKgs: number;
  totalQuantity: number;
  products: Array<{
    product: { productId: number; title: string; mainImageUrl?: string };
    productVariantId?: number;
    variant?: { productVariantId: number; sizeLabel?: string; color?: string; colorLabel?: string;
      sku?: string; price?: number; currency?: string; images?: Record<string, string> };
    allocatedQuantity: number;
  }>;
  packagesUsed: Array<{
    packageInfo: { packageId: number; packageName: string; packageType: string;
      pricePerUnit?: number; length?: number; breadth?: number; height?: number; maxWeight?: number };
    quantityUsed: number;
    totalCost: number;
    totalWeightKgs?: number;
    productDetails?: Array<{ productId: number; productVariantId?: number; quantity: number }>;
  }>;
  packagingCost: number;
  availableCouriers: C[];
}

export interface FulfillmentPlan<C extends FulfillmentCourier = FulfillmentCourier> {
  success: boolean;
  errorMessage?: string;
  allCouriersAvailable?: boolean;
  totalPackagingCost: number;
  shipments?: FulfillmentShipment<C>[];
}

export interface FulfillmentChoices {
  lines: Array<{ productId: number; productVariantId?: number; locations: Record<number, number> }>;
  packages: Record<number, Record<number, number>>;
}

export interface FulfillmentSelection<C extends FulfillmentCourier> {
  optimizationResult: FulfillmentPlan<C>;
  courierSelections: Map<number, C>;
  totalShippingCost: number;
  totalPackagingCost: number;
}

export interface FulfillmentPlannerDialogProps<C extends FulfillmentCourier> {
  open: boolean;
  onClose: () => void;
  plan: FulfillmentPlan<C> | null;
  loading?: boolean;
  products: FulfillmentProduct[];
  currency?: string;
  destination?: string;
  loadInventory: () => Promise<FulfillmentStock[]>;
  calculateCustom?: (choices: FulfillmentChoices) => Promise<FulfillmentPlan<C> | null | undefined>;
  onConfirm: (selection: FulfillmentSelection<C>) => void;
}

const keyOf = (line: { productId: number; productVariantId?: number }): string =>
  `${line.productId}:${line.productVariantId ?? "legacy"}`;
const cheapestSelections = <C extends FulfillmentCourier>(plan: FulfillmentPlan<C> | null): Map<number, C> =>
  new Map((plan?.shipments ?? []).flatMap((shipment, index) => {
    const courier = [...(shipment?.availableCouriers ?? [])].filter(option => Number.isFinite(option.rate) && option.rate >= 0)
      .sort((a, b) => a.rate - b.rate)[0];
    return courier ? [[index, courier] as const] : [];
  }));

/** Reusable shipping planner. All visual presentation stays in OpsCards; network calls are injected. */
export function FulfillmentPlannerDialog<C extends FulfillmentCourier>({
  open, onClose, plan, loading = false, products, currency = "USD", destination,
  loadInventory, calculateCustom, onConfirm,
}: FulfillmentPlannerDialogProps<C>): JSX.Element {
  const modeTabId = useId();
  const [mode, setMode] = useState<"automatic" | "custom">("automatic");
  const [inventory, setInventory] = useState<FulfillmentStock[]>([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [error, setError] = useState("");
  const [allocations, setAllocations] = useState<Record<string, Record<number, number>>>({});
  const [boxes, setBoxes] = useState<Record<number, Record<number, number>>>({});
  const [customPlan, setCustomPlan] = useState<FulfillmentPlan<C> | null>(null);
  const [customLoading, setCustomLoading] = useState(false);
  const [selections, setSelections] = useState<Map<number, C>>(new Map());
  const [customSelections, setCustomSelections] = useState<Map<number, C>>(new Map());
  const inventoryLoader = useRef(loadInventory);
  inventoryLoader.current = loadInventory;
  useEffect(() => {
    if (!open) return;
    setMode("automatic"); setInventory([]); setAllocations({}); setBoxes({});
    setCustomPlan(null); setError("");
  }, [open]);
  useEffect(() => setSelections(cheapestSelections(plan)), [plan]);
  useEffect(() => {
    if (!open || mode !== "custom") return;
    let cancelled = false;
    setInventoryLoading(true);
    inventoryLoader.current().then(value => {
      if (!cancelled) { setInventory(value); setError(""); }
    }).catch(reason => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : "Unable to load available inventory.");
    }).finally(() => { if (!cancelled) setInventoryLoading(false); });
    return () => { cancelled = true; };
  }, [open, mode]);
  const activePlan = mode === "custom" ? customPlan : plan;
  const activeSelections = mode === "custom" ? customSelections : selections;
  const format = (amount: number): string => new Intl.NumberFormat(undefined, {
    style: "currency", currency, maximumFractionDigits: 2,
  }).format(amount);
  const allocatedOrigins = new Set(Object.values(allocations)
    .flatMap(values => Object.entries(values).filter(([, quantity]) => quantity > 0).map(([id]) => Number(id))));
  const fullyAllocated = (products?.length ?? 0) > 0 && products.every(product =>
    Object.values(allocations[keyOf(product)] ?? {}).reduce((sum, quantity) => sum + quantity, 0) === product.quantity);
  const allBoxesChosen = [...allocatedOrigins].every(id => Object.values(boxes[id] ?? {}).some(count => count > 0));
  const shipping = [...activeSelections.values()].reduce((sum, courier) => sum + courier.rate, 0);
  const shipments = activePlan?.shipments ?? [];
  const hasCompletePlan = Boolean(activePlan?.success && activePlan.allCouriersAvailable !== false
    && shipments.length > 0 && shipments.every(shipment => (shipment.availableCouriers?.length ?? 0) > 0));
  const hasCompleteSelection = hasCompletePlan
    && shipments.every((_, index) => activeSelections.has(index));
  const canConfirm = hasCompleteSelection;
  const unavailableCostLabel = activePlan
    ? "Unavailable"
    : loading || customLoading
      ? "Calculating…"
      : "—";
  const invalidateCustom = (): void => { setCustomPlan(null); setCustomSelections(new Map()); };
  const selectCourier = (index: number, courier: C): void => {
    const update = (previous: Map<number, C>) => new Map(previous).set(index, courier);
    if (mode === "custom") setCustomSelections(update); else setSelections(update);
  };
  const calculate = async (): Promise<void> => {
    if (!calculateCustom || !fullyAllocated || !allBoxesChosen) return;
    setCustomLoading(true); setError("");
    setCustomPlan(null); setCustomSelections(new Map());
    try {
      const result = await calculateCustom({
        lines: products.map(product => ({ ...product, locations: allocations[keyOf(product)] ?? {} })),
        packages: Object.fromEntries([...allocatedOrigins].map(id => [id,
          Object.fromEntries(Object.entries(boxes[id] ?? {}).filter(([, count]) => count > 0))])),
      });
      setCustomPlan(result ?? null);
      setCustomSelections(cheapestSelections(result ?? null));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to calculate this allocation."); }
    finally { setCustomLoading(false); }
  };
  const handleModeTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>): void => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    const tabs = Array.from(event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[role='tab']") ?? []);
    if (tabs.length < 2) return;
    event.preventDefault();
    const currentIndex = tabs.indexOf(event.currentTarget);
    const nextIndex = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1
      : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    const nextTab = tabs[nextIndex];
    nextTab?.focus();
    const nextMode = nextTab?.dataset.mode;
    if (nextMode === "automatic" || nextMode === "custom") setMode(nextMode);
  };
  return (
    <OpsModalDialog open={open} onClose={onClose} title="Shipping & packaging"
      subtitle={destination ? `Delivery to ${destination}` : "Choose pickup locations, packages, and a carrier."}
      maxWidth="xl" fullWidth dataTestId="fulfillment-planner"
      closeButtonLabel="Close shipping and packaging"
      closeButtonTestId="fulfillment-planner-close"
      classNames={{ paper: "ops-fulfillment-dialog", closeButton: "ops-fulfillment-close" }}
      actions={<div className="ops-fulfillment-footer">
        <div>
          <span>Packaging <strong>{hasCompletePlan ? format(activePlan!.totalPackagingCost) : unavailableCostLabel}</strong></span>
          <span>Shipping <strong>{hasCompleteSelection ? format(shipping) : hasCompletePlan ? "Select carrier" : unavailableCostLabel}</strong></span>
          <span className="ops-fulfillment-footer__total">Fulfillment <strong>{hasCompleteSelection
            ? format(shipping + activePlan!.totalPackagingCost)
            : hasCompletePlan ? "Select carrier" : unavailableCostLabel}</strong></span>
        </div>
        <PolyFormActionRow><PolyFormActionButton appearance="teal" className="ops-fulfillment-confirm-button"
            endIcon={<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 10h12m-5-5 5 5-5 5" /></svg>}
            disabled={!canConfirm || loading || customLoading}
            data-test-id="fulfillment-confirm" onClick={() => {
              if (activePlan && canConfirm) { onConfirm({ optimizationResult: activePlan,
                courierSelections: activeSelections, totalShippingCost: shipping,
                totalPackagingCost: activePlan.totalPackagingCost }); onClose(); }
            }}>Use selected shipping</PolyFormActionButton></PolyFormActionRow>
      </div>}>
      <div className="ops-fulfillment">
        <div className="ops-fulfillment-tabs" role="tablist" aria-label="Fulfillment method">
          <button type="button" role="tab" id={`${modeTabId}-automatic`} aria-controls={`${modeTabId}-panel`}
            aria-selected={mode === "automatic"} tabIndex={mode === "automatic" ? 0 : -1} data-mode="automatic"
            data-test-id="fulfillment-automatic-tab" onKeyDown={handleModeTabKeyDown}
            onClick={() => setMode("automatic")}>
            <span className="ops-fulfillment-tab__icon"><Icon name="spark" size={15} /></span>
            <span>Recommended</span>
          </button>
          {calculateCustom && <button type="button" role="tab" id={`${modeTabId}-custom`} aria-controls={`${modeTabId}-panel`}
            aria-selected={mode === "custom"} tabIndex={mode === "custom" ? 0 : -1} data-mode="custom"
            data-test-id="fulfillment-custom-tab" onKeyDown={handleModeTabKeyDown}
            onClick={() => setMode("custom")}>
            <span className="ops-fulfillment-tab__icon"><Icon name="map-pin" size={15} /></span>
            <span>Custom allocation</span>
          </button>}
        </div>
        <div className="ops-fulfillment-tabpanel" role="tabpanel" id={`${modeTabId}-panel`}
          aria-labelledby={`${modeTabId}-${mode}`} tabIndex={0}>
        {(loading || customLoading) && <p className="ops-fulfillment-notice" role="status">Finding packages and comparing carrier rates…</p>}
        {error && <p className="ops-fulfillment-error" role="alert">{error}</p>}
        {mode === "custom" && <>
          <div className="ops-fulfillment-intro"><h3>Choose where each variant ships from</h3>
            <p>Allocate every unit, then choose the boxes available at each selected pickup location.</p></div>
          {inventoryLoading && <p role="status">Loading variant stock…</p>}
          {!inventoryLoading && products.map(product => {
            const stock = inventory.find(item => keyOf(item) === keyOf(product));
            const allocated = Object.values(allocations[keyOf(product)] ?? {}).reduce((sum, quantity) => sum + quantity, 0);
            return <section className="ops-fulfillment-card" key={keyOf(product)}>
              <header><div><h3>{product.title}</h3><p>Size/variant: {product.variantLabel || "Default"}</p></div>
                <span className={allocated === product.quantity ? "ops-fulfillment-badge is-ready" : "ops-fulfillment-badge"}>
                  {allocated} / {product.quantity} allocated</span></header>
              {!stock?.locations.length && <p className="ops-fulfillment-error">No currently available stock for this variant.</p>}
              <div className="ops-fulfillment-stock">
                {stock?.locations.map(location => <div key={location.pickupLocationId} className="ops-fulfillment-stock__row">
                  <div><strong>{location.name}</strong><p>{[location.address.city, location.address.state, location.address.postalCode].filter(Boolean).join(", ")}</p>
                    <small>{location.availableStock.toLocaleString()} available</small></div>
                  <TextFieldInput type="number" label="Quantity" variant="outlined" size="small"
                    value={allocations[keyOf(product)]?.[location.pickupLocationId] ?? 0}
                    inputProps={{ min: 0, max: Math.min(location.availableStock, product.quantity),
                      "data-test-id": `fulfillment-allocation-${product.productVariantId ?? product.productId}-${location.pickupLocationId}` }}
                    onChange={(event: ChangeEvent<HTMLInputElement>) => {
                      const number = Math.max(0, Math.min(location.availableStock, product.quantity, Math.floor(Number(event.target.value) || 0)));
                      setAllocations(previous => ({ ...previous, [keyOf(product)]: { ...previous[keyOf(product)], [location.pickupLocationId]: number } }));
                      invalidateCustom();
                    }} />
                </div>)}
              </div>
            </section>;
          })}
          {[...allocatedOrigins].map(id => {
            const location = inventory.flatMap(item => item.locations).find(item => item.pickupLocationId === id);
            if (!location) return null;
            return <section className="ops-fulfillment-card" key={id}>
              <header><h3>Packages at {location.name}</h3><span className="ops-fulfillment-badge">Select box quantities</span></header>
              <AddressCards addresses={[location.address]} minCardWidth="16rem" maxCardWidth="30rem" />
              <div className="ops-fulfillment-stock">{location.packages.map(box => <div className="ops-fulfillment-stock__row" key={box.packageId}>
                <div><strong>{box.packageName}</strong>
                  <p>{box.length} × {box.breadth} × {box.height} cm · {box.packingWeightLimit} kg packing limit</p>
                  <small>{box.availableQuantity} available · {format(box.pricePerUnit ?? 0)} / box</small></div>
                <TextFieldInput type="number" label="Boxes" variant="outlined" size="small"
                  value={boxes[id]?.[box.packageId] ?? 0} inputProps={{ min: 0, max: box.availableQuantity,
                    "data-test-id": `fulfillment-box-${id}-${box.packageId}` }}
                  onChange={(event: ChangeEvent<HTMLInputElement>) => {
                    const count = Math.max(0, Math.min(box.availableQuantity, Math.floor(Number(event.target.value) || 0)));
                    setBoxes(previous => ({ ...previous, [id]: { ...previous[id], [box.packageId]: count } }));
                    invalidateCustom();
                  }} />
              </div>)}</div>
            </section>;
          })}
          <PolyFormActionRow><PolyFormActionButton appearance="teal" data-test-id="fulfillment-calculate-custom"
            disabled={!fullyAllocated || !allBoxesChosen || inventoryLoading || customLoading || loading} onClick={() => { void calculate(); }}>
            Calculate custom shipping</PolyFormActionButton></PolyFormActionRow>
        </>}
        {activePlan && !activePlan.success && <p className="ops-fulfillment-error" role="alert">{activePlan.errorMessage || "No safe fulfillment plan is available."}</p>}
        {activePlan?.success && <>
        {shipments.map((shipment, index) => <FulfillmentShipmentCard<C>
            key={`${shipment.pickupLocation?.pickupLocationId ?? "shipment"}-${index}`}
            shipment={shipment}
            index={index}
            currency={currency}
            selectedCourier={activeSelections.get(index)}
            onSelectCourier={courier => selectCourier(index, courier)}
          />)}
        </>}
        </div>
      </div>
    </OpsModalDialog>
  );
}
