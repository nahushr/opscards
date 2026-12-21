import { type FulfillmentCourier, type FulfillmentShipmentCardProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { shippingPreviewCarrierConfiguration } from "../shippingPreviewConfig";
import { shippingTestAddresses } from "../shippingTestAddresses";

export { sampleFulfillmentShipmentLabels };

const packageProductGallerySources = [
  "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1520004434532-668416a08753?auto=format&fit=crop&w=400&q=80",
];

const productGalleryImages = (primaryImage: string): string[] => [primaryImage, ...packageProductGallerySources];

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
        images: productGalleryImages("/products/quilted-jacket.jpg"),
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
        images: productGalleryImages("/products/alpine-gloves.svg"),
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
      totalUnits: 5,
      totalCost: 4.75,
      totalWeightKgs: 2.66,
      packageInfo: {
        packageId: 34,
        packageName: "Insulated shipping carton",
        packageType: "Fragile",
        pricePerUnit: 4.75,
        length: 60,
        breadth: 40,
        height: 35,
        maxWeight: 10,
      },
      productDetails: [
        { productId: 101, productVariantId: 202, quantity: 4 },
        { productId: 102, productVariantId: 203, quantity: 1 },
      ],
    },
    {
      packageId: 35,
      quantityUsed: 1,
      totalUnits: 5,
      totalCost: 4.75,
      totalWeightKgs: 2.66,
      packageInfo: {
        packageId: 35,
        packageName: "Reinforced apparel carton",
        packageType: "Double-wall carton",
        pricePerUnit: 4.75,
        length: 50,
        breadth: 40,
        height: 32,
        maxWeight: 8,
      },
      productDetails: [
        { productId: 101, productVariantId: 202, quantity: 4 },
        { productId: 102, productVariantId: 203, quantity: 1 },
      ],
    },
    {
      packageId: 36,
      quantityUsed: 1,
      totalUnits: 8,
      totalCost: 6.5,
      totalWeightKgs: 2.76,
      packageInfo: {
        packageId: 36,
        packageName: "Thermal accessory carton",
        packageType: "Recyclable carton",
        pricePerUnit: 6.5,
        length: 48,
        breadth: 36,
        height: 28,
        maxWeight: 9,
      },
      productDetails: [
        { productId: 101, productVariantId: 202, quantity: 3 },
        { productId: 102, productVariantId: 203, quantity: 5 },
      ],
    },
    {
      packageId: 37,
      quantityUsed: 1,
      totalUnits: 3,
      totalCost: 1.25,
      totalWeightKgs: 0.98,
      packageInfo: {
        packageId: 37,
        packageName: "Insulated accessory mailer",
        packageType: "Padded mailer",
        pricePerUnit: 1.25,
        length: 36,
        breadth: 26,
        height: 10,
        maxWeight: 4,
      },
      productDetails: [
        { productId: 101, productVariantId: 202, quantity: 1 },
        { productId: 102, productVariantId: 203, quantity: 2 },
      ],
    },
    {
      packageId: 38,
      quantityUsed: 1,
      totalUnits: 3,
      totalCost: 1.25,
      totalWeightKgs: 1.42,
      packageInfo: {
        packageId: 38,
        packageName: "Compact apparel carton",
        packageType: "Double-wall carton",
        pricePerUnit: 1.25,
        length: 34,
        breadth: 28,
        height: 18,
        maxWeight: 5,
      },
      productDetails: [
        { productId: 101, productVariantId: 202, quantity: 2 },
        { productId: 102, productVariantId: 203, quantity: 1 },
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
