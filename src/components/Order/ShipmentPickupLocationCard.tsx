import { useState, useMemo, useEffect, useRef } from "react";
import {
  PolyFormButton,
  NumberStepperInput,
  CheckboxInput,
} from "../Primitives";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "../Grid/GridChip";
import { GridShippingAddressCell } from "../Grid/GridShippingAddressCell";
import { ProductImageGallery } from "../Product/ProductImageGallery";
import type { FulfillmentCourier } from "./FulfillmentTypes";
import { AvailableCouriersCard, money } from "./AvailableCouriersCard";
import type {
  CustomAllocationPickupLocation,
  CustomAllocationProduct,
  CustomAllocationPackageOption,
  CustomShipmentAllocationRequest,
} from "./CustomShipmentAllocationCard";

type PickupLocationDetailsData = CustomAllocationPickupLocation & {
  locationName?: string;
  name?: string;
};

export interface ShipmentPickupLocationDetailsProps {
  location: PickupLocationDetailsData;
  proximityLabel?: string;
  showLocationName?: boolean;
  className?: string;
  testId?: string;
}

/** Display label for pickup choices and shipment summaries. */
export function getShipmentPickupLocationLabel(location: PickupLocationDetailsData): string {
  return location.locationName?.trim() || location.addressNickName?.trim() ||
    location.name?.trim() || `Pickup location ${location.pickupLocationId}`;
}

/** Read-only pickup location summary for the allocation flow and shipment card. */
export function ShipmentPickupLocationDetails({
  location,
  proximityLabel,
  showLocationName = true,
  className,
  testId = "shipment-pickup-location-details",
}: ShipmentPickupLocationDetailsProps): JSX.Element {
  const name = getShipmentPickupLocationLabel(location);
  const address = location.address;
  const hasAddressInformation = address && [
    address.streetAddress, address.streetAddress2, address.streetAddress3,
    address.city, address.state, address.postalCode, address.country,
    address.nameOnAddress, address.emailOnAddress, address.phoneOnAddress,
  ].some(value => typeof value === "string" ? Boolean(value.trim()) : typeof value === "number" && Number.isFinite(value));
  return (
    <section
      aria-label={`Pickup location details for ${name}`}
      className={["ops-shipment-pickup-details", className].filter(Boolean).join(" ")}
      data-test-id={testId}
    >
      {(showLocationName || proximityLabel) && (
        <div className="ops-shipment-pickup-details__heading">
          {showLocationName && <OpsText kind="subheader" component="h4">{name}</OpsText>}
          {proximityLabel && (
            <OpsText kind="caption" component="span" className="ops-shipment-pickup-details__proximity">
              {proximityLabel}
            </OpsText>
          )}
        </div>
      )}
      <GridShippingAddressCell
        data={hasAddressInformation && address ? { ...address } : undefined}
        emptyText="Pickup address unavailable"
        testId={`${testId}-address`}
      />
    </section>
  );
}

export interface ShipmentPackageInstance {
  instanceId: string;
  packageOption: CustomAllocationPackageOption;
  packageNumber: number;
  totalBoxesOfType: number;
  items: Record<number, number>; // productId -> quantity
  totalItems: number;
  itemsWeightKgs: number;
  tareWeightKgs: number;
  totalWeightKgs: number;
  maxWeightKgs: number;
}

export interface ShipmentPickupLocationCardProps<C extends FulfillmentCourier = FulfillmentCourier> {
  shipmentNumber?: number;
  totalShipments?: number;
  location: CustomAllocationPickupLocation;
  /** Available catalog products that can be allocated from this hub */
  products: CustomAllocationProduct[];
  /** Initially or currently active product IDs allocated to this shipment */
  allocatedProductIds?: number[];
  /** Initial product quantities allocated at this location (productId -> quantity) */
  initialProductQuantities?: Record<number, number>;
  /** Packaging options available for this location */
  packageOptions: CustomAllocationPackageOption[];
  currency?: string;
  couriers?: C[] | Record<number, C[]>;
  initialSelectedCourier?: C;
  /** External loading indicator when carrier rates are being fetched across all shipments */
  isLoadingRates?: boolean;
  /** Visual highlight when focused in the guided allocation workflow */
  isHighlighted?: boolean;
  /** Proximity distance label from destination address (e.g. "Closest Hub · 18.2 miles") */
  proximityLabel?: string;
  onGetCarriers?: (request: CustomShipmentAllocationRequest) => Promise<C[]>;
  onSelectCourier?: (courier: C, request: CustomShipmentAllocationRequest) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  /** Callback when removing this shipment from allocation */
  onRemove?: () => void;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
}

const getPackageImages = (option: CustomAllocationPackageOption) => {
  const legacyImages = (option as { images?: ReadonlyArray<{ url: string; label?: string }> }).images;
  return option.packageInfo.images?.length ? option.packageInfo.images : legacyImages;
};

