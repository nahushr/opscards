import type { ReactNode } from "react";
import Typography, { type TypographyProps } from "@mui/material/Typography";

export type OpsTextKind = "subheader" | "body" | "secondary";

export interface OpsTextProps extends Omit<TypographyProps, "children" | "variant"> {
  /** Selects the text treatment while keeping one component API. */
  kind?: OpsTextKind;
  /** MUI typography variant override for the selected kind. */
  variant?: TypographyProps["variant"];
  /** Content for a section heading; children are used when omitted. */
  label?: ReactNode;
  children?: ReactNode;
  /** Optional trailing action displayed beside a subheader. */
  action?: ReactNode;
}

const defaultTypographyVariant: Record<OpsTextKind, TypographyProps["variant"]> = {
  subheader: "subtitle1",
  body: "body2",
  secondary: "caption",
};

/** Shared text primitive for section headings, body copy, and supporting text. */
export function OpsText({
  kind = "body",
  label,
  children,
  action,
  className,
  variant,
  component,
  sx,
  color,
  ...rest
}: Readonly<OpsTextProps>): JSX.Element {
  const content = label ?? children;
  const typography = (
    <Typography
      className={kind === "subheader" ? undefined : className}
      component={component ?? (kind === "secondary" ? "span" : kind === "subheader" ? "h6" : "p")}
      variant={variant ?? defaultTypographyVariant[kind]}
      color={color}
      sx={{
        ...(kind === "subheader"
          ? { fontWeight: 650, color: "#1e293b", fontSize: "0.95rem" }
          : kind === "body"
            ? { color: "#475569", fontSize: "0.875rem", lineHeight: 1.5 }
            : { color: "#64748b", fontSize: "0.8125rem" }),
        ...sx,
      }}
      {...rest}
    >
      {content}
    </Typography>
  );

  if (kind !== "subheader") return typography;

  return (
    <div
      className={className}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        margin: "0.5rem 0",
      }}
    >
      {typography}
      {action && <div>{action}</div>}
    </div>
  );
}
