import type { AvailableCouriersCardProps, FulfillmentCourier } from "@simplishelf/opscards";
import { sampleAvailableCourierLabels } from "../shipmentLabels";
import { sampleShipmentPlans } from "./fulfillmentshipmentcard-data";

export const sampleAvailableCouriers: FulfillmentCourier[] = sampleShipmentPlans[0].availableCouriers;

export const sampleAvailableCouriersProps: Omit<
  AvailableCouriersCardProps<FulfillmentCourier>,
  "selectedCourier" | "onSelectCourier"
> = {
  card: true,
  couriers: sampleAvailableCouriers,
  defaultSelectedCourier: sampleAvailableCouriers[0],
  currency: "USD",
  labels: sampleAvailableCourierLabels,
};
