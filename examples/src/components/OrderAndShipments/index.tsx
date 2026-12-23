import type { ComponentDoc, FeatureGroup } from "../../types";

import {
  startReturnCardApiDoc,
  insurancePhotosCardApiDoc,
  addEditPurchaseOrderApiDoc,
  approvePurchaseOrderCardApiDoc,
  availableCouriersCardApiDoc,
  customShipmentAllocationCardApiDoc,
  fulfillmentShipmentCardApiDoc,
  gridOrderCellApiDoc,
  gridPurchaseOrderCellApiDoc,
  orderGridApiDoc,
  shipmentsGridApiDoc,
  shipmentCourierCardApiDoc,
  orderSummaryCardApiDoc,
  purchaseOrderGridApiDoc,
  rejectPurchaseOrderCardApiDoc,
  shipmentDetailsAndDestinationsApiDoc,
  viewOrderDetailsApiDoc,
  viewPurchaseOrderDetailsApiDoc,
} from "./apiDoc";

import { mockOrderService, mockPurchaseOrderService, mockShipmentService } from "../../mockservices";
import {
  ORDER_GRID_API_ENDPOINTS,
  PURCHASE_ORDER_GRID_API_ENDPOINTS,
  startReturnCardProps,
  insurancePhotosCardProps,
  addEditPurchaseOrderProps,
  approvePurchaseOrderCardProps,
  sampleAvailableCouriersProps,
  customShipmentAllocationCardProps,
  fulfillmentShipmentCardProps,
  gridOrderCellProps,
  gridPurchaseOrderCellProps,
  orderSummaryCardProps,
  rejectPurchaseOrderCardProps,
  viewOrderDetailsProps,
  viewPurchaseOrderDetailsProps,
  orderGridProps,
  shipmentsGridProps,
  shipmentCourierCardProps,
  purchaseOrderGridProps,
  shipmentDetailsAndDestinationsProps,
} from "./data";

import StartReturnCardExample from "./components/StartReturnCardExample";
import InsurancePhotosCardExample from "./components/InsurancePhotosCardExample";
import startReturnCardCode from "./components/StartReturnCardExample.tsx?raw";
import insurancePhotosCardCode from "./components/InsurancePhotosCardExample.tsx?raw";

import ApprovePurchaseOrderCardExample from "./components/ApprovePurchaseOrderCardExample";
import RejectPurchaseOrderCardExample from "./components/RejectPurchaseOrderCardExample";
import AddEditPurchaseOrderExample from "./components/AddEditPurchaseOrderExample";
import PurchaseOrderGridExample from "./components/PurchaseOrderGridExample";
import OrderGridExample from "./components/OrderGridExample";
import ShipmentsGridExample from "./components/ShipmentsGridExample";
import ViewPurchaseOrderDetailsExample from "./components/ViewPurchaseOrderDetailsExample";
import ViewOrderDetailsExample from "./components/ViewOrderDetailsExample";
import OrderSummaryCardExample from "./components/OrderSummaryCardExample";
import FulfillmentShipmentCardExample from "./components/FulfillmentShipmentCardExample";
import AvailableCouriersCardExample from "./components/AvailableCouriersCardExample";
import CustomShipmentAllocationCardExample from "./components/CustomShipmentAllocationCardExample";
import GridPurchaseOrderCellExample from "./components/GridPurchaseOrderCellExample";
import GridOrderCellExample from "./components/GridOrderCellExample";
import ShipmentDetailsAndDestinationsExample from "./components/ShipmentDetailsAndDestinationsExample";
import ShipmentCourierCardExample from "./components/ShipmentCourierCardExample";

