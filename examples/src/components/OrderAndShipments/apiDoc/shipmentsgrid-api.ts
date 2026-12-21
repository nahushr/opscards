import type { ComponentDoc } from "../../../types";

export const shipmentsGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "shipments-grid",
  name: "ShipmentsGrid",
  badge: "SHIPMENTS",
  description: "Operations Shipments & Return Shipments DataGrid with shipment destinations, courier tracking, a package Resources column with a detailed shipment modal, insurance photos/claims, and returns. Its showcase uses 400 JSON-backed shipments with server-side pagination, filtering, sorting, and saved views.",
  props: [
    { name: "endpoints", type: "SuperDataGridEndpoints", required: false, description: "Server pagination, filtering, sorting, and saved-view endpoints. The example service reads 400 shipment fixtures from serverShipments400.json." },
    { name: "columnsConfig", type: "ShipmentsGridColumnsConfig", required: false, description: "Choose visible columns or append custom columns. Resources appears before Actions and opens the selected shipment's package details." },
    { name: "onViewResources", type: "(shipment) => void", required: false, description: "Overrides the default Resources-chip behavior. When omitted, the grid opens a Packages tab with the shared FulfillmentShipmentCard." },
    { name: "insuranceService", type: "InsuranceService", required: false, description: "Insurance provider service for viewing shipment photos and managing claims." },
    { name: "onCreateReturn", type: "(shipment, payload) => Promise<unknown>", required: false, description: "Creates a partial or complete return shipment integrated with Shippo." },
    { name: "onCancelShipment", type: "(shipment) => Promise<void>", required: false, description: "Cancels an eligible shipment and issues a Shippo label refund." },
  ],
  dataSchema: {
    name: "ShipmentsGridRow",
    description: "Shipment record with courier image and service, tracking, expected delivery, pickup and delivery contacts, package/unit/weight totals, packaging/shipping/insurance costs, claims, and return flags. The showcase loads 400 records from JSON through the mock server service.",
    typescriptInterface: "interface ShipmentsGridRow { shipmentId: number; shipmentNumber: string; status: string; sourceNumber?: string; pickupLocation?: object; deliveryAddress?: object; packagesUsed?: Array<{ quantityUsed: number; totalUnits?: number; totalWeightKgs?: number; totalCost?: number }>; totalQuantity?: number; totalWeightKgs?: number; packagingCost?: number; shippingCost?: number; insuranceFee?: number; selectedCourierName?: string; selectedCourierService?: string; providerImage?: string; shippoTrackingNumber?: string; expectedDeliveryDate?: string; insurancePurchased?: boolean; claimOpened?: boolean; }",
    fields: [
      { name: "shipmentId", type: "number", required: true, description: "Unique shipment identifier." },
      { name: "status", type: "string", required: true, description: "Placed, Awaiting Pickup, In Transit, Delivered, Returning to Fulfillment Center, or Cancelled." },
      { name: "selectedCourierName / selectedCourierService / providerImage", type: "string", required: false, description: "Carrier name, service name, and carrier logo image used in the Courier column." },
      { name: "shippoTrackingNumber", type: "string", required: false, description: "Live Shippo tracking number." },
      { name: "expectedDeliveryDate", type: "string", required: false, description: "Estimated delivery date from the selected carrier service." },
      { name: "insurancePurchased", type: "boolean", required: false, description: "Whether Figural transit insurance was purchased." },
      { name: "packagesUsed / totalQuantity / totalWeightKgs", type: "array / number / number", required: false, description: "Used to show total package count, units, and shipment weight. Package quantities, weight, and units are aggregated when row totals are not supplied." },
      { name: "totalPackages / packageCount", type: "number", required: false, description: "Fallback package count for rows that do not include a package allocation array." },
      { name: "packagingCost / shippingCost / insuranceFee", type: "number", required: false, description: "Separate cost totals displayed in the shipment overview." },
    ],
  },
};
