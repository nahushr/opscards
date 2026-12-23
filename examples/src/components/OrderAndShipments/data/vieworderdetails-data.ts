import type {
  FulfillmentCourier,
  FulfillmentShipment,
  ViewOrderData,
  ViewOrderDetailsProps,
  ViewOrderLabels,
} from "@simplishelf/opscards";
import type { ProductVariantGridInfo } from "@simplishelf/opscards";
import { sampleFulfillmentShipmentLabels } from "../shipmentLabels";
import { mockInsuranceService, validateMockPromoSync } from "../../../mockservices";
import {
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../FulfillmentCenters/data/pickuplocationgrid-data";

const roundCurrency = (amount: number): number => Math.round((amount + Number.EPSILON) * 100) / 100;

const orderLines = pickupLocationInventoryProductRows
  .filter((product) => !Boolean(product.isDeleted))
  .slice(0, 22)
  .map((product) => {
    const variants = (product.variants as ProductVariantGridInfo[] | undefined) ?? [];
    const primaryVariant = variants[0];
    const productDetails = product.productDetails as {
      images?: readonly { url?: string; label?: string; alt?: string }[];
    } | undefined;
    const images = productDetails?.images?.flatMap((image) =>
      image.url ? [{ url: image.url, label: image.label ?? String(product.title), alt: image.alt ?? String(product.title) }] : [],
    ) ?? [];
    const quantity = Math.max(1, Number(product.minOrderQuantity ?? 1));
    const unitPrice = Number(primaryVariant?.price ?? product.price ?? 0);
    const currentPrice = Number(primaryVariant?.finalPrice ?? unitPrice);
    const variant = [primaryVariant?.sizeLabel, primaryVariant?.colorLabel ?? primaryVariant?.color]
      .filter(Boolean)
      .join(" · ");

    const orderedVariant = primaryVariant
      ? {
          ...primaryVariant,
          quantity,
          price: unitPrice,
          finalPrice: currentPrice,
          discount: unitPrice > currentPrice ? roundCurrency(unitPrice - currentPrice) : 0,
          isDiscountPercent: false,
        }
      : undefined;

    return {
      ...product,
      productId: Number(product.productId),
      sku: String(primaryVariant?.sku ?? product.sku ?? `ORDER-${product.productId}`),
      title: String(product.title ?? "Order product"),
      brand: String(product.brand ?? ""),
      variant,
      quantity,
      unitPrice,
      lineTotal: roundCurrency(unitPrice * quantity),
      image: images[0]?.url,
      images,
      category: String(product.category ?? ""),
      variants: orderedVariant ? [orderedVariant] : [],
      discountAmount: roundCurrency(Math.max(0, unitPrice - currentPrice) * quantity),
    };
  });

const productsSubtotal = roundCurrency(orderLines.reduce((sum, line) => sum + line.lineTotal, 0));
const computedDiscount = roundCurrency(orderLines.reduce((sum, line) => sum + line.discountAmount, 0));
const totalDiscount = computedDiscount > 0 ? computedDiscount : roundCurrency(productsSubtotal * 0.08);
const appliedPromo = validateMockPromoSync("FLASH002", {
  orderSubtotal: Math.max(0, productsSubtotal - totalDiscount),
  currency: "USD",
}).promo ?? null;
const promoDiscount = appliedPromo?.discountAmount ?? 0;
const packagingFee = 12.5;
const totalShipping = 24.95;
const insuranceFee = 14.5;
const salesTax = roundCurrency(Math.max(0, productsSubtotal - totalDiscount - promoDiscount) * 0.0825);
const grandTotal = roundCurrency(Math.max(0, productsSubtotal - totalDiscount - promoDiscount) + packagingFee + totalShipping + insuranceFee + salesTax);

const orderShipmentProducts: FulfillmentShipment["products"] = orderLines.map((line) => {
  const productId = Number(line.productId ?? 0);
  const variant = line.variants[0];
  const productVariantId = Number(variant?.productVariantId ?? productId);
  return {
    product: { productId, title: line.title, mainImageUrl: line.image },
    productVariantId,
    variant: {
      productVariantId,
      sizeLabel: variant?.sizeLabel,
      color: variant?.color,
      colorLabel: variant?.colorLabel,
      sku: line.sku,
      price: line.unitPrice,
      currency: "USD",
      images: line.image ? { main: line.image } : undefined,
    },
    allocatedQuantity: line.quantity,
  };
});

const orderShipmentGroups = [orderShipmentProducts.slice(0, 8), orderShipmentProducts.slice(8, 15), orderShipmentProducts.slice(15)];
const orderShipmentPackageCosts = [6.5, 3.25, 2.75];
const orderShipmentWeights = orderShipmentGroups.map((products) => roundCurrency(
  products.reduce((sum, product) => {
    const line = orderLines.find((candidate) => candidate.productId === product.product.productId);
    const variantWeight = line?.variants[0]?.weightKgs ?? 0.5;
    return sum + variantWeight * product.allocatedQuantity;
  }, 0) + 0.3,
));
const orderShipmentPackages: FulfillmentShipment["packagesUsed"] = orderShipmentGroups.map((products, index) => ({
  packageInfo: {
    packageId: index + 1,
    packageName: ["Reinforced apparel carton", "Insulated shipping carton", "Double-wall carton"][index],
    packageType: ["Double-wall carton", "Insulated carton", "Corrugated carton"][index],
    pricePerUnit: orderShipmentPackageCosts[index],
    length: [50, 72, 48][index],
    breadth: [40, 48, 38][index],
    height: [32, 40, 36][index],
    maxWeight: 25,
    packingWeightLimit: 25,
  },
  quantityUsed: 1,
  totalCost: orderShipmentPackageCosts[index],
  totalWeightKgs: orderShipmentWeights[index],
  productDetails: products.map((product) => ({
    productId: product.product.productId,
    productVariantId: product.productVariantId,
    quantity: product.allocatedQuantity,
  })),
}));
const orderShipmentCourier: FulfillmentCourier = {
  courierCompanyId: 1,
  courierName: "UPS",
  courierType: "Ground",
  rate: totalShipping,
  estimatedDeliveryDays: "2 days",
  edd: "2026-11-25",
};

export const sampleOrderDetailsData: ViewOrderData = {
  storefrontOrderId: 90214,
  clientId: 12,
  clientName: "Apex Retail US",
  webTemplateId: 1,
  webTemplateName: "US Online Storefront",
  orderStatus: "PAID",
  currency: "USD",
  productsSubtotal,
  totalDiscount,
  appliedPromo,
  packagingFee,
  totalShipping,
  insuranceFee,
  salesTax,
  grandTotal,
  customerFirstName: "Samantha",
  customerLastName: "Reed",
  customerName: "Samantha Reed",
  customerEmail: "samantha.reed@example.com",
  customerPhone: "+1 (555) 234-8910",
  shippingAddress: {
    nameOnAddress: "Samantha Reed",
    streetAddress: "742 Evergreen Terrace, Apt 4B",
    city: "Seattle",
    state: "WA",
    postalCode: "98101",
    country: "United States",
  },
  lines: orderLines,
  shipments: Array.from({ length: 10 }, (_, idx) => {
    const shipmentId = 902141 + idx;
    const perShipmentProducts = orderShipmentProducts.slice(
      (idx * 2) % orderShipmentProducts.length,
      ((idx * 2) % orderShipmentProducts.length) + 2,
    );
    const productsForShipment = perShipmentProducts.length > 0 ? perShipmentProducts : orderShipmentProducts.slice(0, 2);
    const totalQty = productsForShipment.reduce((sum, product) => sum + product.allocatedQuantity, 0);
    return {
      shipmentId,
      providerParcelId: `fig_parcel_ord_90214_${idx + 1}`,
      pickupLocation: {
        pickupLocationId: 7 + (idx % 4),
        addressNickName: idx % 2 === 0 ? "Seattle Regional Depot" : "Newark East Coast DC",
        address: {
          streetAddress: idx % 2 === 0 ? "6000 4th Avenue South" : "880 Portside Blvd",
          city: idx % 2 === 0 ? "Seattle" : "Newark",
          state: idx % 2 === 0 ? "WA" : "NJ",
          postalCode: idx % 2 === 0 ? "98108" : "07114",
          country: "United States",
          nameOnAddress: idx % 2 === 0 ? "Seattle Regional Depot" : "Newark East Coast DC",
          emailOnAddress: "receiving.seattle@example.com",
          phoneOnAddress: "+1 (206) 555-0137",
        },
      },
      totalWeightKgs: roundCurrency(Math.max(1.2, totalQty * 0.65)),
      totalQuantity: totalQty,
      products: productsForShipment,
      packagesUsed: orderShipmentPackages.slice(0, 1),
      packagingCost: roundCurrency(packagingFee / 10),
      availableCouriers: [orderShipmentCourier],
      selectedCourier: orderShipmentCourier,
      trackingNumber: `UPS-9021488${10 + idx}-US`,
      trackingUrl: "https://www.ups.com/track",
      status: idx < 4 ? "Delivered" : idx < 8 ? "Dispatched" : "In Transit",
      estimatedDeliveryDate: `Nov ${20 + (idx % 8)}, 2026`,
    };
  }),
  paymentMethod: {
    paymentId: 9021401,
    paymentType: "PAYMENT",
    paymentStatus: "CAPTURED",
    paymentGateway: "STRIPE",
    currency: "USD",
    orderAmount: grandTotal,
    amountPaid: grandTotal,
    settlementStatus: "SETTLED",
    settlementId: "STL-9021401",
    settledAt: "2026-11-18T11:05:00.000Z",
    paymentMethod: "CARD",
    cardNetwork: "Visa",
    cardLast4: "4242",
    cardType: "Credit",
    brand: "Visa",
    last4: "4242",
    cardholderName: "Samantha Reed",
    status: "Captured & Settled",
    transactionId: "TXN-884920194",
    stripePaymentIntentId: "pi_3Qx884920194",
    paymentDate: "2026-11-18T10:14:00.000Z",
  },
  notes: "Leave package with doorman if resident is unavailable.",
  createdBy: { name: "Storefront Checkout", email: "checkout@simplishelf.com" },
  createdAt: "2026-11-18T10:14:00.000Z",
  modifiedBy: { name: "System Automation", email: "fulfillment-bot@simplishelf.com" },
  modifiedAt: "2026-11-18T11:05:00.000Z",
};

export const viewOrderDetailsProps: ViewOrderDetailsProps = {
  data: sampleOrderDetailsData,
  shipmentLabels: sampleFulfillmentShipmentLabels,
  insuranceService: mockInsuranceService,
  productGrid: {
    ...pickupLocationInventoryProductGridOptions,
    variantDetails: {
      ...pickupLocationInventoryProductGridOptions.variantDetails,
      quantityVisible: true,
      quantityEditable: false,
    },
  },
  icons: {
    details: "receipt",
    customer: "person",
    items: "inventory",
    shipments: "shipping",
    financials: "payment",
    financialLineIcons: {
      productsSubtotal: "items",
      totalDiscount: "sell",
      packagingFee: "package",
      shipping: "shipping",
      salesTax: "financials",
    },
    financialTotalIcon: "financials",
    audit: "history",
  },
  testId: "view-order-details-example",
};

export const sampleOrderDetailsLabels: ViewOrderLabels = {
  title: "Customer order details",
  subtitle: "Storefront checkout reference, sales channel, and order timeline",
  customerTitle: "Customer & delivery destination",
  customerSubtitle: "Customer contact profile and shipping delivery address",
  itemsTitle: "Ordered products & items",
  itemsSubtitle: "Customer line items, ordered quantities, unit rates, and totals",
  shipmentsTitle: "Shipment fulfillment",
  shipmentsSubtitle: "Fulfillment center source, carton packaging, and carrier dispatch",
  financialsTitle: "Financial summary",
  financialsSubtitle: "Items subtotal, discounts, packaging, freight charges, and sales tax",
  costBreakdownHeading: "Cost breakdown",
  productCountSingular: "product",
  productCountPlural: "products",
  savingsPrefix: "You saved ",
  financialBreakdown: {
    productsSubtotal: "Products subtotal",
    totalDiscount: "Discount",
    packagingFee: "Packaging",
    shipping: "Shipping",
    salesTax: "Sales tax (8.25%)",
    grandTotal: "Grand total",
  },
  paymentTitle: "Payment method",
  audit: { title: "Record activity", createdBy: "Created by", modifiedBy: "Modified by", emptyValue: "—", locale: "en-US", timeZone: "UTC" },
  orderId: "Order ID",
  client: "Client",
  storefront: "Storefront",
  status: "Status",
  currency: "Currency",
  placedAt: "Placed at",
  empty: "—",
};
