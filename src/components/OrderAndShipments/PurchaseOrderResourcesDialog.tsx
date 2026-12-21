import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import type { GridValidRowModel } from "@mui/x-data-grid";
import { useState, type ReactNode } from "react";
import { MultipleFileUploadInput } from "@simplishelf/polyform";
import { AppButton } from "../Primitives/inputs";
import { OpsModalWithTabs, type OpsModalWithTabsLabels, type OpsModalWithTabsTab } from "../Dialog/OpsModalWithTabs";
import {
  PickupLocationInventoryGrid,
  type PickupLocationInventoryProductGridOptions,
  type PickupLocationInventoryRowsSource,
} from "../FulfillmentCenters/PickupLocationInventoryGrid";
import {
  DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS,
  FulfillmentShipmentCard,
} from "./FulfillmentShipmentCard";
import type { FulfillmentCourier, FulfillmentShipment } from "./utils/FulfillmentTypes";
import {
  DEFAULT_ORDER_SUMMARY_CARD_LABELS,
  OrderSummaryCard,
  type OrderSummaryLine,
} from "./OrderSummaryCard";
import type { OrderSummaryCardLabels } from "./OrderSummaryCard";
import type { FulfillmentShipmentCardLabels } from "./FulfillmentShipmentCard";
import { AttachmentCards, type AttachmentItem } from "../Grid/AttachmentCard";
import type { SuperDataGridLabels } from "../Tables/types";
import type { ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import { PaymentsGrid, type PaymentsGridProps } from "../Payments/PaymentsGrid";
import styles from "../../styles/grid.module.scss";

export type PurchaseOrderResourceDialogTab = "products" | "shipments" | "financials" | "payments" | "attachments";

export interface PurchaseOrderResourcesDialogLabels {
  titleTemplate: string;
  tabsAriaLabel: string;
  productsTab: string;
  shipmentsTab: string;
  financialsTab: string;
  financialsTitle: string;
  paymentsTab: string;
  attachmentsTab: string;
  closeButtonLabel: string;
  noProducts: string;
  noShipments: string;
  noFinancials: string;
  noPayments: string;
  noAttachments: string;
  attachmentFallbackName: string;
  downloadAttachment: string;
  paymentReference: string;
  paymentMethod: string;
  paymentDate: string;
  financials?: OrderSummaryCardLabels;
}

export type PurchaseOrderResourcesProductGridOptions = Omit<
  PickupLocationInventoryProductGridOptions,
  "rows"
> & {
  /** Optional explicit rows to display (e.g. from tableSamples.products), or a function returning rows. */
  rows?: PickupLocationInventoryRowsSource;
};

export type PurchaseOrderResourcesPaymentGridOptions = Partial<PaymentsGridProps> & {
  /** Optional explicit rows to display (e.g. from tableSamples.payments), or a function returning rows. */
  rows?: PickupLocationInventoryRowsSource | readonly Record<string, unknown>[];
};

function resolveInventoryRows(
  source: PickupLocationInventoryRowsSource,
  location: GridValidRowModel,
): GridValidRowModel[] {
  const rows = typeof source === "function" ? source(location, { products: 0, packages: 0 }) : source;
  return [...rows];
}

export const DEFAULT_PURCHASE_ORDER_RESOURCES_DIALOG_LABELS: PurchaseOrderResourcesDialogLabels = {
  titleTemplate: "Purchase order · {purchaseOrderNumber}",
  tabsAriaLabel: "Purchase order resources",
  productsTab: "Products",
  shipmentsTab: "Shipments",
  financialsTab: "Financials",
  financialsTitle: "Order summary",
  paymentsTab: "Payments",
  attachmentsTab: "Attachments",
  closeButtonLabel: "Close",
  noProducts: "No products attached to this order.",
  noShipments: "No shipments allocated to this order.",
  noFinancials: "Financial summary unavailable.",
  noPayments: "No payment records found.",
  noAttachments: "No attachments uploaded.",
  attachmentFallbackName: "Attachment",
  downloadAttachment: "Download",
  paymentReference: "Reference",
  paymentMethod: "Method",
  paymentDate: "Date",
  financials: DEFAULT_ORDER_SUMMARY_CARD_LABELS,
};

export interface PurchaseOrderResourcesDialogOptions {
  labels?: Partial<PurchaseOrderResourcesDialogLabels>;
  shipmentLabels?: Partial<FulfillmentShipmentCardLabels>;
  productGrid?: PurchaseOrderResourcesProductGridOptions;
  paymentGrid?: PurchaseOrderResourcesPaymentGridOptions;
  financialIcons?: Partial<Record<"products" | "discount" | "packaging" | "shipping" | "service-fee" | "subtotal" | "tax" | "total", ReactNode | string>>;
  /** Whether the financial OrderSummaryCard uses its own card surface. Defaults to false. */
  financialsCard?: boolean;
  /** Optional host-provided action rendered by the shared OrderSummaryCard. */
  financialsAction?: ReactNode;
  /** Optional supporting copy below the host-provided financial action. */
  financialsActionDetail?: ReactNode;
  onUploadAttachments?: (row: GridValidRowModel, files: File[]) => Promise<AttachmentItem[]>;
  onDeleteAttachment?: (row: GridValidRowModel, attachment: AttachmentItem) => Promise<void>;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  dataTestId?: string;
}

interface PurchaseOrderResourcesDialogProps {
  open: boolean;
  row: GridValidRowModel;
  activeTab: PurchaseOrderResourceDialogTab;
  onClose: () => void;
  onTabChange: (tab: PurchaseOrderResourceDialogTab) => void;
  options: PurchaseOrderResourcesDialogOptions;
  gridLabels: SuperDataGridLabels;
  imageGalleryLabels: ProductImageGalleryLabels;
  onAttachmentsChange?: (attachments: AttachmentItem[]) => void;
}

const asRecord = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const asRecords = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? value.map(asRecord).filter((item): item is Record<string, unknown> => Boolean(item)) : [];

const text = (record: Record<string, unknown> | undefined, fields: readonly string[]): string => {
  for (const field of fields) {
    const value = record?.[field];
    if (typeof value === "string" || typeof value === "number") {
      const result = String(value).trim();
      if (result) return result;
    }
  }
  return "";
};

const number = (value: unknown): number | undefined => {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  if (String(value).trim() === "") return undefined;
  const result = Number(value);
  return Number.isFinite(result) ? result : undefined;
};

const interpolate = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

const money = (amount: unknown, currency: string, locale: string): string => {
  const value = number(amount);
  if (value === undefined) return "—";
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
  } catch {
    return `${currency} ${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value)}`;
  }
};

