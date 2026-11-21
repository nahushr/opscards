import { GridDataCell, type GridDataCellProps } from "../../internal";

export type PhoneCellProps = Omit<GridDataCellProps, "type">;

/** SuperDataGrid adapter selecting international phone formatting on the shared OpsCards cell. */
export default function PhoneCell(props: Readonly<PhoneCellProps>) {
  return <GridDataCell type="phone" {...props} />;
}
