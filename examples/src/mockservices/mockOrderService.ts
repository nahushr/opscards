import serverOrdersData from "../data/serverOrders500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";
import { fetchProducts } from "./mockProductService";

const PICKUP_HUBS = [
  {
    pickupLocationId: 401,
    addressNickName: "Austin Central Fulfillment Hub",
    address: {
      nameOnAddress: "Austin Dispatch",
      streetAddress: "1450 Logistics Pkwy",
      city: "Austin",
      state: "TX",
      postalCode: "78744",
      country: "United States",
    },
  },
  {
    pickupLocationId: 402,
    addressNickName: "Newark East Coast DC",
    address: {
      nameOnAddress: "Newark Operations",
      streetAddress: "880 Portside Blvd",
      city: "Newark",
      state: "NJ",
      postalCode: "07114",
      country: "United States",
    },
  },
  {
    pickupLocationId: 403,
    addressNickName: "Reno West Hub",
    address: {
      nameOnAddress: "Reno Dispatch",
      streetAddress: "320 Sierra Industrial Way",
      city: "Reno",
      state: "NV",
      postalCode: "89502",
      country: "United States",
    },
  },
];

const COURIER_PRESETS = [
  { courierCompanyId: 901, courierName: "UPS Ground Priority", etd: "2-3 business days", estimatedDeliveryDays: "3", rating: 4.8, isSurface: true },
  { courierCompanyId: 902, courierName: "FedEx 2Day Air", etd: "2 business days", estimatedDeliveryDays: "2", rating: 4.9, isSurface: false },
  { courierCompanyId: 903, courierName: "DHL Express Commerce", etd: "1-2 business days", estimatedDeliveryDays: "2", rating: 4.7, isSurface: false },
];

const CATALOG_PRODUCTS = fetchProducts({ start: 0, end: 50 });

const SAMPLE_PACKAGES = [
  { packageId: 501, packageName: "Standard Kraft Mailer M", packageType: "Box", pricePerUnit: 2.25, length: 30, breadth: 22, height: 12, maxWeight: 10 },
  { packageId: 502, packageName: "Reinforced Corrugated L", packageType: "Box", pricePerUnit: 3.5, length: 42, breadth: 32, height: 20, maxWeight: 20 },
];

