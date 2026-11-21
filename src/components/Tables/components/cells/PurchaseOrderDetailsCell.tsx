import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import ArrowUpwardRoundedIcon from "@mui/icons-material/ArrowUpwardRounded";
import type { SuperDataGridPurchaseOrderDetailsValue } from "../../types";
import styles from "../../styles/predefined-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface PurchaseOrderDetailsCellProps {
  value: unknown;
}

function toRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function toText(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return "";
}

function normalizeToneKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const STATUS_TONES: Record<string, string> = {
  draft: styles.purchaseOrderStatusDraft,
  pendingapproval: styles.purchaseOrderStatusPending,
  approved: styles.purchaseOrderStatusApproved,
  approvedwithpartialpayment: styles.purchaseOrderStatusWarning,
  rejected: styles.purchaseOrderStatusError,
  senttovendor: styles.purchaseOrderStatusInfo,
  acknowledged: styles.purchaseOrderStatusInfo,
  inproduction: styles.purchaseOrderStatusActive,
  shipped: styles.purchaseOrderStatusInfo,
  partiallyreceived: styles.purchaseOrderStatusWarning,
  received: styles.purchaseOrderStatusSuccess,
  completed: styles.purchaseOrderStatusSuccess,
  cancelled: styles.purchaseOrderStatusError,
  onhold: styles.purchaseOrderStatusWarning,
};

const PRIORITY_TONES: Record<string, string> = {
  low: styles.purchaseOrderPriorityLow,
  normal: styles.purchaseOrderPriorityLow,
  medium: styles.purchaseOrderPriorityMedium,
  high: styles.purchaseOrderPriorityHigh,
  urgent: styles.purchaseOrderPriorityUrgent,
};

export default function PurchaseOrderDetailsCell({ value }: Readonly<PurchaseOrderDetailsCellProps>) {
  const cellLabels = useSuperDataGridLabels().cells;
  const labels = cellLabels.purchaseOrderDetails;
  const record = toRecord(value) as SuperDataGridPurchaseOrderDetailsValue | null;
  const id = toText(record?.purchaseOrderNumber);
  const vendor = toText(record?.vendor);
  const status = toText(record?.status);
  const priority = toText(record?.priority);
  const expectedDelivery = toText(record?.expectedDelivery) || labels.notScheduled;
  const statusTone = STATUS_TONES[normalizeToneKey(status)] ?? styles.purchaseOrderStatusDraft;
  const priorityTone = PRIORITY_TONES[normalizeToneKey(priority)] ?? styles.purchaseOrderPriorityDefault;

  return (
    <article className={styles.purchaseOrderDetails} aria-label={id ? labels.accessibleNameTemplate.replace("{id}", id) : labels.title}>
      <div className={styles.purchaseOrderHeader}>
        <span className={styles.purchaseOrderHeaderIcon} aria-hidden="true">
          <DescriptionOutlinedIcon />
        </span>
        <span className={styles.purchaseOrderEyebrow}>{labels.title}</span>
        {status && <span className={`${styles.purchaseOrderStatus} ${statusTone}`}>{status}</span>}
      </div>

      <div className={styles.purchaseOrderTitleRow}>
        <span className={styles.purchaseOrderNumber}>{id ? `${labels.idPrefix}${id}` : labels.emptyId}</span>
        {priority && (
          <span className={`${styles.purchaseOrderPriority} ${priorityTone}`}>
            <ArrowUpwardRoundedIcon aria-hidden="true" />
            {labels.priorityTemplate.replace("{priority}", priority)}
          </span>
        )}
      </div>

      <div className={styles.purchaseOrderVendor}>
        <StorefrontOutlinedIcon aria-hidden="true" className={styles.purchaseOrderVendorIcon} />
        <span className={styles.purchaseOrderVendorDetails}>
          <span className={styles.purchaseOrderMetaLabel}>{labels.vendor}</span>
          <span className={styles.purchaseOrderMetaValue} title={vendor}>{vendor || cellLabels.emptyValue}</span>
        </span>
      </div>

      <div className={styles.purchaseOrderDelivery}>
        <span className={styles.purchaseOrderDeliveryIcon} aria-hidden="true">
          <LocalShippingOutlinedIcon />
        </span>
        <span className={styles.purchaseOrderDeliveryDetails}>
          <span className={styles.purchaseOrderMetaLabel}>{labels.expectedDelivery}</span>
          <span className={styles.purchaseOrderMetaValue}>{expectedDelivery}</span>
        </span>
      </div>
    </article>
  );
}
