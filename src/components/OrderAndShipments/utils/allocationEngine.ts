import type {
  CustomAllocationPackageOption,
  CustomAllocationPickupLocation,
  CustomAllocationProduct,
} from "../CustomShipmentAllocationCard";
import { hasValidCoordinates, rankPickupLocations, type AddressPoint } from "./shippingProximity";

type Dimensions = readonly [number, number, number];
type Origin = readonly [number, number, number];

interface Space {
  origin: Origin;
  dimensions: Dimensions;
}

interface PackedSpace {
  lineId: string;
  space: Space;
}

export interface AllocationLine {
  id: string;
  inventoryKey: string;
  product: CustomAllocationProduct;
  quantity: number;
  dimensions?: Dimensions;
  allowRotation: boolean;
}

export type RankedAllocationLocation = CustomAllocationPickupLocation & {
  distanceKm?: number;
  distanceMiles?: number;
  proximityRank: number;
  estimatedDistance: boolean;
};

interface PackageRecord {
  key: string;
  option: CustomAllocationPackageOption;
  dimensions?: Dimensions;
  maxUnits: number;
  maxWeight: number;
  stock: number;
}

export interface AllocationModel {
  lines: AllocationLine[];
  locations: RankedAllocationLocation[];
  lineById: ReadonlyMap<string, AllocationLine>;
  locationById: ReadonlyMap<number, RankedAllocationLocation>;
  packagesByLocation: ReadonlyMap<number, readonly PackageRecord[]>;
  preferredLocationIds: readonly number[];
}

export interface AllocationBox {
  id: string;
  packageNumber: number;
  locationId: number;
  packageKey: string;
  option: CustomAllocationPackageOption;
  items: Readonly<Record<string, number>>;
  quantity: number;
  itemsWeightKgs: number;
  tareWeightKgs: number;
  totalWeightKgs: number;
  fitVerified: boolean;
  freeSpaces: readonly Space[];
  packedSpaces: readonly PackedSpace[];
  estimatedLineIds: readonly string[];
  lineWeights: Readonly<Record<string, number>>;
  lineInventoryKeys: Readonly<Record<string, string>>;
}

export interface AllocationDraft {
  boxes: readonly AllocationBox[];
  nextBoxNumber: number;
}

export interface LocationPackageAllocation {
  box: AllocationBox;
  packageQuantity: 1;
  totalUnits: number;
  products: Array<{ lineId: string; quantity: number }>;
}

export interface LocationAllocation {
  locationId: number;
  packageQuantity: number;
  totalUnits: number;
  packages: LocationPackageAllocation[];
}

export type LocationAllocationMap = Record<number, LocationAllocation>;

export type AllocationPackageTarget = { boxId: string } | {
  packageKey: string;
  /** Distinguishes multiple not-yet-committed boxes of the same package type in the editor. */
  instanceId?: string;
  instanceNumber?: number;
};

export interface LocationChoice {
  location: RankedAllocationLocation;
  stock: number;
  packable: number;
  recommended: boolean;
}

export interface PackageChoice {
  target: AllocationPackageTarget;
  option: CustomAllocationPackageOption;
  maxQuantity: number;
  /** Number of new boxes of this type still available at the selected location. */
  availablePackageCount?: number;
  fitVerified: boolean;
  box?: AllocationBox;
  recommended: boolean;
  canFit: boolean;
  wontFitReason?: PackageFitReason;
  isPartiallyFilled?: boolean;
  otherItems?: Array<{ lineId: string; title: string; quantity: number }>;
}

export type PackageFitReason =
  | { code: "productWeightExceedsPackage"; productWeight: number; maxWeight: number }
  | { code: "packageWeightLimitReached"; currentWeight: number; maxWeight: number }
  | { code: "packageAtMaximumCapacity"; maxUnits: number }
  | {
      code: "dimensionsExceedPackage";
      productLength: number; productBreadth: number; productHeight: number;
      packageLength: number; packageBreadth: number; packageHeight: number;
    }
  | { code: "packageCapacityReached" }
  | { code: "noRemainingSpaceInBox" }
  | { code: "geometryPreventsFit" }
  | { code: "packageOutOfStockAtLocation" };

export type AllocationPlacementErrorCode =
  | "quantityMustBeWholePositive"
  | "productOrPickupUnavailable"
  | "quantityExceedsRemaining"
  | "pickupLocationInsufficientStock"
  | "packageUnavailableAtLocation"
  | "packageOutOfStockAtLocation"
  | "quantityDoesNotFitPackage";

export interface AllocationShipment {
  location: RankedAllocationLocation;
  boxes: readonly AllocationBox[];
  products: Array<CustomAllocationProduct & { lineId: string }>;
  totalQuantity: number;
  totalWeightKgs: number;
}

const EPSILON = 1e-8;

const isNonNegativeNumber = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n) && n >= 0;

const count = (n: unknown): number =>
  isNonNegativeNumber(n) && n <= Number.MAX_SAFE_INTEGER ? Math.floor(n) : 0;

const ownQuantity = (items: Readonly<Record<string, number>>, lineId: string): number =>
  Object.prototype.hasOwnProperty.call(items, lineId) ? items[lineId] : 0;

const dimensionsOf = (length?: number, breadth?: number, height?: number): Dimensions | undefined =>
  isNonNegativeNumber(length) && length > 0 &&
  isNonNegativeNumber(breadth) && breadth > 0 &&
  isNonNegativeNumber(height) && height > 0
    ? [length, breadth, height] : undefined;

