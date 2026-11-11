import { OpsText } from "../Primitives/typography";
import type { HTMLAttributes, ReactNode } from "react";

export interface OpsPillProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: "neutral" | "green" | "amber" | "red" | "blue" | "violet";
}

/** Static status or metadata pill styled by OpsCards. */
export function OpsPill({ children, tone = "neutral", className, ...props }: OpsPillProps) {
  return (
    <OpsText kind="inherit" component="span" {...props} className={["ops-pill", `ops-pill--${tone}`, className].filter(Boolean).join(" ")}>
      {children}
    </OpsText>
  );
}

export default OpsPill;
