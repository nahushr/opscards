import { GridChip } from "../../internal";
import type { GridChipProps } from "../../internal";

export type AddressChipsCellProps = Pick<GridChipProps, "value" | "addresses" | "emptyText" | "addressLabels" | "testId" | "className" | "color">;

/** SuperDataGrid adapter using the address mode on OpsCards' GridChip. */
export default function AddressChipsCell(props: Readonly<AddressChipsCellProps>) {
  return <GridChip kind="addresses" {...props} />;
}

export { AddressChipsCell };
