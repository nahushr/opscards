import { GridDataCell, type GridDataCellOptions } from "../../internal";
import type { SuperDataGridDateOptions } from "../../types";
import { formatCellDate } from "../../utils/formatCellDate";
import { parseDateValue } from "../../utils/predefinedCellData";
import styles from "../../styles/predefined-cells.module.css";

export interface DateCellProps {
  value: unknown;
  options?: SuperDataGridDateOptions & GridDataCellOptions;
  formatString?: string;
  emptyText: string;
  showIcon?: boolean;
  className?: string;
}

export function DateCell(props: DateCellProps) {
  const {
    value,
    options = {},
    formatString = "do MMM yyyy",
    emptyText,
    showIcon,
    className,
  } = props;
  if (props.formatString != null) {
    const date = parseDateValue(value);
    if (!date) return <span className={`${styles.emptyValue} ${className ?? ""}`.trim()}>{emptyText}</span>;
    const formatted = formatCellDate(value, formatString, false, options.timeZone);
    return (
      <span className={`${styles.dateValue} ${className ?? ""}`.trim()}>
        {formatted ?? emptyText}
      </span>
    );
  }

  return (
    <GridDataCell
      type="date"
      value={value}
      options={options}
      showIcon={showIcon}
      emptyText={emptyText}
      className={className}
    />
  );
}

export default DateCell;
