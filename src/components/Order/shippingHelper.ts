/**
 * Geographic routing and capacity-aware packaging for purchase orders.
 *
 * Use the allocation engine exports for individual order lines, cartons, and edits.
 * The legacy helpers return their original product-ID summaries.
 */
import type {
  CustomAllocationPickupLocation,
  CustomAllocationProduct,
  CustomAllocationPackageOption,
} from "./CustomShipmentAllocationCard";
import {
  createAllocationModel,
  createSuggestedAllocation,
  getAllocationProgress,
  getAllocationShipments,
  type AllocationBox,
} from "./allocationEngine";
import type { AddressPoint } from "./shippingProximity";

export * from "./shippingProximity";
export * from "./allocationEngine";

export interface PackableItemProfile {
  productId: number | string;
  title?: string;
  lengthCm?: number;
  breadthCm?: number;
  heightCm?: number;
  weightKg: number;
  quantity: number;
  allowRotation?: boolean;
}

export interface PackedBox {
  instanceId: string;
  packageOption: CustomAllocationPackageOption;
  packageNumber: number;
  items: Record<number | string, number>;
  totalItems: number;
  itemsWeightKg: number;
  tareWeightKg: number;
  totalGrossWeightKg: number;
  usedVolumeCm3: number;
  maxVolumeCm3: number;
  volumeUtilizationPercent: number;
  weightUtilizationPercent: number;
}

export interface LocationShipmentPlan {
  location: CustomAllocationPickupLocation;
  distanceKm?: number;
  distanceMiles?: number;
  proximityRank: number;
  proximityLabel: string;
  products: Array<{
    productId: number;
    product: CustomAllocationProduct;
    quantity: number;
    unitWeightKg: number;
    totalWeightKg: number;
  }>;
  packages: PackedBox[];
  totalQuantity: number;
  totalItemsWeightKg: number;
  totalTareWeightKg: number;
  totalGrossWeightKg: number;
}

export interface FulfillmentOptimizationResult {
  shipments: LocationShipmentPlan[];
  totalShipments: number;
  totalPackages: number;
  totalGrossWeightKg: number;
  totalItemsRequested: number;
  totalItemsFulfilled: number;
  isFullyFulfilled: boolean;
  unfulfilledItems: Array<{ productId: number; quantity: number }>;
  locationProductMap: Record<number, number[]>;
  locationProductQuantities: Record<number, Record<number, number>>;
  selectedLocationIds: number[];
}

const ratioPercent = (value: number, limit: number): number =>
  limit > 0 ? Math.min(100, Math.round(value / limit * 100)) : 0;

function legacyBox(
  box: AllocationBox,
  productIdForLine: (lineId: string) => string | number,
  option: CustomAllocationPackageOption = box.option,
): PackedBox {
  const { length = 0, breadth = 0, height = 0, maxWeight = 0 } = option.packageInfo;
  const maxVolumeCm3 = length * breadth * height;
  const usedVolumeCm3 = box.packedSpaces.reduce((total, { space }) =>
    total + space.dimensions[0] * space.dimensions[1] * space.dimensions[2], 0);
  const items: Record<string | number, number> = Object.create(null);
  for (const [lineId, quantity] of Object.entries(box.items)) {
    const id = productIdForLine(lineId);
    items[id] = (items[id] ?? 0) + quantity;
  }
  return {
    instanceId: box.id,
    packageOption: option,
    packageNumber: box.packageNumber,
    items,
    totalItems: box.quantity,
    itemsWeightKg: box.itemsWeightKgs,
    tareWeightKg: box.tareWeightKgs,
    totalGrossWeightKg: box.totalWeightKgs,
    usedVolumeCm3,
    maxVolumeCm3,
    volumeUtilizationPercent: ratioPercent(usedVolumeCm3, maxVolumeCm3),
    weightUtilizationPercent: ratioPercent(box.itemsWeightKgs, maxWeight),
  };
}

/** Pack the supplied items using only cartons whose declared dimensions and stock permit placement. */
export function packItemsIntoBoxes(
  items: readonly PackableItemProfile[],
  availableBoxes: readonly CustomAllocationPackageOption[],
): PackedBox[] {
  const model = createAllocationModel({
    products: items.map((item, index) => ({
      lineId: index,
      product: { productId: index, title: item.title ?? String(item.productId) },
      allocatedQuantity: item.quantity,
      unitWeightKgs: item.weightKg,
      lengthCm: item.lengthCm,
      breadthCm: item.breadthCm,
      heightCm: item.heightCm,
      allowRotation: item.allowRotation,
      pickupLocationQuantities: { 1: item.quantity },
    })),
    pickupLocations: [{ pickupLocationId: 1 }],
    packageOptions: availableBoxes.map((box, index) => ({
      ...box,
      pickupLocationId: undefined,
      packageInfo: { ...box.packageInfo, packageId: index },
    })),
  });
  return createSuggestedAllocation(model).boxes.map(box =>
    legacyBox(box, lineId => items[Number(lineId)].productId, availableBoxes[box.option.packageInfo.packageId]));
}

type LocationInput = {
  products: readonly CustomAllocationProduct[];
  pickupLocations: readonly CustomAllocationPickupLocation[];
  deliveryAddress?: AddressPoint | string;
  preferredLocationIds?: readonly number[];
};

