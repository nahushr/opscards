import type { GridColDef } from "@mui/x-data-grid";
import { createEntityGrid } from "../Tables/grids/entityGrids";

const commonActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  flex: 1.3,
  minWidth: 410,
  sortable: false,
  filterable: false,
};

export const PackageGrid = createEntityGrid("packages", [
  { field: "packageDetails", flex: 1.1, minWidth: 300 },
  { field: "packageMetrics", flex: 1.45, minWidth: 460 },
  { field: "pickupLocations", flex: 1.7, minWidth: 440 },
  { field: "createdByUserInfo", type: "string", flex: 1.2, minWidth: 360 },
  commonActionColumn,
], {
  packageDetails: "packageDetails",
  packageMetrics: "packageMetrics",
  pickupLocations: "packageLocations",
  createdByUserInfo: "audit",
  actions: "actions",
});
