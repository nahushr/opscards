import {
  useId,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import { OpsModal, OpsModalContent, type OpsModalCloseReason } from "./OpsModal";
import { SelectInput } from "../Primitives/inputs";
import styles from "../../styles/dialogs.module.scss";

export type ConfirmationDialogTone = "danger" | "warning" | "info" | "success";

export interface ConfirmationDialogItemDetail {
  label: string;
  value: ReactNode;
}

export interface ConfirmationDialogLabels {
  confirm?: string;
  cancel?: string;
  closeButton?: string;
  processing?: string;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  notesLabel?: string;
  notesPlaceholder?: string;
}

export interface ConfirmationDialogProps {
  /** Visibility state */
  open: boolean;
  /** Cancel / close dismiss callback */
  onClose: () => void;
  /** Primary confirm action callback with optional reason and audit notes */
  onConfirm: (data: { reason?: string; notes?: string }) => void | Promise<void>;
  /** Prominent dialog headline */
  title: string;
  /** Descriptive explanation or confirmation question */
  message?: string | ReactNode;
  /** Severity tone that drives badge, color, and button style (danger, warning, info, success) */
  tone?: ConfirmationDialogTone;
  /** Custom icon override */
  icon?: ReactNode;
  /** Contextual item facts (e.g. PO number, vendor, order total) */
  itemDetails?: readonly ConfirmationDialogItemDetail[];
  /** Whether selecting a reason is mandatory */
  requireReason?: boolean;
  /** Whether to render the reason select field */
  showReason?: boolean;
  /** Predefined reason choices */
  reasonOptions?: readonly string[];
  /** Default selected reason */
  defaultReason?: string;
  /** Whether to show internal audit notes textarea */
  showNotes?: boolean;
  /** Affirmative button text */
  confirmLabel?: string;
  /** Dismiss button text (pass null or empty string to hide) */
  cancelLabel?: string | null;
  /** Whether to render the secondary dismiss button (default true) */
  showCancelButton?: boolean;
  /** Whether to hide the secondary dismiss button */
  hideCancelButton?: boolean;
  /** Close control accessible title */
  closeButtonLabel?: string;
  /** Button text while asynchronous onConfirm is pending */
  processingLabel?: string;
  /** Loading state indicator */
  loading?: boolean;
  /** Custom labels */
  labels?: ConfirmationDialogLabels;
  /** Modal width constraint */
  maxWidth?: "xs" | "sm" | "md";
  /** Autofocus confirm button on open */
  autoFocusConfirm?: boolean;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

const getDefaultIcon = (tone: ConfirmationDialogTone): ReactNode => {
  switch (tone) {
    case "warning":
      return <WarningAmberOutlinedIcon />;
    case "info":
      return <InfoOutlinedIcon />;
    case "success":
      return <CheckCircleOutlineOutlinedIcon />;
    case "danger":
    default:
      return <ErrorOutlineOutlinedIcon />;
  }
};

const getDefaultConfirmLabel = (tone: ConfirmationDialogTone): string => {
  switch (tone) {
    case "danger":
      return "Reject";
    case "warning":
      return "Continue";
    case "success":
      return "Approve";
    case "info":
    default:
      return "Confirm";
  }
};

/**
 * Enterprise ConfirmationDialog matching industry standards for approvals,
 * rejections, deletions, and critical workflow gates.
 */
export function ConfirmationDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  tone = "danger",
  icon,
  itemDetails,
  requireReason = false,
  showReason = false,
  reasonOptions = [
    "Pricing / discount discrepancy",
    "Damaged or sub-standard goods",
    "Delivery timeline cannot be met",
    "Duplicate or unauthorized order",
    "Quality / compliance non-conformance",
    "Vendor requested cancellation",
    "Other",
  ],
  defaultReason,
  showNotes = false,
  confirmLabel,
  cancelLabel,
  showCancelButton = true,
  hideCancelButton = false,
  closeButtonLabel = "Close confirmation dialog",
  processingLabel = "Processing...",
  loading = false,
  labels,
  maxWidth = "sm",
  autoFocusConfirm = false,
  className = "",
  style,
  testId = "confirmation-dialog",
}: Readonly<ConfirmationDialogProps>): JSX.Element {
  const descriptionId = useId();
  const [selectedReason, setSelectedReason] = useState(defaultReason ?? (showReason ? reasonOptions[0] ?? "" : ""));
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isPending = loading || submitting;
  const iconNode = icon ?? getDefaultIcon(tone);
  const activeConfirmLabel = confirmLabel ?? labels?.confirm ?? getDefaultConfirmLabel(tone);
  const activeCancelLabel = cancelLabel ?? labels?.cancel ?? "Cancel";
  const shouldShowCancel =
    showCancelButton &&
    !hideCancelButton &&
    cancelLabel !== null &&
    cancelLabel !== "";
  const activeProcessingLabel = processingLabel ?? labels?.processing ?? "Processing...";
  const activeReasonLabel = labels?.reasonLabel ?? (tone === "danger" ? "Rejection reason" : "Reason");
  const activeNotesLabel = labels?.notesLabel ?? "Internal notes (optional)";

  const handleSubmit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (isPending) return;
    if (showReason && requireReason && !selectedReason.trim()) return;

    setSubmitting(true);
    try {
      await onConfirm({
        reason: showReason ? selectedReason : undefined,
        notes: showNotes ? notes.trim() : undefined,
      });
      onClose();
    } catch {
      // Caller handles error notification
    } finally {
      setSubmitting(false);
    }
  };

  const handleModalClose = (_event: {}, _reason: OpsModalCloseReason) => {
    if (!isPending) {
      onClose();
    }
  };

  return (
    <OpsModal
      open={open}
      onClose={handleModalClose}
      role="alertdialog"
      closeButtonLabel={closeButtonLabel}
      headerClassName={styles.confirmationDialogHeader}
      closeButtonClassName={styles.confirmationDialogCloseBtn}
      aria-describedby={descriptionId}
      maxWidth={maxWidth}
      dataTestId={testId}
      className={className}
      style={style}
    >
      <OpsModalContent className={styles.confirmationDialogContent}>
        <div className={styles.confirmationDialogHeaderRow}>
          <div
            className={styles.confirmationDialogIcon}
            data-tone={tone}
            aria-hidden="true"
          >
            {iconNode}
          </div>

          <div className={styles.confirmationDialogHeaderCopy}>
            <h3 className={styles.confirmationDialogTitle} data-test-id={`${testId}-title`}>
              {title}
            </h3>
            {message ? (
              <div
                id={descriptionId}
                className={styles.confirmationDialogMessage}
                data-test-id={`${testId}-message`}
              >
                {typeof message === "string" ? <p>{message}</p> : message}
              </div>
            ) : null}
          </div>
        </div>

        {itemDetails && itemDetails.length > 0 && (
          <div className={styles.confirmationDialogDetailsCard} data-test-id={`${testId}-details`}>
            {itemDetails.map(({ label, value }) => (
              <div className={styles.confirmationDialogDetailRow} key={label}>
                <span className={styles.confirmationDialogDetailLabel}>{label}</span>
                <span className={styles.confirmationDialogDetailValue}>{value}</span>
              </div>
            ))}
          </div>
        )}

        {showReason && (
          <div className={styles.confirmationDialogFormGroup}>
            <label className={styles.confirmationDialogLabel} htmlFor="confirmation-reason-select">
              <span>
                {activeReasonLabel}
                {requireReason && <span className={styles.confirmationDialogRequired}>*</span>}
              </span>
            </label>
            <SelectInput
              id="confirmation-reason-select"
              fullWidth
              value={selectedReason}
              placeholder={labels?.reasonPlaceholder}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSelectedReason(e.target.value)}
              disabled={isPending}
              options={reasonOptions.map((opt) => ({ value: opt, label: opt }))}
              inputProps={{ "data-testid": `${testId}-reason-select`, "data-test-id": `${testId}-reason-select` }}
              SelectProps={{
                MenuProps: {
                  anchorOrigin: { vertical: "bottom", horizontal: "left" },
                  transformOrigin: { vertical: "top", horizontal: "left" },
                },
              }}
            />
          </div>
        )}

        {showNotes && (
          <div className={styles.confirmationDialogFormGroup}>
            <label className={styles.confirmationDialogLabel} htmlFor="confirmation-notes-input">
              <span>{activeNotesLabel}</span>
            </label>
            <textarea
              id="confirmation-notes-input"
              className={styles.confirmationDialogTextarea}
              placeholder={labels?.notesPlaceholder ?? "Add relevant context for audit history..."}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isPending}
              rows={2}
              data-test-id={`${testId}-notes-textarea`}
            />
          </div>
        )}
      </OpsModalContent>

      <div className={styles.confirmationDialogFooter}>
        {shouldShowCancel && (
          <button
            type="button"
            className={styles.confirmationDialogCancelBtn}
            onClick={onClose}
            disabled={isPending}
            autoFocus={!autoFocusConfirm}
            data-test-id={`${testId}-cancel-btn`}
          >
            {activeCancelLabel}
          </button>
        )}

        <button
          type="button"
          className={styles.confirmationDialogConfirmBtn}
          data-tone={tone}
          onClick={() => void handleSubmit()}
          disabled={isPending || (showReason && requireReason && !selectedReason.trim())}
          autoFocus={autoFocusConfirm}
          data-test-id={`${testId}-confirm-btn`}
        >
          {isPending ? activeProcessingLabel : activeConfirmLabel}
        </button>
      </div>
    </OpsModal>
  );
}

export default ConfirmationDialog;
