import type { StartReturnSubmitPayload, SuperDataGridView } from "@simplishelf/opscards";
import type { GridValidRowModel } from "@mui/x-data-grid";
import serverShipmentRows from "../data/serverShipments400.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";
import {
  cancelShippoShipment,
  createShippoOrderAndLabel,
  createShippoReturnOrder,
} from "../integrations/shippoShipmentService";
import { shippingTestAddresses } from "../components/OrderAndShipments/shippingTestAddresses";

export const SHIPMENT_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  shipmentId: { dbColumn: "shipments.shipment_id", recordPaths: ["shipmentId"], type: "number" },
  shipmentDetails: { dbColumn: "shipments.status", recordPaths: ["status", "shipmentNumber", "sourceNumber", "selectedCourierName", "shippoTrackingNumber"] },
  shipmentOverview: { dbColumn: "shipments.status", recordPaths: ["status", "shipmentNumber", "sourceNumber"] },
  shipmentNumber: { dbColumn: "shipments.shipment_number", recordPaths: ["shipmentNumber"] },
  status: { dbColumn: "shipments.status", recordPaths: ["status"] },
  sourceNumber: { dbColumn: "shipments.source_number", recordPaths: ["sourceNumber", "purchaseOrderNumber", "orderNumber"] },
  selectedCourierName: { dbColumn: "shipments.courier_name", recordPaths: ["selectedCourierName", "shippoCarrier"] },
  selectedCourierService: { dbColumn: "shipments.courier_service", recordPaths: ["selectedCourierService"] },
  shippoTrackingNumber: { dbColumn: "shipments.tracking_number", recordPaths: ["shippoTrackingNumber", "trackingNumber"] },
  expectedDeliveryDate: { dbColumn: "shipments.expected_delivery_at", recordPaths: ["expectedDeliveryDate"], type: "date" },
  totalCost: { dbColumn: "shipments.total_cost", recordPaths: ["totalCost", "shippingCost"], type: "number" },
  insurancePurchased: { dbColumn: "shipments.insurance_purchased", recordPaths: ["insurancePurchased"], type: "boolean" },
  claimOpened: { dbColumn: "shipments.claim_opened", recordPaths: ["claimOpened"], type: "boolean" },
  isReturn: { dbColumn: "shipments.is_return", recordPaths: ["isReturn"], type: "boolean" },
  createdAt: { dbColumn: "shipments.created_at", recordPaths: ["createdAt"], type: "date" },
  createdBy: { dbColumn: "users.email", recordPaths: ["createdByUser.email", "createdByUser.firstName", "createdByUser.lastName"] },
  totalQuantity: { dbColumn: "shipment_items.total_quantity", recordPaths: ["totalQuantity"], type: "number" },
  totalWeightKgs: { dbColumn: "shipments.total_weight_kg", recordPaths: ["totalWeightKgs"], type: "number" },
  insuranceFee: { dbColumn: "shipments.insurance_fee", recordPaths: ["insuranceFee"], type: "number" },
};

const SHIPMENT_PRODUCTS = [
  {
    productId: 101,
    title: "Thermal Shell Heavyweight Parka",
    mainImageUrl: "/products/quilted-jacket.jpg",
    variantId: 202,
    sizeLabel: "XL / Midnight Black",
    sku: "ARC-TS-089-XL-BLK",
    price: 245,
  },
  {
    productId: 102,
    title: "Insulated Alpine Gloves",
    mainImageUrl: "/products/alpine-gloves.svg",
    variantId: 203,
    sizeLabel: "Large / Black",
    sku: "ARC-IG-032-L-BLK",
    price: 68,
  },
  {
    productId: 103,
    title: "Merino Wool Thermal Base Layer",
    mainImageUrl: "/products/field-jacket.svg",
    variantId: 204,
    sizeLabel: "Medium / Heather Grey",
    sku: "ARC-MW-014-M-GRY",
    price: 85,
  },
];