function hydrateOrderRow(raw: Record<string, any>, index: number): Record<string, any> {
  const resources = (raw.purchaseOrderResources && typeof raw.purchaseOrderResources === "object")
    ? raw.purchaseOrderResources
    : {};
  const orderId = Number(raw.storefrontOrderId ?? raw.id ?? 10000 + index);
  const orderNumber = String(raw.orderNumber ?? `ORD-${orderId}`);
  const currency = String(raw.currency ?? "USD");
  const grandTotal = Number(raw.grandTotal ?? resources.grandTotal ?? 120);

  const productCount = Math.max(1, Number(resources.productCount ?? 2));
  const shipmentCount = Math.max(0, Number(resources.shipmentCount ?? 1));
  const paymentCount = Math.max(0, Number(resources.paymentCount ?? 1));
  const attachmentCount = Math.max(0, Number(resources.attachmentCount ?? 1));

  // Deterministic financial breakdown summing cleanly to grandTotal
  const gstPercentage = 8;
  const insuranceFee = index % 3 === 0 ? Number((7.25 + (index % 4) * 2.5).toFixed(2)) : 0;
  const subtotal = Number(((grandTotal - insuranceFee) / (1 + gstPercentage / 100)).toFixed(2));
  const gstAmount = Number((grandTotal - insuranceFee - subtotal).toFixed(2));
  const totalShipping = Number(Math.min(subtotal * 0.15, Math.max(4.99, shipmentCount * 9.5)).toFixed(2));
  const packagingFee = Number(Math.min(subtotal * 0.08, Math.max(1.5, shipmentCount * 3.25)).toFixed(2));
  const serviceFee = Number((subtotal * 0.025).toFixed(2));
  const totalDiscount = index % 2 === 0 ? Number((subtotal * 0.08).toFixed(2)) : 0;
  const productsSubtotal = Number(
    Math.max(0, subtotal + totalDiscount - totalShipping - packagingFee - serviceFee).toFixed(2),
  );
  const isPaid = String(raw.paymentStatus ?? raw.orderStatus ?? "").toLowerCase().includes("paid") ||
    String(raw.paymentStatus ?? "").toLowerCase() === "captured";
  const pendingAmount = isPaid ? 0 : grandTotal;

  const orderSummary = raw.orderSummary ?? {
    currency,
    productsSubtotal,
    totalDiscount,
    packagingFee,
    totalShipping,
    insuranceFee,
    serviceFee,
    subtotal,
    gstPercentage,
    gstAmount,
    grandTotal,
    pendingAmount,
  };

  const shipments = Array.isArray(raw.shipments) && raw.shipments.length > 0
    ? raw.shipments
    : Array.from({ length: shipmentCount }, (_, sIdx) => {
        const hub = PICKUP_HUBS[(index + sIdx) % PICKUP_HUBS.length];
        const courier = COURIER_PRESETS[(index + sIdx) % COURIER_PRESETS.length];
        const pkg = SAMPLE_PACKAGES[(index + sIdx) % SAMPLE_PACKAGES.length];
        const prodCountForShipment = Math.max(1, Math.ceil(productCount / Math.max(1, shipmentCount)));
        const lines = Array.from({ length: prodCountForShipment }, (__, pIdx) => {
          const catalogProd = CATALOG_PRODUCTS[(index + sIdx + pIdx) % CATALOG_PRODUCTS.length];
          const firstVariant = catalogProd?.variants?.[0];
          const variantId = Number(firstVariant?.productVariantId ?? catalogProd.productId * 10 + 1);
          const qty = 1 + ((index + sIdx + pIdx) % 3);
          const mainImageUrl = catalogProd.mainImageUrl ?? catalogProd.mainImage ?? firstVariant?.images?.main;
          return {
            productId: catalogProd.productId,
            productVariantId: variantId,
            allocatedQuantity: qty,
            product: {
              productId: catalogProd.productId,
              title: catalogProd.title,
              brand: catalogProd.brand,
              upc: catalogProd.upc,
              ...(mainImageUrl ? { mainImageUrl } : {}),
            },
            variant: {
              productVariantId: variantId,
              sizeLabel: firstVariant?.sizeLabel ?? "Standard",
              colorLabel: firstVariant?.colorLabel ?? "Charcoal",
              color: firstVariant?.color,
              packagingLabel: firstVariant?.packagingLabel ?? "Single Unit",
              upc: firstVariant?.upc ?? catalogProd.upc,
              sku: firstVariant?.sku ?? catalogProd.sku,
              price: Number(firstVariant?.price ?? 45),
              currency,
              ...(firstVariant?.images ? { images: firstVariant.images } : {}),
            },
          };
        });
        const totalQuantity = lines.reduce((sum, l) => sum + l.allocatedQuantity, 0);
        const totalWeightKgs = Number((totalQuantity * 0.65).toFixed(2));
        const freightCharge = Number((totalShipping / Math.max(1, shipmentCount)).toFixed(2));
        const pkgCost = Number((packagingFee / Math.max(1, shipmentCount)).toFixed(2));
        const statusBucket = index % 8;
        const shipmentStatus =
          statusBucket === 0 || statusBucket === 1 || statusBucket === 7
            ? "DELIVERED"
            : statusBucket === 2
              ? sIdx === 0
                ? "DELIVERED"
                : "IN_TRANSIT"
              : statusBucket === 3
                ? "IN_TRANSIT"
                : statusBucket === 4
                  ? sIdx === 0
                    ? "IN_TRANSIT"
                    : "PROCESSING"
                  : statusBucket === 5
                    ? "AWAITING_COURIER_PICKUP"
                    : "PROCESSING";
        const hasTracking =
          shipmentStatus === "DELIVERED" ||
          shipmentStatus === "IN_TRANSIT" ||
          shipmentStatus === "AWAITING_COURIER_PICKUP";
        const trackingNumber = hasTracking ? `1Z999ORD${orderId}${sIdx + 1}` : undefined;
        return {
          shipmentId: orderId * 100 + sIdx + 1,
          status: shipmentStatus,
          ...(insuranceFee > 0
            ? { providerParcelId: `fig_parcel_ord_${orderId}_${sIdx + 1}` }
            : {}),
          ...(trackingNumber
            ? {
                trackingNumber,
                trackingUrl: `https://www.ups.com/track?tracknum=${trackingNumber}`,
              }
            : {}),
          pickupLocationId: hub.pickupLocationId,
          pickupLocation: hub,
          totalQuantity,
          totalWeightKgs,
          packagingCost: pkgCost,
          products: lines,
          packagesUsed: [
            {
              packageInfo: pkg,
              quantityUsed: 1,
              totalCost: pkgCost,
              totalWeightKgs,
              products: lines.map((l) => ({
                productId: l.productId,
                productVariantId: l.productVariantId,
                quantity: l.allocatedQuantity,
              })),
            },
          ],
          selectedCourierCompanyId: courier.courierCompanyId,
          selectedCourier: {
            ...courier,
            rate: freightCharge,
            freightCharge,
            edd: "2026-08-05",
          },
          availableCouriers: [
            {
              ...courier,
              rate: freightCharge,
              freightCharge,
              edd: "2026-08-05",
            },
          ],
        };
      });

  const attachments = Array.isArray(raw.attachments) && raw.attachments.length > 0
    ? raw.attachments
    : Array.from({ length: attachmentCount }, (_, aIdx) => ({
        id: `${orderId}-att-${aIdx + 1}`,
        fileName: aIdx === 0 ? `${orderNumber}-invoice.pdf` : `${orderNumber}-packing-slip-${aIdx + 1}.pdf`,
        fileType: "application/pdf",
        fileSize: 128400 + aIdx * 24100,
        uploadedAt: raw.createdAt ?? "2026-08-01T10:15:00.000Z",
        url: `https://assets.example.com/orders/${orderNumber}/doc-${aIdx + 1}.pdf`,
      }));

  const payments = Array.isArray(raw.payments) && raw.payments.length > 0
    ? raw.payments
    : Array.from({ length: paymentCount }, (_, pIdx) => ({
        id: orderId * 10 + pIdx + 1,
        paymentId: orderId * 10 + pIdx + 1,
        transactionId: `txn_${orderId}_${pIdx + 1}`,
        orderNumber,
        customerName: raw.customerName,
        customerEmail: raw.customerEmail,
        amount: Number((grandTotal / Math.max(1, paymentCount)).toFixed(2)),
        currency,
        status: raw.paymentStatus ?? "Captured",
        paymentMethod: pIdx % 2 === 0 ? "Visa •••• 4242" : "Google Pay",
        createdAt: raw.createdAt ?? "2026-08-01T10:15:00.000Z",
      }));

  const allDelivered = shipments.length > 0 && shipments.every((s: any) => s.status === "DELIVERED");
  const firstShipmentProduct = shipments[0]?.products?.[0];
  const returnShipments =
    Array.isArray(raw.returnShipments) && raw.returnShipments.length > 0
      ? raw.returnShipments
      : allDelivered && index % 8 === 1 && firstShipmentProduct
        ? [
            {
              returnShipmentId: `RET-${orderNumber}-01`,
              status: "In Transit to Warehouse",
              trackingNumber: `RET-TRK-${orderId}1`,
              reason: "Size or fit issue",
              refundAt: "original",
              refundMethodLabel: "Visa •••• 4242 (Original Payment)",
              refundAmount: Number(firstShipmentProduct.variant?.price ?? 45),
              items: [
                {
                  productId: firstShipmentProduct.productId,
                  productVariantId: firstShipmentProduct.productVariantId,
                  title: firstShipmentProduct.product?.title ?? "Order item",
                  variantLabel: [firstShipmentProduct.variant?.sizeLabel, firstShipmentProduct.variant?.colorLabel].filter(Boolean).join(" · "),
                  sku: firstShipmentProduct.variant?.sku,
                  quantity: 1,
                  unitPrice: Number(firstShipmentProduct.variant?.price ?? 45),
                },
              ],
            },
          ]
        : allDelivered && index % 8 === 7 && shipments.length > 0
          ? [
              {
                returnShipmentId: `RET-${orderNumber}-ALL`,
                status: "Return Delivered",
                trackingNumber: `RET-TRK-${orderId}9`,
                reason: "Order returned in full",
                refundAt: "original",
                refundMethodLabel: "Visa •••• 4242 (Original Payment)",
                refundAmount: grandTotal,
                items: shipments.flatMap((s: any) =>
                  (Array.isArray(s.products) ? s.products : []).map((p: any) => ({
                    productId: p.productId,
                    productVariantId: p.productVariantId,
                    title: p.product?.title ?? "Order item",
                    variantLabel: [p.variant?.sizeLabel, p.variant?.colorLabel].filter(Boolean).join(" · "),
                    sku: p.variant?.sku,
                    quantity: Number(p.allocatedQuantity ?? 1),
                    unitPrice: Number(p.variant?.price ?? 45),
                  })),
                ),
              },
            ]
          : [];

  return {
    ...raw,
    orderSummary,
    shipments,
    returnShipments,
    attachments,
    payments,
  };
}

