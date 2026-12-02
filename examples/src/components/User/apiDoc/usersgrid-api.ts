import type { ComponentDoc } from "../../../types";

export const usersGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "identity-users-grid",
  name: "UsersGrid",
  description: "Prop-driven enterprise User Administration DataGrid with avatar identity cells, role access badges, group memberships, account status chips, last login timestamps, header Add/Import actions, saved views CRUD (`defaultViewsOpen`), and nested `filterQuery` support.",
  tags: ["Users", "Identity", "Access", "RBAC", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: UsersGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddUser / onImportUsers", type: "() => void", required: false, description: "Renders built-in teal Add User / Import Users header buttons." },
    { name: "columnsConfig", type: "UsersGridColumnsConfig", required: false, description: "Subset or extend canonical user columns (`OpsGridColumnsConfig<UsersGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "User rows when controlled directly without server `endpoints`." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_USER_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "UsersGrid Endpoints & Directory Schema",
    description: "500-user mock directory (`gridType: 'users'`) and saved view CRUD contract.",
    typescriptInterface: `export interface UsersGridProps extends EntityGridProps {
  columnsConfig?: UsersGridColumnsConfig;
  onAddUser?: () => void;
  onImportUsers?: () => void;
  onServerRequest?: (request: UsersGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated users matching `filterModel`, `viewId`, and `includeDeleted`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved user views (`gridType: 'users'`)." },
    ],
  },
};
