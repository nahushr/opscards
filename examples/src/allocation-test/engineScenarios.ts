import {
  createAllocationModel,
  createSuggestedAllocation,
  emptyAllocationDraft,
  getAllocationProgress,
  getAllocationShipments,
  getLocationChoices,
  getPackageChoices,
  placeAllocation,
  removeLineAllocation,
} from "../../../src/components/OrderAndShipments/utils/allocationEngine";
import { carton, fixture, largeFixture, location, makeFixture, product } from "./fixtures";

function equal<T>(actual: T, expected: T): void {
  if (!Object.is(actual, expected)) throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
}

type Draft = ReturnType<typeof emptyAllocationDraft>;
type Model = ReturnType<typeof createAllocationModel>;

const requested = (model: Model, draft: Draft, id = "L1") => getAllocationProgress(model, draft, id);
const choices = (model: Model, draft: Draft, id = "L1", preferred?: number) => getLocationChoices(model, draft, id, preferred);
const firstOrigin = (model: Model, draft = createSuggestedAllocation(model)) =>
  getAllocationShipments(model, draft)[0]?.location.pickupLocationId;

function place(model: Model, draft: Draft, lineId: string, origin: number, amount: number, choiceIndex = 0): Draft {
  const choice = getPackageChoices(model, draft, lineId, origin)[choiceIndex];
  if (!choice) throw new Error(`Missing package choice for ${lineId} at origin ${origin}`);
  const result = placeAllocation(model, draft, { lineId, locationId: origin, quantity: amount, target: choice.target });
  if (result.error) throw new Error(result.error);
  return result.draft;
}

