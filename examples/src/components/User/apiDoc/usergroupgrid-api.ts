import type { ComponentDoc } from "../../../types";

export const userGroupGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "identity-user-group-grid",
  name: "UserGroupGrid",
  description: "Prop-driven enterprise User Group DataGrid with group summaries, member count chips, inherited permissions badges, header Add/Import actions, saved views CRUD (`defaultViewsOpen`), and nested `filterQuery` support.",
  tags: ["Groups", "Identity", "Permissions", "Teams", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: UserGroupGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddUserGroup / onImportUserGroups", type: "() => void", required: false, description: "Renders built-in teal Add Group / Import Groups header buttons." },
    { name: "columnsConfig", type: "UserGroupGridColumnsConfig", required: false, description: "Subset or extend canonical group columns (`OpsGridColumnsConfig<UserGroupGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Group rows when controlled directly without server `endpoints`." },
    { name: "labels / filterFields / defaultViewsOpen", type: "Optional (defaulted)", required: false, description: "Default English grid copy, `DEFAULT_USER_GROUP_FILTER_FIELDS`, and open views panel." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "UserGroupGrid Endpoints & Teams Schema",
    description: "100-group mock directory (`gridType: 'userGroups'`) and saved view CRUD contract.",
    typescriptInterface: `export interface UserGroupGridProps extends EntityGridProps {
  columnsConfig?: UserGroupGridColumnsConfig;
  onAddUserGroup?: () => void;
  onImportUserGroups?: () => void;
  onServerRequest?: (request: UserGroupGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated user groups matching `filterModel`, `viewId`, and `includeDeleted`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved user group views (`gridType: 'userGroups'`)." },
    ],
  },
};
