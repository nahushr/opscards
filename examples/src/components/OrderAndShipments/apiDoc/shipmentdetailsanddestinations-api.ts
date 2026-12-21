import type { ComponentDoc } from "../../../types";

export const shipmentDetailsAndDestinationsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "shipment-details-and-destinations",
  name: "ShipmentDetailsAndDestinations",
  description: "Combined shipment overview with order or purchase-order context, compact package and cost totals, and pickup and delivery contact cards.",
  tags: ["Order", "Shipments", "Destinations", "Costs", "Grid Cells"],
  props: [
    { name: "data", type: "ShipmentDetailsAndDestinationsData", required: true, description: "Shipment identity, order reference, package totals, cost amounts, and pickup and delivery details." },
    { name: "labels", type: "Partial<ShipmentDetailsAndDestinationsLabels>", required: false, description: "Override shipment, destination, totals, cost, insurance, and accessibility copy." },
    { name: "icons", type: "Partial<ShipmentDetailsAndDestinationsIcons>", required: false, description: "Override shipment, package, unit, weight, and cost icons with Ops icon keys or custom React nodes." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root styling and test identifier." },
  ],
  dataSchema: {
    name: "ShipmentDetailsAndDestinationsProps",
    rootType: "ShipmentDetailsAndDestinationsProps",
    description: "The component shares the shipment overview used in the first column of ShipmentsGrid.",
    typescriptInterface: `export interface ShipmentDetailsAndDestinationsProps {
  data: ShipmentDetailsAndDestinationsData;
  labels?: Partial<ShipmentDetailsAndDestinationsLabels>;
  icons?: Partial<ShipmentDetailsAndDestinationsIcons>;
  className?: string;
  style?: React.CSSProperties;
  testId?: string;
}

export interface ShipmentDetailsAndDestinationsData {
  shipmentId?: string | number;
  shipmentNumber?: string | number;
  status?: string;
  sourceType?: string;
  sourceNumber?: string | number;
  isReturn?: boolean;
  packagesUsed?: Array<{ quantityUsed?: number; totalUnits?: number; totalWeightKgs?: number; totalCost?: number }>;
  totalPackages?: number;
  totalUnits?: number;
  totalWeightKgs?: number;
  packagingCost?: number;
  shippingCost?: number;
  insuranceFee?: number;
  insurancePurchased?: boolean;
  pickupLocation?: LocationDetailsData | Record<string, unknown>;
  deliveryAddress?: LocationDetailsData | Record<string, unknown>;
}`,
    fields: [
      { name: "data.shipmentId / shipmentNumber / status", type: "string | number", required: false, description: "Shipment identity and current fulfillment status." },
      { name: "data.sourceType / sourceNumber", type: "string | number", required: false, description: "Order or purchase-order reference associated with the shipment." },
      { name: "data.packagesUsed / totalUnits / totalWeightKgs", type: "array / number", required: false, description: "Package count, unit count, and package weights. Package data is aggregated when row-level totals are omitted." },
      { name: "data.packagingCost / shippingCost / insuranceFee", type: "number", required: false, description: "Separate cost amounts used to calculate and display the combined shipment cost." },
      { name: "data.pickupLocation / deliveryAddress", type: "LocationDetailsData | object", required: false, description: "Pickup and delivery names, contacts, phone numbers, and addresses. Supports common nested contact and address objects." },
    ],
  },
};
