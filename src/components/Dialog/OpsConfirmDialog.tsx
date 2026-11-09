import { useId, useRef, type ReactNode } from "react";
import {
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  OpsModalContentText,
  type OpsModalProps,
} from "../Dialog/OpsModal";
import { OpsModalButton } from "../Dialog/OpsModalButton";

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
  confirmLabel?: string;
  cancelLabel?: string;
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

const colorToAppearance = (
  color: OpsConfirmDialogColor,
): "primary" | "secondary" | "danger" | "warning" => {
  if (color === "error") return "danger";
  if (color === "warning") return "warning";
  if (color === "primary") return "primary";
  return "secondary";
};

/** Shared OpsCards confirmation dialog for destructive and workflow confirmations. */
export function OpsConfirmDialog({
  open,
  onClose,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  confirmColor = "primary",
  cancelColor = "inherit",
  confirmVariant = "contained",
  cancelVariant = "text",
  showCancel = true,
  onConfirm,
  loading = false,
  autoFocusConfirm = true,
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
      title={title}
      aria-describedby={typeof message === "string" ? descriptionId : undefined}
    >
      <OpsModalContent>
        {typeof message === "string" ? (
          <OpsModalContentText id={descriptionId}>
            {message}
          </OpsModalContentText>
        ) : (
          message
        )}
      </OpsModalContent>
      <OpsModalActions>
        {showCancel && (
          <OpsModalButton
            onClick={onClose}
            appearance={colorToAppearance(cancelColor)}
            variant={cancelVariant}
            disabled={loading}
          >
            {cancelLabel}
          </OpsModalButton>
        )}
        <OpsModalButton
          onClick={() => void handleConfirm()}
          appearance={colorToAppearance(confirmColor)}
          variant={confirmVariant}
          disabled={loading}
          autoFocus={autoFocusConfirm}
        >
          {loading ? "Processing..." : confirmLabel}
        </OpsModalButton>
      </OpsModalActions>
    </OpsModal>
  );
}

export default OpsConfirmDialog;
