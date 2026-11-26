import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { GridChip } from "./GridChip";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridPurchaseOrderCellData {
  purchaseOrderNumber?: string | number | null;
  vendor?: string | null;
  vendorNumber?: string | number | null;
  status?: string | null;
  priority?: string | null;
  expectedDelivery?: string | Date | null;
  currency?: string | null;
  /** Total amount in major currency units, for example 13440 means $13,440. */
  grandTotal?: number | string | null;
  /** Amount still due in the same currency and units as grandTotal. */
  pendingAmount?: number | string | null;
}

export interface GridPurchaseOrderCellLabels {
  heading?: string;
  vendor?: string;
  vendorNumber?: string;
  expectedDelivery?: string;
  unscheduled?: string;
  total?: string;
  balanceDue?: string;
  paidInFull?: string;
  emptyText?: string;
  purchaseOrderTemplate?: string;
  missingPurchaseOrder?: string;
  priorityTemplate?: string;
  locale?: string;
  timeZone?: string;
}

export interface GridPurchaseOrderCellProps {
  data?: GridPurchaseOrderCellData | null;
  value?: unknown;
  row?: unknown;
  labels?: GridPurchaseOrderCellLabels;
  className?: string;
  testId?: string;
  /**
   * Whether to render the purchase order inside a standalone OpsCards card surface
   * with borders, padding, and subtle elevation.
   * Default: false (for table/grid cell usage).
   */
  card?: boolean;
  withCard?: boolean;
  asCard?: boolean;
}

const recordOf = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const textOf = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toISOString();
  return "";
};

const numberOf = (value: unknown): number | undefined => {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

const humanize = (value: string): string =>
  value
    .replace(/[_-]+/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (
  value: unknown,
  locale = "en-US",
  timeZone?: string,
): string => {
  const text = textOf(value);
  if (!text) return "";

  const isDateValue = value instanceof Date || /^\d{4}-\d{2}-\d{2}(?:T|$)/.test(text);
  if (!isDateValue) return text;

  const date = value instanceof Date ? value : new Date(text);
  if (Number.isNaN(date.getTime())) return text;
  const includesTime = value instanceof Date || /T\d{2}:\d{2}/.test(text);
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(includesTime ? { hour: "numeric", minute: "2-digit" } : {}),
    ...(timeZone ? { timeZone } : {}),
  }).format(date);
};

