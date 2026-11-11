import { OpsPressable } from "../Primitives/inputs";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export type OpsModalButtonAppearance = "primary" | "secondary" | "danger" | "warning";
export type OpsModalButtonVariant = "contained" | "outlined" | "text";

export interface OpsModalButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "data-test-id"?: string;
  appearance?: OpsModalButtonAppearance;
  variant?: OpsModalButtonVariant;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  dataTestId?: string;
}

export function OpsModalButton({
  appearance = "secondary",
  variant = "contained",
  startIcon,
  endIcon,
  dataTestId,
  className,
  children,
  "data-test-id": dataTestIdAttribute,
  ...buttonProps
}: Readonly<OpsModalButtonProps>): JSX.Element {
  return (
    <OpsPressable
      {...buttonProps}
      className={[
        "ops-modal-button",
        `ops-modal-button--${appearance}`,
        `ops-modal-button--variant-${variant}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      data-test-id={dataTestId ?? dataTestIdAttribute}
    >
      {startIcon && <span className="ops-modal-button__icon">{startIcon}</span>}
      <span>{children}</span>
      {endIcon && <span className="ops-modal-button__icon">{endIcon}</span>}
    </OpsPressable>
  );
}

export default OpsModalButton;
