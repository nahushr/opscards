import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import { OpsPressable } from "../../../Primitives/inputs";
import type { SuperDataGridPurchaseOrderResourcesValue, SuperDataGridPurchaseOrderResourceTab } from "../../types";
import styles from "../../styles/predefined-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface PurchaseOrderResourcesCellProps {
  value: unknown;
}

function toRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null;
}

function countLabel(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export default function PurchaseOrderResourcesCell({ value }: Readonly<PurchaseOrderResourcesCellProps>): JSX.Element {
  const cellLabels = useSuperDataGridLabels().cells;
  const labels = cellLabels.purchaseOrderResources;
  const record = toRecord(value) as SuperDataGridPurchaseOrderResourcesValue | null;
  if (!record) return <span>{cellLabels.emptyValue}</span>;

  const primaryResources: Array<{
    key: string;
    tab: SuperDataGridPurchaseOrderResourceTab;
    label: string;
    count?: number;
    countLabel?: string;
    icon: JSX.Element;
    tone: string;
    title: string;
    onClick: () => void;
  }> = [
    { key: "products", tab: "products", label: labels.product, count: record.productCount ?? 0, countLabel: countLabel(record.productCount ?? 0, labels.itemSingular, labels.itemPlural), icon: <ShoppingBagOutlinedIcon />, tone: styles.poResourceProducts, title: labels.productTitle, onClick: () => record.onOpen?.("products") },
    { key: "shipments", tab: "shipments", label: record.shipmentLabel || labels.shipments, count: record.shipmentCount ?? 0, countLabel: countLabel(record.shipmentCount ?? 0, labels.shipmentSingular, labels.shipmentPlural), icon: <LocalShippingOutlinedIcon />, tone: styles.poResourceShipments, title: labels.shipmentTitle, onClick: () => record.onOpen?.("shipments") },
    { key: "financials", tab: "financials", label: labels.financials, icon: <AccountBalanceWalletOutlinedIcon />, tone: styles.poResourceFinancials, title: labels.financialsTitle, onClick: () => record.onOpen?.("financials") },
    { key: "payments", tab: "payments", label: labels.payments, count: record.paymentCount ?? 0, countLabel: countLabel(record.paymentCount ?? 0, labels.paymentSingular, labels.paymentPlural), icon: <PaymentsOutlinedIcon />, tone: styles.poResourcePayments, title: labels.paymentTitle, onClick: () => record.onOpen?.("payments") },
  ];

  const fileResources: Array<{
    key: string;
    label: string;
    icon: JSX.Element;
    tone: string;
    disabled: boolean;
    title: string;
    ariaLabel: string;
    onClick: () => void | Promise<void>;
    count?: number;
    trailingIcon?: JSX.Element;
  }> = [
    {
      key: "pdf",
      label: record.pdfAvailable ? labels.pdf : labels.pdfUnavailable,
      icon: <PictureAsPdfOutlinedIcon />,
      tone: styles.poResourcePdf,
      disabled: !record.pdfAvailable || !record.onDownloadPdf,
      title: record.pdfAvailable ? labels.pdfTitle : record.isDeleted ? labels.deletedPdfTitle : labels.pendingPdfTitle,
      ariaLabel: record.pdfAvailable ? labels.pdfTitle : labels.pdfUnavailable,
      onClick: () => record.onDownloadPdf?.(),
    },
    {
      key: "attachments",
      label: labels.attachments,
      icon: <AttachFileOutlinedIcon />,
      tone: styles.poResourceAttachments,
      disabled: !record.attachmentsAvailable || !record.onDownloadAttachments,
      title: record.isDeleted ? labels.deletedAttachmentsTitle : (record.attachmentCount ?? 0) > 0 ? labels.attachmentsTitle : labels.emptyAttachmentsTitle,
      ariaLabel: labels.downloadAttachmentsTemplate.replace("{count}", countLabel(record.attachmentCount ?? 0, labels.fileSingular, labels.filePlural)),
      onClick: () => record.onDownloadAttachments?.(),
      count: record.attachmentCount ?? 0,
      trailingIcon: <DownloadOutlinedIcon />,
    },
  ];

  return (
    <div className={styles.purchaseOrderResources} aria-label={labels.accessibleName}>
      <div className={styles.purchaseOrderResourceRow}>
        {primaryResources.map((resource) => (
          <OpsPressable
            key={resource.key}
            type="button"
            className={`${styles.purchaseOrderResourcePill} ${resource.tone}`}
            aria-label={resource.countLabel
              ? labels.countAriaTemplate.replace("{label}", resource.label).replace("{count}", resource.countLabel)
              : resource.label}
            data-test-id={`purchase-order-resource-${resource.key}`}
            title={resource.title}
            onClick={(event) => {
              event.stopPropagation();
              resource.onClick();
            }}
          >
            <span className={styles.purchaseOrderResourceIcon} aria-hidden="true">{resource.icon}</span>
            <span className={styles.purchaseOrderResourceLabel}>{resource.label}</span>
            {resource.count !== undefined && <span className={styles.purchaseOrderResourceCount}>{resource.count}</span>}
          </OpsPressable>
        ))}
      </div>
      <div className={`${styles.purchaseOrderResourceRow} ${styles.purchaseOrderFileResourceRow}`}>
        {fileResources.map((resource) => (
          <OpsPressable
            key={resource.key}
            type="button"
            className={`${styles.purchaseOrderResourcePill} ${resource.tone}`}
            aria-label={resource.ariaLabel}
            data-test-id={`purchase-order-resource-${resource.key}`}
            title={resource.title}
            disabled={resource.disabled}
            onClick={(event) => {
              event.stopPropagation();
              void resource.onClick();
            }}
          >
            <span className={styles.purchaseOrderResourceIcon} aria-hidden="true">{resource.icon}</span>
            <span className={styles.purchaseOrderResourceLabel}>{resource.label}</span>
            {resource.count !== undefined && <span className={styles.purchaseOrderResourceCount}>{resource.count}</span>}
            {resource.trailingIcon && <span className={styles.purchaseOrderResourceTrailingIcon} aria-hidden="true">{resource.trailingIcon}</span>}
          </OpsPressable>
        ))}
      </div>
    </div>
  );
}
