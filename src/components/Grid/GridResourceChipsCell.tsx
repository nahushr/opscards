import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import type { CSSProperties, ReactNode } from "react";
import { GridChip } from "./GridChip";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/grid.module.scss";

export type GridResourceKind = "products" | "shipments" | "financials" | "payments" | "pdf" | "attachments";

export interface GridResourceChipData {
  key: string;
  label: string;
  ariaLabel: string;
  kind?: GridResourceKind;
  count?: number;
  color?: string;
  icon?: ReactNode;
  variant?: "soft" | "outlined" | "solid";
  title?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export interface GridResourceChipsCellProps {
  resources: readonly GridResourceChipData[];
  chipsPerRow?: number;
  emptyText?: string;
  className?: string;
  testId?: string;
}

const defaultResourceAppearance: Record<GridResourceKind, { icon: ReactNode; color: string }> = {
  products: { icon: <ShoppingBagOutlinedIcon />, color: "#2563eb" },
  shipments: { icon: <LocalShippingOutlinedIcon />, color: "#0f766e" },
  financials: { icon: <AccountBalanceWalletOutlinedIcon />, color: "#15803d" },
  payments: { icon: <PaymentsOutlinedIcon />, color: "#7c3aed" },
  pdf: { icon: <PictureAsPdfOutlinedIcon />, color: "#64748b" },
  attachments: { icon: <AttachFileOutlinedIcon />, color: "#475569" },
};

/** Customizable resource chips for grid rows. The cell has no card surface. */
export function GridResourceChipsCell({
  resources,
  chipsPerRow = 3,
  emptyText,
  className,
  testId = "grid-resource-chips-cell",
}: Readonly<GridResourceChipsCellProps>): JSX.Element {
  if (!resources.length) return emptyText
    ? <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{emptyText}</OpsText>
    : <span className={className} data-test-id={testId} />;
  const columns = Math.max(1, Math.min(6, Math.floor(chipsPerRow) || 1));

  return (
    <div
      className={`${styles.gridResourceChipsCell} ${className ?? ""}`.trim()}
      style={{ "--grid-resource-chip-columns": columns } as CSSProperties}
      data-test-id={testId}
    >
      {resources.map((resource) => {
        const appearance = resource.kind ? defaultResourceAppearance[resource.kind] : undefined;
        const label = (
          <span className={styles.gridResourceChipContent}>
            <OpsText kind="inherit" component="span" className={styles.gridResourceChipLabel}>{resource.label}</OpsText>
            {resource.count !== undefined && <OpsText kind="inherit" component="span" className={styles.gridResourceChipCount}>{resource.count.toLocaleString()}</OpsText>}
          </span>
        );
        return (
          <GridChip
            key={resource.key}
            label={label}
            color={resource.color ?? appearance?.color ?? "#0e7490"}
            variant={resource.variant ?? "soft"}
            leadingIcon={resource.icon ?? appearance?.icon}
            title={resource.title ?? resource.label}
            aria-label={resource.ariaLabel}
            disabled={resource.disabled}
            onClick={resource.onClick ? (event) => { event.stopPropagation(); resource.onClick?.(); } : undefined}
            className={styles.gridResourceChip}
            testId={`${testId}-${resource.key}`}
          />
        );
      })}
    </div>
  );
}

export default GridResourceChipsCell;