const normalizeProductRows = (row: Record<string, unknown>): GridValidRowModel[] => {
  const source = asRecords(row.products).length > 0
    ? asRecords(row.products)
    : asRecords(row.orderLines).length > 0
    ? asRecords(row.orderLines)
    : asRecords(row.lines);
  const shipmentRows = asRecords(row.shipments).length > 0 ? asRecords(row.shipments) : asRecords(row.plannedShipments);
  const lines = source.length > 0 ? source : shipmentRows.flatMap((shipment) => asRecords(shipment.products));
  const seen = new Set<string>();

  return lines.flatMap((line, index) => {
    const product = asRecord(line.product) ?? asRecord(line.productDetails) ?? line;
    const variant = asRecord(line.variant) ?? asRecord(line.productVariant);
    const productId = text(product, ["productId", "id"]) || text(line, ["productId"]);
    const variantId = text(variant, ["productVariantId", "variantId"]) || text(line, ["productVariantId"]);
    const rowKey = productId ? `${productId}:${variantId}` : text(line, ["id", "purchaseOrderProductId"]) || `line-${index}`;
    if (seen.has(rowKey)) return [];
    seen.add(rowKey);
    return [{
      ...product,
      ...line,
      id: line.id ?? line.purchaseOrderProductId ?? rowKey,
      productId: number(product.productId ?? line.productId),
      product,
      variant,
      variants: line.variants ?? (variant ? [variant] : product.variants),
      title: product.title ?? product.productName ?? line.title,
      brand: product.brand ?? line.brand,
      category: product.category ?? line.category,
      actions: line.actions ?? product.actions ?? ["view", "edit", "share", "delete"],
    } as GridValidRowModel];
  });
};

