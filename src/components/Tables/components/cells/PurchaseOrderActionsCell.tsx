import { useContext } from "react";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CancelIcon from "@mui/icons-material/Cancel";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import GppBadOutlinedIcon from "@mui/icons-material/GppBadOutlined";
import { orderInsuranceFee } from "../../../OrderAndShipments/utils/insurance";
import { deriveOrderAndReturnStatus } from "../../../Grid/GridOrderStatusCell";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import {
  AppBox,
  AppTooltip,
  GridChip,
  OpsText,
} from "../../internal";
import { AppButton } from "../../../Primitives/inputs";
import { GridActionsCell, type GridActionDefinition } from "../GridActionsCell";
import EmailCell from "./EmailCell";
import { ShareActionsCell } from "./ShareActionsCell";
import { SuperDataGridContext } from "../../context/SuperDataGridContext";
import type { SuperDataGridLabels } from "../../types";
import styles from "../../styles/resource-cells.module.css";

export interface PurchaseOrderActionsDecisionUser {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
}

export interface PurchaseOrderActionsRowData {
  purchaseOrderId?: number;
  isDeleted?: boolean | null;
  deleted?: boolean | null;
  purchaseOrderStatus?: string | null;
  approvedByUser?: PurchaseOrderActionsDecisionUser | null;
  approvedDate?: string | Date | null;
  rejectedByUser?: PurchaseOrderActionsDecisionUser | null;
  rejectedDate?: string | Date | null;
  vendorNumber?: string | null;
  currency?: string | null;
  pendingAmount?: number | null;
  paymentStatus?: string | null;
  orderSummary?: {
    grandTotal?: number;
    pendingAmount?: number;
    currency?: string;
  } | null;
  lead?: {
    firstName?: string | null;
    lastName?: string | null;
    email?: string | null;
    phone?: string | null;
  } | null;
  purchaseOrder?: {
    purchaseOrderId?: number;
    deleted?: boolean | null;
    approvedDate?: string | Date | null;
    rejectedDate?: string | Date | null;
    vendorNumber?: string | null;
  } | null;
}

