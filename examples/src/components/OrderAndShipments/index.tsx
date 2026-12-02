import { addEditPurchaseOrderDataExample } from "@simplishelf/opscards";
import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  addEditPurchaseOrderApiDoc,
  availableCouriersCardApiDoc,
  customShipmentAllocationCardApiDoc,
  fulfillmentShipmentCardApiDoc,
  gridOrderCellApiDoc,
  gridPurchaseOrderCellApiDoc,
  orderGridApiDoc,
  orderSummaryCardApiDoc,
  purchaseOrderGridApiDoc,
  storefrontOrderSummaryApiDoc,
  viewOrderDetailsApiDoc,
  viewPurchaseOrderDetailsApiDoc,
} from "./apiDoc";

import { mockOrderService, mockPurchaseOrderService } from "../../services";
import {
  ORDER_GRID_API_ENDPOINTS,
  PURCHASE_ORDER_GRID_API_ENDPOINTS,
  addEditPurchaseOrderData,
  allocationPreviewProducts,
  sampleAvailableCouriers,
  sampleGridOrder,
  sampleGridPurchaseOrder,
  sampleOrderDetailsData,
  sampleOrderLines,
  samplePurchaseOrderDetailsData,
  sampleShipmentPlans,
  sampleStorefrontOrderSummaryValues,
} from "./data";

import AddEditPurchaseOrderExample from "./components/AddEditPurchaseOrderExample";
import PurchaseOrderGridExample from "./components/PurchaseOrderGridExample";
import OrderGridExample from "./components/OrderGridExample";
import ViewPurchaseOrderDetailsExample from "./components/ViewPurchaseOrderDetailsExample";
import ViewOrderDetailsExample from "./components/ViewOrderDetailsExample";
import OrderSummaryCardExample from "./components/OrderSummaryCardExample";
import FulfillmentShipmentCardExample from "./components/FulfillmentShipmentCardExample";
import AvailableCouriersCardExample from "./components/AvailableCouriersCardExample";
import CustomShipmentAllocationCardExample from "./components/CustomShipmentAllocationCardExample";
import StorefrontOrderSummaryExample from "./components/StorefrontOrderSummaryExample";
import GridPurchaseOrderCellExample from "./components/GridPurchaseOrderCellExample";
import GridOrderCellExample from "./components/GridOrderCellExample";

import addEditPurchaseOrderCode from "./components/AddEditPurchaseOrderExample.tsx?raw";
import purchaseOrderGridCode from "./components/PurchaseOrderGridExample.tsx?raw";
import orderGridCode from "./components/OrderGridExample.tsx?raw";
import viewPurchaseOrderDetailsCode from "./components/ViewPurchaseOrderDetailsExample.tsx?raw";
import viewOrderDetailsCode from "./components/ViewOrderDetailsExample.tsx?raw";
import orderSummaryCardCode from "./components/OrderSummaryCardExample.tsx?raw";
import fulfillmentShipmentCardCode from "./components/FulfillmentShipmentCardExample.tsx?raw";
import availableCouriersCardCode from "./components/AvailableCouriersCardExample.tsx?raw";
import customShipmentAllocationCardCode from "./components/CustomShipmentAllocationCardExample.tsx?raw";
import storefrontOrderSummaryCode from "./components/StorefrontOrderSummaryExample.tsx?raw";
import gridPurchaseOrderCellCode from "./components/GridPurchaseOrderCellExample.tsx?raw";
import gridOrderCellCode from "./components/GridOrderCellExample.tsx?raw";

export const orderComponents: ComponentDoc[] = [
  {
    ...addEditPurchaseOrderApiDoc,
    category: "Order",
    dataPreview: { ...addEditPurchaseOrderDataExample, testData: addEditPurchaseOrderData.testData },
    code: addEditPurchaseOrderCode,
    render: () => <AddEditPurchaseOrderExample />,
  },
  {
    ...purchaseOrderGridApiDoc,
    category: "Order",
    dataPreview: {
      endpoints: PURCHASE_ORDER_GRID_API_ENDPOINTS,
      activeViews: mockPurchaseOrderService.getInitialViews(),
      samplePurchaseOrderRow: mockPurchaseOrderService.getAllRowsSnapshot()[0],
    },
    code: purchaseOrderGridCode,
    render: () => <PurchaseOrderGridExample />,
  },
  {
    ...orderGridApiDoc,
    category: "Order",
    dataPreview: {
      endpoints: ORDER_GRID_API_ENDPOINTS,
      activeViews: mockOrderService.getInitialViews(),
      sampleOrderRow: mockOrderService.getAllRowsSnapshot()[0],
    },
    code: orderGridCode,
    render: () => <OrderGridExample />,
  },
  {
    ...viewPurchaseOrderDetailsApiDoc,
    category: "Order",
    dataPreview: { data: samplePurchaseOrderDetailsData },
    code: viewPurchaseOrderDetailsCode,
    render: () => <ViewPurchaseOrderDetailsExample />,
  },
  {
    ...viewOrderDetailsApiDoc,
    category: "Order",
    dataPreview: { data: sampleOrderDetailsData },
    code: viewOrderDetailsCode,
    render: () => <ViewOrderDetailsExample />,
  },
  {
    ...orderSummaryCardApiDoc,
    category: "Order",
    dataPreview: { lines: sampleOrderLines, total: "$407.74" },
    code: orderSummaryCardCode,
    render: () => <OrderSummaryCardExample />,
  },
  {
    ...fulfillmentShipmentCardApiDoc,
    category: "Order",
    dataPreview: { shipments: sampleShipmentPlans },
    code: fulfillmentShipmentCardCode,
    render: () => <FulfillmentShipmentCardExample />,
  },
  {
    ...availableCouriersCardApiDoc,
    category: "Order",
    dataPreview: { couriers: sampleAvailableCouriers },
    code: availableCouriersCardCode,
    render: () => <AvailableCouriersCardExample />,
  },
  {
    ...customShipmentAllocationCardApiDoc,
    category: "Order",
    dataPreview: { shipmentId: "SO-701", products: allocationPreviewProducts.slice(0, 3) },
    code: customShipmentAllocationCardCode,
    render: () => <CustomShipmentAllocationCardExample />,
  },
  {
    ...storefrontOrderSummaryApiDoc,
    category: "Order",
    dataPreview: sampleStorefrontOrderSummaryValues,
    code: storefrontOrderSummaryCode,
    render: () => <StorefrontOrderSummaryExample />,
  },
  {
    ...gridPurchaseOrderCellApiDoc,
    category: "Order",
    dataPreview: { data: sampleGridPurchaseOrder },
    code: gridPurchaseOrderCellCode,
    render: () => <GridPurchaseOrderCellExample />,
  },
  {
    ...gridOrderCellApiDoc,
    category: "Order",
    dataPreview: { data: sampleGridOrder },
    code: gridOrderCellCode,
    render: () => <GridOrderCellExample />,
  },
];

export const orderCategory: FeatureGroup = {
  id: "Order",
  name: "Order & Shipments",
  icon: "order",
  badge: `${orderComponents.length} Cards`,
  description: "Purchase orders, customer orders, shipment planning, custom allocations, and courier rate comparisons.",
  components: orderComponents,
};
