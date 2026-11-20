import { useState, useMemo } from "react";
import { AppCheckbox, OpsPressable, RadioInput } from "../Primitives";
import { OpsText } from "../Primitives/typography";
import type { FulfillmentCourier, FulfillmentShipment } from "./FulfillmentTypes";
import { GridChip } from "../Grid/GridChip";

export type CustomAllocationPickupLocation = NonNullable<FulfillmentShipment["pickupLocation"]> & {
  availableStock?: number;
};

export type CustomAllocationProduct = Omit<FulfillmentShipment["products"][number], "product"> & {
  product: FulfillmentShipment["products"][number]["product"] & {
    sku?: string;
  };
  /** Item weight before packaging, used to calculate the shipment quote weight. */
  unitWeightKgs: number;
  availableStock?: number;
  pickupLocationQuantities?: Record<number, number>;
};

export interface CustomAllocationPackageOption {
  packageInfo: FulfillmentShipment["packagesUsed"][number]["packageInfo"];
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
  products: CustomAllocationProduct[];
  packages: Array<{
    packageOption: CustomAllocationPackageOption;
    quantityUsed: number;
    unitsPerBox?: number;
    totalPackedUnits?: number;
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
  onGetCarriers?: (request: CustomShipmentAllocationRequest) => Promise<C[]>;
  onSelectCourier?: (courier: C, request: CustomShipmentAllocationRequest) => void;
  initialPickupLocationId?: number;
  initialSelectedLocationIds?: number[];
  initialSelectedProductId?: number;
}

interface PackageAllocationState {
  enabled: boolean;
  boxCount: number;
  unitsPerBox: number;
}

const money = (amount: number, currency: string): string => new Intl.NumberFormat(undefined, {
  style: "currency", currency, maximumFractionDigits: 2,
}).format(amount);

const dimensions = (option: CustomAllocationPackageOption): string | undefined => {
  const { length, breadth, height } = option.packageInfo;
  return length == null || breadth == null || height == null
    ? undefined
    : `${length} × ${breadth} × ${height} cm`;
};

const carrierInitials = (name: string): string => name
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map(part => part.charAt(0))
  .join("")
  .toUpperCase();

export function CustomShipmentAllocationCard<C extends FulfillmentCourier = FulfillmentCourier>({
  shipmentId = "ALLOC-01",
  pickupLocations = [],
  products = [],
  packageOptions = [],
  currency = "USD",
  onGetCarriers,
  onSelectCourier,
  initialPickupLocationId,
  initialSelectedLocationIds,
  initialSelectedProductId,
}: CustomShipmentAllocationCardProps<C>): JSX.Element {
  // Step 1: Selected Product ID and Product Search / Selector state
  const [selectedProductId, setSelectedProductId] = useState<number>(() => {
    return initialSelectedProductId ?? products[0]?.product.productId ?? 0;
  });
  const [productSearchQuery, setProductSearchQuery] = useState<string>("");
  const [isProductPickerOpen, setIsProductPickerOpen] = useState<boolean>(false);

  // Step 2: Selected Pickup Location IDs (multi-select on-demand, no pre-selecting all 500 locations)
  const [selectedLocationIds, setSelectedLocationIds] = useState<number[]>(() => {
    if (initialSelectedLocationIds && initialSelectedLocationIds.length > 0) {
      return initialSelectedLocationIds;
    }
    if (initialPickupLocationId != null) {
      return [initialPickupLocationId];
    }
    return [];
  });
  const [locationSearchQuery, setLocationSearchQuery] = useState<string>("");
  const [locationRegionFilter, setLocationRegionFilter] = useState<string>("all");
  const [locationStockOnly, setLocationStockOnly] = useState<boolean>(false);

  // Per-location allocated product quantity: locationId -> quantity
  const [locationQuantities, setLocationQuantities] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {};
    for (const loc of pickupLocations) {
      initial[loc.pickupLocationId] = 5;
    }
    return initial;
  });

  // Per-location & per-box allocation: `${locationId}:${packageId}` -> { enabled, boxCount, unitsPerBox }
  const [packageAllocations, setPackageAllocations] = useState<Record<string, PackageAllocationState>>(() => {
    const initial: Record<string, PackageAllocationState> = {};
    for (const loc of pickupLocations) {
      const locPackages = packageOptions.filter(p => p.pickupLocationId == null || p.pickupLocationId === loc.pickupLocationId);
      locPackages.forEach((pkg, index) => {
        const key = `${loc.pickupLocationId}:${pkg.packageInfo.packageId}`;
        if (index === 0) {
          initial[key] = { enabled: true, boxCount: 1, unitsPerBox: 5 };
        } else {
          initial[key] = { enabled: false, boxCount: 1, unitsPerBox: 1 };
        }
      });
    }
    return initial;
  });

  // Per-location carrier states
  const [locationCouriers, setLocationCouriers] = useState<Record<number, C[]>>({});
  const [locationSelectedCourier, setLocationSelectedCourier] = useState<Record<number, C | undefined>>({});
  const [locationLoading, setLocationLoading] = useState<Record<number, boolean>>({});
  const [locationError, setLocationError] = useState<Record<number, string | undefined>>({});
  const [locationHasRequestedRates, setLocationHasRequestedRates] = useState<Record<number, boolean>>({});

  // Active Selected Product
  const selectedProduct = useMemo(() => {
    return products.find(p => p.product.productId === selectedProductId) ?? products[0];
  }, [products, selectedProductId]);

  // Filtered Products for 10-100+ product scalability
  const filteredProducts = useMemo(() => {
    const q = productSearchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(p => {
      const title = (p.product.title ?? "").toLowerCase();
      const sku = (p.product.sku ?? p.variant?.sku ?? "").toLowerCase();
      const variant = (p.variant?.sizeLabel ?? "").toLowerCase();
      return title.includes(q) || sku.includes(q) || variant.includes(q);
    });
  }, [products, productSearchQuery]);

  // Overall stock for selected product across hubs
  const totalStockAcrossHubs = useMemo(() => {
    if (!selectedProduct) return 0;
    if (selectedProduct.availableStock != null) return selectedProduct.availableStock;
    if (selectedProduct.pickupLocationQuantities) {
      return Object.values(selectedProduct.pickupLocationQuantities).reduce((a, b) => a + b, 0);
    }
    return pickupLocations.reduce((sum, loc) => sum + (loc.availableStock ?? 25), 0);
  }, [selectedProduct, pickupLocations]);

  // Regions summary for 500 locations filter
  const regionsSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const loc of pickupLocations) {
      const state = loc.address?.state || loc.address?.country || "Other";
      counts[state] = (counts[state] ?? 0) + 1;
    }
    return Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  }, [pickupLocations]);

  // Filtered Locations for 500 locations scalability
  const filteredLocations = useMemo(() => {
    const q = locationSearchQuery.trim().toLowerCase();
    return pickupLocations.filter(loc => {
      const stock = loc.availableStock ?? selectedProduct?.pickupLocationQuantities?.[loc.pickupLocationId] ?? 25;
      if (locationStockOnly && stock <= 0) return false;

      if (locationRegionFilter !== "all") {
        const state = loc.address?.state || loc.address?.country || "Other";
        if (state !== locationRegionFilter) return false;
      }

      if (!q) return true;
      const nickname = (loc.addressNickName ?? "").toLowerCase();
      const city = (loc.address?.city ?? "").toLowerCase();
      const state = (loc.address?.state ?? "").toLowerCase();
      const postal = (loc.address?.postalCode ?? "").toLowerCase();
      const street = (loc.address?.streetAddress ?? "").toLowerCase();
      const id = String(loc.pickupLocationId);
      return nickname.includes(q) || city.includes(q) || state.includes(q) || postal.includes(q) || street.includes(q) || id.includes(q);
    });
  }, [pickupLocations, locationSearchQuery, locationRegionFilter, locationStockOnly, selectedProduct]);

  // Selected Locations array
  const selectedLocations = useMemo(() => {
    const map = new Map(pickupLocations.map(loc => [loc.pickupLocationId, loc]));
    return selectedLocationIds.map(id => map.get(id)).filter((item): item is CustomAllocationPickupLocation => item != null);
  }, [pickupLocations, selectedLocationIds]);

  const toggleLocation = (locationId: number): void => {
    setSelectedLocationIds(current => {
      if (current.includes(locationId)) {
        return current.filter(id => id !== locationId);
      }
      return [...current, locationId];
    });
  };

  const clearAllLocations = (): void => {
    setSelectedLocationIds([]);
  };

  const invalidateRates = (locationId: number): void => {
    setLocationCouriers(current => ({ ...current, [locationId]: [] }));
    setLocationSelectedCourier(current => ({ ...current, [locationId]: undefined }));
    setLocationHasRequestedRates(current => ({ ...current, [locationId]: false }));
  };

  const changeLocationQuantity = (locationId: number, nextQty: number): void => {
    const safeQty = Math.max(1, nextQty);
    setLocationQuantities(current => ({ ...current, [locationId]: safeQty }));

    setPackageAllocations(current => {
      const locPackages = packageOptions.filter(p => p.pickupLocationId == null || p.pickupLocationId === locationId);
      const enabledBoxes = locPackages.filter(p => current[`${locationId}:${p.packageInfo.packageId}`]?.enabled);
      if (enabledBoxes.length === 1 && enabledBoxes[0]) {
        const key = `${locationId}:${enabledBoxes[0].packageInfo.packageId}`;
        const existing = current[key];
        if (existing && existing.boxCount === 1) {
          return { ...current, [key]: { ...existing, unitsPerBox: safeQty } };
        }
      }
      return current;
    });

    invalidateRates(locationId);
  };

  const togglePackageEnabled = (locationId: number, packageId: number): void => {
    const key = `${locationId}:${packageId}`;
    setPackageAllocations(current => {
      const existing = current[key] ?? { enabled: false, boxCount: 1, unitsPerBox: 1 };
      const nextEnabled = !existing.enabled;
      const currentLocQty = locationQuantities[locationId] ?? 5;
      return {
        ...current,
        [key]: {
          ...existing,
          enabled: nextEnabled,
          unitsPerBox: nextEnabled && existing.unitsPerBox <= 0 ? currentLocQty : existing.unitsPerBox,
        },
      };
    });
    invalidateRates(locationId);
  };

  const updateBoxCount = (locationId: number, packageId: number, count: number): void => {
    const key = `${locationId}:${packageId}`;
    setPackageAllocations(current => {
      const existing = current[key] ?? { enabled: true, boxCount: 1, unitsPerBox: 1 };
      return {
        ...current,
        [key]: {
          ...existing,
          boxCount: Math.max(1, count),
        },
      };
    });
    invalidateRates(locationId);
  };

  const updateUnitsPerBox = (locationId: number, packageId: number, units: number): void => {
    const key = `${locationId}:${packageId}`;
    setPackageAllocations(current => {
      const existing = current[key] ?? { enabled: true, boxCount: 1, unitsPerBox: 1 };
      return {
        ...current,
        [key]: {
          ...existing,
          unitsPerBox: Math.max(1, units),
        },
      };
    });
    invalidateRates(locationId);
  };

  const handleGetCarriers = async (location: CustomAllocationPickupLocation): Promise<void> => {
    const locationId = location.pickupLocationId;
    const qty = locationQuantities[locationId] ?? 1;
    const locPackageOptions = packageOptions.filter(p => p.pickupLocationId == null || p.pickupLocationId === locationId);

    const selectedPackages = locPackageOptions
      .map(packageOption => {
        const key = `${locationId}:${packageOption.packageInfo.packageId}`;
        const alloc = packageAllocations[key];
        if (!alloc || !alloc.enabled || alloc.boxCount <= 0) return null;
        return {
          packageOption,
          quantityUsed: alloc.boxCount,
          unitsPerBox: alloc.unitsPerBox,
          totalPackedUnits: alloc.boxCount * alloc.unitsPerBox,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item != null);

    const unitWeight = selectedProduct?.unitWeightKgs ?? 0.5;
    const productsWeight = qty * unitWeight;
    const packagingWeight = selectedPackages.reduce(
      (sum, p) => sum + p.quantityUsed * Math.max(0, p.packageOption.tareWeightKgs),
      0,
    );
    const totalWeightKgs = Math.round((productsWeight + packagingWeight) * 1000) / 1000;

    const request: CustomShipmentAllocationRequest = {
      shipmentId: `${shipmentId}-LOC-${locationId}`,
      pickupLocation: location,
      products: selectedProduct ? [{ ...selectedProduct, allocatedQuantity: qty }] : [],
      packages: selectedPackages,
      totalQuantity: qty,
      totalWeightKgs,
    };

    if (!onGetCarriers) return;

    setLocationLoading(current => ({ ...current, [locationId]: true }));
    setLocationError(current => ({ ...current, [locationId]: undefined }));
    setLocationCouriers(current => ({ ...current, [locationId]: [] }));
    setLocationSelectedCourier(current => ({ ...current, [locationId]: undefined }));
    setLocationHasRequestedRates(current => ({ ...current, [locationId]: true }));

    try {
      const rates = await onGetCarriers(request);
      setLocationCouriers(current => ({
        ...current,
        [locationId]: [...rates].filter(r => Number.isFinite(r.rate) && r.rate >= 0).sort((a, b) => a.rate - b.rate),
      }));
    } catch (err) {
      setLocationError(current => ({
        ...current,
        [locationId]: err instanceof Error ? err.message : "Carrier rates could not be retrieved.",
      }));
    } finally {
      setLocationLoading(current => ({ ...current, [locationId]: false }));
    }
  };

  return (
    <section className="ops-custom-allocation" aria-label="Custom shipment allocation manager">
      <header className="ops-custom-allocation__header">
        <div>
          <OpsText kind="heading" component="h3">Custom shipment allocation</OpsText>
          <OpsText kind="body" component="p">
            Select products first, choose fulfillment pickup locations, customize packaging boxes and quantities, and compare carrier rates dynamically per shipment.
          </OpsText>
        </div>
        <span className="ops-custom-allocation__shipment-id">
          {selectedLocations.length === 1 ? "1 Shipment generated" : `${selectedLocations.length} Shipments generated`}
        </span>
      </header>

      {/* Step 1: Select Product First (Scalable to 10-100+ Products) */}
      <section className="ops-custom-allocation__step" aria-label="Step 1: Select Product">
        <div className="ops-shipment-section-heading">
          <div>
            <OpsText kind="subtitle" component="h4">1. Select product to allocate</OpsText>
            <OpsText kind="caption" component="p" sx={{ color: "#71827e", margin: "2px 0 0" }}>
              Choose the item you want to distribute across fulfillment origins ({products.length} products available)
            </OpsText>
          </div>
          <OpsPressable
            type="button"
            className="ops-custom-allocation__quick-btn"
            onClick={() => setIsProductPickerOpen(open => !open)}
            aria-expanded={isProductPickerOpen}
          >
            {isProductPickerOpen ? "Hide product search" : "⇄ Switch product"}
          </OpsPressable>
        </div>

        {/* Selected Product Card Banner */}
        {selectedProduct && (
          <div className="ops-custom-allocation__active-product-card">
            {selectedProduct.product.mainImageUrl ? (
              <img
                src={selectedProduct.product.mainImageUrl}
                alt=""
                className="ops-custom-allocation__active-product-img"
              />
            ) : (
              <div className="ops-custom-allocation__active-product-img-fallback" aria-hidden="true">
                🛍️
              </div>
            )}
            <div className="ops-custom-allocation__active-product-content">
              <div className="ops-custom-allocation__active-product-title-row">
                <OpsText kind="heading" component="strong" sx={{ fontSize: "15px", color: "#193442" }}>
                  {selectedProduct.product.title}
                </OpsText>
                <span className="ops-custom-allocation__active-badge">Active Item</span>
              </div>
              <div className="ops-custom-allocation__active-product-meta">
                {selectedProduct.variant?.sizeLabel && (
                  <GridChip
                    label={selectedProduct.variant.sizeLabel}
                    tone="slate"
                    variant="soft"
                    size="small"
                  />
                )}
                {(selectedProduct.product.sku || selectedProduct.variant?.sku) && (
                  <span className="ops-custom-allocation__active-sku">
                    SKU: {selectedProduct.product.sku || selectedProduct.variant?.sku}
                  </span>
                )}
                <span className="ops-custom-allocation__active-weight">
                  ⚖️ {selectedProduct.unitWeightKgs} kg / unit
                </span>
                <span className="ops-custom-allocation__active-stock">
                  📦 {totalStockAcrossHubs} units total inventory
                </span>
              </div>
            </div>
            <OpsPressable
              type="button"
              className="ops-custom-allocation__change-btn"
              onClick={() => setIsProductPickerOpen(true)}
            >
              Change
            </OpsPressable>
          </div>
        )}

        {/* Scalable Product Combobox / Search Panel */}
        {isProductPickerOpen && (
          <div className="ops-custom-allocation__product-picker-panel">
            <div className="ops-custom-allocation__search-header">
              <div className="ops-custom-allocation__search-input-wrap">
                <span className="ops-custom-allocation__search-icon" aria-hidden="true">🔍</span>
                <input
                  type="text"
                  placeholder={`Search ${products.length} products by title, SKU, or variant...`}
                  value={productSearchQuery}
                  onChange={e => setProductSearchQuery(e.target.value)}
                  className="ops-custom-allocation__search-input"
                  aria-label="Search products"
                />
                {productSearchQuery && (
                  <button
                    type="button"
                    className="ops-custom-allocation__clear-search"
                    onClick={() => setProductSearchQuery("")}
                    aria-label="Clear search"
                  >✕</button>
                )}
              </div>
              <span className="ops-custom-allocation__search-count">
                {filteredProducts.length} matching products
              </span>
            </div>

            <div className="ops-custom-allocation__products-scroll-list" role="listbox" aria-label="Product list">
              {filteredProducts.map(prod => {
                const isSelected = prod.product.productId === selectedProductId;
                const title = prod.product.title;
                const variantLabel = prod.variant?.sizeLabel ?? "";
                const sku = prod.product.sku ?? prod.variant?.sku ?? "";
                const imageUrl = prod.product.mainImageUrl;
                const stock = prod.availableStock ?? 40;

                return (
                  <div
                    key={prod.product.productId}
                    className={`ops-custom-allocation__product-list-row${isSelected ? " is-selected" : ""}`}
                    onClick={() => {
                      setSelectedProductId(prod.product.productId);
                      setIsProductPickerOpen(false);
                    }}
                    role="option"
                    aria-selected={isSelected}
                  >
                    {imageUrl ? (
                      <img src={imageUrl} alt="" className="ops-custom-allocation__product-row-img" />
                    ) : (
                      <div className="ops-custom-allocation__product-row-img-fallback">🛍️</div>
                    )}
                    <div className="ops-custom-allocation__product-row-info">
                      <div className="ops-custom-allocation__product-row-title-row">
                        <OpsText kind="body" component="strong" sx={{ fontWeight: 650 }}>{title}</OpsText>
                        {sku && <span className="ops-custom-allocation__product-row-sku">{sku}</span>}
                      </div>
                      <div className="ops-custom-allocation__product-row-sub">
                        {variantLabel && <span>{variantLabel}</span>}
                        <span>·</span>
                        <span className="ops-custom-allocation__unit-weight-text">{prod.unitWeightKgs} kg/unit</span>
                        <span>·</span>
                        <span>{stock} in stock</span>
                      </div>
                    </div>
                    <OpsPressable
                      type="button"
                      className={`ops-custom-allocation__product-select-pill${isSelected ? " is-active" : ""}`}
                    >
                      {isSelected ? "Selected" : "Select"}
                    </OpsPressable>
                  </div>
                );
              })}

              {filteredProducts.length === 0 && (
                <div className="ops-custom-allocation__empty-search">
                  No products found matching &ldquo;{productSearchQuery}&rdquo;.
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Step 2: Select Pickup Locations (Scalable for 500 Locations, No Pre-Selection) */}
      <section className="ops-custom-allocation__step" aria-label="Step 2: Select Pickup Locations">
        <div className="ops-shipment-section-heading">
          <div>
            <OpsText kind="subtitle" component="h4">2. Select pickup locations</OpsText>
            <OpsText kind="caption" component="p" sx={{ color: "#71827e", margin: "2px 0 0" }}>
              Search and pick fulfillment hubs to generate dedicated shipment cards ({pickupLocations.length} locations available)
            </OpsText>
          </div>
          <div className="ops-custom-allocation__step2-actions">
            {selectedLocationIds.length > 0 && (
              <OpsPressable
                type="button"
                className="ops-custom-allocation__quick-btn is-secondary"
                onClick={clearAllLocations}
                aria-label="Clear all selected locations"
              >
                Clear all selected ({selectedLocationIds.length})
              </OpsPressable>
            )}
            <span className="ops-shipment-count">
              {selectedLocationIds.length} of {pickupLocations.length} selected
            </span>
          </div>
        </div>

        {/* Selected Hubs Tags / Chips Display */}
        {selectedLocations.length > 0 && (
          <div className="ops-custom-allocation__selected-chips-container" aria-label="Selected pickup locations">
            <span className="ops-custom-allocation__chips-label">Configured hubs:</span>
            <div className="ops-custom-allocation__selected-chips">
              {selectedLocations.map(loc => {
                const stock = loc.availableStock ?? selectedProduct?.pickupLocationQuantities?.[loc.pickupLocationId] ?? 25;
                return (
                  <span key={loc.pickupLocationId} className="ops-custom-allocation__location-chip">
                    <span className="ops-custom-allocation__chip-pin" aria-hidden="true">📍</span>
                    <span className="ops-custom-allocation__chip-title">{loc.addressNickName}</span>
                    <span className="ops-custom-allocation__chip-stock">{stock} units</span>
                    <OpsPressable
                      type="button"
                      className="ops-custom-allocation__chip-remove-btn"
                      onClick={() => toggleLocation(loc.pickupLocationId)}
                      aria-label={`Remove ${loc.addressNickName}`}
                    >
                      ✕
                    </OpsPressable>
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Search & Filter Toolbar for 500 Hubs */}
        <div className="ops-custom-allocation__hubs-filter-bar">
          <div className="ops-custom-allocation__search-input-wrap is-flexible">
            <span className="ops-custom-allocation__search-icon" aria-hidden="true">🔍</span>
            <input
              type="text"
              placeholder={`Search ${pickupLocations.length} locations by hub name, city, state, postal code, or ID...`}
              value={locationSearchQuery}
              onChange={e => setLocationSearchQuery(e.target.value)}
              className="ops-custom-allocation__search-input"
              aria-label="Search pickup locations"
            />
            {locationSearchQuery && (
              <button
                type="button"
                className="ops-custom-allocation__clear-search"
                onClick={() => setLocationSearchQuery("")}
                aria-label="Clear location search"
              >✕</button>
            )}
          </div>

          <div className="ops-custom-allocation__filter-controls">
            <select
              value={locationRegionFilter}
              onChange={e => setLocationRegionFilter(e.target.value)}
              className="ops-custom-allocation__region-select"
              aria-label="Filter by region"
            >
              <option value="all">All Regions ({pickupLocations.length})</option>
              {regionsSummary.map(([region, count]) => (
                <option key={region} value={region}>
                  {region} ({count} hubs)
                </option>
              ))}
            </select>

            <label className="ops-custom-allocation__stock-toggle">
              <AppCheckbox
                checked={locationStockOnly}
                onChange={e => setLocationStockOnly(e.target.checked)}
                inputProps={{ "aria-label": "Only show hubs with available stock" }}
              />
              <span className="ops-custom-allocation__toggle-label">In-stock only</span>
            </label>
          </div>
        </div>

        {/* Hub Directory Scrollable List (Optimized for 500+ Hubs) */}
        <div className="ops-custom-allocation__locations-directory" role="region" aria-label="Fulfillment Hubs Directory">
          <div className="ops-custom-allocation__directory-status">
            <span>Showing <strong>{filteredLocations.length}</strong> matching hubs</span>
            <span>{selectedLocationIds.length} hubs selected</span>
          </div>

          <div className="ops-custom-allocation__directory-scroll">
            {filteredLocations.map(location => {
              const isChecked = selectedLocationIds.includes(location.pickupLocationId);
              const addressParts = [
                location.address?.streetAddress,
                location.address?.city,
                location.address?.state,
                location.address?.postalCode,
                location.address?.country,
              ].filter(Boolean).join(", ");
              const stock = location.availableStock ?? selectedProduct?.pickupLocationQuantities?.[location.pickupLocationId] ?? 25;
              const hasStock = stock > 0;

              return (
                <div
                  key={location.pickupLocationId}
                  className={`ops-custom-allocation__location-directory-row${isChecked ? " is-checked" : ""}`}
                  onClick={() => toggleLocation(location.pickupLocationId)}
                  role="checkbox"
                  aria-checked={isChecked}
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      toggleLocation(location.pickupLocationId);
                    }
                  }}
                >
                  <div className="ops-custom-allocation__location-row-left">
                    <AppCheckbox
                      checked={isChecked}
                      onChange={() => toggleLocation(location.pickupLocationId)}
                      inputProps={{ "aria-label": `Select ${location.addressNickName}` }}
                    />
                    <span className="ops-custom-allocation__location-row-icon" aria-hidden="true">📍</span>
                    <div className="ops-custom-allocation__location-row-text">
                      <div className="ops-custom-allocation__location-row-title">
                        <OpsText kind="body" component="strong" sx={{ fontWeight: 650, color: "#193442" }}>
                          {location.addressNickName || `Pickup location ${location.pickupLocationId}`}
                        </OpsText>
                        <span className="ops-custom-allocation__location-id-badge">ID: {location.pickupLocationId}</span>
                      </div>
                      {addressParts && (
                        <OpsText kind="caption" component="span" sx={{ color: "#71827e", display: "block", fontSize: "12px" }}>
                          {addressParts}
                        </OpsText>
                      )}
                    </div>
                  </div>

                  <div className="ops-custom-allocation__location-row-right">
                    <span className={`ops-custom-allocation__stock-badge${hasStock ? " has-stock" : " no-stock"}`}>
                      {hasStock ? `${stock} in stock` : "Out of stock"}
                    </span>
                    <OpsPressable
                      type="button"
                      className={`ops-custom-allocation__hub-action-btn${isChecked ? " is-added" : ""}`}
                      onClick={e => {
                        e.stopPropagation();
                        toggleLocation(location.pickupLocationId);
                      }}
                    >
                      {isChecked ? "✓ Added" : "+ Add"}
                    </OpsPressable>
                  </div>
                </div>
              );
            })}

            {filteredLocations.length === 0 && (
              <div className="ops-custom-allocation__empty-search">
                No pickup locations found matching your search and filter criteria.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Step 3: Dynamically Created Shipment Cards (1 per selected pickup location) */}
      <section className="ops-custom-allocation__step" aria-label="Step 3: Dynamic Shipment Cards">
        <div className="ops-shipment-section-heading">
          <div>
            <OpsText kind="subtitle" component="h4">3. Shipment cards by pickup location</OpsText>
            <OpsText kind="caption" component="p" sx={{ color: "#71827e", margin: "2px 0 0" }}>
              Configure product quantity, packaging boxes, and carrier rates for each selected origin
            </OpsText>
          </div>
          {selectedLocations.length > 0 && (
            <span className="ops-shipment-count">
              {selectedLocations.length} {selectedLocations.length === 1 ? "Shipment" : "Shipments"} configured
            </span>
          )}
        </div>

        {selectedLocations.length === 0 ? (
          <div className="ops-custom-allocation__empty-shipments-notice">
            <span className="ops-custom-allocation__empty-shipments-icon" aria-hidden="true">🚚</span>
            <OpsText kind="heading" component="h5" sx={{ fontSize: "15px", margin: "0 0 4px", color: "#193442" }}>
              No pickup locations selected
            </OpsText>
            <OpsText kind="caption" component="p" sx={{ color: "#71827e", margin: 0, maxWidth: "420px" }}>
              Search and add one or more fulfillment locations in Step 2 above to generate dedicated shipment cards.
            </OpsText>
          </div>
        ) : (
          <div className="ops-custom-allocation__shipments-list">
            {selectedLocations.map((location, locIndex) => {
              const locationId = location.pickupLocationId;
              const qty = locationQuantities[locationId] ?? 1;
              const maxStock = location.availableStock ?? selectedProduct?.pickupLocationQuantities?.[locationId] ?? 99;
              const locPackages = packageOptions.filter(p => p.pickupLocationId == null || p.pickupLocationId === locationId);

              // Gather active packages
              const activePackages = locPackages
                .map(packageOption => {
                  const key = `${locationId}:${packageOption.packageInfo.packageId}`;
                  const alloc = packageAllocations[key] ?? { enabled: false, boxCount: 1, unitsPerBox: 1 };
                  return {
                    packageOption,
                    enabled: alloc.enabled,
                    boxCount: alloc.boxCount,
                    unitsPerBox: alloc.unitsPerBox,
                    totalPacked: alloc.boxCount * alloc.unitsPerBox,
                  };
                })
                .filter(p => p.enabled && p.boxCount > 0);

              const totalPackedUnits = activePackages.reduce((sum, p) => sum + p.totalPacked, 0);
              const totalBoxesCount = activePackages.reduce((sum, p) => sum + p.boxCount, 0);

              const unitWeight = selectedProduct?.unitWeightKgs ?? 0.5;
              const productsWeight = qty * unitWeight;
              const packagingWeight = activePackages.reduce(
                (sum, p) => sum + p.boxCount * Math.max(0, p.packageOption.tareWeightKgs),
                0,
              );
              const totalWeightKgs = Math.round((productsWeight + packagingWeight) * 1000) / 1000;

              const couriers = locationCouriers[locationId] ?? [];
              const selectedCourier = locationSelectedCourier[locationId];
              const loading = locationLoading[locationId] ?? false;
              const error = locationError[locationId];
              const hasRequested = locationHasRequestedRates[locationId] ?? false;

              const currentRequest: CustomShipmentAllocationRequest = {
                shipmentId: `${shipmentId}-SHP-${locIndex + 1}`,
                pickupLocation: location,
                products: selectedProduct ? [{ ...selectedProduct, allocatedQuantity: qty }] : [],
                packages: activePackages.map(p => ({
                  packageOption: p.packageOption,
                  quantityUsed: p.boxCount,
                  unitsPerBox: p.unitsPerBox,
                  totalPackedUnits: p.totalPacked,
                })),
                totalQuantity: qty,
                totalWeightKgs,
              };

              let packingStatusBadge: JSX.Element;
              if (activePackages.length === 0) {
                packingStatusBadge = (
                  <span className="ops-packing-status is-unpacked">
                    ⚠ No boxes selected
                  </span>
                );
              } else if (totalPackedUnits === qty) {
                packingStatusBadge = (
                  <span className="ops-packing-status is-balanced">
                    ✓ All {qty} units packed across {totalBoxesCount} {totalBoxesCount === 1 ? "box" : "boxes"}
                  </span>
                );
              } else if (totalPackedUnits < qty) {
                packingStatusBadge = (
                  <span className="ops-packing-status is-unpacked">
                    ⚠ {totalPackedUnits} of {qty} units packed ({qty - totalPackedUnits} remaining to pack)
                  </span>
                );
              } else {
                packingStatusBadge = (
                  <span className="ops-packing-status is-overpacked">
                    ⚠ {totalPackedUnits} of {qty} units packed ({totalPackedUnits - qty} over allocated quantity)
                  </span>
                );
              }

              return (
                <div key={locationId} className="ops-custom-allocation__shipment-box" aria-label={`Shipment ${locIndex + 1}`}>
                  {/* Shipment Card Header */}
                  <div className="ops-custom-allocation__shipment-header">
                    <div>
                      <span className="ops-custom-allocation__shipment-tag">Shipment {locIndex + 1} of {selectedLocations.length}</span>
                      <OpsText kind="heading" component="h4" sx={{ fontSize: "16px", margin: "4px 0 2px" }}>
                        {location.addressNickName || `Pickup location ${locationId}`}
                      </OpsText>
                      <OpsText kind="caption" component="p" sx={{ color: "#71827e", margin: 0 }}>
                        {[location.address?.streetAddress, location.address?.city, location.address?.state, location.address?.postalCode, location.address?.country].filter(Boolean).join(", ")}
                      </OpsText>
                    </div>
                    <OpsPressable
                      type="button"
                      className="ops-custom-allocation__remove-btn"
                      onClick={() => toggleLocation(locationId)}
                      aria-label={`Remove shipment for ${location.addressNickName}`}
                    >
                      Remove
                    </OpsPressable>
                  </div>

                  <div className="ops-custom-allocation__shipment-body">
                    {/* Left: Product & Box Allocation */}
                    <div className="ops-custom-allocation__shipment-col">
                      {/* Product quantity from this pickup location */}
                      <div className="ops-custom-allocation__field-block">
                        <div className="ops-shipment-section-heading">
                          <div>
                            <OpsText kind="subtitle" component="h5">Quantity to ship from this location</OpsText>
                          </div>
                          <span className="ops-shipment-count">Max {maxStock}</span>
                        </div>
                        <div className="ops-custom-allocation__qty-picker">
                          <OpsPressable
                            type="button"
                            className="ops-custom-allocation__step-btn"
                            disabled={qty <= 1}
                            onClick={() => changeLocationQuantity(locationId, qty - 1)}
                            aria-label="Decrease quantity"
                          >−</OpsPressable>
                          <input
                            type="number"
                            min={1}
                            max={maxStock}
                            value={qty}
                            aria-label={`Quantity from ${location.addressNickName}`}
                            className="ops-custom-allocation__qty-input"
                            onChange={e => changeLocationQuantity(locationId, Math.min(maxStock, Math.max(1, Number(e.target.value) || 1)))}
                          />
                          <OpsPressable
                            type="button"
                            className="ops-custom-allocation__step-btn"
                            disabled={qty >= maxStock}
                            onClick={() => changeLocationQuantity(locationId, qty + 1)}
                            aria-label="Increase quantity"
                          >+</OpsPressable>
                          <OpsPressable
                            type="button"
                            className="ops-custom-allocation__quick-max-btn"
                            onClick={() => changeLocationQuantity(locationId, maxStock)}
                          >
                            Max ({maxStock})
                          </OpsPressable>
                          <span className="ops-custom-allocation__qty-meta">
                            {selectedProduct?.product.title ?? "Item"} ({qty} × {unitWeight} kg = {(qty * unitWeight).toFixed(2)} kg)
                          </span>
                        </div>
                      </div>

                      {/* Box from this pickup location & quantity in each box */}
                      <div className="ops-custom-allocation__field-block">
                        <div className="ops-shipment-section-heading">
                          <div>
                            <OpsText kind="subtitle" component="h5">Packaging boxes at this location</OpsText>
                          </div>
                          {packingStatusBadge}
                        </div>
                        <div className="ops-custom-allocation__package-list">
                          {locPackages.map(option => {
                            const packageId = option.packageInfo.packageId;
                            const key = `${locationId}:${packageId}`;
                            const alloc = packageAllocations[key] ?? { enabled: false, boxCount: 1, unitsPerBox: 1 };
                            const boxDims = dimensions(option);
                            const boxTare = option.tareWeightKgs ?? 0;
                            const isSelected = alloc.enabled;

                            return (
                              <div key={key} className={`ops-custom-allocation__package-item${isSelected ? " is-selected" : ""}`}>
                                <div className="ops-custom-allocation__package-top">
                                  <AppCheckbox
                                    checked={isSelected}
                                    onChange={() => togglePackageEnabled(locationId, packageId)}
                                    inputProps={{ "aria-label": `Use ${option.packageInfo.packageName}` }}
                                  />
                                  <span className="ops-custom-allocation__package-icon" aria-hidden="true">
                                    <svg viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" /><path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12v9" /></svg>
                                  </span>
                                  <div className="ops-custom-allocation__package-main">
                                    <OpsText kind="body" component="strong" sx={{ fontWeight: 650 }}>{option.packageInfo.packageName}</OpsText>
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
                                          {[boxDims, boxTare > 0 ? `${boxTare} kg tare` : undefined].filter(Boolean).join(" · ")}
                                        </OpsText>
                                      )}
                                    </span>
                                  </div>
                                </div>

                                {isSelected && (
                                  <div className="ops-custom-allocation__package-config">
                                    <div className="ops-custom-allocation__config-field">
                                      <span className="ops-custom-allocation__config-title">Number of boxes:</span>
                                      <div className="ops-custom-allocation__mini-stepper">
                                        <OpsPressable
                                          type="button"
                                          className="ops-custom-allocation__mini-btn"
                                          disabled={alloc.boxCount <= 1}
                                          onClick={() => updateBoxCount(locationId, packageId, alloc.boxCount - 1)}
                                          aria-label="Decrease box count"
                                        >−</OpsPressable>
                                        <input
                                          type="number"
                                          min={1}
                                          max={option.availableQuantity ?? 99}
                                          value={alloc.boxCount}
                                          className="ops-custom-allocation__mini-input"
                                          aria-label={`Number of ${option.packageInfo.packageName} boxes`}
                                          onChange={e => updateBoxCount(locationId, packageId, Math.max(1, Number(e.target.value) || 1))}
                                        />
                                        <OpsPressable
                                          type="button"
                                          className="ops-custom-allocation__mini-btn"
                                          disabled={alloc.boxCount >= (option.availableQuantity ?? 99)}
                                          onClick={() => updateBoxCount(locationId, packageId, alloc.boxCount + 1)}
                                          aria-label="Increase box count"
                                        >+</OpsPressable>
                                      </div>
                                    </div>

                                    <div className="ops-custom-allocation__config-field">
                                      <span className="ops-custom-allocation__config-title">Quantity in each box:</span>
                                      <div className="ops-custom-allocation__mini-stepper">
                                        <OpsPressable
                                          type="button"
                                          className="ops-custom-allocation__mini-btn"
                                          disabled={alloc.unitsPerBox <= 1}
                                          onClick={() => updateUnitsPerBox(locationId, packageId, alloc.unitsPerBox - 1)}
                                          aria-label="Decrease units per box"
                                        >−</OpsPressable>
                                        <input
                                          type="number"
                                          min={1}
                                          value={alloc.unitsPerBox}
                                          className="ops-custom-allocation__mini-input"
                                          aria-label={`Units of product in each ${option.packageInfo.packageName}`}
                                          onChange={e => updateUnitsPerBox(locationId, packageId, Math.max(1, Number(e.target.value) || 1))}
                                        />
                                        <OpsPressable
                                          type="button"
                                          className="ops-custom-allocation__mini-btn"
                                          onClick={() => updateUnitsPerBox(locationId, packageId, alloc.unitsPerBox + 1)}
                                          aria-label="Increase units per box"
                                        >+</OpsPressable>
                                      </div>
                                    </div>

                                    <div className="ops-custom-allocation__config-total">
                                      <span>= <strong>{alloc.boxCount * alloc.unitsPerBox}</strong> units packed</span>
                                      {boxTare > 0 && (
                                        <span className="ops-custom-allocation__config-tare">
                                          ({(alloc.boxCount * boxTare).toFixed(2)} kg tare)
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

                      {/* Weight Breakdown */}
                      <div className="ops-custom-allocation__weight" aria-live="polite">
                        <div>
                          <OpsText kind="inherit" component="span">Products weight ({qty} units)</OpsText>
                          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{productsWeight.toFixed(2)} kg</OpsText>
                        </div>
                        <div>
                          <OpsText kind="inherit" component="span">Packaging tare weight ({totalBoxesCount} {totalBoxesCount === 1 ? "box" : "boxes"})</OpsText>
                          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{packagingWeight.toFixed(2)} kg</OpsText>
                        </div>
                        <div className="ops-custom-allocation__weight-total">
                          <OpsText kind="inherit" component="span">Shipment gross weight</OpsText>
                          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{totalWeightKgs.toFixed(2)} kg</OpsText>
                        </div>
                      </div>

                      <OpsPressable
                        type="button"
                        className="ops-custom-allocation__lookup"
                        disabled={loading || activePackages.length === 0}
                        onClick={() => void handleGetCarriers(location)}
                      >
                        {loading ? "Getting carrier rates…" : "Get carrier rates for this shipment"}
                      </OpsPressable>
                    </div>

                    {/* Right: Carrier Rates Selection */}
                    <div className="ops-custom-allocation__shipment-col">
                      <div className="ops-shipment-section-heading">
                        <div>
                          <OpsText kind="subtitle" component="h5">Available couriers</OpsText>
                        </div>
                        <span className="ops-shipment-count">{couriers.length}</span>
                      </div>

                      {error && <p className="ops-shipment-card__error">{error}</p>}

                      {!error && couriers.length === 0 && (
                        <div className="ops-custom-allocation__empty">
                          {loading ? "Fetching rates from carriers…" : hasRequested ? "No carriers available for this shipment configuration." : "Click 'Get carrier rates' to compare shipping options for this location."}
                        </div>
                      )}

                      {couriers.length > 0 && (
                        <fieldset className="ops-shipment-rate-list">
                          <legend className="ops-shipment-visually-hidden">Choose carrier for {location.addressNickName}</legend>
                          {couriers.map((courier, cIndex) => {
                            const isSelected = selectedCourier === courier || (selectedCourier?.courierCompanyId === courier.courierCompanyId && selectedCourier?.providerRateId === courier.providerRateId);
                            return (
                              <label
                                key={`${courier.courierCompanyId}-${courier.providerRateId ?? cIndex}`}
                                className={`ops-shipment-rate${isSelected ? " is-selected" : ""}`}
                              >
                                <RadioInput
                                  checked={isSelected}
                                  onChange={() => {
                                    setLocationSelectedCourier(current => ({ ...current, [locationId]: courier }));
                                    onSelectCourier?.(courier, currentRequest);
                                  }}
                                  name={`custom-courier-${locationId}`}
                                  inputProps={{ "aria-label": `${courier.courierName} ${courier.courierType}, ${money(courier.rate, currency)}` }}
                                />
                                {courier.providerImage ? (
                                  <img className="ops-shipment-carrier-logo" src={courier.providerImage} alt="" loading="lazy" />
                                ) : (
                                  <span className="ops-shipment-carrier-mark" aria-hidden="true">{carrierInitials(courier.courierName)}</span>
                                )}
                                <span className="ops-shipment-rate__main">
                                  <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{courier.courierName}</OpsText>
                                  <OpsText kind="caption" component="small">
                                    {courier.courierType}{courier.estimatedDeliveryDays ? ` · ${courier.estimatedDeliveryDays} days` : ""}
                                  </OpsText>
                                  {cIndex === 0 && <em>Lowest price</em>}
                                </span>
                                <span className="ops-shipment-rate__price">{money(courier.rate, currency)}</span>
                              </label>
                            );
                          })}
                        </fieldset>
                      )}

                      {selectedCourier && (
                        <div className="ops-custom-allocation__selected">
                          <OpsText kind="inherit" component="span">Selected carrier</OpsText>
                          <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>
                            {selectedCourier.courierName} · {money(selectedCourier.rate, currency)}
                          </OpsText>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </section>
  );
}
