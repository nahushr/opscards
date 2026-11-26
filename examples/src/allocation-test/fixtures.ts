import type {
  CustomAllocationPackageOption,
  CustomAllocationPickupLocation,
  CustomAllocationProduct,
} from "../../../src/components/OrderAndShipments/CustomShipmentAllocationCard";
import type { AddressPoint } from "../../../src/components/OrderAndShipments/utils/shippingHelper";

export type AllocationFixture = {
  products: CustomAllocationProduct[];
  pickupLocations: CustomAllocationPickupLocation[];
  packageOptions: CustomAllocationPackageOption[];
  deliveryAddress?: AddressPoint;
};

export const deliveryAddress: AddressPoint = {
  city: "Chicago", state: "IL", postalCode: "60605", country: "US",
  latitude: 41.875, longitude: -87.63,
};

const names = ["Lakeside Hub", "Oak Depot", "Cedar Warehouse", "Maple Logistics"];

export function location(id: number, overrides: Partial<CustomAllocationPickupLocation> = {}): CustomAllocationPickupLocation {
  const zip = String(60000 + id);
  return {
    pickupLocationId: id,
    addressNickName: names[id - 1] ?? `Regional Hub ${String(id).padStart(4, "0")}`,
    address: {
      streetAddress: `${id * 10} Warehouse Ave`,
      streetAddress2: "Receiving door 2",
      city: "Chicago", state: "IL", postalCode: zip, country: "US",
      nameOnAddress: `Dock Manager ${id}`,
      phoneOnAddress: "+1 312 555 0142",
      emailOnAddress: `dock${id}@example.test`,
      latitude: 41.875 + id / 200, longitude: -87.63,
    },
    ...overrides,
  };
}

export function product(
  id: number, allocatedQuantity: number, pickupLocationQuantities: Record<number, number> | undefined,
  overrides: Omit<Partial<CustomAllocationProduct>, "product"> & {
    product?: Partial<CustomAllocationProduct["product"]>;
  } = {},
): CustomAllocationProduct {
  const { product: productOverrides, ...other } = overrides;
  return {
    lineId: `L${id}`,
    allocatedQuantity,
    unitWeightKgs: 0.75,
    lengthCm: 10, breadthCm: 8, heightCm: 5,
    pickupLocationQuantities,
    productVariantId: id * 100,
    variant: {
      productVariantId: id * 100,
      sizeLabel: "Large",
      color: "#526144",
      colorLabel: "Olive",
      sku: `SKU-${String(id).padStart(4, "0")}`,
      price: 42,
    },
    product: {
      productId: id,
      title: ["Field Utility Jacket", "Fleece Gloves", "Rain Shell"][id - 1] ?? `Order Product ${id}`,
      brand: "Northline",
      mainImageUrl: "/products/field-jacket.svg",
      ...productOverrides,
    },
    ...other,
  };
}

export function carton(
  id: number, pickupLocationId: number | undefined, quantity: number | undefined, maxUnitsPerBox = 4,
  overrides: Partial<CustomAllocationPackageOption["packageInfo"]> = {},
): CustomAllocationPackageOption {
  return {
    pickupLocationId,
    availableQuantity: quantity,
    maxUnitsPerBox,
    tareWeightKgs: 0.25,
    packageInfo: {
      packageId: id,
      packageName: id === 1 ? "Small Carton" : id === 2 ? "Large Carton" : `Carton ${id}`,
      packageType: "Box",
      length: 30, breadth: 24, height: 20, maxWeight: 20,
      ...overrides,
    },
  };
}

export function fixture(
  products: CustomAllocationProduct[],
  packageOptions = [carton(1, undefined, undefined)],
  pickupLocations = [location(1), location(2), location(3)],
): AllocationFixture {
  return { products, packageOptions, pickupLocations, deliveryAddress };
}

export function largeFixture(distinct: boolean): AllocationFixture {
  return fixture(
    Array.from({ length: 300 }, (_, index) => {
      const id = index + 1;
      return product(id, 1, distinct ? { [id]: 1 } : { 1: 1, 1000: 1 });
    }),
    [carton(1, undefined, undefined, 10)],
    Array.from({ length: 1000 }, (_, index) => location(index + 1)),
  );
}

export const fixtureNames = [
  "basic", "manual", "split", "pack-fallback", "quotes", "race", "large", "distinct", "empty",
] as const;
export type FixtureName = typeof fixtureNames[number];

export function makeFixture(name: FixtureName): AllocationFixture {
  switch (name) {
    case "empty": return fixture([], [], []);
    case "large": return largeFixture(false);
    case "distinct": return largeFixture(true);
    case "manual": return fixture([
      product(1, 2, { 1: 5, 2: 4 }),
      product(2, 2, { 1: 5, 2: 4 }),
      product(3, 1, { 2: 9, 3: 1 }),
    ], [carton(1, undefined, undefined), carton(2, undefined, undefined, 12)]);
    case "split": return fixture([
      product(1, 6, { 1: 3, 2: 3 }),
      product(2, 4, { 1: 2 }),
      product(3, 1, {}),
    ]);
    case "pack-fallback": return fixture([
      product(1, 3, { 1: 9, 2: 9, 3: 9 }, { lengthCm: 23 }),
    ], [carton(1, 1, 0), carton(2, 2, 2, 4, { length: 16, breadth: 16, height: 16 }), carton(3, 3, 3)]);
    case "quotes":
    case "race": return fixture([product(1, 2, { 1: 4, 2: 2 }), product(2, 1, { 2: 2 }), product(3, 1, { 3: 2 })]);
    default: return fixture([
      product(1, 2, { 1: 8, 2: 3 }),
      product(2, 2, { 1: 4 }),
      product(3, 1, { 2: 6 }),
    ], [carton(1, undefined, undefined), carton(2, undefined, undefined, 12)]);
  }
}