const volume = (d?: Dimensions): number => d ? d[0] * d[1] * d[2] : Infinity;

const inventoryKeyOf = (product: CustomAllocationProduct): string =>
  `${product.product.productId}:${product.productVariantId ?? product.variant?.productVariantId ?? product.variant?.sku ?? product.product.sku ?? ""}`;

const packageRecordOf = (option: CustomAllocationPackageOption): PackageRecord => {
  const { packageInfo, pickupLocationId, availableQuantity, maxUnitsPerBox } = option;
  const maxWeight = packageInfo.packingWeightLimit ?? packageInfo.maxWeight;
  return {
    key: `${pickupLocationId ?? "all"}:${packageInfo.packageId}`,
    option,
    dimensions: dimensionsOf(packageInfo.length, packageInfo.breadth, packageInfo.height),
    maxUnits: maxUnitsPerBox == null ? Infinity : count(maxUnitsPerBox),
    maxWeight: maxWeight == null ? Infinity : isNonNegativeNumber(maxWeight) ? maxWeight : -1,
    stock: availableQuantity == null ? Infinity : count(availableQuantity),
  };
};

/** Resolve recognizable structured US hints from a formatted address without assuming a default city. */
function parseDeliveryAddress(address?: AddressPoint | string): AddressPoint {
  if (typeof address !== "string") return address ?? {};
  const match = address.match(/\b(?:([A-Z]{2})\s+)?(\d{5})(?:-\d{4})?(?:\s*,?\s*(?:USA|US|United States))?\s*$/i);
  return match
    ? { streetAddress: address, state: match[1]?.toUpperCase(), postalCode: match[2], country: "US" }
    : { streetAddress: address };
}

export function createAllocationModel({
  products,
  pickupLocations,
  packageOptions,
  deliveryAddress,
  preferredLocationIds = [],
}: {
  products: readonly CustomAllocationProduct[];
  pickupLocations: readonly CustomAllocationPickupLocation[];
  packageOptions: readonly CustomAllocationPackageOption[];
  deliveryAddress?: AddressPoint | string;
  preferredLocationIds?: readonly number[];
}): AllocationModel {
  const destination = parseDeliveryAddress(deliveryAddress);
  const ids = new Set<string>();
  const lines = products.map((product) => {
    const inventoryKey = inventoryKeyOf(product);
    const base = String(product.lineId ?? inventoryKey);
    let id = base;
    let occurrence = 2;
    while (ids.has(id)) id = `${base}#${occurrence++}`;
    ids.add(id);
    return {
      id,
      inventoryKey,
      product,
      quantity: count(product.allocatedQuantity ?? 1),
      dimensions: dimensionsOf(
        product.packageLength ?? product.lengthCm,
        product.packageBreadth ?? product.breadthCm,
        product.packageHeight ?? product.heightCm,
      ),
      allowRotation: product.allowRotation !== false,
    };
  });

  const uniqueLocations = [...new Map(pickupLocations.map(location => [location.pickupLocationId, location])).values()];
  const locations = rankPickupLocations(uniqueLocations, destination).map(location => ({
    ...location,
    estimatedDistance: location.distanceMiles !== undefined &&
      (!hasValidCoordinates(destination) || !hasValidCoordinates(location.address)),
  }));
  const globalPackages = new Map<number, PackageRecord>();
  const localPackages = new Map<number, Map<number, PackageRecord>>();
  for (const option of packageOptions) {
    const record = packageRecordOf(option);
    if (option.pickupLocationId == null) {
      globalPackages.set(option.packageInfo.packageId, record);
    } else {
      const packages = localPackages.get(option.pickupLocationId) ?? new Map<number, PackageRecord>();
      packages.set(option.packageInfo.packageId, record);
      localPackages.set(option.pickupLocationId, packages);
    }
  }
  const shared = [...globalPackages.values()];
  const packagesByLocation = new Map(locations.map(location => {
    const scoped = localPackages.get(location.pickupLocationId);
    return [location.pickupLocationId, scoped
      ? [...shared.filter(record => !scoped.has(record.option.packageInfo.packageId)), ...scoped.values()]
      : shared] as const;
  }));

  return {
    lines,
    locations,
    lineById: new Map(lines.map(line => [line.id, line])),
    locationById: new Map(locations.map(location => [location.pickupLocationId, location])),
    packagesByLocation,
    preferredLocationIds,
  };
}

export const emptyAllocationDraft = (): AllocationDraft => ({ boxes: [], nextBoxNumber: 1 });

interface DraftIndex {
  byLocation: Map<number, AllocationBox[]>;
  stockUsed: Map<number, Map<string, number>>;
  lineQuantities: Map<string, number>;
  packageUsage: Map<string, number>;
}

const draftIndexes = new WeakMap<AllocationDraft, DraftIndex>();

