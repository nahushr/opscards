import type { OrderLineItemCardData } from "@simplishelf/opscards";

export const sampleOrderLineItem: OrderLineItemCardData = {
  id: "LINE-4401",
  title: "Thermal Shell Heavyweight Parka",
  sku: "ARC-TS-089-BLK",
  quantity: 24,
  price: 245.0,
  total: 5880.0,
  currency: "USD",
  unit: "pcs",
  status: "packed",
  trackingNumber: "FEDEX-8891029312",
  image: { src: "/products/quilted-jacket.jpg", alt: "Thermal shell parka" },
  notes: "Direct ship to Chicago Fulfillment Hub #4",
};

export const sampleOrderLines = [
  { id: "subtotal", label: "Items Subtotal", value: "$4,280.00", detail: "32 items across 2 SKUs" },
  { id: "discount", label: "Volume Discount (8%)", value: "-$342.40", isDiscount: true },
  { id: "packaging", label: "Pallet Packaging & Handling", value: "$85.00" },
  { id: "shipping", label: "Freight Line-Haul (Zone 4)", value: "$260.00" },
  { id: "tax", label: "Estimated Taxes (HST 13%)", value: "$556.74" },
];

export const sampleStorefrontCartItem = {
  productId: 101,
  quantity: 2,
  product: {
    productId: 101,
    title: "AeroVent Minimalist Trench",
    price: 189.0,
    currency: "USD",
    mainImageUrl: "/products/quilted-jacket.jpg",
    sizeLabel: "Medium",
  },
};

