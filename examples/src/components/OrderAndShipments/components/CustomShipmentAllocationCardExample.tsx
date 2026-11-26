import { useState } from "react";
import {
  CustomShipmentAllocationCard,
  type CustomShipmentAllocationRequest,
  type FulfillmentCourier,
  type ShippingCarrierConfiguration,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleFulfillmentCenterDetailsCardLabels } from "../../FulfillmentCenters/data/fulfillmentcenterdetailscard-data";
import {
  sampleProductAllocationQueueLabels,
} from "../../Products/data/productallocationqueue-data";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import {
  allocationDeliveryAddress,
  allocationPreviewLocations,
  allocationPreviewPackages,
  allocationPreviewProducts,
  sampleAllocationPackageLabels,
  sampleCustomShipmentAllocationLabels,
} from "../data/customshipmentallocationcard-data";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingPreviewCarrierConfiguration } from "../shippingPreviewConfig";

async function fetchAllocationRates(request: CustomShipmentAllocationRequest): Promise<FulfillmentCourier[]> {
  const weight = request.totalWeightKgs;
  return [
    {
      courierCompanyId: 1,
      providerRateId: "fedex-freight",
      courierName: "FedEx Freight Priority",
      courierType: "Freight",
      providerImage: "/carriers/fedex.svg",
      rate: Number((180 + weight * 2.5).toFixed(2)),
      estimatedDeliveryDays: "2–3",
      edd: "2026-11-14T12:00:00",
      rating: 4.9,
      deliveryPerformance: 98.4,
      cutoffTime: "17:00 EST",
      podAvailable: "Digital signature on delivery",
      realtimeTracking: "Live GPS updates enabled",
    },
    {
      courierCompanyId: 2,
      providerRateId: "ups-ground-freight",
      courierName: "UPS Ground Freight",
      courierType: "Ground",
      providerImage: "/carriers/ups.svg",
      rate: Number((195 + weight * 2.8).toFixed(2)),
      estimatedDeliveryDays: "3–4",
      edd: "2026-11-15T12:00:00",
      rating: 4.8,
      deliveryPerformance: 97.2,
      cutoffTime: "16:30 EST",
      podAvailable: "Photo proof on delivery",
      realtimeTracking: "Milestone & checkpoint tracking",
    },
  ];
}

export default function CustomShipmentAllocationCardExample(): JSX.Element {
  const [carrierConfiguration, setCarrierConfiguration] = useState<ShippingCarrierConfiguration>(
    () => ({ ...shippingPreviewCarrierConfiguration }),
  );

  return (
    <div style={{ width: "100%" }}>
      <CustomShipmentAllocationCard
        shipmentId="SO-701"
        pickupLocations={allocationPreviewLocations}
        products={allocationPreviewProducts}
        packageOptions={allocationPreviewPackages}
        labels={sampleCustomShipmentAllocationLabels}
        productQueueLabels={sampleProductAllocationQueueLabels}
        imageGalleryLabels={sampleProductImageGalleryLabels}
        packageAllocationLabels={sampleAllocationPackageLabels}
        fulfillmentCenterLabels={sampleFulfillmentCenterDetailsCardLabels}
        fulfillmentShipmentLabels={sampleFulfillmentShipmentLabels}
        deliveryAddress={allocationDeliveryAddress}
        currency="USD"
        initialSelectedProductId={101}
        carrierConfiguration={carrierConfiguration}
        onCarrierConfigurationChange={(next) => {
          setCarrierConfiguration(next);
          logToShowcaseConsole("[CustomShipmentAllocationCard] carrierConfigUpdated");
        }}
        showCarrierConfiguration
        onGetCarriers={async (request) => {
          logToShowcaseConsole(`[CustomShipmentAllocationCard] getCarriers: shipmentId=${String(request.shipmentId)}, weight=${request.totalWeightKgs}kg`);
          return fetchAllocationRates(request);
        }}
        onAllocationChange={(shipments) =>
          logToShowcaseConsole(`[CustomShipmentAllocationCard] allocationChange: ${shipments.length} draft shipment(s)`)
        }
        onSelectCourier={(courier, request) =>
          logToShowcaseConsole(
            `[CustomShipmentAllocationCard] selectCourier: ${courier.courierName} ($${courier.rate}) for shipment ${String(request.shipmentId)}`,
          )
        }
      />
    </div>
  );
}