function indexDraft(draft: AllocationDraft): DraftIndex {
  const cached = draftIndexes.get(draft);
  if (cached) return cached;
  const byLocation = new Map<number, AllocationBox[]>();
  const stockUsed = new Map<number, Map<string, number>>();
  const lineQuantities = new Map<string, number>();
  const packageUsage = new Map<string, number>();
  for (const box of draft.boxes) {
    const boxes = byLocation.get(box.locationId) ?? [];
    boxes.push(box);
    byLocation.set(box.locationId, boxes);
    packageUsage.set(box.packageKey, (packageUsage.get(box.packageKey) ?? 0) + 1);
    const stockAtLocation = stockUsed.get(box.locationId) ?? new Map<string, number>();
    for (const [lineId, quantity] of Object.entries(box.items)) {
      const stockKey = box.lineInventoryKeys[lineId] ?? lineId;
      stockAtLocation.set(stockKey, (stockAtLocation.get(stockKey) ?? 0) + quantity);
      lineQuantities.set(lineId, (lineQuantities.get(lineId) ?? 0) + quantity);
    }
    stockUsed.set(box.locationId, stockAtLocation);
  }
  const index = { byLocation, stockUsed, lineQuantities, packageUsage };
  draftIndexes.set(draft, index);
  return index;
}

export function getAllocationProgress(model: AllocationModel, draft: AllocationDraft, lineId: string) {
  const requested = model.lineById.get(lineId)?.quantity ?? 0;
  const placed = indexDraft(draft).lineQuantities.get(lineId) ?? 0;
  return { requested, placed, remaining: Math.max(0, requested - placed) };
}

/** Build a location-keyed view of the current packages and their product quantities. */
export function getLocationAllocationMap(draft: AllocationDraft): LocationAllocationMap {
  const allocations: LocationAllocationMap = {};
  for (const box of draft.boxes) {
    if (box.quantity <= 0) continue;
    const location = allocations[box.locationId] ?? {
      locationId: box.locationId,
      packageQuantity: 0,
      totalUnits: 0,
      packages: [],
    };
    const products = Object.entries(box.items)
      .filter(([, quantity]) => quantity > 0)
      .map(([lineId, quantity]) => ({ lineId, quantity }));
    location.packageQuantity += 1;
    location.totalUnits += box.quantity;
    location.packages.push({ box, packageQuantity: 1, totalUnits: box.quantity, products });
    allocations[box.locationId] = location;
  }
  return allocations;
}

function stockAtLocation(line: AllocationLine, locationId: number, index: DraftIndex): number {
  return Math.max(0, count(line.product.pickupLocationQuantities?.[locationId])
    - (index.stockUsed.get(locationId)?.get(line.inventoryKey) ?? 0));
}

function orientations([x, y, z]: Dimensions, rotate: boolean): readonly Dimensions[] {
  return rotate ? [[x,y,z], [x,z,y], [y,x,z], [y,z,x], [z,x,y], [z,y,x]] : [[x,y,z]];
}

/** Add a rectangular block of identical items and keep the remaining disjoint rectangular spaces. */
function packGeometry(
  freeSpaces: readonly Space[],
  itemDimensions: Dimensions,
  rotate: boolean,
  quantity: number,
): { slots: Space[]; spaces: Space[]; packed: number } {
  const spaces = [...freeSpaces];
  const slots: Space[] = [];
  const rotations = orientations(itemDimensions, rotate);
  let remaining = quantity;
  while (remaining > 0) {
    let best: { index: number; orientation: Dimensions; grid: Dimensions; capacity: number } | undefined;
    for (let index = 0; index < spaces.length; index++) {
      const free = spaces[index].dimensions;
      for (const orientation of rotations) {
        const grid: Dimensions = [
          Math.floor((free[0] + EPSILON) / orientation[0]),
          Math.floor((free[1] + EPSILON) / orientation[1]),
          Math.floor((free[2] + EPSILON) / orientation[2]),
        ];
        const capacity = volume(grid);
        if (capacity > 0 && (!best || capacity > best.capacity)) best = { index, orientation, grid, capacity };
      }
    }
    if (!best) break;
    const { orientation, grid } = best;
    const x = Math.min(grid[0], remaining);
    const y = Math.min(grid[1], Math.floor(remaining / x));
    const z = Math.min(grid[2], Math.floor(remaining / (x * y)));
    const block: Dimensions = [x * orientation[0], y * orientation[1], z * orientation[2]];
    const [space] = spaces.splice(best.index, 1);
    const [a, b, c] = space.origin;
    const [l, w, h] = space.dimensions;
    const remainders: Space[] = [
      { origin: [a + block[0], b, c], dimensions: [l - block[0], w, h] },
      { origin: [a, b + block[1], c], dimensions: [block[0], w - block[1], h] },
      { origin: [a, b, c + block[2]], dimensions: [block[0], block[1], h - block[2]] },
    ];
    spaces.push(...remainders.filter(s => s.dimensions.every(size => size > EPSILON)));
    slots.push({ origin: space.origin, dimensions: block });
    remaining -= x * y * z;
  }
  return { slots, spaces, packed: quantity - remaining };
}

/** Rejoin rectangular neighbors when an edit releases an item's position. */
function joinSpaces(input: readonly Space[]): Space[] {
  const spaces = [...input];
  for (let i = 0; i < spaces.length; i++) {
    for (let j = i + 1; j < spaces.length; j++) {
      const a = spaces[i];
      const b = spaces[j];
      const axis = [0, 1, 2].find(axis =>
        [0, 1, 2].every(other => other === axis ||
          (Math.abs(a.origin[other] - b.origin[other]) < EPSILON &&
          Math.abs(a.dimensions[other] - b.dimensions[other]) < EPSILON)) &&
        (Math.abs(a.origin[axis] + a.dimensions[axis] - b.origin[axis]) < EPSILON ||
         Math.abs(b.origin[axis] + b.dimensions[axis] - a.origin[axis]) < EPSILON));
      if (axis === undefined) continue;
      const origin: [number, number, number] = [...a.origin];
      const dimensions: [number, number, number] = [...a.dimensions];
      origin[axis] = Math.min(a.origin[axis], b.origin[axis]);
      dimensions[axis] += b.dimensions[axis];
      spaces[i] = { origin, dimensions };
      spaces.splice(j, 1);
      i = -1;
      break;
    }
  }
  return spaces;
}

