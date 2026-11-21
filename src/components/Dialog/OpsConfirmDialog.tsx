import { useId, useRef, type ReactNode } from "react";
import { AppButton } from "@simplishelf/polyform/mui";
import {
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  OpsModalContentText,
  type OpsModalProps,
} from "../Dialog/OpsModal";

export type OpsConfirmDialogColor =
  | "primary"
  | "secondary"
  | "error"
  | "warning"
  | "inherit";
export type OpsConfirmDialogVariant = "contained" | "outlined" | "text";

export interface OpsConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string | ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  closeButtonLabel: string;
  processingLabel: string;
  confirmColor?: OpsConfirmDialogColor;
  cancelColor?: OpsConfirmDialogColor;
  confirmVariant?: OpsConfirmDialogVariant;
  cancelVariant?: OpsConfirmDialogVariant;
  showCancel?: boolean;
  onConfirm: () => void | Promise<void>;
  loading?: boolean;
  autoFocusConfirm?: boolean;
  dialogProps?: Partial<Pick<
    OpsModalProps,
    | "maxWidth"
    | "fullWidth"
    | "fullScreen"
    | "disableEscapeKeyDown"
    | "closeOnBackdropClick"
    | "hideBackdrop"
    | "keepMounted"
    | "disablePortal"
  >>;
}

/** Shared OpsCards confirmation dialog for destructive and workflow confirmations. */
export function OpsConfirmDialog({
  open,
  onClose,
  title,
  message,
  confirmLabel,
  cancelLabel,
  closeButtonLabel,
  processingLabel,
  confirmColor = "inherit",
  cancelColor = "inherit",
  confirmVariant = "contained",
  cancelVariant = "outlined",
  showCancel = true,
  onConfirm,
  loading = false,
  autoFocusConfirm = false,
  dialogProps,
}: Readonly<OpsConfirmDialogProps>): JSX.Element {
  const requestId = useRef(0);
  const descriptionId = useId();

  const handleConfirm = async (): Promise<void> => {
    const currentRequestId = ++requestId.current;
    await onConfirm();
    if (requestId.current === currentRequestId) onClose();
  };

  return (
    <OpsModal
      {...dialogProps}
      open={open}
      onClose={onClose}
      role="alertdialog"
      title={title}
      aria-describedby={descriptionId}
      closeButtonLabel={closeButtonLabel}
    >
      <OpsModalContent>
        {typeof message === "string" ? (
          <OpsModalContentText id={descriptionId}>
            {message}
          </OpsModalContentText>
        ) : (
          <div id={descriptionId}>{message}</div>
        )}
      </OpsModalContent>
      <OpsModalActions>
        {showCancel && (
          <AppButton
            onClick={onClose}
            color={cancelColor}
            variant={cancelVariant}
            disabled={loading}
            autoFocus={!autoFocusConfirm}
          >
            {cancelLabel}
          </AppButton>
        )}
        <AppButton
          onClick={() => void handleConfirm()}
          color={confirmColor}
          variant={confirmVariant}
          disabled={loading}
          autoFocus={autoFocusConfirm || !showCancel}
        >
          {loading ? processingLabel : confirmLabel}
        </AppButton>
      </OpsModalActions>
    </OpsModal>
  );
}

export default OpsConfirmDialog;