export interface MockShipmentRow extends GridValidRowModel {
  id: string;
  shipmentId: number;
  shipmentNumber: string;
  sourceType: "Purchase Order" | "Order";
  sourceId: number;
  sourceNumber: string;
  status: string;
  isReturn: boolean;
  returnReason?: string;
  parentShipmentId?: number;
  pickupLocation: {
    pickupLocationId: number;
    addressNickName: string;
    address: {
      streetAddress: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
      nameOnAddress: string;
      phoneOnAddress: string;
      emailOnAddress: string;
    };
  };
  deliveryAddress: {
    streetAddress: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    nameOnAddress: string;
    phoneOnAddress: string;
    emailOnAddress: string;
  };
  selectedCourierName: string;
  selectedCourierService: string;
  providerImage?: string;
  selectedCourierRate: number;
  packagingCost: number;
  shippingCost: number;
  totalCost: number;
  totalWeightKgs: number;
  totalQuantity: number;
  shippoTransactionId?: string;
  shippoRateId?: string;
  shippoLabelUrl?: string;
  shippoTrackingNumber: string;
  shippoTrackingUrl?: string;
  shippoCarrier: string;
  shippoTrackingStatus: string;
  shippoRefundId?: string;
  shippoRefundStatus?: string;
  providerParcelId?: string;
  insurancePurchased: boolean;
  insuranceFee: number;
  claimOpened: boolean;
  claimStatus?: string;
  insuranceClaims?: Array<{
    shipmentId: number;
    providerParcelId: string;
    claimType: "damaged" | "lost" | "theft";
    status?: string;
  }>;
  products: Array<{
    productId: number;
    productVariantId: number;
    quantity: number;
    allocatedQuantity: number;
    weightKgs: number;
    product: { productId: number; title: string; mainImageUrl?: string };
    variant: { productVariantId: number; sizeLabel?: string; sku?: string; price: number; currency: string };
  }>;
  packagesUsed: Array<{
    packageId: number;
    quantityUsed: number;
    totalUnits: number;
    totalCost: number;
    totalWeightKgs: number;
    packageInfo: {
      packageId: number;
      packageName: string;
      packageType: string;
      pricePerUnit: number;
      length: number;
      breadth: number;
      height: number;
      maxWeight: number;
    };
    productDetails: Array<{ productId: number; productVariantId: number; quantity: number }>;
  }>;
  createdByUser: { firstName: string; lastName: string; email: string; createdAt: string };
  createdAt: string;
  expectedDeliveryDate?: string;
  deliveredDate?: string;
  actions: string[];
}

const initialShipmentRows: MockShipmentRow[] = serverShipmentRows as unknown as MockShipmentRow[];

const defaultShipmentViews: SuperDataGridView[] = [
  {
    id: "view-shipments-placed-pickup",
    name: "Placed & Awaiting Pickup",
    filterModel: {
      items: [{ field: "status", operator: "contains", value: "Placed" }],
    },
  },
  {
    id: "view-shipments-awaiting-pickup",
    name: "Awaiting Courier Pickup",
    filterModel: {
      items: [{ field: "status", operator: "equals", value: "Awaiting Pickup" }],
    },
  },
  {
    id: "view-shipments-in-transit",
    name: "In Transit",
    filterModel: {
      items: [{ field: "status", operator: "equals", value: "In Transit" }],
    },
  },
  {
    id: "view-shipments-delivered",
    name: "Delivered",
    filterModel: {
      items: [{ field: "status", operator: "equals", value: "Delivered" }],
    },
  },
  {
    id: "view-shipments-returning",
    name: "Returning to Fulfillment Center",
    filterModel: {
      items: [{ field: "isReturn", operator: "is", value: "true" }],
    },
  },
  {
    id: "view-shipments-claims",
    name: "With Insurance Claims",
    filterModel: {
      items: [{ field: "claimOpened", operator: "is", value: "true" }],
    },
  },
];

const baseShipmentService = createMockEntityGridService({
  entityName: "shipments",
  gridType: "shipments",
  initialRows: initialShipmentRows,
  initialViews: defaultShipmentViews,
  columnDbMap: SHIPMENT_COLUMN_TO_DB_MAP,
});

let nextMockShipmentId = 902540;

