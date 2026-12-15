import { type AvailableCouriersCardProps, type FulfillmentCourier } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleShipmentPlans } from "./fulfillmentshipmentcard-data";

export const sampleAvailableCouriers: FulfillmentCourier[] = sampleShipmentPlans[0].availableCouriers;

export const sampleAvailableCouriersProps: AvailableCouriersCardProps<FulfillmentCourier> = {
  card: true,
  couriers: sampleAvailableCouriers,
  defaultSelectedCourier: sampleAvailableCouriers[0],
  currency: "USD",
  style: { width: "min(100%, 1000px)" },
  testId: "available-couriers-card-example",
  onSelectCourier: (courier) => logToShowcaseConsole(`[AvailableCouriersCard] selectCourier: ${courier.courierName} ($${courier.rate})`),
};