function availableBoxWeight(box: AllocationBox | undefined, record: PackageRecord, unitWeight: number): number {
  if (record.maxWeight < 0) return 0;
  const remaining = record.maxWeight - (box?.itemsWeightKgs ?? 0);
  if (remaining < -EPSILON) return 0;
  return unitWeight === 0 ? Infinity : Math.floor((remaining + EPSILON) / unitWeight);
}

function tryPack(line: AllocationLine, record: PackageRecord, maximum: number, box?: AllocationBox) {
  const unitWeight = line.product.unitWeightKgs;
  if (!isNonNegativeNumber(unitWeight) || !isNonNegativeNumber(record.option.tareWeightKgs)) return;
  const max = Math.min(maximum, record.maxUnits - (box?.quantity ?? 0), availableBoxWeight(box, record, unitWeight));
  if (max <= 0) return;
  const freeSpaces = box?.freeSpaces ?? (record.dimensions ? [{ origin: [0, 0, 0] as const, dimensions: record.dimensions }] : []);
  if (line.dimensions && record.dimensions) {
    const result = packGeometry(freeSpaces, line.dimensions, line.allowRotation, max);
    if (!result.packed) return;
    return { ...result, estimated: false, fitVerified: box?.fitVerified ?? true };
  }
  if (Number.isFinite(record.maxUnits)) {
    return { slots: [], spaces: freeSpaces, packed: max, estimated: true, fitVerified: false };
  }
}

type Packing = NonNullable<ReturnType<typeof tryPack>>;

function packedBox(
  line: AllocationLine,
  record: PackageRecord,
  locationId: number,
  nextBoxNumber: number,
  packing: Packing,
  box?: AllocationBox,
): AllocationBox {
  const unitWeight = line.product.unitWeightKgs;
  const itemsWeightKgs = (box?.itemsWeightKgs ?? 0) + packing.packed * unitWeight;
  const tareWeightKgs = record.option.tareWeightKgs;
  return {
    id: box?.id ?? `box-${nextBoxNumber}`,
    packageNumber: box?.packageNumber ?? nextBoxNumber,
    locationId,
    packageKey: record.key,
    option: record.option,
    items: { ...box?.items, [line.id]: (box ? ownQuantity(box.items, line.id) : 0) + packing.packed },
    quantity: (box?.quantity ?? 0) + packing.packed,
    itemsWeightKgs,
    tareWeightKgs,
    totalWeightKgs: itemsWeightKgs + tareWeightKgs,
    fitVerified: packing.fitVerified,
    freeSpaces: packing.spaces,
    packedSpaces: [...box?.packedSpaces ?? [], ...packing.slots.map(space => ({ lineId: line.id, space }))],
    estimatedLineIds: packing.estimated
      ? [...new Set([...box?.estimatedLineIds ?? [], line.id])]
      : box?.estimatedLineIds ?? [],
    lineWeights: { ...box?.lineWeights, [line.id]: unitWeight },
    lineInventoryKeys: { ...box?.lineInventoryKeys, [line.id]: line.inventoryKey },
  };
}

interface PackingOption {
  record: PackageRecord;
  packing: Packing;
  box?: AllocationBox;
}

function comparePackings(a: PackingOption, b: PackingOption): number {
  return Number(b.packing.fitVerified) - Number(a.packing.fitVerified) ||
    Number(Boolean(b.box)) - Number(Boolean(a.box)) ||
    b.packing.packed - a.packing.packed ||
    volume(a.record.dimensions) - volume(b.record.dimensions) ||
    (a.record.option.packageInfo.pricePerUnit ?? Infinity) - (b.record.option.packageInfo.pricePerUnit ?? Infinity) ||
    a.record.option.packageInfo.packageId - b.record.option.packageInfo.packageId;
}

function availablePackings(
  records: readonly PackageRecord[],
  boxes: readonly AllocationBox[],
  usage: ReadonlyMap<string, number>,
  line: AllocationLine,
  quantity: number,
): PackingOption[] {
  const choices: PackingOption[] = [];
  const recordsByKey = new Map(records.map(record => [record.key, record]));
  for (const box of boxes) {
    const record = recordsByKey.get(box.packageKey);
    const packing = record && tryPack(line, record, quantity, box);
    if (record && packing) choices.push({ record, packing, box });
  }
  for (const record of records) {
    if ((usage.get(record.key) ?? 0) >= record.stock) continue;
    const packing = tryPack(line, record, quantity);
    if (packing) choices.push({ record, packing });
  }
  return choices.sort(comparePackings);
}

