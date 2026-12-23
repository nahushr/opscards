import { toast, type CheckoutCartItem, type CheckoutShippingMethod, type FulfillmentShipment, type StorefrontCheckoutPageProps } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { mockInsuranceService } from "../../../mockservices/mockInsuranceService";
import { applyMockPromoCode, SAMPLE_SUGGESTED_PROMO_CODES } from "../../../mockservices/mockPromoService";
import { fetchShipmentRates } from "../../../integrations/shippoShipmentService";
import { googlePayService } from "../../../integrations/googlePayService";
import { paypalService } from "../../../integrations/paypalService";
import { shippingTestAddresses } from "../../OrderAndShipments/shippingTestAddresses";
import { shippingPreviewCarrierConfiguration } from "../../OrderAndShipments/shippingPreviewConfig";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "./storefrontsavedpaymentmethodcard-data";

export const sampleCheckoutCartItems: readonly CheckoutCartItem[] = [
  {
    id: 1,
    title: "Merino Wool Thermal Base Layer",
    brand: "Smartwool",
    variant: "Large · Heather Grey",
    quantity: 2,
    price: 65.0,
    originalPrice: 85.0,
    imageUrl: "/products/quilted-jacket.jpg",
  },
  {
    id: 2,
    title: "Summit Series Hardshell Technical Jacket",
    brand: "The North Face",
    variant: "Medium · Black",
    quantity: 1,
    price: 175.0,
    originalPrice: 220.0,
    imageUrl: "/products/field-jacket.svg",
  },
];

export const sampleCheckoutShippingMethods: readonly CheckoutShippingMethod[] = [
  {
    id: "standard",
    name: "Standard Ground Delivery",
    carrier: "FedEx Ground / USPS",
    estimate: "3–5 business days",
    price: 12.0,
    isDefault: true,
  },
  {
    id: "express",
    name: "Express 2-Day Air",
    carrier: "UPS 2nd Day Air",
    estimate: "2 business days",
    price: 24.0,
  },
  {
    id: "overnight",
    name: "Priority Overnight",
    carrier: "FedEx Priority Overnight",
    estimate: "Next business morning",
    price: 45.0,
  },
];

export const sampleCheckoutShipments: readonly FulfillmentShipment[] = Array.from({ length: 5 }, (_, index) => {
  const item = sampleCheckoutCartItems[index % sampleCheckoutCartItems.length];
  const originAddr = shippingTestAddresses[index % shippingTestAddresses.length];
  const productId = Number(item.id);
  const productVariantId = productId * 100 + index;
  const weightKgs = Number((1.8 + index * 0.4).toFixed(1));
  const shippingRate = 12.0 + index * 1.5;
  return {
    shipmentId: 801 + index,
    pickupLocationId: 10 + index,
    pickupLocation: {
      pickupLocationId: 10 + index,
      addressNickName: `${originAddr.city} Fulfillment Hub #0${index + 1}`,
      address: {
        streetAddress: originAddr.streetAddress,
        city: originAddr.city,
        state: originAddr.state,
        postalCode: originAddr.postalCode,
        country: "US",
        nameOnAddress: "SimpliShelf Fulfillment",
        phoneOnAddress: "+1 (512) 555-0184",
        emailOnAddress: "dispatch@simplishelf.com",
      },
    },
    totalWeightKgs: weightKgs,
    totalQuantity: item.quantity,
    expectedDeliveryDate: "2026-12-22T12:00:00",
    packagingCost: 3.5,
    shippingCost: shippingRate,
    totalCost: 3.5 + shippingRate,
    products: [
      {
        productId,
        quantity: item.quantity,
        allocatedQuantity: item.quantity,
        weightKgs: Number((weightKgs / item.quantity).toFixed(2)),
        product: {
          productId,
          title: item.title,
          mainImageUrl: item.imageUrl,
        },
        productVariantId,
        variant: {
          productVariantId,
          sizeLabel: item.variant,
          color: index % 2 === 0 ? "#475569" : "#0f172a",
          colorLabel: index % 2 === 0 ? "Heather Grey" : "Black",
          sku: `SKU-${productId}-${productVariantId}`,
          price: item.price,
          currency: "USD",
        },
      },
    ],
    packagesUsed: [
      {
        packageId: 901 + index,
        quantityUsed: 1,
        totalUnits: item.quantity,
        totalCost: 3.5,
        totalWeightKgs: weightKgs,
        packageInfo: {
          packageId: 901 + index,
          packageName: index % 2 === 0 ? "Standard Shipping Carton" : "Reinforced Garment Box",
          packageType: "Box",
          pricePerUnit: 3.5,
          length: 45,
          breadth: 30,
          height: 20,
          maxWeight: 5,
        },
        productDetails: [
          {
            productId,
            productVariantId,
            quantity: item.quantity,
          },
        ],
      },
    ],
    availableCouriers: [
      {
        courierCompanyId: 100 + index,
        courierName: "FedEx Ground",
        courierType: "Ground",
        rate: shippingRate,
        estimatedDeliveryDays: "3-5",
      },
    ],
  };
});

