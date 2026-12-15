import { type FulfillmentCourier, type FulfillmentShipmentCardProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingPreviewCarrierConfiguration } from "../shippingPreviewConfig";
import { shippingTestAddresses } from "../shippingTestAddresses";

export { sampleFulfillmentShipmentLabels };

export const sampleShipmentPlan = {
  shipmentId: 701,
  pickupLocationId: 701,
  pickupLocation: {
    pickupLocationId: 701,
    addressNickName: "Redmond Fulfillment Hub",
    address: {
      streetAddress: shippingTestAddresses[0].streetAddress,
      city: shippingTestAddresses[0].city,
      state: shippingTestAddresses[0].state,
      postalCode: shippingTestAddresses[0].postalCode,
      country: "US",
    },
  },
  totalWeightKgs: 14.8,
  totalQuantity: 24,
  expectedDeliveryDate: "2026-11-14T12:00:00",
  packagingCost: 18.5,
  shippingCost: 260,
  totalCost: 278.5,
  products: [
    {
      productId: 101,
      quantity: 14,
      allocatedQuantity: 14,
      weightKgs: 0.62,
      product: {
        productId: 101,
        title: "Thermal Shell Heavyweight Parka",
        mainImageUrl: "/products/quilted-jacket.jpg",
      },
      productVariantId: 202,
      variant: {
        productVariantId: 202,
        sizeLabel: "XL / Midnight Black",
        color: "#0f172a",
        colorLabel: "Midnight Black",
        sku: "ARC-TS-089-XL-BLK",
        price: 245,
        currency: "USD",
      },
    },
    {
      productId: 102,
      quantity: 10,
      allocatedQuantity: 10,
      weightKgs: 0.18,
      product: {
        productId: 102,
        title: "Insulated alpine gloves",
        mainImageUrl: "/products/alpine-gloves.svg",
      },
      productVariantId: 203,
      variant: {
        productVariantId: 203,
        sizeLabel: "Large / Black",
        color: "#172033",
        colorLabel: "Black",
        sku: "ARC-IG-032-L-BLK",
        price: 68,
        currency: "USD",
      },
    },
  ],
  packagesUsed: [
    {
      packageId: 34,
      quantityUsed: 1,
      totalUnits: 10,
      totalCost: 9.25,
      totalWeightKgs: 6.3,
      packageInfo: {
        packageId: 34,
        packageName: "Insulated shipping carton",
        packageType: "Fragile",
        pricePerUnit: 9.25,
        length: 60,
        breadth: 40,
        height: 35,
        maxWeight: 10,
      },
      productDetails: [
        { productId: 101, productVariantId: 202, quantity: 8 },
        { productId: 102, productVariantId: 203, quantity: 2 },
      ],
    },
    {
      packageId: 35,
      quantityUsed: 1,
      totalUnits: 8,
      totalCost: 6.5,
      totalWeightKgs: 4.9,
      packageInfo: {
        packageId: 35,
        packageName: "Reinforced apparel carton",
        packageType: "Double-wall carton",
        pricePerUnit: 6.5,
        length: 50,
        breadth: 40,
        height: 32,
        maxWeight: 8,
      },
      productDetails: [
        { productId: 101, productVariantId: 202, quantity: 6 },
        { productId: 102, productVariantId: 203, quantity: 2 },
      ],
    },
    {
      packageId: 36,
      quantityUsed: 1,
      totalUnits: 6,
      totalCost: 2.75,
      totalWeightKgs: 3.6,
      packageInfo: {
        packageId: 36,
        packageName: "Thermal accessory mailer",
        packageType: "Padded mailer",
        pricePerUnit: 2.75,
        length: 38,
        breadth: 28,
        height: 8,
        maxWeight: 5,
      },
      productDetails: [
        { productId: 102, productVariantId: 203, quantity: 6 },
      ],
    },
  ],
  availableCouriers: [
    {
      courierCompanyId: 1,
      courierName: "FedEx Freight Priority",
      courierType: "Freight",
      providerImage: "/carriers/fedex.svg",
      rate: 260,
      estimatedDeliveryDays: "2–3",
      edd: "2026-11-14T12:00:00",
    },
    {
      courierCompanyId: 2,
      courierName: "UPS Ground Freight",
      courierType: "Ground",
      providerImage: "/carriers/ups.svg",
      rate: 284.5,
      estimatedDeliveryDays: "3–4",
      edd: "2026-11-15T12:00:00",
    },
    {
      courierCompanyId: 3,
      courierName: "DHL Express Freight",
      courierType: "Express",
      providerImage: "/carriers/dhl.svg",
      rate: 312,
      estimatedDeliveryDays: "1–2",
      edd: "2026-11-13T12:00:00",
    },
  ],
};

export const sampleShipmentPlans = [
  sampleShipmentPlan,
  {
    ...sampleShipmentPlan,
    shipmentId: 702,
    pickupLocationId: 702,
    pickupLocation: {
      pickupLocationId: 702,
      addressNickName: "Cupertino Fulfillment Hub",
      address: {
        streetAddress: shippingTestAddresses[2].streetAddress,
        city: shippingTestAddresses[2].city,
        state: shippingTestAddresses[2].state,
        postalCode: shippingTestAddresses[2].postalCode,
        country: "US",
      },
    },
    totalWeightKgs: 8.6,
    totalQuantity: 12,
    packagingCost: 12.25,
    products: sampleShipmentPlan.products.map((item, index) => ({
      ...item,
      allocatedQuantity: index === 0 ? 8 : 4,
    })),
    packagesUsed: [
      {
        packageInfo: {
          ...sampleShipmentPlan.packagesUsed[0].packageInfo,
          packageId: 41,
          packageName: "Regional dispatch carton",
          packageType: "Double-wall carton",
          pricePerUnit: 12.25,
        },
        quantityUsed: 1,
        totalCost: 12.25,
        totalWeightKgs: 8.6,
        productDetails: [
          { productId: 101, productVariantId: 202, quantity: 8 },
          { productId: 102, productVariantId: 203, quantity: 4 },
        ],
      },
    ],
    availableCouriers: [
      {
        courierCompanyId: 4,
        courierName: "DHL Express",
        courierType: "Cross-border",
        providerImage: "/carriers/dhl.svg",
        rate: 112,
        estimatedDeliveryDays: "2–3",
        edd: "2026-11-16T12:00:00",
      },
      {
        courierCompanyId: 5,
        courierName: "UPS Standard",
        courierType: "International",
        providerImage: "/carriers/ups.svg",
        rate: 96.75,
        estimatedDeliveryDays: "3–5",
        edd: "2026-11-17T12:00:00",
      },
    ],
  },
];

export const sampleFulfillmentCarrierConfiguration = shippingPreviewCarrierConfiguration;

export const fulfillmentShipmentCardProps: FulfillmentShipmentCardProps<FulfillmentCourier> = {
  shipments: sampleShipmentPlans,
  currency: "USD",
  testId: "fulfillment-shipment-card-example",
  onGetCarriers: async (shipment) => {
    logToShowcaseConsole(`[FulfillmentShipmentCard] getCarriers: pickupLocation=${String(shipment.pickupLocation?.pickupLocationId ?? "unknown")}`);
    return shipment.availableCouriers;
  },
  onSelectCourier: (courier, shipmentIndex) =>
    logToShowcaseConsole(`[FulfillmentShipmentCard] selectCourier: shipment=${shipmentIndex} courier=${courier.courierName}`),
};
