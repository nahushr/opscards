import type { InsurancePhotosCardProps } from "@simplishelf/opscards";
import { mockInsuranceService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const insurancePhotosCardProps: InsurancePhotosCardProps = {
  shipments: [
    { shipmentId: 100101, label: "Shipment 100101 · 1Z999PO10011", providerParcelId: "demo-parcel-1001-1" },
    { shipmentId: 100102, label: "Shipment 100102 · 1Z999PO10012", providerParcelId: "demo-parcel-1001-2" },
  ],
  service: mockInsuranceService,
  onShipmentChange: (shipment) => logToShowcaseConsole(`[InsurancePhotosCard] selected shipment ${shipment.shipmentId}`),
};
