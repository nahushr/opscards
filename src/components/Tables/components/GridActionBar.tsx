import type { HTMLAttributes, ReactNode } from "react";

export interface GridActionBarProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

/** Lightweight OpsCards action row used by the grid's host toolbar slot. */
export function GridActionBar({ children, style, ...props }: GridActionBarProps) {
  return (
    <div
      {...props}
      style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, ...style }}
    >
      {children}
    </div>
  );
}

export default GridActionBar;
