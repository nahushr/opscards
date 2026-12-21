import type { ComponentDoc } from "../../../types";

export const shipmentCourierCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "shipment-courier-card",
  name: "ShipmentCourierCard",
  badge: "SHIPMENTS",
  description: "Standalone courier card with carrier logo, service subtitle, copyable tracking number, delivery date badge, JSON metadata viewer, and 6-step progress tracker.",
  props: [
    { name: "data", type: "ShipmentCourierCardData", required: true, description: "Carrier name, service, logo, tracking number, delivery date, progress step, and metadata." },
    { name: "card", type: "boolean", required: false, description: "Renders inside a bordered white OpsCard surface (default true)." },
  ],
  dataSchema: {
    name: "ShipmentCourierCardData",
    description: "Courier identity, tracking, delivery date, status, and optional metadata.",
    typescriptInterface: "interface ShipmentCourierCardData { courierName?: string; courierService?: string; trackingNumber?: string; expectedDeliveryDate?: string; status?: string; progressStep?: number; metadata?: unknown; }",
    fields: [
      { name: "courierName", type: "string", required: false, description: "Carrier display name (e.g. UPS)." },
      { name: "courierService", type: "string", required: false, description: "Service subtitle (e.g. UPS Ground)." },
      { name: "trackingNumber", type: "string", required: false, description: "Carrier tracking code." },
    ],
  },
};