export const engineScenarios: Array<{ id: number; title: string; run: () => void }> = [
  {
    id: 1, title: "Closest fully stocked hub",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 2, { 1: 8, 2: 3 })]));
      equal(firstOrigin(model), 1);
    },
  },
  {
    id: 2, title: "Zero stock falls back to the next eligible hub",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 2, { 1: 0, 2: 3, 3: 8 })]));
      equal(firstOrigin(model), 2);
    },
  },
  {
    id: 3, title: "Missing stock does not create inventory",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 2, undefined)], undefined, [location(1, { availableStock: 9 })]));
      equal(requested(model, createSuggestedAllocation(model)).remaining, 2);
    },
  },
  {
    id: 4, title: "Hub without a carton falls back",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 2, { 1: 8, 2: 3 })], [carton(1, 1, 0), carton(1, 2, 4)]));
      equal(firstOrigin(model), 2);
    },
  },
  {
    id: 5, title: "Oversize products skip an incompatible carton",
    run: () => {
      const model = createAllocationModel(makeFixture("pack-fallback"));
      equal(firstOrigin(model), 3);
    },
  },
  {
    id: 6, title: "Closest full fit beats a nearer partial shipment",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 4, { 1: 2, 2: 4 })]));
      equal(firstOrigin(model), 2);
      equal(getAllocationShipments(model, createSuggestedAllocation(model)).length, 1);
    },
  },
  {
    id: 7, title: "Split across stocked hubs when no hub supplies all units",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 7, { 1: 3, 2: 4 })]));
      const shipments = getAllocationShipments(model, createSuggestedAllocation(model));
      equal(shipments.length, 2);
      equal(shipments[0].totalQuantity, 3);
      equal(shipments[1].totalQuantity, 4);
    },
  },
  {
    id: 8, title: "Shortfall remains visible in progress",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 7, { 1: 2, 3: 1 })]));
      const state = requested(model, createSuggestedAllocation(model));
      equal(state.placed, 3);
      equal(state.remaining, 4);
    },
  },
  {
    id: 9, title: "Same pickup remains recommended when it has a full fit",
    run: () => {
      const model = createAllocationModel(makeFixture("manual"));
      const draft = place(model, emptyAllocationDraft(), "L1", 2, 2);
      equal(choices(model, draft, "L2", 2).find(choice => choice.recommended)?.location.pickupLocationId, 2);
    },
  },
  {
    id: 10, title: "Previous pickup without stock falls back",
    run: () => {
      const model = createAllocationModel(makeFixture("manual"));
      const draft = place(model, emptyAllocationDraft(), "L1", 1, 2);
      equal(choices(model, draft, "L3", 1).find(choice => choice.recommended)?.location.pickupLocationId, 2);
    },
  },
  {
    id: 11, title: "Open compatible carton is recommended",
    run: () => {
      const model = createAllocationModel(makeFixture("manual"));
      const draft = place(model, emptyAllocationDraft(), "L1", 1, 2);
      const chosen = getPackageChoices(model, draft, "L2", 1).find(choice => choice.recommended);
      equal(Boolean(chosen && "boxId" in chosen.target), true);
      equal(chosen?.maxQuantity, 2);
    },
  },
  {
    id: 12, title: "Fully packed carton consumes separate new packaging",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 4, { 1: 4 }), product(2, 1, { 1: 1 })]));
      const draft = place(model, emptyAllocationDraft(), "L1", 1, 4);
      const chosen = getPackageChoices(model, draft, "L2", 1).find(choice => choice.recommended);
      equal(Boolean(chosen && "packageKey" in chosen.target), true);
      equal(getAllocationShipments(model, place(model, draft, "L2", 1, 1))[0].boxes.length, 2);
    },
  },
  {
    id: 13, title: "Exhausted packaging caps the total packed units",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 10, { 1: 20 })], [carton(1, 1, 1, 4)]));
      equal(requested(model, createSuggestedAllocation(model)).placed, 4);
    },
  },
  {
    id: 14, title: "Weight bound prevents overloading",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 4, { 1: 4 }, { unitWeightKgs: 2 })], [
        carton(1, 1, 1, 10, { maxWeight: 3 }),
      ]));
      equal(requested(model, createSuggestedAllocation(model)).placed, 1);
    },
  },
  {
    id: 15, title: "An equal total volume does not imply physical fit",
    run: () => {
      const model = createAllocationModel(fixture([
        product(1, 1, { 1: 2 }, { lengthCm: 40, breadthCm: 5, heightCm: 5 }),
      ], [carton(1, 1, 4, 8, { length: 20, breadth: 20, height: 20 })]));
      equal(requested(model, createSuggestedAllocation(model)).remaining, 1);
    },
  },
  {
    id: 16, title: "Rotation permits fitting swapped dimensions",
    run: () => {
      const model = createAllocationModel(fixture([
        product(1, 1, { 1: 1 }, { lengthCm: 8, breadthCm: 21, heightCm: 4, allowRotation: true }),
      ], [carton(1, 1, 4, 8, { length: 22, breadth: 10, height: 8 })]));
      equal(requested(model, createSuggestedAllocation(model)).placed, 1);
    },
  },
  {
    id: 17, title: "Fixed orientation preserves packing restriction",
    run: () => {
      const model = createAllocationModel(fixture([
        product(1, 1, { 1: 1 }, { lengthCm: 8, breadthCm: 21, heightCm: 4, allowRotation: false }),
      ], [carton(1, 1, 4, 8, { length: 22, breadth: 10, height: 8 })]));
      equal(requested(model, createSuggestedAllocation(model)).placed, 0);
    },
  },
  {
    id: 18, title: "Duplicate lines share stock without merging allocations",
    run: () => {
      const first = product(1, 2, { 1: 3 });
      const model = createAllocationModel(fixture([first, { ...first, lineId: "L2" }]));
      const draft = createSuggestedAllocation(model);
      equal(requested(model, draft, "L1").placed + requested(model, draft, "L2").placed, 3);
      equal(requested(model, draft, "L1").requested, 2);
      equal(requested(model, draft, "L2").requested, 2);
    },
  },
  {
    id: 19, title: "Variants of one product stay distinct",
    run: () => {
      const first = product(1, 2, { 1: 2 });
      const next = product(2, 3, { 2: 3 }, { product: { productId: first.product.productId } });
      const model = createAllocationModel(fixture([first, next]));
      const draft = createSuggestedAllocation(model);
      equal(requested(model, draft, "L1").placed, 2);
      equal(requested(model, draft, "L2").placed, 3);
      equal(getAllocationShipments(model, draft).length, 2);
    },
  },
  {
    id: 20, title: "Clearing a line releases its physical carton",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 2, { 1: 3 })], [carton(1, 1, 1)]));
      const draft = place(model, emptyAllocationDraft(), "L1", 1, 2);
      const cleared = removeLineAllocation(draft, "L1");
      equal(requested(model, cleared).remaining, 2);
      equal(getAllocationShipments(model, cleared).length, 0);
      equal(requested(model, place(model, cleared, "L1", 1, 2)).remaining, 0);
    },
  },
  {
    id: 21, title: "Non-integral placement is rejected without mutating the draft",
    run: () => {
      const model = createAllocationModel(makeFixture("manual"));
      const draft = emptyAllocationDraft();
      const [choice] = getPackageChoices(model, draft, "L1", 1);
      const result = placeAllocation(model, draft, { lineId: "L1", locationId: 1, target: choice.target, quantity: 1.5 });
      equal(Boolean(result.error), true);
      equal(requested(model, draft).placed, 0);
    },
  },
  {
    id: 22, title: "Actual product and one carton tare determine packed weight",
    run: () => {
      const model = createAllocationModel(fixture([product(1, 2, { 1: 2 }), product(2, 2, { 1: 2 })]));
      const [shipment] = getAllocationShipments(model, createSuggestedAllocation(model));
      equal(shipment.totalQuantity, 4);
      equal(shipment.totalWeightKgs, 3.25);
    },
  },
  {
    id: 23, title: "300 order lines across 1,000 hubs consolidate at the nearest stocked one",
    run: () => {
      const model = createAllocationModel(largeFixture(false));
      const draft = createSuggestedAllocation(model);
      const shipments = getAllocationShipments(model, draft);
      equal(shipments.length, 1);
      equal(shipments[0].location.pickupLocationId, 1);
      equal(shipments[0].totalQuantity, 300);
      equal(shipments[0].boxes.length, 30);
    },
  },
  {
    id: 24, title: "300 order lines with unique stock become 300 distinct shipments",
    run: () => {
      const model = createAllocationModel(largeFixture(true));
      const shipments = getAllocationShipments(model, createSuggestedAllocation(model));
      equal(shipments.length, 300);
      equal(shipments.every(shipment => shipment.totalQuantity === 1), true);
    },
  },
];
