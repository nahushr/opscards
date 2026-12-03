import type { CSSProperties } from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import { OpsText } from "../Primitives/typography";
import { GridChip } from "./GridChip";
import { formatOpsDateTime, formatOpsNumber } from "../../utils/formatters";

export interface GridLocationStockCellProps {
  quantity?: number | null;
  lastRestockDate?: string | null;
  unitLabel?: string;
  lastRestockedLabel?: string;
  emptyText?: string;
  locale?: string;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

/** Read-only cell displaying stock quantity and last restocked date in one column. */
export function GridLocationStockCell({
  quantity,
  lastRestockDate,
  unitLabel = "units",
  lastRestockedLabel = "Last restocked",
  emptyText = "—",
  locale = "en-US",
  className,
  style,
  testId = "grid-location-stock-cell",
}: Readonly<GridLocationStockCellProps>): JSX.Element {
  const formattedQty =
    quantity != null && Number.isFinite(Number(quantity))
      ? `${formatOpsNumber(Number(quantity), locale)} ${unitLabel}`
      : emptyText;
  const formattedDate = lastRestockDate
    ? formatOpsDateTime(lastRestockDate, locale, undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : emptyText;

  return (
    <div
      className={className}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 6,
        padding: "4px 0",
        ...style,
      }}
      data-testid={testId}
      data-test-id={testId}
    >
      <GridChip
        label={formattedQty}
        tone={quantity != null && Number(quantity) > 0 ? "green" : "slate"}
        size="small"
        leadingIcon={<Inventory2OutlinedIcon sx={{ fontSize: 13 }} />}
        testId={`${testId}-quantity`}
      />
      <OpsText
        kind="caption"
        component="span"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          color: "#5b6f63",
          fontSize: 12,
        }}
        data-testid={`${testId}-restock`}
        data-test-id={`${testId}-restock`}
      >
        <AccessTimeOutlinedIcon sx={{ fontSize: 13 }} aria-hidden="true" />
        <span data-testid={`${testId}-restock-label`} data-test-id={`${testId}-restock-label`}>
          {lastRestockedLabel}:
        </span>
        <strong data-testid={`${testId}-restock-value`} data-test-id={`${testId}-restock-value`}>
          {formattedDate}
        </strong>
      </OpsText>
    </div>
  );
}

export default GridLocationStockCell;