const normalizedCourier = (value: unknown, shipment: Record<string, unknown>): FulfillmentCourier | undefined => {
  const selected = asRecord(value);
  const id = number(selected?.courierCompanyId ?? shipment.selectedCourierCompanyId);
  const name = text(selected, ["courierName", "name"]) || text(shipment, ["selectedCourierName"]);
  const rate = number(selected?.rate ?? selected?.courierRate ?? shipment.selectedCourierRate);
  if (!selected && id === undefined && !name && rate === undefined) return undefined;
  const stringFields = [
    "providerRateId", "providerImage", "description", "etd", "rank", "city", "state", "postcode", "zone",
    "baseWeight", "airMaxWeight", "surfaceMaxWeight", "realtimeTracking", "callBeforeDelivery", "podAvailable",
    "pickupAvailability", "cutoffTime",
  ] as const;
  const numberFields = [
    "etdHours", "rating", "deliveryPerformance", "pickupPerformance", "rtoPerformance", "trackingPerformance",
    "chargeWeight", "minWeight", "blocked", "cod",
  ] as const;
  const booleanFields = ["isSurface", "isHyperlocal", "isRtoAddressAvailable"] as const;
  const courierMetadata: Partial<FulfillmentCourier> = {};
  stringFields.forEach((field) => {
    if (typeof selected?.[field] === "string") Object.assign(courierMetadata, { [field]: selected[field] });
  });
  numberFields.forEach((field) => {
    const fieldValue = number(selected?.[field]);
    if (fieldValue !== undefined) Object.assign(courierMetadata, { [field]: fieldValue });
  });
  booleanFields.forEach((field) => {
    if (typeof selected?.[field] === "boolean") Object.assign(courierMetadata, { [field]: selected[field] });
  });
  let rawMetadata: Record<string, unknown> | undefined;
  const rawMetadataValue = selected?.courierOption ?? shipment.selectedCourierMetadata;
  if (typeof rawMetadataValue === "string") {
    try {
      rawMetadata = asRecord(JSON.parse(rawMetadataValue));
    } catch {
      rawMetadata = undefined;
    }
  } else {
    rawMetadata = asRecord(rawMetadataValue);
  }
  const courierOption = {
    ...(rawMetadata ?? {}),
    ...(asRecord(selected?.courierOption) ?? {}),
  };
  return {
    ...courierMetadata,
    courierCompanyId: id ?? 0,
    courierName: name || "Selected courier",
    courierType: text(selected, ["courierType", "serviceType"]) || "Selected",
    rate: rate ?? 0,
    estimatedDeliveryDays: text(selected, ["estimatedDeliveryDays", "transitTime", "etd"]) || "—",
    ...(number(selected?.courierMinWeight ?? selected?.minWeight ?? shipment.selectedCourierMinWeight) !== undefined
      ? { minWeight: number(selected?.courierMinWeight ?? selected?.minWeight ?? shipment.selectedCourierMinWeight) }
      : {}),
    ...(typeof (selected?.providerRateId ?? shipment.shippoRateId) === "string" ? { providerRateId: String(selected?.providerRateId ?? shipment.shippoRateId) } : {}),
    ...(typeof (selected?.edd ?? shipment.expectedDeliveryDate) === "string" ? { edd: String(selected?.edd ?? shipment.expectedDeliveryDate) } : {}),
    ...(Object.keys(courierOption).length ? { courierOption } : {}),
  };
};

