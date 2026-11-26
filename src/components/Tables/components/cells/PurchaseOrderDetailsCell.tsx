import { useContext } from "react";
import {
  GridPurchaseOrderCell,
  type GridPurchaseOrderCellData,
  type GridPurchaseOrderCellProps,
} from "../../../Grid/GridPurchaseOrderCell";
import { SuperDataGridContext } from "../../context/SuperDataGridContext";

export interface PurchaseOrderDetailsCellProps extends GridPurchaseOrderCellProps {
  value?: unknown;
  data?: GridPurchaseOrderCellData | null;
  row?: unknown;
}

export default function PurchaseOrderDetailsCell(
  props: Readonly<PurchaseOrderDetailsCellProps>,
): JSX.Element {
  const context = useContext(SuperDataGridContext);
  const cellLabels = context?.labels?.cells?.purchaseOrderDetails;

  return (
    <GridPurchaseOrderCell
      {...props}
      labels={
        props.labels ??
        (cellLabels
          ? {
              vendor: cellLabels.vendor,
              expectedDelivery: cellLabels.expectedDelivery,
            }
          : undefined)
      }
    />
  );
}
