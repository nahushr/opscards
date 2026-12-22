import { forwardRef } from "react";
import TextField, { type TextFieldProps } from "@mui/material/TextField";

export type OpsFormTextFieldProps = Omit<TextFieldProps, "variant"> & {
  variant?: "outlined" | "filled" | "standard";
};

/** Shared OpsCards text input primitive used by PolyForm's configured fields. */
export const OpsFormTextField = forwardRef<HTMLDivElement, OpsFormTextFieldProps>(
  function OpsFormTextField({ variant = "outlined", size = "small", fullWidth = true, ...props }, ref): JSX.Element {
    const { InputProps, ...otherProps } = props;
    const variantInputProps =
      variant === "outlined" && InputProps != null
        ? Object.fromEntries(
            Object.entries(InputProps).filter(([name]) => name !== "disableUnderline"),
          ) as typeof InputProps
        : InputProps;
    const muiProps = {
      ...otherProps,
      ...(InputProps != null ? { InputProps: variantInputProps } : {}),
      variant,
    } as TextFieldProps;
    return (
      <TextField
        {...muiProps}
        ref={ref}
        size={size}
        fullWidth={fullWidth}
      />
    );
  },
);

OpsFormTextField.displayName = "OpsFormTextField";

export default OpsFormTextField;
