import { GridDataCell, type GridDataCellOptions } from "../../internal";

interface DateTimeCellProps {
  value: unknown;
  options?: GridDataCellOptions;
  emptyText: string;
}

/** SuperDataGrid adapter selecting date-time formatting on the shared OpsCards cell. */
export default function DateTimeCell({ value, options, emptyText }: Readonly<DateTimeCellProps>) {
  return <GridDataCell type="datetime" value={value} options={options} emptyText={emptyText} />;
}
