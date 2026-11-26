import type { ComponentDoc } from "../../../types";

export const fulfillmentShipmentCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "fulfillment-shipment-card",
  name: "FulfillmentShipmentCard",
  description: "Compare courier rates across multiple shipments, or show only the selected carrier in a read-only detail view.",
  tags: ["Fulfillment", "Rates", "Shipping Quotes"],
  props: [
    { name: "shipment / shipments", type: "FulfillmentShipment | FulfillmentShipment[]", required: false, description: "Single or multiple shipment records with packed cartons and pickup locations." },
    { name: "labels", type: "FulfillmentShipmentCardLabels", required: true, description: "Complete localized copy for shipments, cartons, contents, measurements, and carrier totals." },
    { name: "selectedCourier / selectedCouriers", type: "FulfillmentCourier | Array<FulfillmentCourier | undefined>", required: false, description: "Currently selected courier(s)." },
    { name: "onSelectCourier", type: "(courier: FulfillmentCourier, shipmentIndex: number) => void", required: true, description: "Called when choosing a carrier rate for a shipment." },
    { name: "currency", type: "string", required: true, description: "ISO 4217 currency code for rates and shipment totals." },
    { name: "carrierConfiguration / onCarrierConfigurationChange", type: "ShippingCarrierConfiguration / callback", required: false, description: "Controlled Shippo carrier integration credentials." },
    { name: "onGetCarriers", type: "(shipment, configuration?) => Promise<FulfillmentCourier[]>", required: false, description: "Async host callback returning courier rate quotes." },
  ],
  dataSchema: {
    name: "FulfillmentShipmentCardProps",
    description: "Multi-shipment fulfillment card and courier selection contract.",
    typescriptInterface: `export interface FulfillmentShipmentCardProps<C extends FulfillmentCourier> {
  shipments?: readonly FulfillmentShipment[];
  labels: FulfillmentShipmentCardLabels;
  selectedCouriers?: Array<C | undefined>;
  onSelectCourier: (courier: C, shipmentIndex: number) => void;
  currency: string;
  onGetCarriers?: (shipment: FulfillmentShipment, configuration?: ShippingCarrierConfiguration) => Promise<readonly C[]>;
}`,
    fields: [
      { name: "shipments[]", type: "FulfillmentShipment[]", required: true, description: "Shipments grouped by fulfillment origin with packed cartons and quotes." },
      { name: "onSelectCourier", type: "function", required: true, description: "Stores the selected carrier rate." },
    ],
  },
};
