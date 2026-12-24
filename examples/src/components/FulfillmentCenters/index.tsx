import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildFulfillmentCentersDashboard } from "../executiveDashboardsData";
import { makeMcpGuide } from "../mcpGuides";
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
    id: "fulfillment-centers-executive-dashboard",
    name: "FulfillmentCentersExecutiveDashboard",
    category: "FulfillmentCenters",
    description: "Executive fulfillment dashboard showing product stock by center, reorder-level exceptions, package allocation, and carrier integration coverage.",
    tags: ["Dashboard", "Executive", "KPI", "Charts", "Fulfillment"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven KPI, inventory ranking, reorder risk, and chart snapshot computed from facility and inventory-mapping records." }],
    dataPreview: buildFulfillmentCentersDashboard(),
    code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildFulfillmentCentersDashboard } from "../executiveDashboardsData";\n\nexport default function FulfillmentCentersExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildFulfillmentCentersDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildFulfillmentCentersDashboard()} />,
  },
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
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "fulfillment-centers",
    "opscards-fulfillment-centers",
    "Fulfillment Centers manages warehouses, stock inventories, carrier mappings, executive hub analytics, and ViewPickupLocationDetails with linked Orders, POs, and Shipments. Connect AI to Fulfillment Centers only (--scope fulfillment-centers) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: fulfillmentCentersComponents,
};