export function previewPacking(
  model: AllocationModel,
  draft: AllocationDraft,
  line: AllocationLine,
  locationId: number,
  quantity: number,
  requireVerified = false,
): { quantity: number; boxes: AllocationBox[]; nextBoxNumber: number } {
  let left = quantity;
  const index = indexDraft(draft);
  const packages = model.packagesByLocation.get(locationId) ?? [];
  const openBoxes = index.byLocation.get(locationId) ?? [];
  const added = new Map<string, AllocationBox>();
  const usage = new Map(index.packageUsage);
  const usedBoxIds = new Set<string>();
  let nextBoxNumber = draft.nextBoxNumber;
  while (left > 0) {
    const choices = availablePackings(packages, openBoxes.filter(box => !usedBoxIds.has(box.id)), usage, line, left);
    const best = requireVerified ? choices.find(item => item.packing.fitVerified) : choices[0];
    if (!best) break;
    const box = packedBox(line, best.record, locationId, nextBoxNumber, best.packing, best.box);
    added.set(box.id, box);
    usedBoxIds.add(box.id);
    if (!best.box) {
      nextBoxNumber++;
      usage.set(best.record.key, (usage.get(best.record.key) ?? 0) + 1);
    }
    left -= best.packing.packed;
  }
  return { quantity: quantity - left, boxes: [...added.values()], nextBoxNumber };
}

export function commitBoxes(draft: AllocationDraft, changed: readonly AllocationBox[], nextBoxNumber: number): AllocationDraft {
  const byId = new Map(draft.boxes.map(box => [box.id, box]));
  for (const box of changed) byId.set(box.id, box);
  return { boxes: [...byId.values()], nextBoxNumber };
}

function orderedLocations(model: AllocationModel, preferred: readonly number[]): RankedAllocationLocation[] {
  const wanted = new Set(preferred);
  return [
    ...[...wanted].flatMap(id => {
      const location = model.locationById.get(id);
      return location ? [location] : [];
    }),
    ...model.locations.filter(location => !wanted.has(location.pickupLocationId)),
  ];
}

export function getLocationChoices(
  model: AllocationModel,
  draft: AllocationDraft,
  lineId: string,
  preferredLocationId?: number,
  query = "",
): LocationChoice[] {
  const line = model.lineById.get(lineId);
  if (!line) return [];
  const lineProgress = getAllocationProgress(model, draft, lineId);
  const remaining = lineProgress.remaining;
  const targetQuantity = remaining > 0 ? remaining : line.quantity;

  const index = indexDraft(draft);
  const search = query.trim().toLocaleLowerCase();
  const locations = preferredLocationId == null ? model.locations : orderedLocations(model, [preferredLocationId]);
  const choices = locations.flatMap(location => {
    const { pickupLocationId: id, address } = location;
    const searchable = [
      location.addressNickName, address?.streetAddress, address?.streetAddress2, address?.streetAddress3,
      address?.city, address?.state, address?.postalCode, address?.country,
      address?.nameOnAddress, address?.emailOnAddress, address?.phoneOnAddress, id,
    ].filter(part => part != null).join(" ").toLocaleLowerCase();
    if (search && !search.split(/\s+/).every(word => searchable.includes(word))) return [];

    const draftUnitsAtLoc = draft.boxes.filter(b => b.locationId === id).reduce((sum, b) => sum + (b.items[line.id] ?? 0), 0);
    const unallocatedStock = stockAtLocation(line, id, index);
    const effectiveStock = unallocatedStock + draftUnitsAtLoc;
    if (effectiveStock <= 0) return [];

    const plan = previewPacking(model, draft, line, id, Math.min(effectiveStock, targetQuantity));
    const packable = plan.quantity > 0 ? plan.quantity : draftUnitsAtLoc > 0 ? draftUnitsAtLoc : Math.min(effectiveStock, targetQuantity);
    if (packable <= 0) return [];

    return [{
      location,
      stock: effectiveStock,
      packable,
      recommended: false,
      verified: plan.boxes.every(box => box.fitVerified),
    }];
  });

  const pick = (preferredLocationId != null ? choices.find(c => c.location.pickupLocationId === preferredLocationId) : undefined) ??
    choices.find(choice => choice.verified && choice.packable >= targetQuantity) ??
    choices.find(choice => choice.verified) ??
    choices.find(choice => choice.packable >= targetQuantity) ??
    choices[0];
  if (!pick) return [];
  return [{ ...pick, recommended: true }, ...choices.filter(choice => choice !== pick)].map(
    ({ location, stock, packable, recommended }) => ({ location, stock, packable, recommended }),
  );
}

export interface PackageFitEvaluation {
  canFit: boolean;
  maxQuantity: number;
  wontFitReason?: PackageFitReason;
  packing?: Packing;
}

