import type { ShipmentCourierCardProps } from "@simplishelf/opscards";

export const shipmentCourierCardProps: ShipmentCourierCardProps = {
  data: {
    courierName: "UPS",
    courierService: "UPS Ground",
    providerImage: "/carriers/ups.svg",
    trackingNumber: "UPS-902141-US",
    trackingUrl: "https://www.ups.com/track?tracknum=UPS-902141-US",
    expectedDeliveryDate: "2026-12-18T17:00:00.000Z",
    status: "Delivered",
    trackingStatus: "DELIVERED",
    statusBadgeLabel: "Delivered today",
    progressStep: 5,
    metadata: {
      carrier: "UPS",
      service: "UPS Ground",
      trackingNumber: "UPS-902141-US",
      rate: 11.4,
      currency: "USD",
      shippoTransactionId: "8541f7d849ef4ebeb278e9f3a1feca5c",
    },
  },
  testId: "shipment-courier-card-example",
};
