import {
  useId,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import { SelectInput } from "../Primitives/inputs";
import styles from "../../styles/dialogs.module.scss";

export interface PurchaseOrderDecisionItemDetail {
  label: string;
  value: ReactNode;
}

export interface PurchaseOrderDecisionSubmitData {
  reason?: string;
  notes?: string;
}

export interface PurchaseOrderDecisionCardBaseProps {
  /** Card heading (fully caller-driven). */
  title: ReactNode;
  /** Descriptive message below the title. */
  description?: ReactNode;
  /** Optional icon override rendered in the header badge. */
  icon?: ReactNode;
  /** Key/value summary rows (e.g. Purchase Order, Vendor, Order Total). */
  itemDetails?: readonly PurchaseOrderDecisionItemDetail[];
  /** Whether to show the reason dropdown. */
  showReason?: boolean;
  /** Whether a non-empty reason is required before confirming. */
  requireReason?: boolean;
  /** Label for the reason dropdown. */
  reasonLabel?: string;
  /** Placeholder option label when no reason is selected. */
  reasonPlaceholder?: string;
  /** Dropdown options for the reason selector (caller-driven). */
  reasonOptions?: readonly string[];
  /** Initial selected reason value. */
  defaultReason?: string;
  /** Whether to show the internal notes textarea. */
  showNotes?: boolean;
  /** Label for the notes textarea. */
  notesLabel?: string;
  /** Placeholder for the notes textarea. */
  notesPlaceholder?: string;
  /** Primary action button label. */
  confirmLabel?: string;
  /** Cancel action button label. */
  cancelLabel?: string;
  /** Loading text shown on the confirm button while submitting. */
  processingLabel?: string;
  /** Whether to render the cancel button. */
  showCancelButton?: boolean;
  /** Controlled loading state. */
  loading?: boolean;
  /** Disables the outer card border/background (useful inside modals). */
  disabledBgCard?: boolean;
  /** Callback invoked when the user confirms the decision. */
  onConfirm: (data: PurchaseOrderDecisionSubmitData) => void | Promise<void>;
  /** Callback invoked when the user clicks Cancel. */
  onCancel?: () => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

export type ApprovePurchaseOrderCardProps = PurchaseOrderDecisionCardBaseProps;
export type RejectPurchaseOrderCardProps = PurchaseOrderDecisionCardBaseProps;

function PurchaseOrderDecisionCardBase({
  tone,
  title,
  description,
  icon,
  itemDetails,
  showReason = false,
  requireReason = false,
  reasonLabel,
  reasonPlaceholder,
  reasonOptions = [],
  defaultReason,
  showNotes = false,
  notesLabel = "Internal notes (optional)",
  notesPlaceholder = "Add relevant context for audit history...",
  confirmLabel,
  cancelLabel = "Cancel",
  processingLabel = "Processing...",
  showCancelButton = true,
  loading = false,
  disabledBgCard = false,
  onConfirm,
  onCancel,
  className = "",
  style,
  testId = "po-decision-card",
}: Readonly<PurchaseOrderDecisionCardBaseProps & { tone: "success" | "danger" }>): JSX.Element {
  const descriptionId = useId();
  const reasonSelectId = useId();
  const notesInputId = useId();
  const [selectedReason, setSelectedReason] = useState(
    defaultReason ?? (showReason ? reasonOptions[0] ?? "" : ""),
  );
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [reasonSelectWidth, setReasonSelectWidth] = useState<number>();

  const isPending = loading || submitting;
  const activeConfirmLabel =
    confirmLabel ?? (tone === "success" ? "Approve Purchase Order" : "Reject Purchase Order");
  const activeReasonLabel =
    reasonLabel ?? (tone === "danger" ? "Rejection reason" : "Reason");
  const iconNode =
    icon ??
    (tone === "success" ? <CheckCircleOutlineOutlinedIcon /> : <ErrorOutlineOutlinedIcon />);
  const handleReasonSelectOpen = (event: SyntheticEvent) => {
    setReasonSelectWidth(event.currentTarget.getBoundingClientRect().width);
  };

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
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={className}
      data-testid={testId}
      data-test-id={testId}
      aria-describedby={description ? descriptionId : undefined}
      style={{
        width: "100%",
        minWidth: 0,
        borderRadius: disabledBgCard ? 0 : 14,
        border: disabledBgCard ? "none" : "1px solid #dce9df",
        backgroundColor: disabledBgCard ? "transparent" : "#ffffff",
        boxShadow: disabledBgCard ? "none" : "0 1px 3px rgb(28 56 38 / 5%)",
        overflow: "hidden",
        ...style,
      }}
    >
      <div
        className={styles.confirmationDialogContent}
        style={disabledBgCard ? { padding: "0 0 18px" } : undefined}
      >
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
            {description ? (
              <div
                id={descriptionId}
                className={styles.confirmationDialogMessage}
                data-test-id={`${testId}-description`}
              >
                {typeof description === "string" ? <p>{description}</p> : description}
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

        {showReason && reasonOptions.length > 0 && (
          <div className={styles.confirmationDialogFormGroup}>
            <label className={styles.confirmationDialogLabel} htmlFor={reasonSelectId}>
              <span>
                {activeReasonLabel}
                {requireReason && <span className={styles.confirmationDialogRequired}>*</span>}
              </span>
            </label>
            <SelectInput
              id={reasonSelectId}
              fullWidth
              value={selectedReason}
              placeholder={reasonPlaceholder}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setSelectedReason(e.target.value)}
              disabled={isPending}
              options={reasonOptions.map((opt) => ({ value: opt, label: opt }))}
              inputProps={{
                "data-testid": `${testId}-reason-select`,
                "data-test-id": `${testId}-reason-select`,
              }}
              SelectProps={{
                onOpen: handleReasonSelectOpen,
                MenuProps: {
                  anchorOrigin: { vertical: "bottom", horizontal: "left" },
                  transformOrigin: { vertical: "top", horizontal: "left" },
                  PaperProps: {
                    style: reasonSelectWidth ? { width: reasonSelectWidth } : undefined,
                  },
                },
              }}
            />
          </div>
        )}

        {showNotes && (
          <div className={styles.confirmationDialogFormGroup}>
            <label className={styles.confirmationDialogLabel} htmlFor={notesInputId}>
              <span>{notesLabel}</span>
            </label>
            <textarea
              id={notesInputId}
              className={styles.confirmationDialogTextarea}
              placeholder={notesPlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={isPending}
              rows={2}
              data-test-id={`${testId}-notes-textarea`}
            />
          </div>
        )}
      </div>

      <div
        className={styles.confirmationDialogFooter}
        style={disabledBgCard ? { padding: "14px 0 0", background: "transparent" } : undefined}
      >
        {showCancelButton && onCancel && (
          <button
            type="button"
            className={styles.confirmationDialogCancelBtn}
            onClick={onCancel}
            disabled={isPending}
            data-test-id={`${testId}-cancel-btn`}
          >
            {cancelLabel}
          </button>
        )}

        <button
          type="button"
          className={styles.confirmationDialogConfirmBtn}
          data-tone={tone}
          onClick={() => void handleSubmit()}
          disabled={isPending || (showReason && requireReason && !selectedReason.trim())}
          data-test-id={`${testId}-confirm-btn`}
        >
          {isPending ? processingLabel : activeConfirmLabel}
        </button>
      </div>
    </section>
  );
}

/** Standalone card for approving a purchase order (reusable inline or inside modals). */
export function ApprovePurchaseOrderCard(
  props: Readonly<ApprovePurchaseOrderCardProps>,
): JSX.Element {
  return (
    <PurchaseOrderDecisionCardBase
      confirmLabel="Approve Purchase Order"
      testId="approve-purchase-order-card"
      {...props}
      tone="success"
    />
  );
}

/** Standalone card for rejecting a purchase order (reusable inline or inside modals). */
export function RejectPurchaseOrderCard(
  props: Readonly<RejectPurchaseOrderCardProps>,
): JSX.Element {
  return (
    <PurchaseOrderDecisionCardBase
      confirmLabel="Reject Purchase Order"
      showReason
      testId="reject-purchase-order-card"
      {...props}
      tone="danger"
    />
  );
}