export function evaluatePackageFit(
  line: AllocationLine,
  record: PackageRecord,
  maximum: number,
  box?: AllocationBox,
): PackageFitEvaluation {
  const unitWeight = line.product.unitWeightKgs;
  const tareWeight = record.option.tareWeightKgs;

  // 1. Weight limits
  if (isNonNegativeNumber(unitWeight) && record.maxWeight > 0) {
    if (unitWeight > record.maxWeight) {
      return {
        canFit: false,
        maxQuantity: 0,
        wontFitReason: { code: "productWeightExceedsPackage", productWeight: unitWeight, maxWeight: record.maxWeight },
      };
    }
    const currentItemsWeight = box?.itemsWeightKgs ?? 0;
    if (currentItemsWeight + unitWeight > record.maxWeight + EPSILON) {
      return {
        canFit: false,
        maxQuantity: 0,
        wontFitReason: {
          code: "packageWeightLimitReached",
          currentWeight: Number((currentItemsWeight + tareWeight).toFixed(1)),
          maxWeight: record.maxWeight,
        },
      };
    }
  }

  // 2. Max units limit
  if (Number.isFinite(record.maxUnits)) {
    const currentUnits = box?.quantity ?? 0;
    if (currentUnits >= record.maxUnits) {
      return {
        canFit: false,
        maxQuantity: 0,
        wontFitReason: { code: "packageAtMaximumCapacity", maxUnits: record.maxUnits },
      };
    }
  }

  // 3. 3D Dimensions check
  if (line.dimensions && record.dimensions) {
    const [pL, pB, pH] = line.dimensions;
    const [bL, bB, bH] = record.dimensions;

    // Check if product can fit in empty package dimensions in any allowed rotation
    const pDimsSorted = [pL, pB, pH].slice().sort((a, b) => a - b);
    const bDimsSorted = [bL, bB, bH].slice().sort((a, b) => a - b);

    const emptyBoxFits = line.allowRotation
      ? pDimsSorted[0] <= bDimsSorted[0] + EPSILON &&
        pDimsSorted[1] <= bDimsSorted[1] + EPSILON &&
        pDimsSorted[2] <= bDimsSorted[2] + EPSILON
      : pL <= bL + EPSILON && pB <= bB + EPSILON && pH <= bH + EPSILON;

    if (!emptyBoxFits) {
      return {
        canFit: false,
        maxQuantity: 0,
        wontFitReason: {
          code: "dimensionsExceedPackage",
          productLength: pL, productBreadth: pB, productHeight: pH,
          packageLength: bL, packageBreadth: bB, packageHeight: bH,
        },
      };
    }

    // Product fits empty box. Now test free spaces in box
    const freeSpaces = box?.freeSpaces ?? [{ origin: [0, 0, 0] as const, dimensions: record.dimensions }];
    const weightAllowed = isNonNegativeNumber(unitWeight) ? availableBoxWeight(box, record, unitWeight) : Infinity;
    const unitsAllowed = Math.min(maximum, record.maxUnits - (box?.quantity ?? 0), weightAllowed);

    if (unitsAllowed <= 0) {
      return {
        canFit: false,
        maxQuantity: 0,
        wontFitReason: { code: "packageCapacityReached" },
      };
    }

    const result = packGeometry(freeSpaces, line.dimensions, line.allowRotation, unitsAllowed);
    if (!result.packed) {
      return {
        canFit: false,
        maxQuantity: 0,
        wontFitReason: box ? { code: "noRemainingSpaceInBox" } : { code: "geometryPreventsFit" },
      };
    }

    return {
      canFit: true,
      maxQuantity: result.packed,
      packing: { ...result, estimated: false, fitVerified: box?.fitVerified ?? true },
    };
  }

  // Fallback for options without 3D dimensions
  const max = Math.min(maximum, record.maxUnits - (box?.quantity ?? 0));
  if (max <= 0) {
    return {
      canFit: false,
      maxQuantity: 0,
      wontFitReason: { code: "packageAtMaximumCapacity", maxUnits: record.maxUnits },
    };
  }

  return {
    canFit: true,
    maxQuantity: max,
    packing: {
      slots: [],
      spaces: box?.freeSpaces ?? (record.dimensions ? [{ origin: [0, 0, 0] as const, dimensions: record.dimensions }] : []),
      packed: max,
      estimated: true,
      fitVerified: false,
    },
  };
}

export function getPackageChoices(
  model: AllocationModel,
  draft: AllocationDraft,
  lineId: string,
  locationId: number,
): PackageChoice[] {
  const line = model.lineById.get(lineId);
  if (!line) return [];
  const index = indexDraft(draft);
  const remaining = getAllocationProgress(model, draft, lineId).remaining;
  const stock = stockAtLocation(line, locationId, index);
  const maximum = Math.min(remaining > 0 ? remaining : line.quantity, stock > 0 ? stock : line.quantity);
  const effectiveMax = maximum > 0 ? maximum : line.quantity;

  const records = model.packagesByLocation.get(locationId) ?? [];
  const recordsByKey = new Map(records.map(record => [record.key, record]));
  const existingBoxes = index.byLocation.get(locationId) ?? [];

  const choices: PackageChoice[] = [];

  function getOtherItems(box: AllocationBox) {
    const items: Array<{ lineId: string; title: string; quantity: number }> = [];
    for (const [id, count] of Object.entries(box.items)) {
      if (count > 0) {
        const itemLine = model.lineById.get(id);
        const title = itemLine?.product.product.title ?? id;
        const variantDesc = itemLine?.product.variant
          ? [itemLine.product.variant.sizeLabel, itemLine.product.variant.colorLabel].filter(Boolean).join(" · ")
          : "";
        items.push({
          lineId: id,
          title: variantDesc ? `${title} (${variantDesc})` : title,
          quantity: count,
        });
      }
    }
    return items;
  }

  // 1. Existing draft boxes at this location
  for (const box of existingBoxes) {
    const record = recordsByKey.get(box.packageKey);
    if (!record) continue;
    const evalResult = evaluatePackageFit(line, record, effectiveMax, box);
    choices.push({
      target: { boxId: box.id },
      option: record.option,
      maxQuantity: evalResult.maxQuantity,
      fitVerified: evalResult.packing?.fitVerified ?? false,
      box,
      recommended: false,
      canFit: evalResult.canFit,
      wontFitReason: evalResult.wontFitReason,
      isPartiallyFilled: box.quantity > 0,
      otherItems: getOtherItems(box),
    });
  }

  // 2. Available empty package types at this location
  for (const record of records) {
    const usage = index.packageUsage.get(record.key) ?? 0;
    const outOfStock = usage >= record.stock;
    const evalResult: PackageFitEvaluation = outOfStock
      ? { canFit: false, maxQuantity: 0, wontFitReason: { code: "packageOutOfStockAtLocation" } }
      : evaluatePackageFit(line, record, effectiveMax);

    choices.push({
      target: { packageKey: record.key },
      option: record.option,
      maxQuantity: evalResult.maxQuantity,
      availablePackageCount: Math.max(0, record.stock - usage),
      fitVerified: evalResult.packing?.fitVerified ?? false,
      recommended: false,
      canFit: evalResult.canFit,
      wontFitReason: evalResult.wontFitReason,
      isPartiallyFilled: false,
      otherItems: [],
    });
  }

  // Sort choices:
  // 1. Fitting choices before non-fitting
  // 2. Open partially-filled boxes first (consolidation)
  // 3. Higher capacity
  // 4. Smaller package volume
  choices.sort((a, b) => {
    if (a.canFit !== b.canFit) return a.canFit ? -1 : 1;
    if (Boolean(a.box) !== Boolean(b.box)) return a.box ? -1 : 1;
    if (a.maxQuantity !== b.maxQuantity) return b.maxQuantity - a.maxQuantity;
    const volA = volume(dimensionsOf(a.option.packageInfo.length, a.option.packageInfo.breadth, a.option.packageInfo.height));
    const volB = volume(dimensionsOf(b.option.packageInfo.length, b.option.packageInfo.breadth, b.option.packageInfo.height));
    return volA - volB;
  });

  // Mark first fitting choice as recommended
  const firstFitting = choices.find(c => c.canFit);
  if (firstFitting) {
    firstFitting.recommended = true;
  }

  return choices;
}

