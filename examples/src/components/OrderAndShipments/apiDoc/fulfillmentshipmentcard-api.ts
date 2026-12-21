import type { ComponentDoc } from "../../../types";

export const fulfillmentShipmentCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "fulfillment-shipment-card",
  name: "FulfillmentShipmentCard",
  description: "Compare courier rates sorted from lowest to highest, with the lowest-priced carrier selected by default when selection is uncontrolled.",
  tags: ["Fulfillment", "Rates", "Shipping Quotes"],
  props: [
    { name: "shipment / shipments", type: "FulfillmentShipment | FulfillmentShipment[]", required: false, description: "Single or multiple shipment records with packed cartons and pickup locations." },
    { name: "labels", type: "Partial<FulfillmentShipmentCardLabels>", required: false, description: "Optional overrides for shipments, cartons, contents, measurements, and carrier totals copy." },
    { name: "selectedCourier / selectedCouriers", type: "FulfillmentCourier | Array<FulfillmentCourier | undefined>", required: false, description: "Controlled courier selection(s). Omit to select the lowest-priced available courier by default." },
    { name: "defaultExpanded / defaultExpandedPackages", type: "boolean / boolean | number | string | array", required: false, description: "Choose whether shipment details and its package contents start expanded." },
    { name: "onSelectCourier", type: "(courier: FulfillmentCourier, shipmentIndex: number) => void", required: true, description: "Called when choosing a carrier rate for a shipment." },
    { name: "currency", type: "string", required: false, default: '"USD"', description: "ISO 4217 currency code for rates and shipment totals." },
    { name: "carrierConfiguration / onCarrierConfigurationChange", type: "ShippingCarrierConfiguration / callback", required: false, description: "Controlled Shippo carrier integration credentials." },
    { name: "onGetCarriers", type: "(shipment, configuration?) => Promise<FulfillmentCourier[]>", required: false, description: "Async host callback returning courier rate quotes." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "FulfillmentShipmentCardProps",
    description: "Multi-shipment fulfillment card and courier selection contract.",
    typescriptInterface: `export interface FulfillmentShipmentCardProps<C extends FulfillmentCourier> extends OpsBaseComponentProps {
  shipments?: readonly FulfillmentShipment[];
  labels?: Partial<FulfillmentShipmentCardLabels>;
  selectedCouriers?: Array<C | undefined>;
  defaultExpanded?: boolean;
  defaultExpandedPackages?: boolean | number | string | readonly (number | string)[];
  onSelectCourier: (courier: C, shipmentIndex: number) => void;
  currency?: string;
  onGetCarriers?: (shipment: FulfillmentShipment, configuration?: ShippingCarrierConfiguration) => Promise<readonly C[]>;
}`,
    fields: [
      { name: "shipments[]", type: "FulfillmentShipment[]", required: true, description: "Shipments grouped by fulfillment origin with packed cartons and quotes." },
      { name: "onSelectCourier", type: "function", required: true, description: "Stores the selected carrier rate." },
    ],
  },
};