const formatAmount = (amount: number, currency: string, locale: string): string => {
  if (!currency) {
    return new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(amount)}`;
  }
};

const interpolate = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

const statusColor = (status: string): string => {
  const key = status.toLowerCase().replace(/[^a-z]/g, "");
  if (["approved", "received", "completed"].includes(key)) return "#15803d";
  if (["rejected", "cancelled"].includes(key)) return "#be123c";
  if (["pendingapproval", "onhold", "approvedwithpartialpayment"].includes(key)) return "#b45309";
  if (["shipped", "senttovendor", "acknowledged", "inproduction", "partiallyreceived", "partiallyfulfilled"].includes(key)) return "#0369a1";
  if (["draft"].includes(key)) return "#64748b";
  return "#64748b";
};

const priorityColor = (priority: string): string => {
  const key = priority.toLowerCase();
  if (key.includes("urgent")) return "#be123c";
  if (key.includes("high")) return "#c2410c";
  if (key.includes("medium")) return "#2563eb";
  return "#64748b";
};

/** Purchase-order summary for a grid cell or standalone card. */
export function GridPurchaseOrderCell({
  data,
  value,
  row,
  labels = {},
  className,
  testId = "grid-purchase-order-cell",
  card,
  withCard,
  asCard,
}: Readonly<GridPurchaseOrderCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const rawRecord = (data ?? recordOf(value) ?? recordOf(row)) as Record<string, unknown> | undefined;
  const poDetails = recordOf(rawRecord?.purchaseOrderDetails);
  const orderSummary = recordOf(rawRecord?.orderSummary);
  const paymentsList = Array.isArray(rawRecord?.payments)
    ? (rawRecord.payments as Array<Record<string, unknown>>)
    : undefined;

  const rawOrderNumber = textOf(
    rawRecord?.purchaseOrderNumber ??
    poDetails?.purchaseOrderNumber ??
    rawRecord?.purchaseOrderId ??
    poDetails?.purchaseOrderId
  );
  const orderNumber = rawOrderNumber
    ? rawOrderNumber.startsWith("PO-") || rawOrderNumber.startsWith("PO #")
      ? rawOrderNumber
      : `PO-${rawOrderNumber}`
    : "";

  const vendor = textOf(
    rawRecord?.vendor ??
    poDetails?.vendor ??
    rawRecord?.vendorName ??
    rawRecord?.vendorNumber
  );
  const vendorNumber = textOf(
    rawRecord?.vendorNumber ??
    poDetails?.vendorNumber
  );
  const rawStatus = textOf(
    rawRecord?.status ??
    poDetails?.status ??
    rawRecord?.purchaseOrderStatus
  );
  const rawPriority = textOf(
    rawRecord?.priority ??
    poDetails?.priority ??
    orderSummary?.priority
  );
  const status = humanize(rawStatus);
  const priority = humanize(rawPriority);

  const expectedDeliveryRaw =
    rawRecord?.expectedDelivery ??
    poDetails?.expectedDelivery ??
    rawRecord?.expectedDeliveryDate ??
    poDetails?.expectedDeliveryDate ??
    orderSummary?.expectedDeliveryDate;
  const expectedDelivery =
    formatDate(expectedDeliveryRaw, labels.locale, labels.timeZone) ||
    labels.unscheduled ||
    "";

  const currency = textOf(
    rawRecord?.currency ??
    poDetails?.currency ??
    orderSummary?.currency ??
    paymentsList?.[0]?.currency ??
    "USD"
  );
  const grandTotal = numberOf(
    rawRecord?.grandTotal ??
    poDetails?.grandTotal ??
    orderSummary?.grandTotal
  );
  const capturedPaid = paymentsList
    ? paymentsList
        .filter((p) => String(p?.paymentStatus).toUpperCase() === "CAPTURED")
        .reduce((sum, p) => sum + (Number(p?.amountPaid) || 0), 0)
    : undefined;
  const pendingAmount = numberOf(
    rawRecord?.pendingAmount ??
    poDetails?.pendingAmount ??
    orderSummary?.pendingAmount ??
    (grandTotal !== undefined && capturedPaid !== undefined
      ? Math.max(0, Math.round((grandTotal - capturedPaid) * 100) / 100)
      : undefined)
  );

  const purchaseOrderTitle = orderNumber
    ? labels.purchaseOrderTemplate
      ? interpolate(labels.purchaseOrderTemplate, { number: orderNumber })
      : orderNumber
    : labels.missingPurchaseOrder;
  const priorityTitle = priority
    ? labels.priorityTemplate
      ? interpolate(labels.priorityTemplate, { priority })
      : priority
    : "";

  if (!orderNumber && !vendor && !vendorNumber && !status && !priority && !expectedDeliveryRaw && grandTotal === undefined && pendingAmount === undefined) {
    return isCard ? (
      <div className={`${styles.gridPurchaseOrderCell} ${styles.gridPurchaseOrderCellCard} ${className ?? ""}`.trim()} data-test-id={testId}>
        {labels.emptyText && <OpsText kind="secondary" component="span">{labels.emptyText}</OpsText>}
      </div>
    ) : (
      <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{labels.emptyText ?? ""}</OpsText>
    );
  }

  return (
    <div
      className={`${styles.gridPurchaseOrderCell} ${isCard ? styles.gridPurchaseOrderCellCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      <div className={styles.gridPurchaseOrderHeader}>
        <span className={styles.gridPurchaseOrderIcon} aria-hidden="true"><DescriptionOutlinedIcon /></span>
        <div className={styles.gridPurchaseOrderIdentity}>
          {labels.heading && <OpsText kind="overline" component="span" className={styles.gridPurchaseOrderEyebrow}>{labels.heading}</OpsText>}
          {purchaseOrderTitle && <OpsText kind="subheader" component="span" className={styles.gridPurchaseOrderNumber}>{purchaseOrderTitle}</OpsText>}
        </div>
        <div className={styles.gridPurchaseOrderBadges}>
          {rawStatus && <GridChip label={status} color={statusColor(rawStatus)} variant="soft" title={status} />}
          {priority && (
            <GridChip
              label={priorityTitle}
              color={priorityColor(priority)}
              variant="soft"
              leadingIcon={<ArrowUpwardRoundedIcon />}
            />
          )}
        </div>
      </div>
      <div className={styles.gridPurchaseOrderMeta}>
        {vendor && (
          <div className={styles.gridPurchaseOrderMetaItem}>
            <StorefrontOutlinedIcon aria-hidden="true" />
            <span className={styles.gridPurchaseOrderMetaContent}>
              {labels.vendor && <OpsText kind="caption" component="span">{labels.vendor}</OpsText>}
              <OpsText kind="body" component="span" className={styles.gridPurchaseOrderMetaValue} title={vendor}>{vendor}</OpsText>
              {vendorNumber && <OpsText kind="caption" component="span" className={styles.gridPurchaseOrderVendorNumber} title={vendorNumber}>{labels.vendorNumber ?? "Vendor #"} {vendorNumber}</OpsText>}
            </span>
          </div>
        )}
        {(expectedDelivery || labels.expectedDelivery) && <div className={styles.gridPurchaseOrderMetaItem}>
          <LocalShippingOutlinedIcon aria-hidden="true" />
          <span className={styles.gridPurchaseOrderMetaContent}>
            {labels.expectedDelivery && <OpsText kind="caption" component="span">{labels.expectedDelivery}</OpsText>}
            <OpsText kind="body" component="span" className={styles.gridPurchaseOrderMetaValue}>{expectedDelivery}</OpsText>
          </span>
        </div>}
      </div>
      {(grandTotal !== undefined || pendingAmount !== undefined) && (
        <div className={styles.gridPurchaseOrderFinancials}>
          {grandTotal !== undefined && (
            <div className={styles.gridPurchaseOrderFinancialItem}>
              <span className={styles.gridPurchaseOrderFinancialLabel}><AccountBalanceWalletOutlinedIcon aria-hidden="true" />{labels.total ?? "Order total"}</span>
              <strong className={styles.gridPurchaseOrderTotalValue}>{formatAmount(grandTotal, currency, labels.locale ?? "en-US")}</strong>
            </div>
          )}
          {pendingAmount !== undefined && (
            <div className={`${styles.gridPurchaseOrderFinancialItem} ${pendingAmount > 0 ? styles.gridPurchaseOrderBalanceDue : styles.gridPurchaseOrderPaid}`}>
              <span className={styles.gridPurchaseOrderFinancialLabel}>{pendingAmount > 0 ? labels.balanceDue ?? "Balance due" : "Payment status"}</span>
              <strong className={styles.gridPurchaseOrderBalanceValue}>
                {pendingAmount > 0 ? formatAmount(pendingAmount, currency, labels.locale ?? "en-US") : labels.paidInFull ?? "Paid in full"}
              </strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GridPurchaseOrderCell;