export interface PurchaseOrderApproveEvent {
  purchaseOrderId: number;
  vendorNumber?: string;
  grandTotal: number;
  pendingAmount: number;
  currency?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export interface PurchaseOrderActionsCellProps {
  rowData: PurchaseOrderActionsRowData;
  canView?: boolean;
  canUpdate?: boolean;
  canToggle?: boolean;
  viewHref?: string | ((id: number) => string);
  editHref?: string | ((id: number) => string);
  onView?: (purchaseOrderId: number) => void;
  onEdit?: (purchaseOrderId: number) => void;
  onTogglePurchaseOrder?: (purchaseOrderId: number) => void;
  onApprovePurchaseOrder?: (data: PurchaseOrderApproveEvent) => void;
  onCompletePayment?: (data: PurchaseOrderApproveEvent) => void;
  completePaymentLabel?: string;
  onRejectPurchaseOrder?: (purchaseOrderId: number) => void;
  onStartReturn?: (row: PurchaseOrderActionsRowData) => void;
  onInsurancePhotos?: (row: PurchaseOrderActionsRowData) => void;
  onStartClaim?: (row: PurchaseOrderActionsRowData) => void;
  onCreateLink?: (
    resource: string,
    resourceId?: number,
  ) => Promise<string | { url: string }>;
  onEmailLink?: (
    resource: string,
    resourceId: number | undefined,
    recipientEmail: string,
  ) => Promise<unknown>;
  shareLink?: string | null;
  formatDate?: (date: string | Date) => string;
  approvedStatuses?: Set<string> | string[];
  labels?: SuperDataGridLabels["cells"];
}

const DEFAULT_APPROVED_STATUSES = new Set([
  "APPROVED",
  "Approved",
  "IN_TRANSIT",
  "In transit",
  "DELIVERED",
  "Delivered",
  "PARTIALLY_DELIVERED",
  "Partially delivered",
  "RECEIVED",
  "Received",
  "COMPLETED",
  "Completed",
]);

const DEFAULT_CELL_LABELS: SuperDataGridLabels["cells"] = {
  emptyValue: "—",
  columnSortHint: "Click to sort",
  actions: {
    approved: "Approved",
    rejected: "Rejected",
    activate: "Activate",
    approve: "Approve",
    reject: "Reject",
    view: "View",
    edit: "Edit",
    deactivate: "Deactivate",
    delete: "Delete",
    share: "Share",
  },
  shareActions: {
    purchaseOrderResource: "Purchase order",
    share: "Share",
    createLink: "Create share link",
    copyLink: "Copy link",
    linkCopied: "Link copied to clipboard",
    emailLink: "Email link",
    whatsappLink: "Share via WhatsApp",
    emailTitleTemplate: "Email {resource}",
    closeEmailTemplate: "Close email {resource}",
    cancel: "Cancel",
    sendLink: "Send link",
    sending: "Sending…",
    descriptionTemplate: "Send this {resource} directly to an email address.",
    recipientEmail: "Recipient email",
    emailPlaceholder: "name@company.com",
    sendHelperText: "A secure share link will be emailed.",
    invalidEmail: "Please enter a valid email address.",
    emailSentTemplate: "Shared {resource} with {email}",
    copiedTemplate: "Copied {resource} link to clipboard",
    linkGenerationUnconfigured: "Share link generation is not configured.",
    emailUnconfigured: "Email sharing is not configured.",
    clipboardUnavailable: "Clipboard API is unavailable.",
    createLinkErrorTemplate: "Failed to create {resource} link.",
    copyLinkErrorTemplate: "Failed to copy {resource} link.",
    emailLinkErrorTemplate: "Failed to send {resource} email.",
    whatsappMessageTemplate: "Review {resource}: {url}",
    emptyValue: "—",
  },
} as unknown as SuperDataGridLabels["cells"];

function defaultFormatDate(date: string | Date): string {
  try {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleString(undefined, {
      month: "short",
      day: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(date);
  }
}

/**
 * Action and decision-badge cell for Purchase Orders, combining status badges,
 * approval/rejection triggers, standard CRUD actions, and link sharing.
 */
export function PurchaseOrderActionsCell({
  rowData,
  canView = true,
  canUpdate = true,
  canToggle = true,
  viewHref,
  editHref,
  onView,
  onEdit,
  onTogglePurchaseOrder,
  onApprovePurchaseOrder,
  onCompletePayment,
  completePaymentLabel = "Complete Payment",
  onRejectPurchaseOrder,
  onStartReturn,
  onInsurancePhotos,
  onStartClaim,
  onCreateLink,
  onEmailLink,
  shareLink,
  formatDate = defaultFormatDate,
  approvedStatuses = DEFAULT_APPROVED_STATUSES,
  labels: suppliedLabels,
}: Readonly<PurchaseOrderActionsCellProps>): JSX.Element {
  const context = useContext(SuperDataGridContext);
  const labels = suppliedLabels ?? context?.labels.cells ?? DEFAULT_CELL_LABELS;
  const purchaseOrderId =
    rowData.purchaseOrderId ?? rowData.purchaseOrder?.purchaseOrderId;
  const isDeleted =
    rowData.isDeleted ??
    rowData.deleted ??
    rowData.purchaseOrder?.deleted ??
    false;
  const purchaseOrderStatus = rowData.purchaseOrderStatus;
  const approvedByUser = rowData.approvedByUser;
  const rejectedByUser = rowData.rejectedByUser;

  const normalizedStatus = (purchaseOrderStatus ?? "").toUpperCase().replace(/[\s_-]+/g, "_");
  const isRejected =
    normalizedStatus === "REJECTED" || rejectedByUser != null;
  const isApproved =
    !isRejected &&
    ((approvedStatuses instanceof Set
      ? approvedStatuses.has(purchaseOrderStatus ?? "") || approvedStatuses.has(normalizedStatus)
      : Array.isArray(approvedStatuses) && (approvedStatuses.includes(purchaseOrderStatus ?? "") || approvedStatuses.includes(normalizedStatus))) ||
    approvedByUser != null);

  const canEdit = !isRejected;

  if (purchaseOrderId == null) {
    return (
      <AppBox className={styles.cellCenter}>
        <span>{labels.emptyValue}</span>
      </AppBox>
    );
  }

  const renderDecisionBadge = (): JSX.Element | null => {
    if (isApproved) {
      const approvedBy = rowData.approvedByUser;
      const approvedDate =
        rowData.approvedDate ?? rowData.purchaseOrder?.approvedDate;
      const formattedDate = approvedDate ? formatDate(approvedDate) : labels.emptyValue;
      const tooltipContent = (
        <AppBox className={styles.poTooltipContent}>
          {approvedBy?.firstName && (
            <OpsText kind="body" component="span">{approvedBy.firstName}</OpsText>
          )}
          {approvedBy?.lastName && (
            <OpsText kind="body" component="span">{approvedBy.lastName}</OpsText>
          )}
          {approvedBy?.email && <EmailCell value={approvedBy.email} wrap />}
          <OpsText kind="body" component="span">{formattedDate}</OpsText>
        </AppBox>
      );

      return (
        <AppBox className="tw:flex tw:items-center tw:gap-1">
          <AppTooltip title={tooltipContent} arrow placement="top">
            <GridChip
              leadingIcon={<CheckCircleIcon fontSize="small" />}
              label={labels.actions.approved}
              tone="success"
              size="small"
              className={styles.poStatusChip}
            />
          </AppTooltip>
        </AppBox>
      );
    }

    if (isRejected) {
      const rejectedBy = rowData.rejectedByUser;
      const rejectedDate =
        rowData.rejectedDate ?? rowData.purchaseOrder?.rejectedDate;
      const formattedDate = rejectedDate ? formatDate(rejectedDate) : labels.emptyValue;
      const tooltipContent = (
        <AppBox className={styles.poTooltipContent}>
          {rejectedBy?.firstName && (
            <OpsText kind="body" component="span">{rejectedBy.firstName}</OpsText>
          )}
          {rejectedBy?.lastName && (
            <OpsText kind="body" component="span">{rejectedBy.lastName}</OpsText>
          )}
          {rejectedBy?.email && <EmailCell value={rejectedBy.email} wrap />}
          <OpsText kind="body" component="span">{formattedDate}</OpsText>
        </AppBox>
      );

      return (
        <AppBox className="tw:flex tw:items-center tw:gap-1">
          <AppTooltip title={tooltipContent} arrow placement="top">
            <GridChip
              leadingIcon={<CancelIcon fontSize="small" />}
              label={labels.actions.rejected}
              tone="error"
              size="small"
              className={styles.poStatusChip}
            />
          </AppTooltip>
        </AppBox>
      );
    }

    return null;
  };

  const actions: GridActionDefinition[] = [];
  const decisionActions: GridActionDefinition[] = [];
  const rejectAction: GridActionDefinition = {
    key: "reject",
    label: labels.actions.reject,
    icon: <CancelIcon fontSize="small" />,
    color: "error",
    dataTestId: `purchase-order-reject-${purchaseOrderId}`,
    onClick: onRejectPurchaseOrder
      ? () => onRejectPurchaseOrder(purchaseOrderId)
      : undefined,
  };

  if (isDeleted) {
    if (canToggle) {
      actions.push({
        key: "activate",
        label: labels.actions.activate,
        icon: <CheckCircleOutlineIcon fontSize="small" />,
        color: "success",
        dataTestId: `purchase-order-action-activate-${purchaseOrderId}`,
        href: "#",
        onClick: () => onTogglePurchaseOrder?.(purchaseOrderId),
      });
    }

    return (
      <AppBox className="tw:flex tw:flex-col tw:items-stretch tw:justify-center tw:gap-1.5 tw:w-full">
        {renderDecisionBadge()}
        <GridActionsCell actions={actions} emptyText={labels.emptyValue} />
      </AppBox>
    );
  }

  if (!isApproved && !isRejected) {
    decisionActions.push(
      {
        key: "approve",
        label: labels.actions.approve,
        icon: <CheckCircleOutlineIcon fontSize="small" />,
        color: "success",
        dataTestId: `purchase-order-approve-${purchaseOrderId}`,
        onClick: onApprovePurchaseOrder
          ? () => {
              const grandTotal = rowData.orderSummary?.grandTotal ?? 0;
              onApprovePurchaseOrder({
                purchaseOrderId,
                vendorNumber:
                  rowData.vendorNumber ??
                  rowData.purchaseOrder?.vendorNumber ??
                  "",
                grandTotal,
                pendingAmount:
                  rowData.orderSummary?.pendingAmount ?? grandTotal,
                currency:
                  rowData.orderSummary?.currency ?? rowData.currency ?? undefined,
                customerName: [rowData.lead?.firstName, rowData.lead?.lastName]
                  .filter(Boolean)
                  .join(" "),
                customerEmail: rowData.lead?.email ?? undefined,
                customerPhone: rowData.lead?.phone ?? undefined,
              });
            }
          : undefined,
      },
      rejectAction,
    );
  }

  let rejectApprovedButton: JSX.Element | null = null;
  if (isApproved && !isRejected && !isDeleted && onRejectPurchaseOrder) {
    rejectApprovedButton = (
      <GridActionsCell actions={[rejectAction]} layout="inline" />
    );
  }

  let completePaymentButton: JSX.Element | null = null;
  const grandTotal = rowData.orderSummary?.grandTotal ?? 0;
  const rawPending = rowData.orderSummary?.pendingAmount ?? rowData.pendingAmount;
  const normalizedPaymentStatus = (rowData.paymentStatus ?? "").toUpperCase().replace(/[\s-]+/g, "_");
  const isPaidInFull =
    (rawPending != null && rawPending <= 0) ||
    normalizedPaymentStatus === "PAID_IN_FULL" ||
    normalizedPaymentStatus === "PAID";
  if (isApproved && !isRejected && !isDeleted && !isPaidInFull && onCompletePayment) {
    const effectivePending = rawPending != null && rawPending > 0 ? rawPending : grandTotal;
    completePaymentButton = (
      <AppButton
        variant="contained"
        size="small"
        fullWidth
        startIcon={<PaymentsOutlinedIcon fontSize="small" />}
        data-test-id={`purchase-order-complete-payment-${purchaseOrderId}`}
        data-testid={`purchase-order-complete-payment-${purchaseOrderId}`}
        className={styles.poCompletePaymentBtn}
        sx={{
          backgroundColor: "#facc15 !important",
          borderColor: "#eab308 !important",
          color: "#422006 !important",
          boxShadow: "none !important",
          fontWeight: 700,
          fontSize: "12px",
          lineHeight: 1.2,
          padding: "5px 12px",
          minHeight: "30px",
          borderRadius: "8px",
          border: "1px solid #eab308",
          textTransform: "none",
          whiteSpace: "nowrap",
          "&:hover": {
            backgroundColor: "#fde047 !important",
            borderColor: "#ca8a04 !important",
            boxShadow: "none !important",
          },
        }}
        onClick={(event) => {
          event.stopPropagation();
          onCompletePayment({
            purchaseOrderId,
            vendorNumber:
              rowData.vendorNumber ??
              rowData.purchaseOrder?.vendorNumber ??
              "",
            grandTotal,
            pendingAmount: effectivePending,
            currency:
              rowData.orderSummary?.currency ?? rowData.currency ?? undefined,
            customerName: [rowData.lead?.firstName, rowData.lead?.lastName]
              .filter(Boolean)
              .join(" "),
            customerEmail: rowData.lead?.email ?? undefined,
            customerPhone: rowData.lead?.phone ?? undefined,
          });
        }}
      >
        {completePaymentLabel}
      </AppButton>
    );
  }

  if (canView) {
    const href = typeof viewHref === "function" ? viewHref(purchaseOrderId) : viewHref;
    actions.push({
      key: "view",
      label: labels.actions.view,
      icon: <VisibilityOutlinedIcon fontSize="small" />,
      dataTestId: `purchase-order-action-view-${purchaseOrderId}`,
      href,
      onClick: onView ? () => onView(purchaseOrderId) : undefined,
    });
  }

  if (canUpdate && canEdit) {
    const href = typeof editHref === "function" ? editHref(purchaseOrderId) : editHref;
    actions.push({
      key: "edit",
      label: labels.actions.edit,
      icon: <EditOutlinedIcon fontSize="small" />,
      dataTestId: `purchase-order-action-edit-${purchaseOrderId}`,
      href,
      onClick: onEdit ? () => onEdit(purchaseOrderId) : undefined,
    });
  }

  const returnState = deriveOrderAndReturnStatus(rowData as Record<string, any>);
  const returnAction: GridActionDefinition | undefined =
    !isDeleted && returnState.canStartReturn && onStartReturn
      ? {
          key: "startReturn",
          label: "Start Return",
          icon: <AssignmentReturnOutlinedIcon fontSize="small" />,
          color: "warning",
          dataTestId: `purchase-order-action-return-${purchaseOrderId}`,
          onClick: () => onStartReturn(rowData),
      }
      : undefined;

  const insuranceAction: GridActionDefinition | undefined =
    !isDeleted && orderInsuranceFee(rowData as Record<string, unknown>) > 0 && onInsurancePhotos
      ? { key: "insurancePhotos", label: "Insurance photos", icon: <AddPhotoAlternateOutlinedIcon fontSize="small" />, dataTestId: `purchase-order-action-insurance-photos-${purchaseOrderId}`, onClick: () => onInsurancePhotos(rowData) }
      : undefined;

  const claimAction: GridActionDefinition | undefined =
    !isDeleted && orderInsuranceFee(rowData as Record<string, unknown>) > 0 && onStartClaim
      ? { key: "startClaim", label: "Start Claim", icon: <GppBadOutlinedIcon fontSize="small" />, dataTestId: `purchase-order-action-claim-${purchaseOrderId}`, onClick: () => onStartClaim(rowData) }
      : undefined;

  if (canToggle) {
    actions.push({
      key: "deactivate",
      label: labels.actions.deactivate,
      icon: <BlockOutlinedIcon fontSize="small" />,
      color: "error",
      dataTestId: `purchase-order-action-deactivate-${purchaseOrderId}`,
      href: "#",
      onClick: () => onTogglePurchaseOrder?.(purchaseOrderId),
    });
  }

  const decisionBadge = renderDecisionBadge();

  return (
    <AppBox className="tw:flex tw:flex-col tw:items-stretch tw:justify-center tw:gap-1.5 tw:w-full">
      {(decisionBadge || rejectApprovedButton || decisionActions.length > 0) && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            flexWrap: "nowrap",
            whiteSpace: "nowrap",
          }}
        >
          {decisionBadge}
          {rejectApprovedButton}
          {decisionActions.length > 0 && <GridActionsCell actions={decisionActions} layout="inline" />}
        </div>
      )}
      <ShareActionsCell
        actions={actions}
        resource="purchase-order"
        resourceLabel={labels.shareActions.purchaseOrderResource}
        resourceId={purchaseOrderId}
        layout="inline"
        onCreateLink={onCreateLink}
        onEmailLink={onEmailLink}
        shareLink={shareLink}
        labels={labels.shareActions}
      />
      {(returnAction || insuranceAction || claimAction) && <GridActionsCell actions={[returnAction, insuranceAction, claimAction].filter((action): action is GridActionDefinition => Boolean(action))} layout="inline" />}
      {completePaymentButton}
    </AppBox>
  );
}

export default PurchaseOrderActionsCell;
