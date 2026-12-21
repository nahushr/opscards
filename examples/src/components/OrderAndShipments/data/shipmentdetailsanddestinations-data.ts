import type { ShipmentDetailsAndDestinationsProps } from "@simplishelf/opscards";

export const shipmentDetailsAndDestinationsProps: ShipmentDetailsAndDestinationsProps = {
  data: {
    shipmentId: 902141,
    shipmentNumber: "SHP-902141",
    status: "In Transit",
    sourceType: "Purchase Order",
    sourceNumber: "PO-10291",
    isReturn: false,
    packagesUsed: [
      { quantityUsed: 2, totalUnits: 12, totalWeightKgs: 8.4, totalCost: 18 },
    ],
    packagingCost: 18,
    shippingCost: 34.5,
    insuranceFee: 12.75,
    insurancePurchased: true,
    currency: "USD",
    pickupLocation: {
      locationName: "Redmond Fulfillment Hub",
      contact: {
        name: "Sofia Bennett",
        role: "Shipping coordinator",
        email: "sofia.bennett@example.com",
        phone: "+1 (425) 555-0192",
      },
      address: {
        streetAddress: "1500 Warehouse Way",
        city: "Redmond",
        state: "WA",
        postalCode: "98052",
        country: "United States",
        countryCode: "US",
      },
    },
    deliveryAddress: {
      locationName: "Northstar Retail Receiving",
      contact: {
        name: "Elena Rostova",
        role: "Receiving contact",
        email: "elena.rostova@example.com",
        phone: "+1 (206) 555-0148",
      },
      address: {
        streetAddress: "400 Broad Street",
        city: "Seattle",
        state: "WA",
        postalCode: "98109",
        country: "United States",
        countryCode: "US",
      },
    },
  },
  testId: "shipment-details-and-destinations-example",
};