const normalizeShipments = (row: Record<string, unknown>): { shipments: FulfillmentShipment[]; couriers: Array<FulfillmentCourier | undefined> } => {
  const source = asRecords(row.shipments).length > 0 ? asRecords(row.shipments) : asRecords(row.plannedShipments);
  const shipments: FulfillmentShipment[] = [];
  const couriers: Array<FulfillmentCourier | undefined> = [];

  source.forEach((item) => {
    const location = asRecord(item.pickupLocation) ?? {};
    const address = asRecord(location.address) ?? {};
    const productLines = asRecords(item.products).flatMap((line) => {
      const product = asRecord(line.product) ?? line;
      const productId = number(product.productId ?? line.productId);
      if (!productId) return [];
      const variant = asRecord(line.variant) ?? asRecord(line.productVariant);
      const productVariantId = number(line.productVariantId ?? variant?.productVariantId);
      const sizeLabel = text(variant, ["sizeLabel", "size"]);
      const colorLabel = text(variant, ["colorLabel", "color"]);
      const packagingLabel = text(variant, ["packagingLabel", "packagingType"]);
      const sku = text(variant, ["sku"]);
      const variantPrice = number(variant?.price);
      const variantImages = asRecord(variant?.images);
      return [{
        product: {
          productId,
          title: text(product, ["title", "productName"]) || "Product",
          ...(typeof (product.mainImageUrl ?? product.mainImage) === "string" ? { mainImageUrl: String(product.mainImageUrl ?? product.mainImage) } : {}),
        },
        ...(productVariantId !== undefined ? {
          productVariantId,
          variant: {
            productVariantId,
            ...(sizeLabel ? { sizeLabel } : {}),
            ...(colorLabel ? { colorLabel } : {}),
            ...(packagingLabel ? { packagingLabel } : {}),
            ...(sku ? { sku } : {}),
            ...(variantPrice !== undefined ? { price: variantPrice } : {}),
            ...(typeof variant?.currency === "string" ? { currency: variant.currency } : {}),
            ...(variantImages ? { images: variantImages as Record<string, string> } : {}),
          },
        } : {}),
        allocatedQuantity: number(line.allocatedQuantity ?? line.quantity) ?? 0,
      }];
    });
    const packageRows = asRecords(item.packagesUsed).length > 0 ? asRecords(item.packagesUsed) : asRecords(item.packages);
    const packagesUsed = packageRows.flatMap((entry) => {
      const pack = asRecord(entry.packageInfo) ?? entry;
      const packageId = number(pack.packageId ?? entry.packageId);
      if (packageId === undefined) return [];
      const productDetails = asRecords(entry.products).flatMap((product) => {
        const productId = number(product.productId ?? asRecord(product.product)?.productId);
        if (productId === undefined) return [];
        const productVariantId = number(product.productVariantId);
        return [{ productId, ...(productVariantId !== undefined ? { productVariantId } : {}), quantity: number(product.quantity ?? product.allocatedQuantity) ?? 0 }];
      });
      return [{
        packageInfo: {
          packageId,
          packageName: text(pack, ["packageName", "name"]) || "Package",
          packageType: text(pack, ["packageType", "type"]) || "Standard",
          ...(number(pack.pricePerUnit) !== undefined ? { pricePerUnit: number(pack.pricePerUnit) } : {}),
          ...(number(pack.length) !== undefined ? { length: number(pack.length) } : {}),
          ...(number(pack.breadth ?? pack.width) !== undefined ? { breadth: number(pack.breadth ?? pack.width) } : {}),
          ...(number(pack.height) !== undefined ? { height: number(pack.height) } : {}),
          ...(number(pack.maxWeight) !== undefined ? { maxWeight: number(pack.maxWeight) } : {}),
        },
        quantityUsed: number(entry.quantityUsed ?? entry.quantity) ?? 0,
        totalCost: number(entry.totalCost ?? entry.totalPrice) ?? 0,
        ...(number(entry.totalWeightKgs) !== undefined ? { totalWeightKgs: number(entry.totalWeightKgs) } : {}),
        ...(productDetails.length ? { productDetails } : {}),
      }];
    });

    const options = asRecords(item.availableCouriers);
    const explicit = asRecord(item.selectedCourier) ?? asRecord(item.courier);
    const selectedId = number(item.selectedCourierCompanyId ?? explicit?.courierCompanyId);
    const selectedFromOptions = options.find((option) => number(option.courierCompanyId) === selectedId);
    const selected = normalizedCourier(selectedFromOptions ?? explicit, item);
    const shipment: FulfillmentShipment = {
      ...(item.shipmentId != null ? { shipmentId: item.shipmentId as string | number } : {}),
      ...(text(item, ["status", "shipmentStatus"]) ? { status: text(item, ["status", "shipmentStatus"]) } : {}),
      ...(text(item, ["trackingNumber", "trackingCode"]) ? { trackingNumber: text(item, ["trackingNumber", "trackingCode"]) } : {}),
      ...(text(item, ["trackingUrl"]) ? { trackingUrl: text(item, ["trackingUrl"]) } : {}),
      ...(number(location.pickupLocationId ?? item.pickupLocationId) !== undefined ? {
        pickupLocation: {
          pickupLocationId: number(location.pickupLocationId ?? item.pickupLocationId)!,
          ...(text(location, ["addressNickName", "nickname", "locationName", "name"]) ? { addressNickName: text(location, ["addressNickName", "nickname", "locationName", "name"]) } : {}),
          address: {
            ...(text(address, ["streetAddress"]) ? { streetAddress: text(address, ["streetAddress"]) } : {}),
            ...(text(address, ["streetAddress2"]) ? { streetAddress2: text(address, ["streetAddress2"]) } : {}),
            ...(text(address, ["streetAddress3"]) ? { streetAddress3: text(address, ["streetAddress3"]) } : {}),
            ...(text(address, ["city"]) ? { city: text(address, ["city"]) } : {}),
            ...(text(address, ["state"]) ? { state: text(address, ["state"]) } : {}),
            ...(text(address, ["postalCode"]) ? { postalCode: text(address, ["postalCode"]) } : {}),
            ...(text(address, ["country"]) ? { country: text(address, ["country"]) } : {}),
            ...(text(address, ["nameOnAddress"]) ? { nameOnAddress: text(address, ["nameOnAddress"]) } : {}),
            ...(text(address, ["emailOnAddress"]) ? { emailOnAddress: text(address, ["emailOnAddress"]) } : {}),
            ...(text(address, ["phoneOnAddress"]) ? { phoneOnAddress: text(address, ["phoneOnAddress"]) } : {}),
          },
        },
      } : {}),
      totalWeightKgs: number(item.totalWeightKgs ?? item.totalWeight) ?? 0,
      totalQuantity: number(item.totalQuantity) ?? productLines.reduce((sum, line) => sum + line.allocatedQuantity, 0),
      products: productLines,
      packagesUsed,
      packagingCost: number(item.packagingCost ?? item.packagingFee) ?? 0,
      availableCouriers: selected ? [selected] : [],
    };
    shipments.push(shipment);
    couriers.push(selected);
  });
  return { shipments, couriers };
};

