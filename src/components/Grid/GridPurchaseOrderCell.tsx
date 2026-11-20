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
  const expectedDelivery = textOf(source?.expectedDelivery) || labels.unscheduled || "Not scheduled";

  if (!orderNumber && !vendor && !status && !priority && !source?.expectedDelivery) {
    return isCard ? (
      <div className={`${styles.gridPurchaseOrderCell} ${styles.gridPurchaseOrderCellCard} ${className ?? ""}`.trim()} data-test-id={testId}>
        <OpsText kind="secondary" component="span">—</OpsText>
      </div>
    ) : (
      <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>—</OpsText>
    );
  }

  return (
    <div
      className={`${styles.gridPurchaseOrderCell} ${isCard ? styles.gridPurchaseOrderCellCard : ""} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      <div className={styles.gridPurchaseOrderHeader}>
        <span className={styles.gridPurchaseOrderIcon} aria-hidden="true"><DescriptionOutlinedIcon /></span>
        <OpsText kind="overline" component="span" className={styles.gridPurchaseOrderEyebrow}>{labels.heading ?? "Purchase order"}</OpsText>
        {status && <GridChip label={status} color={statusColor(status)} dot title={status} />}
      </div>
      <div className={styles.gridPurchaseOrderTitleRow}>
        <OpsText kind="subheader" component="span" className={styles.gridPurchaseOrderNumber}>
          {orderNumber ? `PO #${orderNumber}` : "PO —"}
        </OpsText>
        {priority && (
          <GridChip
            label={/priority/i.test(priority) ? priority : `${priority} priority`}
            color={priorityColor(priority)}
            variant="soft"
            leadingIcon={<ArrowUpwardRoundedIcon />}
          />
        )}
      </div>
      <div className={styles.gridPurchaseOrderMeta}>
        {vendor && (
          <div className={styles.gridPurchaseOrderMetaItem}>
            <StorefrontOutlinedIcon aria-hidden="true" />
            <span className={styles.gridPurchaseOrderMetaContent}>
              <OpsText kind="caption" component="span">{labels.vendor ?? "Vendor"}</OpsText>
              <OpsText kind="body" component="span" className={styles.gridPurchaseOrderMetaValue} title={vendor}>{vendor}</OpsText>
            </span>
          </div>
        )}
        <div className={styles.gridPurchaseOrderMetaItem}>
          <LocalShippingOutlinedIcon aria-hidden="true" />
          <span className={styles.gridPurchaseOrderMetaContent}>
            <OpsText kind="caption" component="span">{labels.expectedDelivery ?? "Expected delivery"}</OpsText>
            <OpsText kind="body" component="span" className={styles.gridPurchaseOrderMetaValue}>{expectedDelivery}</OpsText>
          </span>
        </div>
      </div>
    </div>
  );
}

export default GridPurchaseOrderCell;