export function placeAllocation(
  model: AllocationModel,
  draft: AllocationDraft,
  placement: { lineId: string; locationId: number; target: AllocationPackageTarget; quantity: number },
): { draft: AllocationDraft; error?: AllocationPlacementErrorCode } {
  const { lineId, locationId, target, quantity } = placement;
  if (!Number.isSafeInteger(quantity) || quantity <= 0) return { draft, error: "quantityMustBeWholePositive" };
  const line = model.lineById.get(lineId);
  if (!line || !model.locationById.has(locationId)) return { draft, error: "productOrPickupUnavailable" };
  const index = indexDraft(draft);
  if (quantity > getAllocationProgress(model, draft, lineId).remaining) return { draft, error: "quantityExceedsRemaining" };
  if (quantity > stockAtLocation(line, locationId, index)) return { draft, error: "pickupLocationInsufficientStock" };
  const box = "boxId" in target ? index.byLocation.get(locationId)?.find(candidate => candidate.id === target.boxId) : undefined;
  const packageKey = "packageKey" in target ? target.packageKey : box?.packageKey;
  const record = model.packagesByLocation.get(locationId)?.find(candidate => candidate.key === packageKey);
  if (!record) return { draft, error: "packageUnavailableAtLocation" };
  if (!box && (index.packageUsage.get(record.key) ?? 0) >= record.stock) {
    return { draft, error: "packageOutOfStockAtLocation" };
  }
  const packing = tryPack(line, record, quantity, box);
  if (!packing || packing.packed < quantity) return { draft, error: "quantityDoesNotFitPackage" };
  return {
    draft: commitBoxes(draft, [packedBox(line, record, locationId, draft.nextBoxNumber, packing, box)],
      draft.nextBoxNumber + Number(!box)),
  };
}

/** Project package quantity edits without enforcing the order-wide requested total. */
export function previewAllocationPlacements(
  model: AllocationModel,
  draft: AllocationDraft,
  placements: ReadonlyArray<{
    lineId: string;
    locationId: number;
    target: AllocationPackageTarget;
    quantity: number;
  }>,
): AllocationDraft {
  let projected = draft;
  for (const placement of placements) {
    const { lineId, locationId, target, quantity } = placement;
    if (!Number.isSafeInteger(quantity) || quantity <= 0) continue;
    const line = model.lineById.get(lineId);
    if (!line) continue;
    const index = indexDraft(projected);
    const box = "boxId" in target
      ? index.byLocation.get(locationId)?.find(candidate => candidate.id === target.boxId)
      : undefined;
    const packageKey = "packageKey" in target ? target.packageKey : box?.packageKey;
    const record = model.packagesByLocation.get(locationId)?.find(candidate => candidate.key === packageKey);
    if (!record) continue;
    const packing = tryPack(line, record, quantity, box);
    if (!packing || packing.packed < quantity) continue;
    const nextNumber = projected.nextBoxNumber;
    projected = commitBoxes(
      projected,
      [packedBox(line, record, locationId, nextNumber, packing, box)],
      nextNumber + Number(!box),
    );
  }
  return projected;
}