const normalizePaymentRows = (
  record: Record<string, unknown>,
  payments: readonly Record<string, unknown>[],
  isOrder: boolean,
): GridValidRowModel[] => {
  const currency = text(record, ["currency"]) || "USD";
  const grandTotal = number(record.grandTotal) ?? 150;
  const orderId = record.orderId ?? record.purchaseOrderId ?? 1001;
  const entityId = text(record, ["orderNumber", "purchaseOrderNumber"]) || (isOrder ? `ORD-2026-${orderId}` : `PO-${orderId}`);
  const customerName = text(record, ["customerName", "vendor"]) || (record.address as Record<string, unknown> | undefined)?.nameOnAddress as string || (isOrder ? "Sofia Bennett" : "Black Diamond Supplies");
  const customerEmail = text(record, ["customerEmail"]) || (record.address as Record<string, unknown> | undefined)?.emailOnAddress as string || (isOrder ? "sofia.bennett@example.com" : "receiving@simplishelf.com");
  const customerPhone = text(record, ["customerPhone"]) || (record.address as Record<string, unknown> | undefined)?.phoneOnAddress as string || "+1 (512) 555-0184";
  const billingAddress = record.billingAddress ?? record.address ?? {
    streetAddress: "1200 Logistics Parkway",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
  };
  const audit = asRecord(record.assignmentAndAudit);
  const createdByUser = record.createdByUser ?? audit?.createdBy ?? {
    firstName: "Avery",
    lastName: "Chen",
    email: "avery.chen@simplishelf.com",
    createdAt: record.createdAt ?? "2026-09-01T10:00:00.000Z",
  };

  const source = payments.length > 0 ? payments : [
    {
      paymentId: 9001,
      paymentGateway: "STRIPE",
      paymentMethod: "Corporate Visa ···· 4242",
      paymentStatus: "CAPTURED",
      amountPaid: grandTotal,
      orderAmount: grandTotal,
      currency,
      paymentDate: record.createdAt ?? "2026-09-01T14:00:00.000Z",
      capturedAt: record.createdAt ?? "2026-09-01T14:00:00.000Z",
      createdAt: record.createdAt ?? "2026-09-01T10:00:00.000Z",
    },
  ];

  return source.map((payment, index) => {
    const paymentId = payment.paymentId ?? payment.id ?? 9000 + index;
    const paymentStatus = String(payment.paymentStatus ?? payment.status ?? "CAPTURED").toUpperCase();
    const amountPaid = number(payment.amountPaid) ?? number(payment.amount) ?? grandTotal;
    const orderAmount = number(payment.orderAmount) ?? number(payment.amount) ?? grandTotal;
    const gateway = String(payment.paymentGateway ?? payment.gateway ?? "STRIPE").toUpperCase();
    const method = String(payment.paymentMethod ?? payment.method ?? "Card");
    const isVisa = method.toLowerCase().includes("visa") || index % 2 === 0;

    return {
      id: `modal-payment-${paymentId}`,
      paymentId,
      entityType: payment.entityType ?? (isOrder ? "STOREFRONT_ORDER" : "PURCHASE_ORDER"),
      entityId: payment.entityId ?? entityId,
      invoiceId: payment.invoiceId ?? `INV-${orderId}-${String(index + 1).padStart(3, "0")}`,
      description: payment.description ?? (isOrder ? `Storefront checkout for ${customerName}` : `Supplier payment for ${customerName}`),
      customerName: payment.customerName ?? customerName,
      customerEmail: payment.customerEmail ?? customerEmail,
      customerPhone: payment.customerPhone ?? customerPhone,
      billingAddress: payment.billingAddress ?? billingAddress,
      createdByUser: payment.createdByUser ?? createdByUser,
      paymentGateway: gateway,
      paymentMethod: method,
      paymentStatus,
      currency: payment.currency ?? currency,
      amountPaid,
      orderAmount,
      amountRefunded: number(payment.amountRefunded) ?? 0,
      isRefund: Boolean(payment.isRefund || paymentStatus === "REFUNDED" || paymentStatus === "PARTIALLY_REFUNDED"),
      cardNetwork: payment.cardNetwork ?? (isVisa ? "Visa" : "Mastercard"),
      cardLast4: payment.cardLast4 ?? (String(payment.paymentMethod || "").match(/\d{4}/)?.[0] ?? "4242"),
      cardType: payment.cardType ?? "credit",
      cardIssuer: payment.cardIssuer ?? "Corporate Bank",
      settlementStatus: payment.settlementStatus ?? (paymentStatus === "CAPTURED" ? "SETTLED" : "PENDING"),
      settlementId: payment.settlementId ?? (paymentStatus === "CAPTURED" ? `set_${paymentId}` : undefined),
      paymentDate: payment.paymentDate ?? payment.capturedAt ?? record.createdAt ?? "2026-09-01T14:00:00.000Z",
      capturedAt: payment.capturedAt ?? payment.paymentDate ?? record.createdAt ?? "2026-09-01T14:00:00.000Z",
      createdAt: payment.createdAt ?? record.createdAt ?? "2026-09-01T10:00:00.000Z",
      gatewayMetadata: payment.gatewayMetadata ?? {
        gateway,
        paymentMethod: method,
        status: paymentStatus,
        reference: payment.transactionId ?? payment.stripePaymentIntentId ?? payment.razorpayPaymentId ?? `pay_${paymentId}`,
        currency: payment.currency ?? currency,
        amount: amountPaid,
      },
    };
  });
};

const titleLabel = (label: string, icon: ReactNode, count?: number): ReactNode => (
  <span className="product-details-gallery__variant-label">
    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">{icon}</span>
    <span className="product-details-gallery__variant-text">
      <span className="product-details-gallery__variant-size">{label}</span>
    </span>
    {count != null && <span className="ops-modal__tab-count">{count}</span>}
  </span>
);

const defaultFinancialLabels: OrderSummaryCardLabels = DEFAULT_ORDER_SUMMARY_CARD_LABELS;

