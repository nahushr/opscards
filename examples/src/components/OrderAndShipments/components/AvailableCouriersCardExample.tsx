import { useState } from "react";
import { AvailableCouriersCard, type FulfillmentCourier } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  sampleAvailableCouriers,
  sampleAvailableCouriersProps,
} from "../data/availablecourierscard-data";

export default function AvailableCouriersCardExample(): JSX.Element {
  const [selected, setSelected] = useState<FulfillmentCourier | undefined>(sampleAvailableCouriers[0]);

  return (
    <div style={{ width: "100%", maxWidth: 640 }}>
      <AvailableCouriersCard
        {...sampleAvailableCouriersProps}
        selectedCourier={selected}
        onSelectCourier={(courier) => {
          setSelected(courier);
          logToShowcaseConsole(
            `[AvailableCouriersCard] selectCourier: ${courier.courierName} (${courier.courierType}, $${courier.rate})`,
          );
        }}
      />
    </div>
  );
}
