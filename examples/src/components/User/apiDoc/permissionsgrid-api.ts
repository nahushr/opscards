import type { ComponentDoc } from "../../../types";

export const permissionsGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "permissions-grid",
  name: "PermissionsGrid",
  description: "Prop-driven RBAC Permissions catalog DataGrid with permission IDs, capability names, policy codes, category chips, server pagination/filtering, header actions, and saved views CRUD (`gridType: 'permissions'`).",
  tags: ["Permissions", "Security", "Capabilities", "RBAC", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: PermissionsGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddPermission / onImportPermissions", type: "() => void", required: false, description: "Renders built-in teal Add Permission / Import Permissions header buttons." },
    { name: "columnsConfig", type: "PermissionsGridColumnsConfig", required: false, description: "Subset or extend canonical permission columns (`OpsGridColumnsConfig<PermissionsGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Permission rows when controlled directly without server `endpoints`." },
    { name: "labels / filterFields / defaultViewsOpen", type: "Optional (defaulted)", required: false, description: "Default grid copy, `DEFAULT_PERMISSION_FILTER_FIELDS`, and open views panel." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "PermissionsGrid Endpoints & Policy Schema",
    description: "80-policy mock catalog (`gridType: 'permissions'`) and saved view CRUD contract.",
    typescriptInterface: `export interface PermissionsGridProps extends EntityGridProps {
  columnsConfig?: PermissionsGridColumnsConfig;
  onAddPermission?: () => void;
  onImportPermissions?: () => void;
  onServerRequest?: (request: PermissionsGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated permission definitions matching `filterModel`, `viewId`, and `includeDeleted`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved permission views (`gridType: 'permissions'`)." },
    ],
  },
};
