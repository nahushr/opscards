import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import { GridChip } from "./GridChip";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export interface GridPurchaseOrderCellData {
  purchaseOrderNumber?: string | number | null;
  vendor?: string | null;
  status?: string | null;
  priority?: string | null;
  expectedDelivery?: string | Date | null;
}

export interface GridPurchaseOrderCellLabels {
  heading?: string;
  vendor?: string;
  expectedDelivery?: string;
  unscheduled?: string;
  emptyText?: string;
  purchaseOrderTemplate?: string;
  missingPurchaseOrder?: string;
  priorityTemplate?: string;
}

export interface GridPurchaseOrderCellProps {
  data?: GridPurchaseOrderCellData | null;
  value?: unknown;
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
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value.toLocaleDateString();
  return "";
};

const interpolate = (template: string, values: Record<string, string>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);

const statusColor = (status: string): string => {
  const key = status.toLowerCase().replace(/[^a-z]/g, "");
  if (["approved", "received", "completed"].includes(key)) return "#15803d";
  if (["rejected", "cancelled"].includes(key)) return "#be123c";
  if (["pendingapproval", "onhold", "partiallyreceived"].includes(key)) return "#b45309";
  if (["shipped", "senttovendor", "acknowledged", "inproduction"].includes(key)) return "#0369a1";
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
  labels = {},
  className,
  testId = "grid-purchase-order-cell",
  card,
  withCard,
  asCard,
}: Readonly<GridPurchaseOrderCellProps>): JSX.Element {
  const isCard = Boolean(card ?? withCard ?? asCard);
  const source = data ?? recordOf(value) as GridPurchaseOrderCellData | undefined;
  const orderNumber = textOf(source?.purchaseOrderNumber);
  const vendor = textOf(source?.vendor);
  const status = textOf(source?.status);
  const priority = textOf(source?.priority);
  const expectedDelivery = textOf(source?.expectedDelivery) || labels.unscheduled || "";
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

  if (!orderNumber && !vendor && !status && !priority && !source?.expectedDelivery) {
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
        {labels.heading && <OpsText kind="overline" component="span" className={styles.gridPurchaseOrderEyebrow}>{labels.heading}</OpsText>}
        {status && <GridChip label={status} color={statusColor(status)} title={status} />}
      </div>
      {(purchaseOrderTitle || priorityTitle) && <div className={styles.gridPurchaseOrderTitleRow}>
        {purchaseOrderTitle && <OpsText kind="subheader" component="span" className={styles.gridPurchaseOrderNumber}>{purchaseOrderTitle}</OpsText>}
        {priority && (
          <GridChip
            label={priorityTitle}
            color={priorityColor(priority)}
            variant="soft"
            leadingIcon={<ArrowUpwardRoundedIcon />}
          />
        )}
      </div>}
      <div className={styles.gridPurchaseOrderMeta}>
        {vendor && (
          <div className={styles.gridPurchaseOrderMetaItem}>
            <StorefrontOutlinedIcon aria-hidden="true" />
            <span className={styles.gridPurchaseOrderMetaContent}>
              {labels.vendor && <OpsText kind="caption" component="span">{labels.vendor}</OpsText>}
              <OpsText kind="body" component="span" className={styles.gridPurchaseOrderMetaValue} title={vendor}>{vendor}</OpsText>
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
    </div>
  );
}

export default GridPurchaseOrderCell;
