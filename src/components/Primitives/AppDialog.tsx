import { forwardRef, type HTMLAttributes } from "react";
import {
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  OpsModalContentText,
  OpsModalHeader,
} from "../Dialog/OpsModal";
import type { DialogActionsProps } from "@mui/material/DialogActions";
import type { DialogContentProps } from "@mui/material/DialogContent";
import type { DialogContentTextProps } from "@mui/material/DialogContentText";
import type { DialogProps } from "@mui/material/Dialog";
import type { DialogTitleProps } from "@mui/material/DialogTitle";

export const AppDialog = forwardRef<HTMLDivElement, DialogProps>(
  function AppDialog(
    {
      open,
      onClose,
      className,
      children,
      maxWidth = "md",
      fullWidth,
      fullScreen,
      hideBackdrop,
      disablePortal,
      disableEscapeKeyDown,
      keepMounted,
      PaperProps,
      BackdropProps,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    ref,
  ): JSX.Element {
    return (
      <OpsModal
        ref={ref}
        id={id}
        open={open}
        onClose={onClose
          ? (event, reason) => onClose(event, reason === "backdropClick" ? "backdropClick" : "escapeKeyDown")
          : undefined}
        className={className}
        PaperProps={PaperProps as unknown as HTMLAttributes<HTMLDivElement>}
        backdropClassName={BackdropProps?.className}
        maxWidth={maxWidth}
        fullWidth={fullWidth}
        fullScreen={fullScreen}
        hideBackdrop={hideBackdrop}
        disablePortal={disablePortal}
        disableEscapeKeyDown={disableEscapeKeyDown}
        keepMounted={keepMounted}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
      >
        {children}
      </OpsModal>
    );
  },
);

export const AppDialogTitle = forwardRef<HTMLDivElement, DialogTitleProps>(
  function AppDialogTitle({ className, id, children }, ref): JSX.Element {
    return (
      <OpsModalHeader ref={ref} id={id} className={className}>
        {children}
      </OpsModalHeader>
    );
  },
);

export const AppDialogContent = forwardRef<HTMLDivElement, DialogContentProps>(
  function AppDialogContent({ className, dividers, ...props }, ref): JSX.Element {
    return (
      <OpsModalContent {...props} ref={ref} dividers={dividers} className={className} />
    );
  },
);

export const AppDialogActions = forwardRef<HTMLDivElement, DialogActionsProps>(
  function AppDialogActions({ className, disableSpacing, ...props }, ref): JSX.Element {
    return (
      <OpsModalActions {...props} ref={ref} disableSpacing={disableSpacing} className={className} />
    );
  },
);

export const AppDialogContentText = forwardRef<
  HTMLParagraphElement,
  DialogContentTextProps
>(function AppDialogContentText({ className, id, children }, ref): JSX.Element {
  return (
    <OpsModalContentText ref={ref} id={id} className={className}>
      {children}
    </OpsModalContentText>
  );
});

AppDialog.displayName = "AppDialog";
AppDialogTitle.displayName = "AppDialogTitle";
AppDialogContent.displayName = "AppDialogContent";
AppDialogActions.displayName = "AppDialogActions";
AppDialogContentText.displayName = "AppDialogContentText";

export type {
  DialogProps,
  DialogActionsProps,
  DialogContentProps,
  DialogContentTextProps,
  DialogTitleProps,
};