/** Legacy inventory-only overview for callers that have not selected a packaging catalog. */
export function calculateInventoryAllocation(options: LocationInput) {
  const model = createAllocationModel({ ...options, packageOptions: [] });
  const locationProductQuantities: Record<number, Record<number, number>> = {};
  const locationProductMap: Record<number, number[]> = {};
  const preferred = new Set(model.preferredLocationIds);
  const locations = [...model.locations].sort((a, b) => Number(preferred.has(b.pickupLocationId)) - Number(preferred.has(a.pickupLocationId)));
  const used = new Map<number, Map<string, number>>();
  let totalAllocatedUnits = 0;
  for (const line of model.lines) {
    let remaining = line.quantity;
    const candidates = locations.map(location => {
      const id = location.pickupLocationId;
      const known = line.product.pickupLocationQuantities?.[id] ?? 0;
      const available = Number.isFinite(known) ? Math.max(0, Math.floor(known) - (used.get(id)?.get(line.inventoryKey) ?? 0)) : 0;
      return { id, available };
    }).filter(({ available }) => available > 0);
    const full = candidates.find(candidate => candidate.available >= remaining);
    for (const { id, available } of full ? [full] : candidates) {
      if (remaining <= 0) break;
      const quantity = Math.min(remaining, available);
      const byProduct = locationProductQuantities[id] ?? (locationProductQuantities[id] = {});
      const productId = line.product.product.productId;
      byProduct[productId] = (byProduct[productId] ?? 0) + quantity;
      const inventory = used.get(id) ?? new Map<string, number>();
      inventory.set(line.inventoryKey, (inventory.get(line.inventoryKey) ?? 0) + quantity);
      used.set(id, inventory);
      totalAllocatedUnits += quantity;
      remaining -= quantity;
    }
  }
  for (const [locationId, quantities] of Object.entries(locationProductQuantities)) {
    locationProductMap[Number(locationId)] = Object.keys(quantities).map(Number);
  }
  return {
    locationProductMap,
    locationProductQuantities,
    selectedLocationIds: locations.map(location => location.pickupLocationId).filter(id => id in locationProductQuantities),
    totalAllocatedUnits,
    totalProductsCount: model.lines.length,
  };
}

/** Legacy product-ID summary of the package-aware draft. Unplaced quantities remain unfulfilled. */
export function calculateOptimalFulfillment(options: LocationInput & {
  packageOptions: readonly CustomAllocationPackageOption[];
}): FulfillmentOptimizationResult {
  const model = createAllocationModel(options);
  const draft = createSuggestedAllocation(model);
  const locationProductMap: Record<number, number[]> = {};
  const locationProductQuantities: Record<number, Record<number, number>> = {};
  const shipments = getAllocationShipments(model, draft).map((shipment): LocationShipmentPlan => {
    const { location } = shipment;
    const locationId = location.pickupLocationId;
    const summary: Record<number, number> = {};
    for (const product of shipment.products) {
      const id = product.product.productId;
      summary[id] = (summary[id] ?? 0) + product.allocatedQuantity;
    }
    locationProductMap[locationId] = Object.keys(summary).map(Number);
    locationProductQuantities[locationId] = summary;
    const totalTareWeightKg = shipment.boxes.reduce((sum, box) => sum + box.tareWeightKgs, 0);
    return {
      location,
      distanceKm: location.distanceKm,
      distanceMiles: location.distanceMiles,
      proximityRank: location.proximityRank,
      proximityLabel: location.distanceMiles == null ? "Distance unavailable" : `${location.distanceMiles} miles`,
      products: shipment.products.map(product => ({
        productId: product.product.productId,
        product,
        quantity: product.allocatedQuantity,
        unitWeightKg: product.unitWeightKgs,
        totalWeightKg: product.unitWeightKgs * product.allocatedQuantity,
      })),
      packages: shipment.boxes.map(box => legacyBox(box, lineId =>
        model.lineById.get(lineId)?.product.product.productId ?? lineId)),
      totalQuantity: shipment.totalQuantity,
      totalItemsWeightKg: shipment.totalWeightKgs - totalTareWeightKg,
      totalTareWeightKg,
      totalGrossWeightKg: shipment.totalWeightKgs,
    };
  });
  const unfulfilledItems = model.lines.flatMap(line => {
    const { remaining } = getAllocationProgress(model, draft, line.id);
    return remaining ? [{ productId: line.product.product.productId, quantity: remaining }] : [];
  });
  return {
    shipments,
    totalShipments: shipments.length,
    totalPackages: draft.boxes.length,
    totalGrossWeightKg: shipments.reduce((sum, shipment) => sum + shipment.totalGrossWeightKg, 0),
    totalItemsRequested: model.lines.reduce((sum, line) => sum + line.quantity, 0),
    totalItemsFulfilled: shipments.reduce((sum, shipment) => sum + shipment.totalQuantity, 0),
    isFullyFulfilled: unfulfilledItems.length === 0,
    unfulfilledItems,
    locationProductMap,
    locationProductQuantities,
    selectedLocationIds: shipments.map(shipment => shipment.location.pickupLocationId),
  };
}
