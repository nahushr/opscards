import { useState } from "react";
import {
  FulfillmentShipmentCard,
  type FulfillmentCourier,
  type FulfillmentShipment,
  type ShippingCarrierConfiguration,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleFulfillmentCarrierConfiguration,
  sampleFulfillmentShipmentLabels,
  sampleShipmentPlans,
} from "../data/fulfillmentshipmentcard-data";

export default function FulfillmentShipmentCardExample(): JSX.Element {
  const [selectedCouriers, setSelectedCouriers] = useState<Array<FulfillmentCourier | undefined>>(() =>
    sampleShipmentPlans.map((shipment, index) => shipment.availableCouriers[index === 1 ? 1 : 0]),
  );
  const [carrierConfiguration, setCarrierConfiguration] = useState<ShippingCarrierConfiguration>(
    () => ({ ...sampleFulfillmentCarrierConfiguration }),
  );

  return (
    <div style={{ width: "100%" }}>
      <FulfillmentShipmentCard
        shipments={sampleShipmentPlans as FulfillmentShipment[]}
        currency="USD"
        labels={sampleFulfillmentShipmentLabels}
        selectedCouriers={selectedCouriers}
        carrierConfiguration={carrierConfiguration}
        onCarrierConfigurationChange={(next) => {
          setCarrierConfiguration(next);
          logToShowcaseConsole(`[FulfillmentShipmentCard] carrierConfigChange: tokenLength=${String(next.shippoApiToken ?? "").length}`);
        }}
        showCarrierConfiguration
        onGetCarriers={async (shipment) => {
          logToShowcaseConsole(`[FulfillmentShipmentCard] onGetCarriers: location=${shipment.pickupLocation?.addressNickName ?? String(shipment.pickupLocation?.pickupLocationId ?? "")}`);
          return shipment.availableCouriers;
        }}
        onSelectCourier={(courier, shipmentIndex) => {
          setSelectedCouriers((current) =>
            current.map((selected, index) => (index === shipmentIndex ? courier : selected)),
          );
          logToShowcaseConsole(
            `[FulfillmentShipmentCard] selectCourier: shipmentIndex=${shipmentIndex}, courier="${courier.courierName}", rate=$${courier.rate}`,
          );
        }}
      />
    </div>
  );
}
