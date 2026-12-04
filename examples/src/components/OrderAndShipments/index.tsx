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
  addEditPurchaseOrderProps,
  sampleAvailableCouriersProps,
  customShipmentAllocationCardProps,
  fulfillmentShipmentCardProps,
  gridOrderCellProps,
  gridPurchaseOrderCellProps,
  orderSummaryCardProps,
  storefrontOrderSummaryProps,
  viewOrderDetailsProps,
  viewPurchaseOrderDetailsProps,
  orderGridProps,
  purchaseOrderGridProps,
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
    ...gridOrderCellApiDoc,
    category: "Order",
    dataPreview: { ...gridOrderCellProps },
    code: gridOrderCellCode,
    render: () => <GridOrderCellExample />,
  },
  {
    ...gridPurchaseOrderCellApiDoc,
    category: "Order",
    dataPreview: { ...gridPurchaseOrderCellProps },
    code: gridPurchaseOrderCellCode,
    render: () => <GridPurchaseOrderCellExample />,
  },
  {
    ...orderSummaryCardApiDoc,
    category: "Order",
    dataPreview: { ...orderSummaryCardProps },
    code: orderSummaryCardCode,
    render: () => <OrderSummaryCardExample />,
  },
  {
    ...availableCouriersCardApiDoc,
    category: "Order",
    dataPreview: { ...sampleAvailableCouriersProps },
    code: availableCouriersCardCode,
    render: () => <AvailableCouriersCardExample />,
  },
  {
    ...fulfillmentShipmentCardApiDoc,
    category: "Order",
    dataPreview: { ...fulfillmentShipmentCardProps },
    code: fulfillmentShipmentCardCode,
    render: () => <FulfillmentShipmentCardExample />,
  },
  {
    ...customShipmentAllocationCardApiDoc,
    category: "Order",
    dataPreview: { ...customShipmentAllocationCardProps },
    code: customShipmentAllocationCardCode,
    render: () => <CustomShipmentAllocationCardExample />,
  },
  {
    ...storefrontOrderSummaryApiDoc,
    category: "Order",
    dataPreview: { ...storefrontOrderSummaryProps },
    code: storefrontOrderSummaryCode,
    render: () => <StorefrontOrderSummaryExample />,
  },
  {
    ...viewPurchaseOrderDetailsApiDoc,
    category: "Order",
    dataPreview: { ...viewPurchaseOrderDetailsProps },
    code: viewPurchaseOrderDetailsCode,
    render: () => <ViewPurchaseOrderDetailsExample />,
  },
  {
    ...purchaseOrderGridApiDoc,
    category: "Order",
    dataPreview: {
      ...purchaseOrderGridProps,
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
      ...orderGridProps,
      endpoints: ORDER_GRID_API_ENDPOINTS,
      activeViews: mockOrderService.getInitialViews(),
      sampleOrderRow: mockOrderService.getAllRowsSnapshot()[0],
    },
    code: orderGridCode,
    render: () => <OrderGridExample />,
  },
  {
    ...addEditPurchaseOrderApiDoc,
    category: "Order",
    dataPreview: { ...addEditPurchaseOrderProps },
    code: addEditPurchaseOrderCode,
    render: () => <AddEditPurchaseOrderExample />,
  },
  {
    ...viewOrderDetailsApiDoc,
    category: "Order",
    dataPreview: { ...viewOrderDetailsProps },
    code: viewOrderDetailsCode,
    render: () => <ViewOrderDetailsExample />,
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