/** UI OrderGrid column -> database schema column mapping */
export const ORDER_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  storefrontOrderId: { dbColumn: "storefront_orders.storefront_order_id", recordPaths: ["storefrontOrderId", "id"], type: "number" },
  order: { dbColumn: "storefront_orders.order_number", recordPaths: ["orderNumber", "orderStatus", "customerName", "customerEmail"] },
  orderNumber: { dbColumn: "storefront_orders.order_number", recordPaths: ["orderNumber"] },
  orderStatus: { dbColumn: "storefront_orders.order_status", recordPaths: ["orderStatus"] },
  grandTotal: { dbColumn: "storefront_orders.grand_total", recordPaths: ["grandTotal"], type: "number" },
  shippingAddress: { dbColumn: "addresses.city", recordPaths: ["shippingAddress.city", "shippingAddress.state", "shippingAddress.postalCode"] },
  city: { dbColumn: "addresses.city", recordPaths: ["shippingAddress.city"] },
  state: { dbColumn: "addresses.state", recordPaths: ["shippingAddress.state"] },
  customerName: { dbColumn: "customers.full_name", recordPaths: ["customerName", "customerEmail"] },
  customerEmail: { dbColumn: "customers.email", recordPaths: ["customerEmail"] },
  createdAt: { dbColumn: "storefront_orders.created_at", recordPaths: ["createdAt"], type: "date" },
};

const hydratedOrderRows = (serverOrdersData as Record<string, any>[]).map(hydrateOrderRow);

export const mockOrderService = createMockEntityGridService({
  entityName: "orders",
  gridType: "orders",
  initialRows: hydratedOrderRows,
  columnDbMap: ORDER_COLUMN_TO_DB_MAP,
});

export function fetchOrders(start = 0, end = 5): Record<string, any>[] {
  return hydratedOrderRows.slice(Math.max(0, start), Math.min(hydratedOrderRows.length, end));
}
