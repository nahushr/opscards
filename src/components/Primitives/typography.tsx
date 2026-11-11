import type { ReactNode } from "react";
import Typography, { type TypographyProps } from "@mui/material/Typography";

/** Shared font token used by OpsText and SVG chart labels. */
export const OPS_TEXT_FONT_FAMILY = "var(--ops-text-font-family, var(--ops-font-sans, Inter, ui-sans-serif, system-ui, sans-serif))";

export type OpsTextKind =
  | "inherit"
  | "display"
  | "title"
  | "heading"
  | "subtitle"
  | "subheader"
  | "body"
  | "secondary"
  | "caption"
  | "overline";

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
  inherit: "inherit",
  display: "h1",
  title: "h2",
  heading: "h3",
  subtitle: "subtitle1",
  subheader: "subtitle1",
  body: "body2",
  secondary: "caption",
  caption: "caption",
  overline: "overline",
};

const defaultTypographyComponent: Record<OpsTextKind, NonNullable<TypographyProps["component"]>> = {
  inherit: "span",
  display: "h1",
  title: "h2",
  heading: "h3",
  subtitle: "h4",
  subheader: "h6",
  body: "p",
  secondary: "span",
  caption: "span",
  overline: "span",
};

const defaultTypographyStyles: Record<OpsTextKind, Record<string, string | number>> = {
  inherit: { fontFamily: "inherit", fontSize: "inherit", fontWeight: "inherit", lineHeight: "inherit", color: "inherit" },
  display: { fontWeight: 750, color: "#1e293b", fontSize: "clamp(2.5rem, 6vw, 4rem)", lineHeight: 1.1 },
  title: { fontWeight: 700, color: "#1e293b", fontSize: "2rem", lineHeight: 1.2 },
  heading: { fontWeight: 700, color: "#1e293b", fontSize: "1.5rem", lineHeight: 1.3 },
  subtitle: { fontWeight: 500, color: "#475569", fontSize: "1.125rem", lineHeight: 1.5 },
  subheader: { fontWeight: 650, color: "#1e293b", fontSize: "0.95rem" },
  body: { color: "#475569", fontSize: "0.875rem", lineHeight: 1.5 },
  secondary: { color: "#64748b", fontSize: "0.8125rem" },
  caption: { color: "#64748b", fontSize: "0.75rem", lineHeight: 1.4 },
  overline: { color: "#64748b", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" },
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
      component={component ?? defaultTypographyComponent[kind]}
      variant={variant ?? defaultTypographyVariant[kind]}
      color={color}
      sx={{ fontFamily: OPS_TEXT_FONT_FAMILY, ...defaultTypographyStyles[kind], ...sx }}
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