export const mockShipmentService = {
  ...baseShipmentService,

  async placeShippoOrderForPurchaseOrder(po: Record<string, unknown>): Promise<MockShipmentRow[]> {
    const poNumber = String(po.purchaseOrderNumber ?? `PO-${String(po.purchaseOrderId ?? po.id ?? "1001")}`);
    const poId = Number(po.purchaseOrderId ?? po.id ?? 1001);
    const poShipments = Array.isArray(po.shipments) ? po.shipments : [];
    const dest = shippingTestAddresses[1];
    const deliveryAddr = (po.deliveryAddress as MockShipmentRow["deliveryAddress"] | undefined) ?? {
      streetAddress: dest.streetAddress,
      city: dest.city,
      state: dest.state,
      postalCode: dest.postalCode,
      country: "US",
      nameOnAddress: "Austin Receiving Dock",
      phoneOnAddress: "+1 (512) 555-0184",
      emailOnAddress: "receiving@simplishelf.com",
    };

    const createdRows: MockShipmentRow[] = [];
    const sourceList = poShipments.length > 0 ? poShipments.slice(0, 2) : [{}];

    for (let idx = 0; idx < sourceList.length; idx += 1) {
      const s = (sourceList[idx] ?? {}) as Record<string, unknown>;
      const origin = shippingTestAddresses[idx % shippingTestAddresses.length];
      const pickup = (s.pickupLocation as MockShipmentRow["pickupLocation"] | undefined) ?? {
        pickupLocationId: 701 + idx,
        addressNickName: `${origin.city} Fulfillment Hub`,
        address: {
          streetAddress: origin.streetAddress,
          city: origin.city,
          state: origin.state,
          postalCode: origin.postalCode,
          country: "US",
          nameOnAddress: "SimpliShelf Dispatch",
          phoneOnAddress: "+1 (425) 555-0192",
          emailOnAddress: "dispatch@simplishelf.com",
        },
      };
      const pickupAddr = {
        ...pickup.address,
        streetAddress: pickup.address?.streetAddress || origin.streetAddress,
        city: pickup.address?.city || origin.city,
        state: pickup.address?.state || origin.state,
        postalCode: pickup.address?.postalCode || origin.postalCode,
        country: "US",
      };
      const safeDelivery = {
        ...deliveryAddr,
        streetAddress: deliveryAddr.streetAddress || dest.streetAddress,
        city: deliveryAddr.city || dest.city,
        state: deliveryAddr.state || dest.state,
        postalCode: deliveryAddr.postalCode || dest.postalCode,
        country: "US",
      };
      const shipmentId = ++nextMockShipmentId;
      const weightKgs = Number(s.totalWeightKgs ?? 2.4);
      const qty = Number(s.totalQuantity ?? 2);
      const prod = SHIPMENT_PRODUCTS[idx % SHIPMENT_PRODUCTS.length];

      let shippoRateId = `shippo_rate_${shipmentId}`;
      let shippoTransactionId = `shippo_tx_${shipmentId}`;
      let trackingNumber = `SHP-UPS-${shipmentId}`;
      let labelUrl: string | undefined = `https://deliver.goshippo.com/labels/sample-${shipmentId}.pdf`;
      let trackingUrl: string | undefined;
      let carrier = "UPS";
      let service = "UPS Ground";
      let rateAmount = 14.25;
      let providerImage = "/carriers/ups.svg";
      let expectedDeliveryDate: string | undefined;

      try {
        const order = await createShippoOrderAndLabel({
          shipmentId,
          pickupLocation: {
            pickupLocationId: pickup.pickupLocationId,
            addressNickName: pickup.addressNickName,
            address: pickupAddr,
          },
          destination: safeDelivery,
          products: [],
          packages: [
            {
              boxId: "box-1",
              packageOption: {
                packageInfo: {
                  packageId: 301,
                  packageName: "Standard Fulfillment Box",
                  packageType: "Box",
                  length: 40,
                  breadth: 30,
                  height: 20,
                  maxWeight: 10,
                },
                tareWeightKgs: 0.2,
              },
              quantityUsed: 1,
              totalWeightKgs: Math.max(0.5, weightKgs),
            },
          ],
        });
        shippoRateId = order.label.shippoRateId || shippoRateId;
        shippoTransactionId = order.label.shippoTransactionId || shippoTransactionId;
        trackingNumber = order.label.trackingNumber || trackingNumber;
        labelUrl = order.label.labelUrl || labelUrl;
        trackingUrl = order.label.trackingUrl;
        carrier = order.rate.courierName || carrier;
        service = order.rate.courierType || service;
        rateAmount = order.rate.rate;
        providerImage = order.rate.providerImage || providerImage;
        expectedDeliveryDate = order.rate.edd;
      } catch {
        // Preserve offline / sandbox fallback if Shippo rate API rejects a custom test address.
      }

      const row: MockShipmentRow = {
        id: `shipment-${shipmentId}`,
        shipmentId,
        shipmentNumber: `SHP-${shipmentId}`,
        sourceType: "Purchase Order",
        sourceId: poId,
        sourceNumber: poNumber,
        status: "Placed",
        isReturn: false,
        pickupLocation: { ...pickup, address: pickupAddr },
        deliveryAddress: safeDelivery,
        selectedCourierName: carrier,
        selectedCourierService: service,
        providerImage,
        selectedCourierRate: rateAmount,
        packagingCost: 4.5,
        shippingCost: rateAmount,
        totalCost: Number((4.5 + rateAmount).toFixed(2)),
        totalWeightKgs: weightKgs,
        totalQuantity: qty,
        shippoTransactionId,
        shippoRateId,
        shippoLabelUrl: labelUrl,
        shippoTrackingNumber: trackingNumber,
        shippoTrackingUrl: trackingUrl,
        shippoCarrier: carrier.toLowerCase(),
        shippoTrackingStatus: "PRE_TRANSIT",
        expectedDeliveryDate,
        providerParcelId: `fig_parcel_po_${poId}_${idx + 1}`,
        insurancePurchased: Boolean(po.insuranceFee && Number(po.insuranceFee) > 0),
        insuranceFee: Number(po.insuranceFee ?? 0),
        claimOpened: false,
        products: [
          {
            productId: prod.productId,
            productVariantId: prod.variantId,
            quantity: qty,
            allocatedQuantity: qty,
            weightKgs: 0.9,
            product: { productId: prod.productId, title: prod.title, mainImageUrl: prod.mainImageUrl },
            variant: { productVariantId: prod.variantId, sizeLabel: prod.sizeLabel, sku: prod.sku, price: prod.price, currency: "USD" },
          },
        ],
        packagesUsed: [
          {
            packageId: 301,
            quantityUsed: 1,
            totalUnits: qty,
            totalCost: 4.5,
            totalWeightKgs: weightKgs,
            packageInfo: {
              packageId: 301,
              packageName: "Standard Fulfillment Box",
              packageType: "Box",
              pricePerUnit: 4.5,
              length: 40,
              breadth: 30,
              height: 20,
              maxWeight: 10,
            },
            productDetails: [{ productId: prod.productId, productVariantId: prod.variantId, quantity: qty }],
          },
        ],
        createdByUser: {
          firstName: "Sofia",
          lastName: "Bennett",
          email: "sofia.bennett@simplishelf.com",
          createdAt: new Date().toISOString(),
        },
        createdAt: new Date().toISOString(),
        actions: ["view", "photos", "claims", "return", "cancel", "share"],
      };
      initialShipmentRows.unshift(row);
      createdRows.push(row);
    }
    return createdRows;
  },

  async createReturnWithShippo(
    shipment: MockShipmentRow,
    payload: StartReturnSubmitPayload,
  ): Promise<MockShipmentRow> {
    const returnQty = payload.items.reduce((sum, i) => sum + i.quantity, 0);
    const totalOrderedQty = Math.max(1, shipment.totalQuantity);
    const ratio = Math.min(1, Math.max(0.2, returnQty / totalOrderedQty));
    const returnWeight = Number(Math.max(0.5, shipment.totalWeightKgs * ratio).toFixed(2));
    const returnId = ++nextMockShipmentId;

    let shippoRateId = `shippo_ret_rate_${returnId}`;
    let shippoTransactionId = `shippo_ret_tx_${returnId}`;
    let trackingNumber = payload.trackingNumber || `RET-UPS-${returnId}`;
    let labelUrl: string | undefined = `https://deliver.goshippo.com/labels/return-${returnId}.pdf`;
    let carrier = shipment.selectedCourierName;
    let service = "Return Ground";
    let rateAmount = shipment.selectedCourierRate;
    let providerImage = shipment.providerImage;
    let expectedDeliveryDate: string | undefined;

    try {
      const origin = shippingTestAddresses[0];
      const dest = shippingTestAddresses[1];
      const res = await createShippoReturnOrder({
        shipmentId: returnId,
        pickupLocation: {
          pickupLocationId: shipment.pickupLocation.pickupLocationId,
          addressNickName: shipment.pickupLocation.addressNickName,
          address: {
            ...shipment.pickupLocation.address,
            streetAddress: shipment.pickupLocation.address.streetAddress || origin.streetAddress,
            postalCode: shipment.pickupLocation.address.postalCode || origin.postalCode,
            country: "US",
          },
        },
        destination: {
          ...shipment.deliveryAddress,
          streetAddress: shipment.deliveryAddress.streetAddress || dest.streetAddress,
          postalCode: shipment.deliveryAddress.postalCode || dest.postalCode,
          country: "US",
        },
        products: [],
        packages: [
          {
            boxId: "ret-box-1",
            packageOption: {
              packageInfo: {
                packageId: shipment.packagesUsed[0]?.packageId ?? 301,
                packageName: "Prepaid Return Carton",
                packageType: "Box",
                length: 40,
                breadth: 30,
                height: 20,
                maxWeight: 12,
              },
              tareWeightKgs: 0.2,
            },
            quantityUsed: 1,
            totalWeightKgs: returnWeight,
          },
        ],
      });
      shippoRateId = res.label.shippoRateId || shippoRateId;
      shippoTransactionId = res.label.shippoTransactionId || shippoTransactionId;
      trackingNumber = res.label.trackingNumber || trackingNumber;
      labelUrl = res.label.labelUrl || labelUrl;
      carrier = res.rate.courierName || carrier;
      service = res.rate.courierType || service;
      rateAmount = res.rate.rate;
      providerImage = res.rate.providerImage || providerImage;
      expectedDeliveryDate = res.rate.edd;
    } catch {
      // Fallback to local return record if sandbox rejects test return label purchase.
    }

    const returnRow: MockShipmentRow = {
      ...shipment,
      id: `shipment-${returnId}`,
      shipmentId: returnId,
      shipmentNumber: `RET-${returnId}`,
      status: "Returning to Fulfillment Center",
      isReturn: true,
      returnReason: payload.reason,
      parentShipmentId: shipment.shipmentId,
      pickupLocation: {
        pickupLocationId: shipment.pickupLocation.pickupLocationId,
        addressNickName: `Customer Pickup · ${shipment.deliveryAddress.city}`,
        address: { ...shipment.deliveryAddress },
      },
      deliveryAddress: {
        ...shipment.pickupLocation.address,
        nameOnAddress: `${shipment.pickupLocation.addressNickName} · Returns`,
      },
      totalQuantity: returnQty,
      totalWeightKgs: returnWeight,
      selectedCourierName: carrier,
      selectedCourierService: service,
      providerImage,
      selectedCourierRate: rateAmount,
      shippingCost: rateAmount,
      totalCost: Number((shipment.packagingCost + rateAmount).toFixed(2)),
      shippoTransactionId,
      shippoRateId,
      shippoLabelUrl: labelUrl,
      shippoTrackingNumber: trackingNumber,
      shippoTrackingStatus: "TRANSIT",
      expectedDeliveryDate,
      createdAt: new Date().toISOString(),
    };
    initialShipmentRows.unshift(returnRow);
    return returnRow;
  },

  async cancelShipmentWithShippo(shipment: MockShipmentRow): Promise<{ refundId: string; status: string }> {
    let refund = { refundId: `shippo_refund_${shipment.shipmentId}`, status: "SUCCESS" };
    if (shipment.shippoTransactionId && !shipment.shippoTransactionId.startsWith("shippo_tx_")) {
      try {
        refund = await cancelShippoShipment(shipment.shippoTransactionId);
      } catch {
        // Fallback when running with demo transaction IDs
      }
    }
    const target = initialShipmentRows.find((r) => r.id === shipment.id);
    if (target) {
      Object.assign(target, {
        status: "Cancelled",
        shippoTrackingStatus: "REFUNDED",
        shippoRefundId: refund.refundId,
        shippoRefundStatus: refund.status,
      });
    }
    return refund;
  },
};
