import { useMemo } from "react";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CreditCardOutlinedIcon from "@mui/icons-material/CreditCardOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import CurrencyExchangeOutlinedIcon from "@mui/icons-material/CurrencyExchangeOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import type { GridValidRowModel } from "@mui/x-data-grid";
import { PickupLocationInventoryGrid, type PickupLocationInventoryProductGridOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";
import type { ProductVariantGridInfo } from "../Products/ProductVariantGridDetails";
import { OrderSummaryCard, type AppliedPromoSummary, type OrderSummaryLine, type OrderSummaryLineIcons } from "./OrderSummaryCard";
import { GridPaymentDetailsCell, type GridPaymentDetailsData } from "../Grid/GridPaymentDetailsCell";
import {
  DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS,
  FulfillmentShipmentCard,
  type FulfillmentShipmentCardLabels,
} from "./FulfillmentShipmentCard";
import { OrderInsuranceSection } from "./OrderInsuranceSection";
import { insuranceShipments, orderInsuranceFee } from "./utils/insurance";
import type { InsuranceService } from "../../thirdPartyIntegrations/insuranceService";
import type { FulfillmentCourier, FulfillmentShipment } from "./utils/FulfillmentTypes";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import type { ReactNode } from "react";
import { GridChip } from "../Grid/GridChip";
import { ContactDetailsCard } from "../Grid/ContactDetailsCard";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewOrderItem {
  productId?: number;
  sku: string;
  title: string;
  brand?: string;
  variant?: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
  image?: string;
  images?: readonly (string | { url?: string; src?: string; label?: string; alt?: string })[];
  category?: string;
  variants?: ProductVariantGridInfo[];
}

export type ViewOrderProductGridOptions = Omit<
  PickupLocationInventoryProductGridOptions,
  "rows" | "fetchData" | "endpoints" | "dataSource"
>;

export interface ViewOrderFinancialLabels {
  productsSubtotal: string;
  totalDiscount: string;
  packagingFee: string;
  shipping: string;
  salesTax: string;
  grandTotal: string;
}

export const DEFAULT_VIEW_ORDER_FINANCIAL_LABELS: ViewOrderFinancialLabels = {
  productsSubtotal: "Products subtotal",
  totalDiscount: "Discount",
  packagingFee: "Packaging",
  shipping: "Shipping",
  salesTax: "Sales tax",
  grandTotal: "Grand total",
};

const getOrdinalSuffix = (day: number): string => {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
};

const formatOrderPlacedAt = (
  value: string | number | Date | null | undefined,
  emptyLabel: string,
  locale = "en-US",
  timeZone?: string,
): string => {
  if (value == null || value === "") return emptyLabel;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  try {
    const parts = new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      ...(timeZone ? { timeZone } : {}),
    }).formatToParts(date);
    const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
    const dayNum = Number(get("day"));
    const day = Number.isFinite(dayNum) ? `${dayNum}${getOrdinalSuffix(dayNum)}` : get("day");
    const month = get("month");
    const year = get("year");
    const hour = get("hour");
    const minute = get("minute");
    const dayPeriod = get("dayPeriod").toUpperCase();
    return `${day} ${month} ${year}, ${hour}:${minute} ${dayPeriod}`;
  } catch {
    return String(value);
  }
};

export interface ViewOrderShipment extends Partial<FulfillmentShipment> {
  shipmentId?: number | string;
  fulfillmentLocationName?: string;
  packageName?: string;
  packageId?: number;
  packageType?: string;
  courierName?: string;
  serviceName?: string;
  shippingCost?: number;
  estimatedDeliveryDays?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  status?: string;
  estimatedDeliveryDate?: string;
  selectedCourier?: FulfillmentCourier;
}

