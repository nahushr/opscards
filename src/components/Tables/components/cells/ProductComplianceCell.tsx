import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import LiquorOutlinedIcon from "@mui/icons-material/LiquorOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import { AppBox, GridChip, type GridChipTone } from "../../internal";
import styles from "../../styles/resource-cells.module.css";

export interface ProductComplianceCellProps {
  itemModified: boolean;
  isAlcohol: boolean;
  isHazardous: boolean;
  labels: ProductComplianceCellLabels;
  className?: string;
}

export interface ProductComplianceCellLabels {
  modified: string;
  alcohol: string;
  hazardous: string;
  /** Template must include `{label}` and `{value}` placeholders. */
  valueTemplate: string;
  yes: string;
  no: string;
}

/**
 * Renders the three product handling/compliance flags (Modified, Alcohol, Hazardous)
 * as compact, scannable chips.
 */
export function ProductComplianceCell({
  itemModified,
  isAlcohol,
  isHazardous,
  labels,
  className,
}: Readonly<ProductComplianceCellProps>): JSX.Element {
  const flags: Array<{
    label: string;
    active: boolean;
    tone: GridChipTone;
    icon: JSX.Element;
  }> = [
    {
      label: labels.modified,
      active: itemModified,
      tone: "warning",
      icon: <EditNoteOutlinedIcon fontSize="small" />,
    },
    {
      label: labels.alcohol,
      active: isAlcohol,
      tone: "info",
      icon: <LiquorOutlinedIcon fontSize="small" />,
    },
    {
      label: labels.hazardous,
      active: isHazardous,
      tone: "error",
      icon: <WarningAmberOutlinedIcon fontSize="small" />,
    },
  ];

  return (
    <AppBox className={`${styles.complianceContainer} ${className ?? ""}`.trim()}>
      {flags.map(({ label, active, tone, icon }) => (
        <GridChip
          key={label}
          label={labels.valueTemplate
            .replace("{label}", label)
            .replace("{value}", active ? labels.yes : labels.no)}
          leadingIcon={icon}
          tone={active ? tone : "neutral"}
          variant={active ? "solid" : "outlined"}
          size="small"
          className={`${styles.complianceChip} ${active ? styles.complianceChipActive : ""}`.trim()}
        />
      ))}
    </AppBox>
  );
}

export default ProductComplianceCell;
