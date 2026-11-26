import type { ComponentDoc } from "../../../types";

export const packageGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-grid",
  name: "PackageGrid",
  description: "Enterprise packaging administration grid with server pagination, multi-filter column mapping, saved views CRUD endpoints, and embedded warehouse stock chips.",
  tags: ["Packages", "DataGrid", "Inventory", "Saved Views"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint handling viewId-first filtering, DB column translation, sorting, and pagination." },
    { name: "getViews / addEditView / deleteView", type: "View CRUD callbacks", required: false, description: "Saved view list, upsert (by viewId), and deletion endpoints." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Package rows displayed in controlled or client mode." },
    { name: "labels / imageGalleryLabels", type: "SuperDataGridLabels / ProductImageGalleryLabels", required: true, description: "Required toolbar, dialog, filter, and gallery labels." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler (view, edit, share, delete)." },
    { name: "cardHeaderActions", type: "ReactNode", required: false, description: "Custom toolbar buttons rendered in the header bar." },
  ],
  dataSchema: {
    name: "PackageGrid Endpoints & Row Schema",
    description: "500-item mock package database schema and View CRUD contract.",
    typescriptInterface: `export interface PackageGridProps extends EntityGridProps {
  additionalColumns?: GridColDef[];
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, totalCount }>", required: false, description: "Returns paginated package rows respecting active viewId or filterModel." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Persist saved views against the package backend service." },
    ],
  },
};
