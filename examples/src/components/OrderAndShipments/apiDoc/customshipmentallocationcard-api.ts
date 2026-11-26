import type { ComponentDoc } from "../../../types";

export const customShipmentAllocationCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "custom-shipment-allocation-card",
  name: "CustomShipmentAllocationCard",
  description: "Allocate a large order from a searchable product queue. Review suggested pickups and packages, adjust placements, and quote every packed shipment together.",
  tags: ["Fulfillment", "Custom Allocation", "Carrier Rates"],
  props: [
    { name: "shipmentId", type: "string | number", required: false, description: "Order identifier used in shipment quote requests." },
    { name: "pickupLocations / products / packageOptions", type: "Arrays", required: true, description: "Eligible fulfillment hubs, order lines, and carton definitions." },
    { name: "labels / productQueueLabels / imageGalleryLabels / packageAllocationLabels / fulfillmentCenterLabels / fulfillmentShipmentLabels", type: "Label contracts", required: true, description: "Complete caller-owned label suite for all nested allocation surfaces." },
    { name: "deliveryAddress", type: "AddressPoint | string", required: false, description: "Destination used for proximity ranking." },
    { name: "onGetCarriers", type: "(request, configuration?) => Promise<FulfillmentCourier[]>", required: false, description: "Carrier quoting callback." },
    { name: "onSelectCourier / onAllocationChange", type: "callbacks", required: false, description: "Receives carrier selections and draft placement updates." },
  ],
  dataSchema: {
    name: "CustomShipmentAllocationCardProps",
    description: "Custom multi-hub box packing & carrier quote request schema.",
    typescriptInterface: `export interface CustomShipmentAllocationCardProps<C extends FulfillmentCourier> {
  shipmentId?: string | number;
  pickupLocations: readonly CustomAllocationPickupLocation[];
  products: readonly CustomAllocationProduct[];
  packageOptions: readonly CustomAllocationPackageOption[];
  labels: CustomShipmentAllocationLabels;
  onGetCarriers?: (request: CustomShipmentAllocationRequest, config?: ShippingCarrierConfiguration) => Promise<readonly C[]>;
  onSelectCourier?: (courier: C, request: CustomShipmentAllocationRequest) => void;
}`,
    fields: [
      { name: "pickupLocations / products / packageOptions", type: "arrays", required: true, description: "Warehouse, line-item, and carton inventory inputs." },
    ],
  },
};