export const storefrontCheckoutPageProps: StorefrontCheckoutPageProps = {
  items: sampleCheckoutCartItems,
  shippingMethods: sampleCheckoutShippingMethods,
  shipments: sampleCheckoutShipments,
  onGetCarriers: async (shipment, configuration) => {
    const dest = shippingTestAddresses[1];
    return fetchShipmentRates(
      {
        shipmentId: shipment.shipmentId,
        pickupLocation: {
          pickupLocationId: shipment.pickupLocation?.pickupLocationId ?? 1,
          addressNickName: shipment.pickupLocation?.addressNickName ?? "Fulfillment Center",
          address: shipment.pickupLocation?.address ?? shippingTestAddresses[0],
        },
        destination: dest,
        products: [],
        packages: shipment.packagesUsed.map((pkg, idx) => ({
          boxId: `box-${idx + 1}`,
          packageOption: {
            packageInfo: pkg.packageInfo,
            tareWeightKgs: 0.2,
          },
          quantityUsed: pkg.quantityUsed,
          totalWeightKgs: pkg.totalWeightKgs ?? shipment.totalWeightKgs,
        })),
      },
      configuration ?? shippingPreviewCarrierConfiguration,
    );
  },
  autoFetchCarriers: true,
  insuranceService: mockInsuranceService,
  onApplyPromo: applyMockPromoCode,
  suggestedPromoCodes: SAMPLE_SUGGESTED_PROMO_CODES,
  expressCheckout: {
    showGooglePay: true,
    showPaypal: true,
    showRazorpay: false,
    googlePay: googlePayService.getConfiguration(),
    paypal: paypalService.getConfiguration(),
    savedPaymentMethods: sampleSavedCards.slice(0, 5),
    savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
    testId: "storefront-checkout-express-checkout",
    onSelectSavedPaymentMethod: (method) => {
      logToShowcaseConsole(`[StorefrontCheckoutPage] selectSavedCard: *${method.last4}`);
    },
  },
  onExpressPayment: async (provider, payment) => {
    if (provider === "googlepay") {
      const result = await googlePayService.processPayment(payment);
      logToShowcaseConsole(result, `[StorefrontCheckoutPage] googlepay test payment`);
      toast.success(`Google Pay payment completed · $${result.amount.toFixed(2)}`);
      return result;
    }
    const capture = payment.paypalCapture;
    if (capture) {
      logToShowcaseConsole(capture, `[StorefrontCheckoutPage] paypal sandbox capture`);
      toast.success(`PayPal payment captured · $${payment.amount.toFixed(2)}`);
      return capture;
    }
    const result = await paypalService.processPayment(payment);
    logToShowcaseConsole(result, `[StorefrontCheckoutPage] paypal test payment`);
    toast.success(`PayPal payment completed · $${result.amount.toFixed(2)}`);
    return result;
  },
  testId: "storefront-checkout-page-example",
  onPlaceOrder: (order) => {
    logToShowcaseConsole(order, "[StorefrontCheckoutPage] placeOrder");
    toast.success(`Order placed successfully · Total: $${order.grandTotal.toFixed(2)}`);
  },
  onBackToCart: () => toast.info("Returning to cart view"),
};