import approvePurchaseOrderCardCode from "./components/ApprovePurchaseOrderCardExample.tsx?raw";
import rejectPurchaseOrderCardCode from "./components/RejectPurchaseOrderCardExample.tsx?raw";
import addEditPurchaseOrderCode from "./components/AddEditPurchaseOrderExample.tsx?raw";
import purchaseOrderGridCode from "./components/PurchaseOrderGridExample.tsx?raw";
import orderGridCode from "./components/OrderGridExample.tsx?raw";
import shipmentsGridCode from "./components/ShipmentsGridExample.tsx?raw";
import viewPurchaseOrderDetailsCode from "./components/ViewPurchaseOrderDetailsExample.tsx?raw";
import viewOrderDetailsCode from "./components/ViewOrderDetailsExample.tsx?raw";
import orderSummaryCardCode from "./components/OrderSummaryCardExample.tsx?raw";
import fulfillmentShipmentCardCode from "./components/FulfillmentShipmentCardExample.tsx?raw";
import availableCouriersCardCode from "./components/AvailableCouriersCardExample.tsx?raw";
import customShipmentAllocationCardCode from "./components/CustomShipmentAllocationCardExample.tsx?raw";
import gridPurchaseOrderCellCode from "./components/GridPurchaseOrderCellExample.tsx?raw";
import gridOrderCellCode from "./components/GridOrderCellExample.tsx?raw";
import shipmentDetailsAndDestinationsCode from "./components/ShipmentDetailsAndDestinationsExample.tsx?raw";
import shipmentCourierCardCode from "./components/ShipmentCourierCardExample.tsx?raw";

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
    ...approvePurchaseOrderCardApiDoc,
    category: "Order",
    dataPreview: { ...approvePurchaseOrderCardProps },
    code: approvePurchaseOrderCardCode,
    render: () => <ApprovePurchaseOrderCardExample />,
  },
  {
    ...rejectPurchaseOrderCardApiDoc,
    category: "Order",
    dataPreview: { ...rejectPurchaseOrderCardProps },
    code: rejectPurchaseOrderCardCode,
    render: () => <RejectPurchaseOrderCardExample />,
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
  {
    ...viewPurchaseOrderDetailsApiDoc,
    category: "Order",
    dataPreview: { ...viewPurchaseOrderDetailsProps },
    code: viewPurchaseOrderDetailsCode,
    render: () => <ViewPurchaseOrderDetailsExample />,
  },
];

export const shipmentComponents: ComponentDoc[] = [
  {
    ...shipmentCourierCardApiDoc,
    category: "Shipments",
    dataPreview: { ...shipmentCourierCardProps },
    code: shipmentCourierCardCode,
    render: () => <ShipmentCourierCardExample />,
  },
  {
    ...shipmentDetailsAndDestinationsApiDoc,
    category: "Shipments",
    dataPreview: { ...shipmentDetailsAndDestinationsProps },
    code: shipmentDetailsAndDestinationsCode,
    render: () => <ShipmentDetailsAndDestinationsExample />,
  },
  {
    ...availableCouriersCardApiDoc,
    category: "Shipments",
    dataPreview: { ...sampleAvailableCouriersProps },
    code: availableCouriersCardCode,
    render: () => <AvailableCouriersCardExample />,
  },
  {
    ...fulfillmentShipmentCardApiDoc,
    category: "Shipments",
    dataPreview: { ...fulfillmentShipmentCardProps },
    code: fulfillmentShipmentCardCode,
    render: () => <FulfillmentShipmentCardExample />,
  },
  {
    ...customShipmentAllocationCardApiDoc,
    category: "Shipments",
    dataPreview: { ...customShipmentAllocationCardProps },
    code: customShipmentAllocationCardCode,
    render: () => <CustomShipmentAllocationCardExample />,
  },
  {
    ...insurancePhotosCardApiDoc,
    category: "Shipments",
    dataPreview: { ...insurancePhotosCardProps },
    code: insurancePhotosCardCode,
    render: () => <InsurancePhotosCardExample />,
  },
  {
    ...startReturnCardApiDoc,
    category: "Shipments",
    dataPreview: { ...startReturnCardProps },
    code: startReturnCardCode,
    render: () => <StartReturnCardExample />,
  },
  {
    ...shipmentsGridApiDoc,
    category: "Shipments",
    dataPreview: {
      ...shipmentsGridProps,
      activeViews: mockShipmentService.getInitialViews(),
      sampleShipmentRow: mockShipmentService.getAllRowsSnapshot()[0],
    },
    code: shipmentsGridCode,
    render: () => <ShipmentsGridExample />,
  },
];

export const orderCategory: FeatureGroup = {
  id: "Order",
  name: "Orders",
  icon: "order",
  badge: `${orderComponents.length} Cards`,
  description: "Customer orders, enterprise purchase orders, approvals, financial summaries, and order detail views.",
  components: orderComponents,
};

export const shipmentsCategory: FeatureGroup = {
  id: "Shipments",
  name: "Shipments",
  icon: "shipping",
  badge: `${shipmentComponents.length} Cards`,
  description: "Shipment packing, carrier rate comparisons, transit tracking, insurance evidence, and returns.",
  components: shipmentComponents,
};