export interface ViewOrderShippingAddress {
  nameOnAddress?: string;
  streetAddress?: string;
  streetAddress2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface ViewOrderPaymentMethod extends Partial<GridPaymentDetailsData> {
  brand?: string;
  last4?: string;
  cardholderName?: string;
  status?: string;
  transactionId?: string;
}

export interface ViewOrderData {
  storefrontOrderId: number | string;
  clientId?: number;
  clientName?: string;
  webTemplateId?: number;
  webTemplateName?: string;
  orderStatus: string;
  currency?: string;
  productsSubtotal?: number;
  totalDiscount?: number;
  appliedPromo?: AppliedPromoSummary | null;
  promoCode?: string;
  promoDiscount?: number;
  packagingFee?: number;
  totalShipping?: number;
  insuranceFee?: number;
  salesTax?: number;
  grandTotal: number;
  customerFirstName?: string;
  customerLastName?: string;
  customerName?: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress?: ViewOrderShippingAddress;
  lines?: readonly ViewOrderItem[];
  shipments?: readonly ViewOrderShipment[];
  paymentMethod?: ViewOrderPaymentMethod;
  notes?: string;
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewOrderLabels {
  title: string;
  subtitle?: string;
  customerTitle: string;
  customerSubtitle?: string;
  itemsTitle: string;
  itemsSubtitle?: string;
  shipmentsTitle: string;
  shipmentsSubtitle?: string;
  financialsTitle: string;
  financialsSubtitle?: string;
  costBreakdownHeading: string;
  productCountSingular: string;
  productCountPlural: string;
  savingsPrefix: string;
  financialBreakdown?: Partial<ViewOrderFinancialLabels>;
  paymentTitle?: string;
  notesTitle?: string;
  notesSubtitle?: string;
  audit: AuditTrailCardLabels;
  orderId: string;
  client: string;
  storefront: string;
  status: string;
  currency: string;
  placedAt: string;
  empty: string;
}

export interface ViewOrderDetailsIcons {
  details?: OpsIconValue;
  orderId?: OpsIconValue;
  client?: OpsIconValue;
  storefront?: OpsIconValue;
  currency?: OpsIconValue;
  placedAt?: OpsIconValue;
  customer?: OpsIconValue;
  items?: OpsIconValue;
  shipments?: OpsIconValue;
  financials?: OpsIconValue;
  financialLineIcons?: OrderSummaryLineIcons;
  financialTotalIcon?: OpsIconValue;
  payment?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
}

function OrderFieldLabel({
  label,
  icon,
  fallback,
}: {
  label: string;
  icon?: OpsIconValue;
  fallback: ReactNode;
}): JSX.Element {
  return (
    <span className={styles.fieldLabel}>
      <span className={styles.fieldLabelIcon} aria-hidden="true">{resolveOpsIcon(icon, fallback)}</span>
      <span>{label}</span>
    </span>
  );
}

export const DEFAULT_VIEW_ORDER_LABELS: ViewOrderLabels = {
  title: "Order details",
  subtitle: "Storefront order status, channel context, and customer placement summary.",
  customerTitle: "Customer & shipping address",
  customerSubtitle: "Recipient contact info and destination address.",
  itemsTitle: "Order items",
  itemsSubtitle: "SKUs, variants, quantities, and unit pricing.",
  shipmentsTitle: "Shipments",
  shipmentsSubtitle: "Packages, pickup locations, and selected carrier services.",
  financialsTitle: "Financial summary",
  financialsSubtitle: "Subtotals, shipping, taxes, and payment settlement.",
  financialBreakdown: DEFAULT_VIEW_ORDER_FINANCIAL_LABELS,
  costBreakdownHeading: "Cost breakdown",
  productCountSingular: "product",
  productCountPlural: "products",
  savingsPrefix: "You saved ",
  paymentTitle: "Payment method",
  notesTitle: "Internal notes",
  notesSubtitle: "Customer delivery instructions and fulfillment context.",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  orderId: "Order ID",
  client: "Client",
  storefront: "Storefront",
  status: "Status",
  currency: "Currency",
  placedAt: "Placed at",
  empty: "—",
};

export interface ViewOrderDetailsProps extends OpsViewFieldsProps {
  data: ViewOrderData;
  labels?: Partial<ViewOrderLabels>;
  icons?: ViewOrderDetailsIcons;
  /** Shared ProductGrid configuration for the products present in this order. */
  productGrid?: ViewOrderProductGridOptions;
  /** Shared labels for the expandable fulfillment shipment cards. */
  shipmentLabels?: Partial<FulfillmentShipmentCardLabels>;
  /** Controls the shared financial summary card surface. Defaults to true. */
  financialsCard?: boolean;
  /** Optional insurance service for viewing shipment photos, claims, and claim chat. */
  insuranceService?: InsuranceService;
  /** Applied promo code and discount summary for the order. */
  appliedPromo?: AppliedPromoSummary | null;
}

const statusTone = (status: string): "green" | "amber" | "rose" | "blue" | "neutral" => {
  const norm = status.toUpperCase();
  if (norm === "PAID" || norm === "COMPLETED" || norm === "DELIVERED") return "green";
  if (norm === "PENDING_PAYMENT" || norm === "PENDING") return "amber";
  if (norm === "CANCELLED" || norm === "PAYMENT_FAILED") return "rose";
  if (norm === "PROCESSING" || norm === "FULFILLED" || norm === "SHIPPED") return "blue";
  return "neutral";
};

/**
 * Enterprise read-only Customer Storefront Order view matching SimpliShelf-Admin standards
 * with master cards for order specifications, customer destination address, items breakdown,
 * shipment dispatch status, financial total & payment wallet details, and audit trail.
 */
export function ViewOrderDetails({
  data,
  labels: suppliedLabels,
  icons,
  productGrid,
  shipmentLabels: suppliedShipmentLabels,
  financialsCard = true,
  insuranceService,
  appliedPromo: suppliedAppliedPromo,
  detailFields,
  className,
  style,
  testId = "view-order-details",
}: Readonly<ViewOrderDetailsProps>): JSX.Element {
  const labels: ViewOrderLabels = {
    ...DEFAULT_VIEW_ORDER_LABELS,
    ...suppliedLabels,
    audit: { ...DEFAULT_VIEW_ORDER_LABELS.audit, ...suppliedLabels?.audit },
  };
  const shipmentLabels: FulfillmentShipmentCardLabels = {
    ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS,
    ...suppliedShipmentLabels,
    courierLabels: {
      ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS.courierLabels,
      ...suppliedShipmentLabels?.courierLabels,
      metadata: {
        ...DEFAULT_FULFILLMENT_SHIPMENT_CARD_LABELS.courierLabels.metadata,
        ...suppliedShipmentLabels?.courierLabels?.metadata,
      },
    },
  };
  const format = (value: unknown): string =>
    value == null || value === "" ? labels.empty : String(value);

  const formatCurrency = (amount: number | undefined): string => {
    if (amount === undefined || amount === null) return "—";
    const cur = data.currency ?? "USD";
    return new Intl.NumberFormat("en-US", { style: "currency", currency: cur }).format(amount);
  };

  const customerName = data.customerName ?? [data.customerFirstName, data.customerLastName].filter(Boolean).join(" ");
  const address = data.shippingAddress;
  const payment = data.paymentMethod;
  const financialLabels = { ...DEFAULT_VIEW_ORDER_FINANCIAL_LABELS, ...labels.financialBreakdown };
  const customerPhone = data.customerPhone ? formatOpsPhoneDisplay(data.customerPhone) : undefined;
  const orderLines = useMemo<GridValidRowModel[]>(
    () =>
      (data.lines ?? []).map((line, index) => {
        const variantParts = line.variant?.split("·").map((part) => part.trim()) ?? [];
        const productImages = line.images?.length
          ? line.images
          : line.image
            ? [line.image]
            : [];
        const images = productImages.map((image) => typeof image === "string"
          ? { url: image, label: line.title, alt: line.title }
          : { ...image, url: image.url ?? image.src, alt: image.alt ?? image.label ?? line.title });
        const existingDetails = (line as { productDetails?: Record<string, unknown> }).productDetails;
        return {
          ...(line as unknown as Record<string, unknown>),
          id: `${line.productId ?? line.sku}-${index}`,
          productId: line.productId,
          sku: line.sku,
          title: line.title,
          brand: line.brand,
          category: line.category,
          quantity: line.quantity,
          unitPrice: line.unitPrice,
          lineTotal: line.lineTotal ?? line.quantity * line.unitPrice,
          variant: line.variant,
          productDetails: existingDetails ?? {
            productId: line.productId,
            title: line.title,
            brand: line.brand,
            sku: line.sku,
            category: line.category,
            sizeLabel: variantParts[0],
            colorLabel: variantParts[1],
            images,
          },
          variants: line.variants ?? (line.variant ? [{
            productId: line.productId,
            productVariantId: line.productId ?? index + 1,
            sku: line.sku,
            sizeLabel: variantParts[0] ?? line.variant,
            colorLabel: variantParts[1],
            price: line.unitPrice,
            currency: data.currency ?? "USD",
            images: line.image ? { main: line.image } : undefined,
          } as ProductVariantGridInfo] : []),
        };
      }),
    [data.currency, data.lines],
  );
  const shipmentEntries = (data.shipments ?? []).map((shipment, shipmentIndex) => {
    const orderProducts: FulfillmentShipment["products"] = shipment.products ?? (data.shipments?.length === 1
      ? orderLines.map((line, lineIndex) => {
        const productId = Number(line.productId ?? lineIndex + 1);
        const productVariantId = Number(line.variants?.[0]?.productVariantId ?? productId);
        const image = typeof line.image === "string" ? line.image : undefined;
        const variantParts = String(line.variant ?? "").split("·").map((part: string) => part.trim());
        return {
          product: { productId, title: String(line.title ?? "Order product"), mainImageUrl: image },
          productVariantId,
          variant: {
            productVariantId,
            sizeLabel: variantParts[0],
            colorLabel: variantParts[1],
            sku: String(line.sku ?? ""),
            price: Number(line.unitPrice ?? 0),
            currency: data.currency ?? "USD",
            images: image ? { main: image } : undefined,
          },
          allocatedQuantity: Number(line.quantity ?? 0),
        };
      })
      : []);
    const totalQuantity = shipment.totalQuantity ?? orderProducts.reduce(
      (sum, product) => sum + product.allocatedQuantity,
      0,
    );
    const productWeight = orderProducts.reduce((sum, product) => {
      const matchingOrderLine = orderLines.find((line) => Number(line.productId) === product.product.productId);
      const variant = matchingOrderLine?.variants?.[0] as ProductVariantGridInfo | undefined;
      return sum + Number(variant?.weightKgs ?? 0.5) * product.allocatedQuantity;
    }, 0);
    const totalWeightKgs = shipment.totalWeightKgs ?? productWeight + 0.25 * Math.max(1, shipment.packagesUsed?.length ?? 1);
    const packagesUsed = shipment.packagesUsed?.length
      ? shipment.packagesUsed
      : [{
        packageInfo: {
          packageId: shipment.packageId ?? shipmentIndex + 1,
          packageName: shipment.packageName ?? "Shipment package",
          packageType: shipment.packageType ?? "Parcel",
          pricePerUnit: shipment.packagingCost ?? (data.packagingFee ?? 0) / Math.max(1, data.shipments?.length ?? 1),
        },
        quantityUsed: 1,
        totalCost: shipment.packagingCost ?? (data.packagingFee ?? 0) / Math.max(1, data.shipments?.length ?? 1),
        totalWeightKgs,
        productDetails: orderProducts.map((product) => ({
          productId: product.product.productId,
          productVariantId: product.productVariantId,
          quantity: product.allocatedQuantity,
        })),
      }];
    const selectedCourier: FulfillmentCourier | undefined = shipment.selectedCourier
      ?? shipment.availableCouriers?.[0]
      ?? (shipment.courierName
        ? {
          courierCompanyId: shipmentIndex + 1,
          courierName: shipment.courierName,
          courierType: shipment.serviceName ?? "Standard",
          rate: shipment.shippingCost ?? (data.totalShipping ?? 0) / Math.max(1, data.shipments?.length ?? 1),
          estimatedDeliveryDays: shipment.estimatedDeliveryDays ?? shipment.estimatedDeliveryDate ?? "Not provided",
          edd: shipment.estimatedDeliveryDate,
        }
        : undefined);
    const fulfillmentShipment: FulfillmentShipment = {
      pickupLocation: shipment.pickupLocation ?? {
        pickupLocationId: shipmentIndex + 1,
        addressNickName: shipment.fulfillmentLocationName,
      },
      totalWeightKgs,
      totalQuantity,
      products: orderProducts,
      packagesUsed,
      packagingCost: shipment.packagingCost ?? packagesUsed.reduce((sum, packageUsed) => sum + packageUsed.totalCost, 0),
      availableCouriers: shipment.availableCouriers ?? (selectedCourier ? [selectedCourier] : []),
    };
    return { shipment: fulfillmentShipment, selectedCourier };
  });
  const formatSummaryCurrency = (amount: number | undefined): string =>
    amount == null ? "—" : formatCurrency(amount);
  const productsSubtotal = data.productsSubtotal ?? orderLines.reduce((sum, line) => sum + Number(line.lineTotal ?? 0), 0);
  const resolvedPromo: AppliedPromoSummary | null =
    suppliedAppliedPromo ??
    data.appliedPromo ??
    (data.promoCode && (data.promoDiscount ?? 0) > 0
      ? { code: data.promoCode, discountAmount: Number(data.promoDiscount) }
      : null);
  const promoDiscount = resolvedPromo && resolvedPromo.discountAmount > 0 ? resolvedPromo.discountAmount : 0;
  const totalSavings = (data.totalDiscount ?? 0) + promoDiscount;
  const financialLines: OrderSummaryLine[] = [
    { id: "products-subtotal", label: financialLabels.productsSubtotal, value: formatSummaryCurrency(productsSubtotal), icon: icons?.financialLineIcons?.productsSubtotal },
    ...(data.totalDiscount != null && data.totalDiscount > 0
      ? [{ id: "discount", label: financialLabels.totalDiscount, value: `-${formatCurrency(data.totalDiscount)}`, icon: icons?.financialLineIcons?.totalDiscount, tone: "discount" as const }]
      : []),
    ...(resolvedPromo && promoDiscount > 0
      ? [{
          id: "promo-discount",
          label: `Promo (${resolvedPromo.code})`,
          detail: resolvedPromo.discountLabel || resolvedPromo.title,
          value: `-${formatCurrency(promoDiscount)}`,
          icon: <LocalOfferOutlinedIcon fontSize="small" aria-hidden="true" />,
          tone: "discount" as const,
        }]
      : []),
    ...(data.packagingFee != null
      ? [{ id: "packaging", label: financialLabels.packagingFee, value: formatCurrency(data.packagingFee), icon: icons?.financialLineIcons?.packagingFee }]
      : []),
    ...(data.totalShipping != null
      ? [{ id: "shipping", label: financialLabels.shipping, value: formatCurrency(data.totalShipping), icon: icons?.financialLineIcons?.shipping }]
      : []),
    ...(data.insuranceFee != null && data.insuranceFee > 0
      ? [{ id: "insurance", label: "Insurance", value: formatCurrency(data.insuranceFee), icon: <VerifiedUserOutlinedIcon fontSize="small" aria-hidden="true" /> }]
      : []),
    ...(data.salesTax != null
      ? [{ id: "sales-tax", label: financialLabels.salesTax, value: formatCurrency(data.salesTax), icon: icons?.financialLineIcons?.salesTax }]
      : []),
  ];
  const productGridOptions = useMemo<ViewOrderProductGridOptions>(() => {
    return {
      ...productGrid,
      gridKey: productGrid?.gridKey ?? "view-order-products",
      dataTestId: productGrid?.dataTestId ?? `${testId}-items-grid`,
      disableViews: true,
      hideIncludeDeleted: true,
      showActionsColumn: false,
      gridPreferenceDefaultPageSize: productGrid?.gridPreferenceDefaultPageSize ?? 10,
      variantDetails: productGrid?.variantDetails
        ? {
            quantityVisible: true,
            quantityEditable: false,
            ...productGrid.variantDetails,
          }
        : undefined,
    };
  }, [productGrid, testId]);

  return (
    <div
      className={`${styles.root} ${className ?? ""}`.trim()}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {/* Master Card 1: Order Details & Status */}
      <section className={styles.card} data-testid={`${testId}-details-card`} data-test-id={`${testId}-details-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.details, <ShoppingBagOutlinedIcon />)} {labels.title}
          </OpsText>
          {labels.subtitle && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt><OrderFieldLabel label={labels.orderId} icon={icons?.orderId} fallback={<ReceiptLongOutlinedIcon />} /></dt>
            <dd style={{ color: "#087d70", fontWeight: 700, fontSize: "1.05rem" }}>
              {typeof data.storefrontOrderId === "number" ? `#ORD-${data.storefrontOrderId}` : String(data.storefrontOrderId)}
            </dd>
          </div>
          <div className={styles.field}>
            <dt><OrderFieldLabel label={labels.client} icon={icons?.client} fallback={<BusinessOutlinedIcon />} /></dt>
            <dd style={{ fontWeight: 600 }}>{format(data.clientName ?? (data.clientId ? `Client #${data.clientId}` : "Direct Retail"))}</dd>
          </div>
          <div className={styles.field}>
            <dt><OrderFieldLabel label={labels.storefront} icon={icons?.storefront} fallback={<ShoppingBagOutlinedIcon />} /></dt>
            <dd>{format(data.webTemplateName ?? (data.webTemplateId ? `Storefront #${data.webTemplateId}` : "US Online Storefront"))}</dd>
          </div>
          <div className={styles.field}>
            <dt><OrderFieldLabel label={labels.currency} icon={icons?.currency} fallback={<CurrencyExchangeOutlinedIcon />} /></dt>
            <dd>{format(data.currency ?? "USD")}</dd>
          </div>
          <div className={styles.field}>
            <dt><OrderFieldLabel label={labels.placedAt} icon={icons?.placedAt} fallback={<EventAvailableOutlinedIcon />} /></dt>
            <dd>{formatOrderPlacedAt(data.createdAt, labels.empty, labels.audit?.locale ?? "en-US", labels.audit?.timeZone)}</dd>
          </div>
        </dl>

        <div className={styles.flags}>
          <GridChip label={data.orderStatus} tone={statusTone(data.orderStatus)} size="medium" />
        </div>
      </section>

      {/* Master Card 2: Customer & Shipping Contact */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            {resolveOpsIcon(icons?.customer, <PlaceOutlinedIcon />)} {labels.customerTitle}
          </OpsText>
          {labels.customerSubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.customerSubtitle}
            </OpsText>
          )}
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
            gap: 16,
          }}
        >
          <ContactDetailsCard
            data={{ name: customerName, email: data.customerEmail, phone: data.customerPhone, countryCode: customerPhone?.countryCode }}
            phoneDisplay={customerPhone?.display}
            phoneFlag={customerPhone?.flag}
            showNameIcon={false}
            labels={{ emptyValue: labels.empty }}
            testId={`${testId}-customer-contact`}
          />

