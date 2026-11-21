import { GridDataCell, type GridDataCellProps } from "../../internal";

export type EmailCellProps = Omit<GridDataCellProps, "type">;

/** SuperDataGrid adapter selecting mailto formatting on the shared OpsCards cell. */
export default function EmailCell(props: Readonly<EmailCellProps>) {
  return <GridDataCell type="email" {...props} />;
}