export function PurchaseOrderResourcesDialog({
  open,
  row,
  activeTab,
  onClose,
  onTabChange,
  options,
  gridLabels,
  imageGalleryLabels,
  onAttachmentsChange,
}: Readonly<PurchaseOrderResourcesDialogProps>): JSX.Element {
  const resolvedLabels: PurchaseOrderResourcesDialogLabels = {
    ...DEFAULT_PURCHASE_ORDER_RESOURCES_DIALOG_LABELS,
    ...options.labels,
  };
  const resolvedShipmentLabels: FulfillmentShipmentCardLabels = {
    ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS,
    ...options.shipmentLabels,
  };
  const record = row as Record<string, unknown>;
  const summary = asRecord(record.orderSummary) ?? {};
  const orderNumber = text(asRecord(record.purchaseOrderDetails), ["purchaseOrderNumber"])
    || text(record, ["orderNumber", "storefrontOrderId", "purchaseOrderNumber"])
    || (record.orderId != null ? `ORD-2026-${String(record.orderId)}` : record.purchaseOrderId != null ? `PO-${String(record.purchaseOrderId)}` : text(record, ["id"]) || "Order");
  const isOrder = Boolean(
    record.orderNumber ||
    record.storefrontOrderId ||
    record.orderId ||
    String(orderNumber).startsWith("ORD-"),
  );
  const currency = text(summary, ["currency"]) || text(record, ["currency"]) || text(asRecords(record.payments)[0], ["currency"]) || "USD";
  const normalizedRows = normalizeProductRows(record);
  const productRowsSource = options.productGrid?.rows;
  const productGridOptions = options.productGrid;
  const products = productRowsSource
    ? resolveInventoryRows(productRowsSource, row)
    : normalizedRows;
  const { shipments, couriers } = normalizeShipments(record);
  const returnShipments = asRecords(record.returnShipments);
  const rawPayments = asRecords(record.payments);
  const paymentRowsSource = options.paymentGrid?.rows;
  const paymentGridOptions = options.paymentGrid;
  const paymentRows: GridValidRowModel[] = paymentRowsSource
    ? resolveInventoryRows(paymentRowsSource, row)
    : normalizePaymentRows(record, rawPayments, isOrder);
  const attachments = asRecords(record.attachments);
  const receipt = text(record, ["purchaseOrderReceipt", "orderReceipt"]);
  const initialAttachments = attachments.length > 0
    ? attachments
    : receipt ? [{ fileName: receipt.split(/[\\/]/u).pop() || resolvedLabels.attachmentFallbackName, url: receipt }] : [];
  const [attachmentRows, setAttachmentRows] = useState<AttachmentItem[]>(initialAttachments);
  const [attachmentFiles, setAttachmentFiles] = useState<File[]>([]);
  const [attachmentBusy, setAttachmentBusy] = useState(false);
  const [attachmentError, setAttachmentError] = useState("");
  const changeAttachments = (next: AttachmentItem[]) => { setAttachmentRows(next); onAttachmentsChange?.(next); };
  const uploadAttachments = async () => {
    if (!options.onUploadAttachments || !attachmentFiles.length) return;
    setAttachmentBusy(true); setAttachmentError("");
    try { changeAttachments([...attachmentRows, ...await options.onUploadAttachments(row, attachmentFiles)]); setAttachmentFiles([]); }
    catch (error) { setAttachmentError(error instanceof Error ? error.message : "Unable to upload attachments."); }
    finally { setAttachmentBusy(false); }
  };
  const removeAttachment = async (attachment: AttachmentItem, index: number) => {
    if (!options.onDeleteAttachment) return;
    setAttachmentBusy(true); setAttachmentError("");
    try { await options.onDeleteAttachment(row, attachment); changeAttachments(attachmentRows.filter((_, i) => i !== index)); }
    catch (error) { setAttachmentError(error instanceof Error ? error.message : "Unable to remove the attachment."); }
    finally { setAttachmentBusy(false); }
  };
  const locale = "en-US";
  const candidateLines: OrderSummaryLine[] = [
    { id: "products", label: "Products", icon: options.financialIcons?.products, value: money(summary.productsSubtotal, currency, locale) },
    { id: "discount", label: "Discounts", icon: options.financialIcons?.discount, value: money(summary.totalDiscount, currency, locale), tone: "discount" as const },
    { id: "packaging", label: "Packaging", icon: options.financialIcons?.packaging, value: money(summary.packagingFee, currency, locale) },
    { id: "shipping", label: "Shipping", icon: options.financialIcons?.shipping, value: money(summary.totalShipping, currency, locale) },
    { id: "insurance", label: "Insurance", icon: "warranty", value: money(summary.insuranceFee ?? summary.insuranceCost ?? record.insuranceFee, currency, locale) },
    { id: "service-fee", label: "Service fee", icon: options.financialIcons?.["service-fee"], value: money(summary.serviceFee, currency, locale) },
    { id: "subtotal", label: "Subtotal", icon: options.financialIcons?.subtotal, value: money(summary.subtotal, currency, locale), dividerBefore: true },
    { id: "tax", label: `GST${number(summary.gstPercentage) !== undefined ? ` (${number(summary.gstPercentage)}%)` : ""}`, icon: options.financialIcons?.tax, value: money(summary.gstAmount, currency, locale) },
  ].filter((line) => {
    const field = line.id === "products" ? summary.productsSubtotal
      : line.id === "discount" ? summary.totalDiscount
        : line.id === "packaging" ? summary.packagingFee
          : line.id === "shipping" ? summary.totalShipping
            : line.id === "insurance" ? summary.insuranceFee ?? summary.insuranceCost ?? record.insuranceFee
            : line.id === "service-fee" ? summary.serviceFee
              : line.id === "subtotal" ? summary.subtotal
                : summary.gstAmount;
    return number(field) !== undefined;
  });
  const lines = candidateLines;
  const financialLabels = resolvedLabels.financials ?? defaultFinancialLabels;
  const tabs: OpsModalWithTabsTab[] = [
    { id: "products", label: titleLabel(resolvedLabels.productsTab, <Inventory2OutlinedIcon fontSize="small" />, products.length), content: products.length ? (
      <PickupLocationInventoryGrid
        variant="products"
        rows={products}
        toolbarTopPadding={16}
        options={{
          ...productGridOptions,
          labels: productGridOptions?.labels ?? gridLabels,
          imageGalleryLabels: productGridOptions?.imageGalleryLabels ?? imageGalleryLabels,
          variantDetails: productGridOptions?.variantDetails
            ? {
                quantityVisible: true,
                quantityEditable: false,
                ...productGridOptions.variantDetails,
              }
            : undefined,
        } as Omit<PickupLocationInventoryProductGridOptions, "rows">}
        fillHeight
      />
    ) : <div className={styles.purchaseOrderResourceEmpty}>{resolvedLabels.noProducts}</div> },
    { id: "shipments", label: titleLabel(resolvedLabels.shipmentsTab, <LocalShippingOutlinedIcon fontSize="small" />, shipments.length), content: shipments.length ? (
      <div className={styles.purchaseOrderResourceShipments}>
        <FulfillmentShipmentCard
          shipments={shipments}
          selectedCouriers={couriers}
          onSelectCourier={() => undefined}
          currency={currency}
          labels={resolvedShipmentLabels}
          readOnly
          defaultExpanded={false}
        />
        {returnShipments.length > 0 && (
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid #dce7e1" }} data-test-id="po-return-shipments-section">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <h4 style={{ margin: 0, fontSize: "0.98rem", fontWeight: 700, color: "#192b31" }}>
                Return Shipments ({returnShipments.length})
              </h4>
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              {returnShipments.map((ret, rIdx) => {
                const retItems = asRecords(ret.items);
                const retId = text(ret, ["returnShipmentId", "id"]) || `RET-${rIdx + 1}`;
                const retStatus = text(ret, ["status"]) || "Return Initiated";
                const retTracking = text(ret, ["trackingNumber"]);
                const retReason = text(ret, ["reason"]);
                const retRefundAt = text(ret, ["refundMethodLabel", "refundAt"]);
                const retRefundAmt = number(ret.refundAmount);
                return (
                  <div
                    key={retId}
                    style={{
                      border: "1px solid #f1d6c8",
                      borderRadius: 12,
                      backgroundColor: "#fffaf7",
                      padding: 16,
                      display: "grid",
                      gap: 10,
                    }}
                    data-test-id={`return-shipment-card-${rIdx}`}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <strong style={{ fontSize: "0.92rem", color: "#1e293b" }}>{retId}</strong>
                        <span
                          style={{
                            padding: "2px 10px",
                            borderRadius: 999,
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            backgroundColor: "#fef3c7",
                            color: "#92400e",
                            border: "1px solid #fde68a",
                          }}
                        >
                          {retStatus}
                        </span>
                      </div>
                      {retTracking && (
                        <span style={{ fontSize: "0.8rem", fontFamily: "monospace", fontWeight: 700, color: "#0f766e" }}>
                          Tracking: {retTracking}
                        </span>
                      )}
                    </div>
                    <div style={{ display: "flex", gap: 16, flexWrap: "wrap", fontSize: "0.82rem", color: "#475569" }}>
                      {retReason && <span><strong>Reason:</strong> {retReason}</span>}
                      {retRefundAt && <span><strong>Refund to:</strong> {retRefundAt}</span>}
                      {retRefundAmt !== undefined && <span><strong>Refund amount:</strong> {money(retRefundAmt, currency, locale)}</span>}
                    </div>
                    {retItems.length > 0 && (
                      <div style={{ display: "grid", gap: 6, paddingTop: 6, borderTop: "1px dashed #e2e8f0" }}>
                        {retItems.map((it, itIdx) => (
                          <div key={`${retId}-item-${itIdx}`} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "#1e293b" }}>
                            <span>
                              <strong>{text(it, ["title"]) || "Product"}</strong>
                              {text(it, ["variantLabel"]) ? ` · ${text(it, ["variantLabel"])}` : ""}
                              {text(it, ["sku"]) ? ` (${text(it, ["sku"])})` : ""}
                            </span>
                            <span style={{ fontWeight: 700 }}>{number(it.quantity) ?? 1} unit{(number(it.quantity) ?? 1) === 1 ? "" : "s"}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    ) : <div className={styles.purchaseOrderResourceEmpty}>{resolvedLabels.noShipments}</div> },
    { id: "financials", label: titleLabel(resolvedLabels.financialsTab, <AccountBalanceWalletOutlinedIcon fontSize="small" />), content: number(summary.grandTotal ?? record.grandTotal) !== undefined ? (
      <div style={{ padding: 24 }}>
        <OrderSummaryCard
          card={options.financialsCard ?? false}
          labels={financialLabels}
          title={resolvedLabels.financialsTitle}
          description={orderNumber}
          ariaLabel={resolvedLabels.financialsTab}
          itemCount={products.length}
          lines={lines}
          totalLabel="Order total"
          totalIcon={options.financialIcons?.total}
          total={money(summary.grandTotal ?? record.grandTotal, currency, locale)}
          totalDetail={number(summary.pendingAmount) !== undefined ? `Pending payment: ${money(summary.pendingAmount, currency, locale)}` : undefined}
          savings={number(summary.totalDiscount) ? money(summary.totalDiscount, currency, locale) : undefined}
          action={options.financialsAction}
          actionDetail={options.financialsActionDetail}
        />
      </div>
    ) : <div className={styles.purchaseOrderResourceEmpty}>{resolvedLabels.noFinancials}</div> },
    { id: "payments", label: titleLabel(resolvedLabels.paymentsTab, <CreditCardOutlinedIcon fontSize="small" />, paymentRows.length), content: (
      <div className={styles.purchaseOrderResourcePayments}>
        <PaymentsGrid
          {...paymentGridOptions}
          rows={paymentRows}
          labels={paymentGridOptions?.labels ?? gridLabels}
          imageGalleryLabels={paymentGridOptions?.imageGalleryLabels ?? imageGalleryLabels}
          checkboxSelection={false}
          hideViews
          defaultViewsOpen={false}
          minHeight="100%"
          height="100%"
          columnHeaderHeight={72}
          embedded
          embeddedFrame={false}
          autoSizeColumns={false}
          includeDeleted={false}
          hideIncludeDeleted
          gridKey={`modal-payments-${orderNumber}`}
          workspacePadding="none"
        />
      </div>
    ) },
    { id: "attachments", label: titleLabel(resolvedLabels.attachmentsTab, <AttachFileOutlinedIcon fontSize="small" />, attachmentRows.length), content: (
      <div style={{ padding: 24, display: "grid", gap: 18 }}>
        <AttachmentCards
          attachments={attachmentRows}
          labels={{ fallbackName: resolvedLabels.attachmentFallbackName, download: resolvedLabels.downloadAttachment }}
          locale={locale}
          onRemove={options.onDeleteAttachment ? (attachment, index) => void removeAttachment(attachment, index) : undefined}
        />
        {options.onUploadAttachments && <>
          <MultipleFileUploadInput label="Add attachments" value={attachmentFiles} onChange={setAttachmentFiles} disabled={attachmentBusy} />
          <AppButton variant="contained" disabled={attachmentBusy || attachmentFiles.length === 0} onClick={() => void uploadAttachments()} style={{ width: "fit-content" }}>Upload attachments</AppButton>
        </>}
        {attachmentError && <p role="alert">{attachmentError}</p>}
      </div>
    ) },
  ];

  const modalLabels: OpsModalWithTabsLabels = {
    ...imageGalleryLabels,
    modalTabsAriaLabel: resolvedLabels.tabsAriaLabel,
    closeModalLabel: resolvedLabels.closeButtonLabel,
  };

  return (
    <OpsModalWithTabs
      open={open}
      onClose={onClose}
      labels={modalLabels}
      title={
        isOrder
          ? interpolate(resolvedLabels.titleTemplate, {
              purchaseOrderNumber: orderNumber,
              orderNumber,
            }).replace(/^Purchase order · /i, "Order · ")
          : interpolate(resolvedLabels.titleTemplate, {
              purchaseOrderNumber: orderNumber,
              orderNumber,
            })
      }
      closeButtonLabel={resolvedLabels.closeButtonLabel}
      tabs={tabs}
      activeTabId={activeTab}
      onTabChange={(tab) => onTabChange(tab as PurchaseOrderResourceDialogTab)}
      maxWidth={false}
      fullWidth
      surfaceClassName={`${styles.purchaseOrderResourcesModalSurface} pickup-location-inventory-modal-surface`}
      dataTestId={options.dataTestId ?? "purchase-order-resources-dialog"}
      className={`pickup-location-inventory-modal-content ${styles.purchaseOrderResourcesModalContent}`}
    />
  );
}

export default PurchaseOrderResourcesDialog;
