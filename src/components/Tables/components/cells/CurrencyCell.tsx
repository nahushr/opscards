import { GridDataCell, type GridDataCellOptions } from "../../internal";

export interface CurrencyCellProps {
  value: unknown;
  row?: unknown;
  options?: GridDataCellOptions;
}

/** SuperDataGrid adapter selecting currency formatting on the shared OpsCards cell. */
export default function CurrencyCell({ value, row, options }: Readonly<CurrencyCellProps>) {
  return <GridDataCell type="currency" value={value} row={row} options={options} />;
}