const formatDimensions = (option: CustomAllocationPackageOption): string | undefined => {
  const { length, breadth, height } = option.packageInfo;
  return length == null || breadth == null || height == null
    ? undefined
    : `${length} × ${breadth} × ${height} cm`;
};

export function ShipmentPickupLocationCard<C extends FulfillmentCourier = FulfillmentCourier>({
  shipmentNumber = 1,
  totalShipments = 1,
  location,
  products = [],
  allocatedProductIds,
  initialProductQuantities,
  packageOptions = [],
  currency = "USD",
  couriers,
  initialSelectedCourier,
  isLoadingRates = false,
  isHighlighted = false,
  proximityLabel,
  onGetCarriers,
  onSelectCourier,
  isCollapsed = false,
  onToggleCollapse,
  onRemove,
  className = "",
  style,
  testId = "shipment-pickup-location-card",
}: ShipmentPickupLocationCardProps<C>): JSX.Element {
  const locationId = location.pickupLocationId;
  const locationName = getShipmentPickupLocationLabel(location);

  // 1. Allocated products in this shipment from this hub
  const [activeProductIds, setActiveProductIds] = useState<number[]>(() => {
    if (allocatedProductIds && allocatedProductIds.length > 0) return allocatedProductIds;
    return products.length > 0 ? [products[0].product.productId] : [];
  });

  // Keep activeProductIds in sync when prop changes (value comparison to avoid re-render loops)
  const allocatedIdsKey = allocatedProductIds ? allocatedProductIds.join(",") : "";
  useEffect(() => {
    if (allocatedProductIds && allocatedProductIds.length > 0) {
      setActiveProductIds(prev => {
        if (
          prev.length === allocatedProductIds.length &&
          prev.every((id, idx) => id === allocatedProductIds[idx])
        ) {
          return prev;
        }
        return allocatedProductIds;
      });
    }
  }, [allocatedIdsKey]);

  // Quantities per product for this location: productId -> quantity
  const [productQuantities, setProductQuantities] = useState<Record<number, number>>(() => {
    if (initialProductQuantities) return { ...initialProductQuantities };
    const init: Record<number, number> = {};
    for (const p of products) {
      const pId = p.product.productId;
      const stock = location.availableStock ?? p.pickupLocationQuantities?.[locationId] ?? p.availableStock ?? 20;
      const defaultQty = p.allocatedQuantity ?? 1;
      init[pId] = Math.max(1, Math.min(defaultQty, stock));
    }
    return init;
  });

  const initialQtyKey = initialProductQuantities ? JSON.stringify(initialProductQuantities) : "";
  useEffect(() => {
    if (initialProductQuantities) {
      setProductQuantities(prev => ({
        ...prev,
        ...initialProductQuantities,
      }));
    }
  }, [initialQtyKey]);

  // 2. Package Box options for this location: packageId -> { enabled: boolean; boxCount: number }
  const locPackages = useMemo(() => {
    return packageOptions.filter(
      p => p.pickupLocationId == null || p.pickupLocationId === locationId
    );
  }, [packageOptions, locationId]);

  const [packageBoxes, setPackageBoxes] = useState<Record<number, { enabled: boolean; boxCount: number }>>(() => {
    const init: Record<number, { enabled: boolean; boxCount: number }> = {};
    locPackages.forEach((pkg, index) => {
      init[pkg.packageInfo.packageId] = {
        enabled: index === 0,
        boxCount: 1,
      };
    });
    return init;
  });

  // 3. Derived physical package instances (e.g. 2 boxes of Insulated carton = Package 1 and Package 2)
  const activePackageInstances = useMemo(() => {
    const list: Array<{ instanceId: string; packageOption: CustomAllocationPackageOption; packageNumber: number; totalBoxesOfType: number }> = [];
    let globalIndex = 0;
    for (const option of locPackages) {
      const pkgId = option.packageInfo.packageId;
      const conf = packageBoxes[pkgId];
      if (conf?.enabled && conf.boxCount > 0) {
        for (let i = 0; i < conf.boxCount; i++) {
          globalIndex++;
          list.push({
            instanceId: `${locationId}-pkg-${pkgId}-${i + 1}`,
            packageOption: option,
            packageNumber: globalIndex,
            totalBoxesOfType: conf.boxCount,
          });
        }
      }
    }
    return list;
  }, [locPackages, packageBoxes, locationId]);

  // 4. Per-package contents: instanceId -> Record<productId, quantityInPackage>
  const [packageContents, setPackageContents] = useState<Record<string, Record<number, number>>>({});

  // Active product objects
  const activeProducts = useMemo(() => {
    return activeProductIds
      .map(id => products.find(p => p.product.productId === id))
      .filter((p): p is CustomAllocationProduct => Boolean(p));
  }, [activeProductIds, products]);

  // Helper to auto-balance all active products evenly across all active packages
  const balanceItemsAcrossPackages = (
    instances: typeof activePackageInstances,
    prods: CustomAllocationProduct[],
    quantities: Record<number, number>
  ) => {
    const newContents: Record<string, Record<number, number>> = {};
    instances.forEach(inst => {
      newContents[inst.instanceId] = {};
    });

    if (instances.length === 0) return newContents;

    for (const prod of prods) {
      const pId = prod.product.productId;
      const totalQty = quantities[pId] ?? 0;
      const n = instances.length;
      const base = Math.floor(totalQty / n);
      const remainder = totalQty % n;

      instances.forEach((inst, idx) => {
        const assigned = base + (idx < remainder ? 1 : 0);
        newContents[inst.instanceId][pId] = assigned;
      });
    }

    return newContents;
  };

  // Auto-initialize or rebalance package contents when instances or active products change
  useEffect(() => {
    setPackageContents(prev => {
      // Check if current keys match
      const instanceKeys = activePackageInstances.map(i => i.instanceId);
      const prevKeys = Object.keys(prev);
      const matches =
        instanceKeys.length === prevKeys.length &&
        instanceKeys.every(k => prevKeys.includes(k));

      if (matches && prevKeys.length > 0) {
        return prev;
      }

      return balanceItemsAcrossPackages(activePackageInstances, activeProducts, productQuantities);
    });
  }, [activePackageInstances, activeProducts]);

  // Function to trigger manual auto-balance button click
  const handleAutoBalance = () => {
    setPackageContents(balanceItemsAcrossPackages(activePackageInstances, activeProducts, productQuantities));
  };

  // Update a product quantity inside a specific package instance
  const updatePackageProductQty = (instanceId: string, productId: number, nextQty: number) => {
    setPackageContents(current => ({
      ...current,
      [instanceId]: {
        ...(current[instanceId] ?? {}),
        [productId]: Math.max(0, nextQty),
      },
    }));
  };

  // Detailed per-package metrics calculation
  const computedPackages: ShipmentPackageInstance[] = useMemo(() => {
    return activePackageInstances.map(inst => {
      const itemsMap = packageContents[inst.instanceId] ?? {};
      let totalItems = 0;
      let itemsWeightKgs = 0;

      for (const prod of activeProducts) {
        const pId = prod.product.productId;
        const q = itemsMap[pId] ?? 0;
        totalItems += q;
        itemsWeightKgs += q * (prod.unitWeightKgs ?? 0.5);
      }

      const tareWeightKgs = inst.packageOption.tareWeightKgs ?? 0;
      const totalWeightKgs = itemsWeightKgs + tareWeightKgs;
      const maxWeightKgs = inst.packageOption.packageInfo.maxWeight ?? 25;

      return {
        instanceId: inst.instanceId,
        packageOption: inst.packageOption,
        packageNumber: inst.packageNumber,
        totalBoxesOfType: inst.totalBoxesOfType,
        items: itemsMap,
        totalItems,
        itemsWeightKgs,
        tareWeightKgs,
        totalWeightKgs,
        maxWeightKgs,
      };
    });
  }, [activePackageInstances, packageContents, activeProducts]);

  // Overall shipment totals
  const totalShipmentItems = useMemo(() => {
    return activeProducts.reduce((sum, p) => sum + (productQuantities[p.product.productId] ?? 0), 0);
  }, [activeProducts, productQuantities]);

  const totalPackedItems = useMemo(() => {
    return computedPackages.reduce((sum, pkg) => sum + pkg.totalItems, 0);
  }, [computedPackages]);

  const productsTotalWeightKgs = useMemo(() => {
    return activeProducts.reduce((sum, p) => {
      const q = productQuantities[p.product.productId] ?? 0;
      return sum + q * (p.unitWeightKgs ?? 0.5);
    }, 0);
  }, [activeProducts, productQuantities]);

  const packagingTareTotalWeightKgs = useMemo(() => {
    return computedPackages.reduce((sum, pkg) => sum + pkg.tareWeightKgs, 0);
  }, [computedPackages]);

  const shipmentGrossWeightKgs = useMemo(() => {
    return Number((productsTotalWeightKgs + packagingTareTotalWeightKgs).toFixed(2));
  }, [productsTotalWeightKgs, packagingTareTotalWeightKgs]);

  const totalBoxesCount = computedPackages.length;

  // Add product to this shipment popover state
  const [isAddProductMenuOpen, setIsAddProductMenuOpen] = useState(false);
  const addProductRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (addProductRef.current && !addProductRef.current.contains(event.target as Node)) {
        setIsAddProductMenuOpen(false);
      }
    };
    if (isAddProductMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [isAddProductMenuOpen]);

  // Unselected products available to add to this shipment
  const availableToAddProducts = useMemo(() => {
    return products.filter(p => !activeProductIds.includes(p.product.productId));
  }, [products, activeProductIds]);

  const handleAddProduct = (prod: CustomAllocationProduct) => {
    const pId = prod.product.productId;
    setActiveProductIds(current => [...current, pId]);
    setProductQuantities(current => ({
      ...current,
      [pId]: current[pId] ?? prod.allocatedQuantity ?? 5,
    }));
    setIsAddProductMenuOpen(false);
  };

  const handleRemoveProduct = (productId: number) => {
    if (activeProductIds.length <= 1) return; // Keep at least 1 product
    setActiveProductIds(current => current.filter(id => id !== productId));
  };

  // Toggle package box type
  const togglePackageBox = (packageId: number) => {
    setPackageBoxes(current => {
      const existing = current[packageId] ?? { enabled: false, boxCount: 1 };
      return {
        ...current,
        [packageId]: {
          ...existing,
          enabled: !existing.enabled,
        },
      };
    });
  };

  // Update box count for a box type
  const updateBoxCount = (packageId: number, count: number) => {
    setPackageBoxes(current => {
      const existing = current[packageId] ?? { enabled: true, boxCount: 1 };
      return {
        ...current,
        [packageId]: {
          ...existing,
          boxCount: Math.max(1, count),
        },
      };
    });
  };

  // 5. Carrier rate fetching & auto-selection
  const initialCouriersForLoc = useMemo(() => {
    if (!couriers) return undefined;
    if (Array.isArray(couriers)) return couriers;
    return couriers[locationId];
  }, [couriers, locationId]);

  const [availableCouriers, setAvailableCouriers] = useState<C[] | undefined>(initialCouriersForLoc);
  const [selectedCourier, setSelectedCourier] = useState<C | undefined>(() => {
    if (initialSelectedCourier) return initialSelectedCourier;
    if (initialCouriersForLoc && initialCouriersForLoc.length > 0) {
      const sorted = [...initialCouriersForLoc]
        .filter(r => Number.isFinite(r.rate) && r.rate >= 0)
        .sort((a, b) => a.rate - b.rate);
      return sorted[0] ?? initialCouriersForLoc[0];
    }
    return undefined;
  });
  const [loadingCouriers, setLoadingCouriers] = useState(false);
  const [courierError, setCourierError] = useState<string | undefined>();
  const [hasRequestedRates, setHasRequestedRates] = useState<boolean>(Boolean(initialCouriersForLoc));

  useEffect(() => {
    if (initialCouriersForLoc && initialCouriersForLoc.length > 0) {
      setAvailableCouriers(initialCouriersForLoc);
      setHasRequestedRates(true);
      if (initialSelectedCourier) {
        setSelectedCourier(initialSelectedCourier);
      } else {
        const sorted = [...initialCouriersForLoc]
          .filter(r => Number.isFinite(r.rate) && r.rate >= 0)
          .sort((a, b) => a.rate - b.rate);
        setSelectedCourier(sorted[0] ?? initialCouriersForLoc[0]);
      }
    }
  }, [initialCouriersForLoc, initialSelectedCourier]);

  useEffect(() => {
    if (initialSelectedCourier) {
      setSelectedCourier(initialSelectedCourier);
    }
  }, [initialSelectedCourier]);

  const isFetchingCouriers = loadingCouriers || Boolean(isLoadingRates);

  const handleGetCarriers = async () => {
    if (!onGetCarriers) return;
    setLoadingCouriers(true);
    setCourierError(undefined);

    const request: CustomShipmentAllocationRequest = {
      shipmentId: `SHP-${shipmentNumber}-${locationId}`,
      pickupLocation: location,
      products: activeProducts.map(p => ({
        ...p,
        allocatedQuantity: productQuantities[p.product.productId] ?? 1,
      })),
      packages: computedPackages.map(pkg => ({
        packageOption: pkg.packageOption,
        quantityUsed: 1,
        unitsPerBox: pkg.totalItems,
        totalPackedUnits: pkg.totalItems,
      })),
      totalQuantity: totalShipmentItems,
      totalWeightKgs: shipmentGrossWeightKgs,
    };

    try {
      const rates = await onGetCarriers(request);
      setAvailableCouriers(rates);
      setHasRequestedRates(true);

      if (rates && rates.length > 0) {
        const sorted = [...rates]
          .filter(r => Number.isFinite(r.rate) && r.rate >= 0)
          .sort((a, b) => a.rate - b.rate);
        const lowestRateCourier = sorted[0] ?? rates[0];
        setSelectedCourier(lowestRateCourier);
        onSelectCourier?.(lowestRateCourier, request);
      }
    } catch (err: unknown) {
      setCourierError(err instanceof Error ? err.message : "Failed to retrieve carrier rates.");
    } finally {
      setLoadingCouriers(false);
    }
  };

  // Packing status badge
  let packingStatusBadge: JSX.Element;
  if (computedPackages.length === 0) {
    packingStatusBadge = (
      <span className="ops-packing-status is-unpacked">
        ⚠ No boxes selected
      </span>
    );
  } else if (totalPackedItems === totalShipmentItems) {
    packingStatusBadge = (
      <span className="ops-packing-status is-balanced">
        ✓ All {totalShipmentItems} units packed across {totalBoxesCount} {totalBoxesCount === 1 ? "package" : "packages"}
      </span>
    );
  } else if (totalPackedItems < totalShipmentItems) {
    packingStatusBadge = (
      <span className="ops-packing-status is-unpacked">
        ⚠ {totalPackedItems} of {totalShipmentItems} units packed ({totalShipmentItems - totalPackedItems} remaining to pack)
      </span>
    );
  } else {
    packingStatusBadge = (
      <span className="ops-packing-status is-overpacked">
        ⚠ {totalPackedItems} of {totalShipmentItems} units packed ({totalPackedItems - totalShipmentItems} over allocated quantity)
      </span>
    );
  }

  return (
    <details
      className={`ops-custom-allocation__shipment-box ${isHighlighted ? "is-guided-focus" : ""} ${className}`.trim()}
      id={`shipment-location-${locationId}`}
      open={!isCollapsed}
      style={style}
      data-test-id={testId}
      aria-label={`Shipment ${shipmentNumber}`}
    >
      {/* Shipment Accordion Header */}
      <summary
        className="ops-custom-allocation__shipment-header"
        onClick={(e) => {
          if (onToggleCollapse) {
            e.preventDefault();
            onToggleCollapse();
          }
        }}
      >
        <div className="ops-custom-allocation__shipment-header-left">
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            <span className="ops-custom-allocation__shipment-tag">
              Shipment {shipmentNumber} of {totalShipments}
            </span>
            {proximityLabel && (
              <span className="ops-custom-allocation__shipment-tag" style={{ background: "#f0fdf4", color: "#15803d", borderColor: "#bbf7d0" }}>
                📍 {proximityLabel}
              </span>
            )}
          </div>
          <OpsText kind="heading" component="h4" sx={{ fontSize: "16px", margin: "4px 0 2px" }}>
            {locationName}
          </OpsText>
          <OpsText kind="caption" component="p" sx={{ color: "#71827e", margin: 0 }}>
            {[
              location.address?.streetAddress,
              location.address?.city,
              location.address?.state,
              location.address?.postalCode,
              location.address?.country,
            ]
              .filter(Boolean)
              .join(", ")}
          </OpsText>
        </div>

        <div className="ops-custom-allocation__shipment-header-right">
          <span className="ops-custom-allocation__shipment-pill">
            {totalShipmentItems} {totalShipmentItems === 1 ? "unit" : "units"}
          </span>
          <span className="ops-custom-allocation__shipment-pill">
            {totalBoxesCount} {totalBoxesCount === 1 ? "package" : "packages"}
          </span>
          <span className="ops-custom-allocation__shipment-pill ops-custom-allocation__shipment-pill--weight">
            {shipmentGrossWeightKgs} kg
          </span>
          {selectedCourier && (
            <span className="ops-custom-allocation__shipment-pill ops-custom-allocation__shipment-pill--carrier">
              {selectedCourier.courierName} ({money(selectedCourier.rate, currency)})
            </span>
          )}
          {onRemove && (
            <PolyFormButton
              variant="ghost"
              size="small"
              className="ops-custom-allocation__shipment-remove-btn"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemove();
              }}
              ariaLabel={`Remove shipment for ${locationName}`}
              title="Remove this shipment"
            >
              Remove
            </PolyFormButton>
          )}
          <svg className="ops-shipment-chevron" viewBox="0 0 20 20" aria-hidden="true">
            <path d="m5 7.5 5 5 5-5" />
          </svg>
        </div>
      </summary>

      {/* Shipment Body */}
      <div className="ops-custom-allocation__shipment-body">
        <ShipmentPickupLocationDetails location={location} showLocationName={false} testId={`${testId}-location`} />
        {/* Left Column: Products & Packaging Configuration */}
        <div className="ops-custom-allocation__shipment-col">
          {/* Section A: Products to ship from this location */}
          <div className="ops-custom-allocation__field-block">
            <div className="ops-shipment-section-heading">
              <div>
                <OpsText kind="subtitle" component="h5">
                  Products to ship from this location
                </OpsText>
              </div>
              <span className="ops-custom-allocation__stock-badge has-stock">
                {totalShipmentItems} items ({productsTotalWeightKgs.toFixed(2)} kg)
              </span>
            </div>

            <div className="ops-custom-allocation__shipment-products-list">
              {activeProducts.map(prod => {
                const pId = prod.product.productId;
                const qty = productQuantities[pId] ?? 0;
                const maxStock =
                  location.availableStock ??
                  prod.pickupLocationQuantities?.[locationId] ??
                  prod.availableStock ??
                  99;
                const unitWeight = prod.unitWeightKgs ?? 0.5;

                return (
                  <div key={pId} className="ops-custom-allocation__shipment-product-item">
                    <div className="ops-custom-allocation__shipment-product-info">
                      {prod.product.mainImageUrl ? (
                        <img
                          src={prod.product.mainImageUrl}
                          alt={prod.product.title}
                          className="ops-custom-allocation__shipment-product-img"
                        />
                      ) : (
                        <div className="ops-custom-allocation__shipment-product-img" style={{ display: "grid", placeItems: "center" }}>
                          📦
                        </div>
                      )}
                      <div className="ops-custom-allocation__shipment-product-text">
                        <OpsText kind="body" component="strong" sx={{ fontWeight: 650, fontSize: "13px" }}>
                          {prod.product.title}
                        </OpsText>
                        <OpsText kind="caption" component="span" sx={{ color: "#60736c", fontSize: "11.5px" }}>
                          {prod.variant?.sizeLabel ? `${prod.variant.sizeLabel} · ` : ""}
                          {unitWeight} kg/unit · Hub stock: {maxStock}
                        </OpsText>
                      </div>
                    </div>

                    <div className="ops-custom-allocation__shipment-product-controls">
                      <NumberStepperInput
                        value={qty}
                        min={1}
                        max={maxStock}
                        size="normal"
                        onChange={(next) =>
                          setProductQuantities(current => ({ ...current, [pId]: next }))
                        }
                        maxActionLabel={`Max (${maxStock})`}
                        onMaxClick={() =>
                          setProductQuantities(current => ({ ...current, [pId]: maxStock }))
                        }
                        ariaLabel={`Quantity of ${prod.product.title}`}
                      />
                      <span className="ops-custom-allocation__qty-meta" style={{ minWidth: "90px", textAlign: "right" }}>
                        {(qty * unitWeight).toFixed(2)} kg
                      </span>
                      {activeProducts.length > 1 && (
                        <PolyFormButton
                          variant="ghost"
                          size="small"
                          onClick={() => handleRemoveProduct(pId)}
                          ariaLabel={`Remove ${prod.product.title} from this shipment`}
                          title="Remove product from this shipment"
                          style={{ padding: "4px 8px", color: "#a33" }}
                        >
                          ✕
                        </PolyFormButton>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add product to shipment button */}
            {availableToAddProducts.length > 0 && (
              <div className="ops-custom-allocation__product-add-popover" ref={addProductRef} style={{ marginTop: "6px" }}>
                <PolyFormButton
                  variant="outlined"
                  size="small"
                  onClick={() => setIsAddProductMenuOpen(prev => !prev)}
                >
                  + Add another product to this shipment
                </PolyFormButton>

                {isAddProductMenuOpen && (
                  <div className="ops-custom-allocation__product-add-menu">
                    <span style={{ fontSize: "11px", fontWeight: 700, color: "#71827e", padding: "4px 8px", textTransform: "uppercase" }}>
                      Catalog Products
                    </span>
                    {availableToAddProducts.map(avail => {
                      const availStock =
                        location.availableStock ??
                        avail.pickupLocationQuantities?.[locationId] ??
                        avail.availableStock ??
                        0;
                      return (
                        <button
                          key={avail.product.productId}
                          type="button"
                          className="ops-custom-allocation__product-add-option"
                          onClick={() => handleAddProduct(avail)}
                        >
                          <div>
                            <strong style={{ display: "block", fontSize: "12.5px", color: "#193442" }}>
                              {avail.product.title}
                            </strong>
                            <small style={{ color: "#71827e" }}>
                              {avail.unitWeightKgs} kg/unit
                            </small>
                          </div>
                          <span className="ops-custom-allocation__stock-badge has-stock">
                            {availStock} in stock
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Section B: Packaging boxes selection */}
          <div className="ops-custom-allocation__field-block">
            <div className="ops-shipment-section-heading">
              <div>
                <OpsText kind="subtitle" component="h5">
                  Packaging boxes at this location
                </OpsText>
              </div>
              {packingStatusBadge}
            </div>

            <div className="ops-custom-allocation__package-list">
              {locPackages.map(option => {
                const packageId = option.packageInfo.packageId;
                const conf = packageBoxes[packageId] ?? { enabled: false, boxCount: 1 };
                const boxDims = formatDimensions(option);
                const boxTare = option.tareWeightKgs ?? 0;
                const isSelected = conf.enabled;
                const packageGalleryImages = getPackageImages(option);

                return (
                  <div
                    key={packageId}
                    className={`ops-custom-allocation__package-item${isSelected ? " is-selected" : ""}`}
                  >
                    <div className="ops-custom-allocation__package-top">
                      <CheckboxInput
                        checked={isSelected}
                        onChange={() => togglePackageBox(packageId)}
                        ariaLabel={`Use ${option.packageInfo.packageName}`}
                        size="small"
                      />

                      {/* Package Gallery Thumbnail with 1/5 overlay & click-to-open modal */}
                      <div className="ops-custom-allocation__package-gallery-thumb">
                        <ProductImageGallery
                          images={packageGalleryImages}
                          title={option.packageInfo.packageName}
                          displayMode="thumbnail"
                          size={52}
                          showImageLabels={false}
                          className="ops-package-thumb-gallery"
                        />
                      </div>

                      <div className="ops-custom-allocation__package-main">
                        <OpsText kind="body" component="strong" sx={{ fontWeight: 650 }}>
                          {option.packageInfo.packageName}
                        </OpsText>
                        <span className="ops-custom-allocation__package-meta">
                          {option.packageInfo.packageType && (
                            <GridChip
                              label={option.packageInfo.packageType}
                              tone={/fragile/i.test(option.packageInfo.packageType) ? "rose" : "slate"}
                              variant="soft"
                              size="small"
                              title={option.packageInfo.packageType}
                            />
                          )}
                          {(boxDims || boxTare > 0) && (
                            <OpsText kind="caption" component="small">
                              {[boxDims, boxTare > 0 ? `${boxTare} kg tare` : undefined, option.packageInfo.maxWeight ? `${option.packageInfo.maxWeight} kg max` : undefined]
                                .filter(Boolean)
                                .join(" · ")}
                            </OpsText>
                          )}
                        </span>
                      </div>
                    </div>

                    {isSelected && (
                      <div className="ops-custom-allocation__package-config">
                        <div className="ops-custom-allocation__config-field">
                          <span className="ops-custom-allocation__config-title">Number of boxes:</span>
                          <NumberStepperInput
                            value={conf.boxCount}
                            min={1}
                            max={option.availableQuantity ?? 99}
                            size="mini"
                            onChange={(count) => updateBoxCount(packageId, count)}
                            ariaLabel={`Number of ${option.packageInfo.packageName} boxes`}
                          />
                        </div>

                        <div className="ops-custom-allocation__config-total">
                          <span>
                            = <strong>{conf.boxCount}</strong> {conf.boxCount === 1 ? "box" : "boxes"}
                          </span>
                          {boxTare > 0 && (
                            <span className="ops-custom-allocation__config-tare">
                              ({(conf.boxCount * boxTare).toFixed(2)} kg tare)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section C: Package Breakdown & Items Allocation (Per-Package Details) */}
          {computedPackages.length > 0 && (
            <div className="ops-custom-allocation__breakdown-section">
              <div className="ops-custom-allocation__breakdown-header">
                <div>
                  <OpsText kind="subtitle" component="h5">
                    Package breakdown & contents allocation
                  </OpsText>
                  <OpsText kind="caption" component="p" sx={{ color: "#71827e", margin: "2px 0 0" }}>
                    Configure exact product quantities and monitor total weight for each box.
                  </OpsText>
                </div>
                <PolyFormButton
                  variant="outlined"
                  size="small"
                  onClick={handleAutoBalance}
                  title="Evenly distribute allocated products across all packages"
                >
                  ⚡ Auto-balance items evenly
                </PolyFormButton>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {computedPackages.map((pkg) => {
                  const capacityPercent = Math.min(
                    100,
                    Math.round((pkg.totalWeightKgs / pkg.maxWeightKgs) * 100)
                  );
                  const isOverweight = pkg.totalWeightKgs > pkg.maxWeightKgs;
                  const pkgGalleryImages = getPackageImages(pkg.packageOption);

                  return (
                    <div key={pkg.instanceId} className="ops-custom-allocation__package-card">
                      {/* Package Card Topline */}
                      <div className="ops-custom-allocation__package-card-header">
                        <div className="ops-custom-allocation__package-card-left">
                          <div className="ops-custom-allocation__package-gallery-thumb">
                            <ProductImageGallery
                              images={pkgGalleryImages}
                              title={pkg.packageOption.packageInfo.packageName}
                              displayMode="thumbnail"
                              size={44}
                              showImageLabels={false}
                            />
                          </div>
                          <div>
                            <OpsText kind="body" component="strong" sx={{ fontWeight: 650, display: "block" }}>
                              Package {pkg.packageNumber} of {totalBoxesCount}: {pkg.packageOption.packageInfo.packageName}
                            </OpsText>
                            <OpsText kind="caption" component="small" sx={{ color: "#71827e" }}>
                              {[formatDimensions(pkg.packageOption), `${pkg.tareWeightKgs} kg tare`, `max ${pkg.maxWeightKgs} kg`]
                                .filter(Boolean)
                                .join(" · ")}
                            </OpsText>
                          </div>
                        </div>

                        <div className="ops-custom-allocation__package-card-right">
                          <span className="ops-custom-allocation__package-metric-badge ops-custom-allocation__package-metric-badge--items">
                            📦 {pkg.totalItems} {pkg.totalItems === 1 ? "item" : "items"}
                          </span>
                          <span
                            className={`ops-custom-allocation__package-metric-badge ops-custom-allocation__package-metric-badge--weight ${
                              isOverweight ? "is-overweight" : ""
                            }`}
                          >
                            ⚖ {pkg.totalWeightKgs.toFixed(2)} kg total weight
                          </span>
                        </div>
                      </div>

                      {/* Products Packed Inside This Package */}
                      <div className="ops-custom-allocation__package-card-products">
                        <span style={{ fontSize: "11px", fontWeight: 700, color: "#60736c", textTransform: "uppercase" }}>
                          Products inside Package {pkg.packageNumber}
                        </span>
                        {activeProducts.map(prod => {
                          const pId = prod.product.productId;
                          const inThisBox = pkg.items[pId] ?? 0;
                          const unitWeight = prod.unitWeightKgs ?? 0.5;
                          const lineWeight = (inThisBox * unitWeight).toFixed(2);

                          return (
                            <div key={pId} className="ops-custom-allocation__package-product-row">
                              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                <span>{prod.product.title}</span>
                                <small style={{ color: "#71827e" }}>({unitWeight} kg/ea)</small>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                <NumberStepperInput
                                  value={inThisBox}
                                  min={0}
                                  max={productQuantities[pId] ?? 99}
                                  size="mini"
                                  onChange={(val) => updatePackageProductQty(pkg.instanceId, pId, val)}
                                  ariaLabel={`Units of ${prod.product.title} in Package ${pkg.packageNumber}`}
                                />
                                <span style={{ minWidth: "60px", textAlign: "right", color: "#486256", fontWeight: 600 }}>
                                  {lineWeight} kg
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Package Card Footer: Weight composition and capacity bar */}
                      <div className="ops-custom-allocation__package-card-footer">
                        <div>
                          Items: <strong>{pkg.itemsWeightKgs.toFixed(2)} kg</strong> + Tare:{" "}
                          <strong>{pkg.tareWeightKgs.toFixed(2)} kg</strong> = Total:{" "}
                          <strong>{pkg.totalWeightKgs.toFixed(2)} kg</strong>
                        </div>
                        <div className="ops-custom-allocation__capacity-bar">
                          <span style={{ fontSize: "11px", color: isOverweight ? "#e11d48" : "#71827e", whiteSpace: "nowrap" }}>
                            {pkg.totalWeightKgs.toFixed(2)} / {pkg.maxWeightKgs} kg ({capacityPercent}%)
                          </span>
                          <div className="ops-custom-allocation__capacity-track">
                            <div
                              className={`ops-custom-allocation__capacity-fill ${isOverweight ? "is-overweight" : ""}`}
                              style={{ width: `${Math.min(100, capacityPercent)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Section D: Overall Shipment Weight Summary */}
          <div className="ops-custom-allocation__weight" aria-live="polite">
            <div>
              <OpsText kind="inherit" component="span">
                Products weight ({totalShipmentItems} units across {activeProducts.length}{" "}
                {activeProducts.length === 1 ? "product" : "products"})
              </OpsText>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                {productsTotalWeightKgs.toFixed(2)} kg
              </OpsText>
            </div>
            <div>
              <OpsText kind="inherit" component="span">
                Packaging tare weight ({totalBoxesCount} {totalBoxesCount === 1 ? "package" : "packages"})
              </OpsText>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                {packagingTareTotalWeightKgs.toFixed(2)} kg
              </OpsText>
            </div>
            <div className="ops-custom-allocation__weight-total">
              <OpsText kind="inherit" component="span">Shipment gross weight</OpsText>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                {shipmentGrossWeightKgs.toFixed(2)} kg
              </OpsText>
            </div>
          </div>

          <PolyFormButton
            variant="teal"
            size="medium"
            fullWidth
            className="ops-custom-allocation__lookup"
            disabled={isFetchingCouriers || totalBoxesCount === 0}
            onClick={() => void handleGetCarriers()}
          >
            {isFetchingCouriers ? "Getting carrier rates…" : "Get carrier rates for this shipment"}
          </PolyFormButton>
        </div>

        {/* Right Column: Carrier Rates Selection */}
        <div className="ops-custom-allocation__shipment-col">
          <AvailableCouriersCard
            couriers={availableCouriers}
            selectedCourier={selectedCourier}
            onSelectCourier={(courier) => {
              setSelectedCourier(courier);
              const request: CustomShipmentAllocationRequest = {
                shipmentId: `SHP-${shipmentNumber}-${locationId}`,
                pickupLocation: location,
                products: activeProducts.map(p => ({
                  ...p,
                  allocatedQuantity: productQuantities[p.product.productId] ?? 1,
                })),
                packages: computedPackages.map(pkg => ({
                  packageOption: pkg.packageOption,
                  quantityUsed: 1,
                  unitsPerBox: pkg.totalItems,
                  totalPackedUnits: pkg.totalItems,
                })),
                totalQuantity: totalShipmentItems,
                totalWeightKgs: shipmentGrossWeightKgs,
              };
              onSelectCourier?.(courier, request);
            }}
            currency={currency}
            name={`custom-courier-${locationId}`}
            title="Available couriers"
            titleComponent="h5"
            loading={loadingCouriers}
            error={courierError}
            emptyMessage={
              hasRequestedRates
                ? "No carriers available for this shipment configuration."
                : "Click 'Get carrier rates' to compare shipping options for this location."
            }
          />
        </div>
      </div>
    </details>
  );
}
