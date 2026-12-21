import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import HourglassTopOutlinedIcon from "@mui/icons-material/HourglassTopOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import { GridChip, type GridChipTone } from "./GridChip";

export type OrderFulfillmentStatusLabel =
  | "Completed"
  | "Partially Completed"
  | "In Partial Transit"
  | "In Transit"
  | "Fulfillment in Process"
  | "Awaiting Courier Pickup"
  | "Pending Approval"
  | "Rejected"
  | "Cancelled";

export type OrderReturnStatusLabel =
  | "None Returned"
  | "Partially Returned"
  | "Completely Returned";

export interface DerivedOrderStatus {
  fulfillmentStatus: OrderFulfillmentStatusLabel;
  fulfillmentTone: GridChipTone;
  fulfillmentDetail?: string;
  returnStatus: OrderReturnStatusLabel;
  returnTone: GridChipTone;
  returnDetail?: string;
  canStartReturn: boolean;
}

const normalizeShipmentState = (
  status: unknown,
): "delivered" | "in_transit" | "awaiting_pickup" | "processing" => {
  const s = String(status ?? "").trim().toUpperCase().replace(/[\s-]+/gu, "_");
  if (s === "DELIVERED" || s === "COMPLETED") return "delivered";
  if (s === "IN_TRANSIT" || s === "DISPATCHED" || s === "OUT_FOR_DELIVERY" || s === "SHIPPED") {
    return "in_transit";
  }
  if (s === "AWAITING_COURIER_PICKUP" || s === "AWAITING_PICKUP" || s === "READY_FOR_PICKUP") {
    return "awaiting_pickup";
  }
  return "processing";
};

export function deriveOrderAndReturnStatus(row: Record<string, any>): DerivedOrderStatus {
  const rawOrderStatus = String(row.orderStatus ?? row.status ?? "").trim().toUpperCase();
  const rawPoStatus = String(
    row.purchaseOrderDetails?.purchaseOrderStatus ?? row.purchaseOrderStatus ?? "",
  ).trim().toLowerCase();

  const shipments = Array.isArray(row.shipments)
    ? row.shipments
    : Array.isArray(row.plannedShipments)
      ? row.plannedShipments
      : [];

  let fulfillmentStatus: OrderFulfillmentStatusLabel = "Fulfillment in Process";
  let fulfillmentTone: GridChipTone = "slate";
  let fulfillmentDetail: string | undefined;

  if (rawOrderStatus === "CANCELLED" || rawPoStatus === "cancelled") {
    fulfillmentStatus = "Cancelled";
    fulfillmentTone = "rose";
  } else if (rawPoStatus === "rejected") {
    fulfillmentStatus = "Rejected";
    fulfillmentTone = "rose";
  } else if (rawPoStatus === "draft" || rawPoStatus === "pending approval") {
    fulfillmentStatus = "Pending Approval";
    fulfillmentTone = "amber";
  } else if (shipments.length > 0) {
    const states = shipments.map((s: Record<string, unknown>) => normalizeShipmentState(s?.status));
    const deliveredCount = states.filter((s) => s === "delivered").length;
    const inTransitCount = states.filter((s) => s === "in_transit").length;
    const pickupCount = states.filter((s) => s === "awaiting_pickup").length;

    if (deliveredCount === shipments.length) {
      fulfillmentStatus = "Completed";
      fulfillmentTone = "green";
      fulfillmentDetail = `${deliveredCount}/${shipments.length} delivered`;
    } else if (deliveredCount > 0) {
      fulfillmentStatus = "Partially Completed";
      fulfillmentTone = "teal";
      fulfillmentDetail = `${deliveredCount}/${shipments.length} delivered`;
    } else if (inTransitCount === shipments.length) {
      fulfillmentStatus = "In Transit";
      fulfillmentTone = "blue";
      fulfillmentDetail = `${inTransitCount}/${shipments.length} in transit`;
    } else if (inTransitCount > 0) {
      fulfillmentStatus = "In Partial Transit";
      fulfillmentTone = "amber";
      fulfillmentDetail = `${inTransitCount}/${shipments.length} in transit`;
    } else if (pickupCount === shipments.length) {
      fulfillmentStatus = "Awaiting Courier Pickup";
      fulfillmentTone = "amber";
      fulfillmentDetail = `${pickupCount}/${shipments.length} awaiting pickup`;
    } else {
      fulfillmentStatus = "Fulfillment in Process";
      fulfillmentTone = "teal";
    }
  } else {
    fulfillmentStatus = "Fulfillment in Process";
    fulfillmentTone = "teal";
  }

  // Return status derivation
  const explicitReturn = String(row.returnStatus ?? "").trim().toLowerCase();
  const returnShipments = Array.isArray(row.returnShipments) ? row.returnShipments : [];
  const returnedUnits = returnShipments.reduce(
    (sum: number, r: Record<string, any>) =>
      sum +
      (Array.isArray(r.items)
        ? r.items.reduce((s: number, it: Record<string, any>) => s + Number(it.quantity ?? 0), 0)
        : Number(r.totalQuantity ?? 0)),
    0,
  );
  const totalOrderedUnits = Array.isArray(row.products)
    ? row.products.reduce((sum: number, p: Record<string, any>) => sum + Number(p.quantity ?? p.allocatedQuantity ?? 1), 0)
    : shipments.reduce((sum: number, s: Record<string, any>) => sum + Number(s.totalQuantity ?? 0), 0);

  let returnStatus: OrderReturnStatusLabel = "None Returned";
  let returnTone: GridChipTone = "slate";
  let returnDetail: string | undefined;

  if (explicitReturn === "completely returned" || (returnedUnits > 0 && totalOrderedUnits > 0 && returnedUnits >= totalOrderedUnits)) {
    returnStatus = "Completely Returned";
    returnTone = "rose";
    if (returnedUnits > 0) returnDetail = `${returnedUnits} units`;
  } else if (explicitReturn === "partially returned" || returnedUnits > 0 || returnShipments.length > 0) {
    returnStatus = "Partially Returned";
    returnTone = "amber";
    if (returnedUnits > 0 && totalOrderedUnits > 0) {
      returnDetail = `${returnedUnits} of ${totalOrderedUnits} units`;
    } else if (returnShipments.length > 0) {
      returnDetail = `${returnShipments.length} return${returnShipments.length === 1 ? "" : "s"}`;
    }
  }

  const canStartReturn =
    (fulfillmentStatus === "Completed" || fulfillmentStatus === "Partially Completed") &&
    returnStatus !== "Completely Returned";

  return {
    fulfillmentStatus,
    fulfillmentTone,
    fulfillmentDetail,
    returnStatus,
    returnTone,
    returnDetail,
    canStartReturn,
  };
}

