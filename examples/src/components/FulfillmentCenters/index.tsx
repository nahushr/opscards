import { addEditFulfillmentCenterDataExample, addEditFulfillmentCenterTestData } from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  addEditFulfillmentCenterApiDoc,
  fulfillmentCenterDetailsCardApiDoc,
  inventoryLocationCardApiDoc,
  pickupLocationGridApiDoc,
  productStockLocationListApiDoc,
  viewPickupLocationDetailsApiDoc,
} from "./apiDoc";

import {
  sampleFulfillmentCenterLocation,
  sampleInventoryHub,
  samplePickupLocationGridPreviewRows,
  sampleStockLocations,
  sampleViewPickupLocationData,
} from "./data";

import AddEditFulfillmentCenterExample from "./components/AddEditFulfillmentCenterExample";
import ProductStockLocationListExample from "./components/ProductStockLocationListExample";
import InventoryLocationCardExample from "./components/InventoryLocationCardExample";
import FulfillmentCenterDetailsCardExample from "./components/FulfillmentCenterDetailsCardExample";
import PickupLocationGridExample from "./components/PickupLocationGridExample";
import ViewPickupLocationDetailsExample from "./components/ViewPickupLocationDetailsExample";

import addEditFulfillmentCenterCode from "./components/AddEditFulfillmentCenterExample.tsx?raw";
import productStockLocationListCode from "./components/ProductStockLocationListExample.tsx?raw";
import inventoryLocationCardCode from "./components/InventoryLocationCardExample.tsx?raw";
import fulfillmentCenterDetailsCardCode from "./components/FulfillmentCenterDetailsCardExample.tsx?raw";
import pickupLocationGridCode from "./components/PickupLocationGridExample.tsx?raw";
import viewPickupLocationDetailsCode from "./components/ViewPickupLocationDetailsExample.tsx?raw";

export const fulfillmentCentersComponents: ComponentDoc[] = [
  {
    ...addEditFulfillmentCenterApiDoc,
    category: "FulfillmentCenters",
    dataPreview: { ...addEditFulfillmentCenterDataExample, testData: addEditFulfillmentCenterTestData },
    code: addEditFulfillmentCenterCode,
    render: () => <AddEditFulfillmentCenterExample />,
  },
  {
    ...productStockLocationListApiDoc,
    category: "FulfillmentCenters",
    dataPreview: { locations: sampleStockLocations },
    code: productStockLocationListCode,
    render: () => <ProductStockLocationListExample />,
  },
  {
    ...inventoryLocationCardApiDoc,
    category: "FulfillmentCenters",
    dataPreview: { data: sampleInventoryHub },
    code: inventoryLocationCardCode,
    render: () => <InventoryLocationCardExample />,
  },
  {
    ...fulfillmentCenterDetailsCardApiDoc,
    category: "FulfillmentCenters",
    dataPreview: { location: sampleFulfillmentCenterLocation },
    code: fulfillmentCenterDetailsCardCode,
    render: () => <FulfillmentCenterDetailsCardExample />,
  },
  {
    ...pickupLocationGridApiDoc,
    category: "FulfillmentCenters",
    dataPreview: { endpoint: "/api/v1/pickup-locations", viewsEndpoint: "/api/v1/pickup-locations/views", sampleRows: samplePickupLocationGridPreviewRows.slice(0, 3) },
    code: pickupLocationGridCode,
    render: () => <PickupLocationGridExample />,
  },
  {
    ...viewPickupLocationDetailsApiDoc,
    category: "FulfillmentCenters",
    dataPreview: { data: sampleViewPickupLocationData },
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
