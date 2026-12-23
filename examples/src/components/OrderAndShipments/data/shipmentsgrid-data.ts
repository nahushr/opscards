import {
  DEFAULT_SHIPMENT_FILTER_FIELDS,
  toast,
  type ShipmentsGridProps,
  type SuperDataGridDataRequest,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { mockInsuranceService, mockShipmentService, type MockShipmentRow } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const shipmentsGridEndpoints: NonNullable<ShipmentsGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const response = await mockShipmentService.fetchData(request);
    logToShowcaseConsole(`[ShipmentsGrid] loaded ${response.rows.length}/${response.rowCount} shipments`);
    return response;
  },
  getViews: async () => mockShipmentService.getViews(),
  addEditView: async (payload: SuperDataGridSaveViewPayload) => mockShipmentService.addEditView(payload),
  deleteView: async (viewId: string) => {
    await mockShipmentService.deleteView(viewId);
  },
};

export const shipmentsGridProps: ShipmentsGridProps = {
  dataTestId: "shipments-grid-example",
  gridKey: "order-shipments-shipments-grid",
  endpoints: shipmentsGridEndpoints,
  filterFields: DEFAULT_SHIPMENT_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  minHeight: 1000,
  height: 760,
  insuranceService: mockInsuranceService,
  onCreateReturn: async (shipment, payload) => {
    const created = await mockShipmentService.createReturnWithShippo(shipment as MockShipmentRow, payload);
    logToShowcaseConsole(created, `[ShipmentsGrid] Shippo return order created (${created.shipmentNumber})`);
    toast.success(`Return ${created.shipmentNumber} created via Shippo (${created.shippoTrackingNumber}).`);
    return created;
  },
  onCancelShipment: async (shipment) => {
    const row = shipment as MockShipmentRow;
    const refund = await mockShipmentService.cancelShipmentWithShippo(row);
    logToShowcaseConsole(refund, `[ShipmentsGrid] Shippo label refund & shipment cancel (${row.shipmentNumber})`);
    toast.success(`Shipment ${row.shipmentNumber} cancelled via Shippo (Refund: ${refund.status}).`);
  },
};