export interface GridOrderStatusCellProps {
  row: Record<string, any>;
  testId?: string;
}

const FulfillmentIcon = ({ status }: { status: OrderFulfillmentStatusLabel }) => {
  if (status === "Completed" || status === "Partially Completed") {
    return <CheckCircleOutlineOutlinedIcon sx={{ fontSize: 14 }} />;
  }
  if (status === "In Transit" || status === "In Partial Transit") {
    return <LocalShippingOutlinedIcon sx={{ fontSize: 14 }} />;
  }
  if (status === "Awaiting Courier Pickup" || status === "Pending Approval") {
    return <ScheduleOutlinedIcon sx={{ fontSize: 14 }} />;
  }
  return <HourglassTopOutlinedIcon sx={{ fontSize: 14 }} />;
};

export function GridOrderStatusCell({ row, testId }: Readonly<GridOrderStatusCellProps>): JSX.Element {
  const derived = deriveOrderAndReturnStatus(row);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        padding: "6px 0",
        width: "100%",
        minWidth: 0,
      }}
      data-test-id={testId}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, flexWrap: "wrap" }}>
        <GridChip
          label={
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <FulfillmentIcon status={derived.fulfillmentStatus} />
              <span>{derived.fulfillmentStatus}</span>
            </span>
          }
          tone={derived.fulfillmentTone}
          size="small"
        />
        {derived.fulfillmentDetail && (
          <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>
            {derived.fulfillmentDetail}
          </span>
        )}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 6,
          paddingTop: 5,
          borderTop: "1px dashed #e2e8f0",
          flexWrap: "wrap",
        }}
      >
        <GridChip
          label={
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <AssignmentReturnOutlinedIcon sx={{ fontSize: 13 }} />
              <span>{derived.returnStatus}</span>
            </span>
          }
          tone={derived.returnTone}
          size="small"
        />
        {derived.returnDetail && (
          <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "#64748b", whiteSpace: "nowrap" }}>
            {derived.returnDetail}
          </span>
        )}
      </div>
    </div>
  );
}

export default GridOrderStatusCell;
