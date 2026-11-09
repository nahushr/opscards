import type { ReactNode } from "react";
import Typography, { type TypographyProps } from "@mui/material/Typography";

export interface SubheaderProps extends Omit<TypographyProps, "children"> {
  label?: string;
  children?: ReactNode;
  action?: ReactNode;
}

export function Subheader({
  label,
  children,
  className,
  action,
  variant = "subtitle1",
  sx,
  ...rest
}: Readonly<SubheaderProps>) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        margin: "0.5rem 0",
      }}
      className={className}
    >
      <Typography
        variant={variant}
        sx={{ fontWeight: 650, color: "#1e293b", fontSize: "0.95rem", ...sx }}
        {...rest}
      >
        {label ?? children}
      </Typography>
      {action && <div>{action}</div>}
    </div>
  );
}

export interface BodyTextProps extends TypographyProps {
  children: ReactNode;
}

export function BodyText({
  children,
  variant = "body2",
  sx,
  color,
  ...rest
}: Readonly<BodyTextProps>) {
  return (
    <Typography
      variant={variant}
      sx={{ color: color ?? "#475569", fontSize: "0.875rem", lineHeight: 1.5, ...sx }}
      {...rest}
    >
      {children}
    </Typography>
  );
}

export interface SecondaryFontProps extends TypographyProps {
  children: ReactNode;
}

export function SecondaryFont({
  children,
  variant = "caption",
  sx,
  ...rest
}: Readonly<SecondaryFontProps>) {
  return (
    <Typography
      variant={variant}
      component="span"
      sx={{ color: "#64748b", fontSize: "0.8125rem", ...sx }}
      {...rest}
    >
      {children}
    </Typography>
  );
}