          {/* Delivery Destination Box */}
          <div
            style={{
              padding: 18,
              borderRadius: 12,
              border: "1px solid #dce9df",
              backgroundColor: "#f9fcf9",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <GridChip label="Delivery Destination" tone="teal" size="small" />
            </div>
            <div style={{ fontSize: "0.92rem", color: "#2d4a3a", lineHeight: 1.6 }}>
              {address?.streetAddress && <div>{address.streetAddress}</div>}
              {address?.streetAddress2 && <div style={{ color: "#617d6e" }}>{address.streetAddress2}</div>}
              <div>
                {[address?.city, address?.state, address?.postalCode].filter(Boolean).join(", ")}
              </div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>
                {address?.country ?? "United States"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Master Card 3: Ordered Products */}
      {data.lines && data.lines.length > 0 && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.items, <ShoppingCartOutlinedIcon />)} {labels.itemsTitle}
            </OpsText>
            {labels.itemsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.itemsSubtitle}
              </OpsText>
            )}
          </header>

          <PickupLocationInventoryGrid
            variant="products"
            rows={orderLines}
            options={productGridOptions}
            toolbarTopPadding={0}
            className="view-order-details-items-grid"
            testId={`${testId}-items-grid`}
          />
        </section>
      )}

      {/* Master Card 4: Shipments Fulfillment */}
      {data.shipments && data.shipments.length > 0 && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.shipments, <LocalShippingOutlinedIcon />)} {labels.shipmentsTitle}
            </OpsText>
            {labels.shipmentsSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.shipmentsSubtitle}
              </OpsText>
            )}
          </header>

          <FulfillmentShipmentCard
            shipments={shipmentEntries.map((entry) => entry.shipment)}
            selectedCouriers={shipmentEntries.map((entry) => entry.selectedCourier)}
            onSelectCourier={() => undefined}
            currency={data.currency ?? "USD"}
            labels={shipmentLabels}
            readOnly
            selectedCourierOnly
            defaultExpanded={false}
            testId={`${testId}-shipments`}
          />
        </section>
      )}

      {/* Master Card 4b: Insurance & Claims */}
      {orderInsuranceFee(data as unknown as Record<string, unknown>) > 0 && (
        <OrderInsuranceSection
          shipments={insuranceShipments(data as unknown as Record<string, unknown>)}
          insuranceFee={orderInsuranceFee(data as unknown as Record<string, unknown>)}
          currency={data.currency ?? "USD"}
          insuranceService={insuranceService}
          testId={`${testId}-insurance`}
        />
      )}

      {/* Master Card 5: Financial Breakdown & Payment Wallet Card */}
      <OrderSummaryCard
        card={financialsCard}
        title={labels.financialsTitle}
        icon={icons?.financials ? resolveOpsIcon(icons.financials, <ReceiptLongOutlinedIcon />) : undefined}
        description={labels.financialsSubtitle}
        ariaLabel={labels.financialsTitle}
        itemCount={data.lines?.length}
        lines={financialLines}
        totalLabel={financialLabels.grandTotal}
        totalIcon={icons?.financialTotalIcon}
        total={formatCurrency(data.grandTotal)}
        savings={totalSavings > 0 ? formatCurrency(totalSavings) : undefined}
        labels={{
          costBreakdownHeading: labels.costBreakdownHeading,
          productCountSingular: labels.productCountSingular,
          productCountPlural: labels.productCountPlural,
          savingsPrefix: labels.savingsPrefix,
        }}
        testId={`${testId}-financials-card`}
      />

      {payment && (
        <section className={styles.card}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.payment, <CreditCardOutlinedIcon />)} {labels.paymentTitle ?? "Payment method"}
            </OpsText>
          </header>
          <GridPaymentDetailsCell
            data={{
              paymentId: payment.paymentId ?? data.storefrontOrderId,
              paymentType: payment.paymentType ?? "PAYMENT",
              paymentStatus: payment.paymentStatus ?? payment.status ?? "CAPTURED",
              paymentGateway: payment.paymentGateway ?? "STRIPE",
              currency: payment.currency ?? data.currency ?? "USD",
              orderAmount: payment.orderAmount ?? data.grandTotal,
              amountPaid: payment.amountPaid ?? data.grandTotal,
              settlementStatus: payment.settlementStatus ?? "SETTLED",
              paymentMethod: payment.paymentMethod ?? "CARD",
              cardNetwork: payment.cardNetwork ?? payment.brand ?? "Visa",
              cardLast4: payment.cardLast4 ?? payment.last4 ?? "4242",
              cardType: payment.cardType ?? "Credit",
              stripePaymentIntentId: payment.stripePaymentIntentId ?? payment.transactionId,
              referenceNumber: payment.referenceNumber ?? payment.transactionId,
              paymentDate: payment.paymentDate ?? (typeof data.createdAt === "number" ? new Date(data.createdAt).toISOString() : data.createdAt),
              ...payment,
            }}
            testId={`${testId}-payment-details`}
          />
        </section>
      )}

      {/* Master Card 6: Internal Notes (optional) */}
      {data.notes && (
        <section className={styles.card} data-testid={`${testId}-internal-notes`} data-test-id={`${testId}-internal-notes`}>
          <header className={styles.header}>
            <OpsText kind="heading" component="h3">
              {resolveOpsIcon(icons?.notes, <NotesOutlinedIcon />)} {labels.notesTitle ?? "Internal notes"}
            </OpsText>
            {labels.notesSubtitle && (
              <OpsText kind="secondary" component="p">
                {labels.notesSubtitle}
              </OpsText>
            )}
          </header>
          <div className={styles.notesCard} data-testid={`${testId}-internal-notes-content`} data-test-id={`${testId}-internal-notes-content`}>
            <p className={styles.notes} data-testid={`${testId}-internal-notes-value`} data-test-id={`${testId}-internal-notes-value`}>{data.notes}</p>
          </div>
        </section>
      )}

      {/* Master Card 7: Record Activity / Audit Trail */}
      <AuditTrailCard
        createdBy={data.createdBy}
        createdAt={data.createdAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
        labels={labels.audit}
        icon={resolveOpsIcon(icons?.audit)}
        testId={`${testId}-audit`}
      />
    </div>
  );
}

export { ViewOrderDetails as ViewOrder };
