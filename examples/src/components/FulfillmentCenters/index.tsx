import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  addEditFulfillmentCenterApiDoc,
  locationDetailsApiDoc,
  inventoryLocationCardApiDoc,
  pickupLocationGridApiDoc,
  productStockLocationListApiDoc,
  viewPickupLocationDetailsApiDoc,
} from "./apiDoc";

import {
  addEditFulfillmentCenterProps,
  locationDetailsProps,
  pickupLocationGridProps,
  productStockLocationListProps,
  sampleInventoryLocationCardProps,
  viewPickupLocationDetailsProps,
} from "./data";

import AddEditFulfillmentCenterExample from "./components/AddEditFulfillmentCenterExample";
import ProductStockLocationListExample from "./components/ProductStockLocationListExample";
import InventoryLocationCardExample from "./components/InventoryLocationCardExample";
import LocationDetailsExample from "./components/LocationDetailsExample";
import PickupLocationGridExample from "./components/PickupLocationGridExample";
import ViewPickupLocationDetailsExample from "./components/ViewPickupLocationDetailsExample";

import addEditFulfillmentCenterCode from "./components/AddEditFulfillmentCenterExample.tsx?raw";
import productStockLocationListCode from "./components/ProductStockLocationListExample.tsx?raw";
import inventoryLocationCardCode from "./components/InventoryLocationCardExample.tsx?raw";
import locationDetailsCode from "./components/LocationDetailsExample.tsx?raw";
import pickupLocationGridCode from "./components/PickupLocationGridExample.tsx?raw";
import viewPickupLocationDetailsCode from "./components/ViewPickupLocationDetailsExample.tsx?raw";

export const fulfillmentCentersComponents: ComponentDoc[] = [
  {
    ...locationDetailsApiDoc,
    category: "FulfillmentCenters",
    dataPreview: locationDetailsProps,
    code: locationDetailsCode,
    render: () => <LocationDetailsExample />,
  },
  {
    ...inventoryLocationCardApiDoc,
    category: "FulfillmentCenters",
    dataPreview: sampleInventoryLocationCardProps,
    code: inventoryLocationCardCode,
    render: () => <InventoryLocationCardExample />,
  },
  {
    ...productStockLocationListApiDoc,
    category: "FulfillmentCenters",
    dataPreview: productStockLocationListProps,
    code: productStockLocationListCode,
    render: () => <ProductStockLocationListExample />,
  },
  {
    ...pickupLocationGridApiDoc,
    category: "FulfillmentCenters",
    dataPreview: pickupLocationGridProps,
    code: pickupLocationGridCode,
    render: () => <PickupLocationGridExample />,
  },
  {
    ...addEditFulfillmentCenterApiDoc,
    category: "FulfillmentCenters",
    dataPreview: addEditFulfillmentCenterProps,
    code: addEditFulfillmentCenterCode,
    render: () => <AddEditFulfillmentCenterExample />,
  },
  {
    ...viewPickupLocationDetailsApiDoc,
    category: "FulfillmentCenters",
    dataPreview: viewPickupLocationDetailsProps,
    code: viewPickupLocationDetailsCode,
    render: () => <ViewPickupLocationDetailsExample />,
  },
];

export const fulfillmentCentersCategory: FeatureGroup = {
  id: "FulfillmentCenters",
  name: "Fulfillment Centers",
  icon: "shipping",
  badge: `${fulfillmentCentersComponents.length} Cards`,
  description: "Pickup locations, fulfillment centers, detailed facility views, and inventory by location.",
  components: fulfillmentCentersComponents,
};