export function removeLineAllocation(draft: AllocationDraft, lineId: string, preserveEmptyBoxes = false): AllocationDraft {
  if (!indexDraft(draft).lineQuantities.has(lineId)) return draft;
  const boxes = draft.boxes.flatMap(box => {
    const removed = ownQuantity(box.items, lineId);
    if (!removed) return [box];
    const items = { ...box.items };
    const lineWeights = { ...box.lineWeights };
    const lineInventoryKeys = { ...box.lineInventoryKeys };
    delete items[lineId];
    delete lineWeights[lineId];
    delete lineInventoryKeys[lineId];
    const quantity = box.quantity - removed;
    const itemsWeightKgs = Math.max(0, box.itemsWeightKgs - removed * box.lineWeights[lineId]);
    const estimatedLineIds = box.estimatedLineIds.filter(id => id !== lineId);
    const packedSpaces = box.packedSpaces.filter(packing => packing.lineId !== lineId);
    if (quantity === 0 && !preserveEmptyBoxes) return [];
    const freeSpaces = joinSpaces([...box.freeSpaces,
      ...box.packedSpaces.filter(packing => packing.lineId === lineId).map(packing => packing.space)]);
    return [{
      ...box, items, lineWeights, lineInventoryKeys, quantity, itemsWeightKgs, estimatedLineIds, packedSpaces, freeSpaces,
      totalWeightKgs: itemsWeightKgs + box.tareWeightKgs,
      fitVerified: estimatedLineIds.length === 0,
    }];
  });
  return { ...draft, boxes };
}

/**
 * Prepare an edit baseline by removing the selected line and repacking the remaining
 * products in each affected carton. Repacking prevents released product slots from
 * being lost when the user redistributes quantities between existing boxes.
 */
export function createAllocationEditBaseline(
  model: AllocationModel,
  draft: AllocationDraft,
  lineId: string,
): AllocationDraft {
  const baseline = removeLineAllocation(draft, lineId, true);
  const boxes = baseline.boxes.map(box => {
    const original = draft.boxes.find(candidate => candidate.id === box.id);
    if (!original || !ownQuantity(original.items, lineId)) return box;
    const record = model.packagesByLocation.get(original.locationId)?.find(candidate => candidate.key === original.packageKey);
    if (!record) return box;

    let repacked: AllocationBox = {
      ...original,
      items: {},
      quantity: 0,
      itemsWeightKgs: 0,
      totalWeightKgs: original.tareWeightKgs,
      fitVerified: true,
      freeSpaces: record.dimensions ? [{ origin: [0, 0, 0], dimensions: record.dimensions }] : [],
      packedSpaces: [],
      estimatedLineIds: [],
      lineWeights: {},
      lineInventoryKeys: {},
    };

    for (const [otherLineId, quantity] of Object.entries(original.items)) {
      if (otherLineId === lineId || quantity <= 0) continue;
      const otherLine = model.lineById.get(otherLineId);
      const packing = otherLine && tryPack(otherLine, record, quantity, repacked);
      if (!otherLine || !packing || packing.packed < quantity) return box;
      repacked = packedBox(otherLine, record, original.locationId, original.packageNumber, packing, repacked);
    }

    return repacked;
  });
  return { ...baseline, boxes };
}

export function removeLocationAllocation(draft: AllocationDraft, locationId: number): AllocationDraft {
  if (!indexDraft(draft).byLocation.has(locationId)) return draft;
  return { ...draft, boxes: draft.boxes.filter(box => box.locationId !== locationId) };
}

/** Route each item to the nearest origin that can fill the line, then split any unavoidable shortage. */
export function createSuggestedAllocation(model: AllocationModel): AllocationDraft {
  let draft = emptyAllocationDraft();
  const locations = orderedLocations(model, model.preferredLocationIds);
  const lines = [...model.lines].sort((a, b) => volume(b.dimensions) - volume(a.dimensions)
    || b.product.unitWeightKgs - a.product.unitWeightKgs);
  for (const line of lines) {
    let remaining = line.quantity;
    while (remaining > 0) {
      const index = indexDraft(draft);
      const stocked = locations.filter(location => stockAtLocation(line, location.pickupLocationId, index) > 0);
      let partial: ReturnType<typeof previewPacking> | undefined;
      let recommendation: ReturnType<typeof previewPacking> | undefined;
      for (const location of stocked) {
        const available = stockAtLocation(line, location.pickupLocationId, index);
        const plan = previewPacking(model, draft, line, location.pickupLocationId, Math.min(available, remaining), true);
        if (plan.quantity === remaining) {
          recommendation = plan;
          break;
        }
        if (plan.quantity > 0 && !partial) partial = plan;
      }
      const placement = recommendation ?? partial;
      if (!placement) break;
      draft = commitBoxes(draft, placement.boxes, placement.nextBoxNumber);
      remaining -= placement.quantity;
    }
  }
  return draft;
}

export function getAllocationShipments(model: AllocationModel, draft: AllocationDraft): AllocationShipment[] {
  const index = indexDraft(draft);
  return model.locations.flatMap(location => {
    const boxes = index.byLocation.get(location.pickupLocationId);
    if (!boxes?.length) return [];
    const quantities = new Map<string, number>();
    for (const box of boxes) {
      for (const [lineId, quantity] of Object.entries(box.items)) {
        quantities.set(lineId, (quantities.get(lineId) ?? 0) + quantity);
      }
    }
    const products = [...quantities].flatMap(([lineId, allocatedQuantity]) => {
      const line = model.lineById.get(lineId);
      return line ? [{ ...line.product, lineId, allocatedQuantity }] : [];
    });
    const totalQuantity = boxes.reduce((sum, box) => sum + box.quantity, 0);
    const totalWeightKgs = boxes.reduce((sum, box) => sum + box.totalWeightKgs, 0);
    return [{ location, boxes, products, totalQuantity, totalWeightKgs }];
  });
}
