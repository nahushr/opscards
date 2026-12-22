import AccountBalanceWalletOutlinedIcon from "@mui/icons-material/AccountBalanceWalletOutlined";
import AttachFileOutlinedIcon from "@mui/icons-material/AttachFileOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PictureAsPdfOutlinedIcon from "@mui/icons-material/PictureAsPdfOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import type { CSSProperties, ReactNode } from "react";
import { OpsPressable } from "../Primitives/inputs";
import cellStyles from "../Tables/styles/predefined-cells.module.css";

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

function chunkResources(
  items: readonly GridResourceChipData[],
  perRow: number,
): GridResourceChipData[][] {
  const rows: GridResourceChipData[][] = [];
  for (let i = 0; i < items.length; i += perRow) {
    rows.push(items.slice(i, i + perRow));
  }
  return rows;
}

function buildPillStyle(hexColor: string): CSSProperties {
  return {
    color: hexColor,
    borderColor: `color-mix(in srgb, ${hexColor} 38%, white)`,
    background: `color-mix(in srgb, ${hexColor} 10%, white)`,
  };
}

/** Customizable resource chips for grid rows matching `PurchaseOrderResourcesCell` pill styling. */
export function GridResourceChipsCell({
  resources,
  chipsPerRow = 3,
  emptyText,
  className,
  testId = "grid-resource-chips-cell",
}: Readonly<GridResourceChipsCellProps>): JSX.Element {
  if (!resources.length) {
    return emptyText ? (
      <span className={className} data-test-id={testId} style={{ color: "#5f746b", fontSize: 13 }}>
        {emptyText}
      </span>
    ) : (
      <span className={className} data-test-id={testId} />
    );
  }

  const perRow = Math.max(1, Math.min(6, Math.floor(chipsPerRow) || 1));
  const rows = chunkResources(resources, perRow);

  return (
    <div
      className={`${cellStyles.purchaseOrderResources} ${className ?? ""}`.trim()}
      data-test-id={testId}
    >
      {rows.map((rowItems, rowIndex) => (
        <div key={rowIndex} className={cellStyles.purchaseOrderResourceRow}>
          {rowItems.map((resource) => {
            const appearance = resource.kind ? defaultResourceAppearance[resource.kind] : undefined;
            const accentColor = resource.color ?? appearance?.color ?? "#0e7490";
            return (
              <OpsPressable
                key={resource.key}
                type="button"
                className={cellStyles.purchaseOrderResourcePill}
                style={buildPillStyle(accentColor)}
                title={resource.title ?? resource.label}
                aria-label={resource.ariaLabel}
                disabled={resource.disabled}
                data-test-id={`${testId}-${resource.key}`}
                onClick={(event) => {
                  event.stopPropagation();
                  resource.onClick?.();
                }}
              >
                <span className={cellStyles.purchaseOrderResourceIcon} aria-hidden="true">
                  {resource.icon ?? appearance?.icon}
                </span>
                <span className={cellStyles.purchaseOrderResourceLabel}>{resource.label}</span>
                {resource.count !== undefined && (
                  <span className={cellStyles.purchaseOrderResourceCount}>
                    {resource.count.toLocaleString()}
                  </span>
                )}
              </OpsPressable>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default GridResourceChipsCell;
