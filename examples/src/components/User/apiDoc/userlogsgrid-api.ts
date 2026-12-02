import type { ComponentDoc } from "../../../types";

export const userLogsGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "user-logs-grid",
  name: "UserLogsGrid",
  description: "Prop-driven User Activity & Security Audit Log DataGrid with severity activity cells, IP addresses, user-agent strings, session IDs, UTC timestamps, server filtering, and saved views CRUD (`gridType: 'userLogs'`).",
  tags: ["Activity", "Audit", "Logs", "Security", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: UserLogsGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddLog / onExportLogs", type: "() => void", required: false, description: "Renders built-in teal Log Event / Export Logs header buttons." },
    { name: "columnsConfig", type: "UserLogsGridColumnsConfig", required: false, description: "Subset or extend canonical log columns (`OpsGridColumnsConfig<UserLogsGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Log rows when controlled directly without server `endpoints`." },
    { name: "labels / filterFields / defaultViewsOpen", type: "Optional (defaulted)", required: false, description: "Default grid copy, `DEFAULT_USER_LOG_FILTER_FIELDS`, and open views panel." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "UserLogsGrid Endpoints & Audit Schema",
    description: "80-event mock security log (`gridType: 'userLogs'`) and saved view CRUD contract.",
    typescriptInterface: `export interface UserLogsGridProps extends EntityGridProps {
  columnsConfig?: UserLogsGridColumnsConfig;
  onAddLog?: () => void;
  onExportLogs?: () => void;
  onServerRequest?: (request: UserLogsGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated audit logs matching `filterModel`, `viewId`, and `includeDeleted`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved audit log views (`gridType: 'userLogs'`)." },
    ],
  },
};
