import type { ComponentDoc } from "../../../types";

export const leadsGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "leads-grid",
  name: "LeadsGrid",
  description: "Prop-driven B2B Lead pipeline DataGrid with company summaries, multiple lead contacts per company, source & stage details, server pagination/sorting/filtering, header Add/Import actions, saved views CRUD (`defaultViewsOpen`), and nested `filterQuery` support.",
  tags: ["CRM", "Leads", "Pipeline", "Contacts", "Sales", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: LeadsGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddLead / onImportLeads", type: "() => void", required: false, description: "Renders built-in teal Add Lead / Import Leads header buttons." },
    { name: "columnsConfig", type: "LeadsGridColumnsConfig", required: false, description: "Subset or extend canonical lead columns (`OpsGridColumnsConfig<LeadsGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Lead rows when controlled directly without server `endpoints`. Each row may include an `additionalLeads` array with any number of associated company leads." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_LEAD_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "LeadsGrid Endpoints & Pipeline Schema",
    description: "80-lead CRM mock service (`gridType: 'leads'`) and saved view CRUD contract.",
    typescriptInterface: `export interface LeadsGridProps extends EntityGridProps {
  columnsConfig?: LeadsGridColumnsConfig;
  onAddLead?: () => void;
  onImportLeads?: () => void;
  onServerRequest?: (request: LeadsGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated CRM leads matching `filterModel`, `viewId`, and `includeDeleted`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved pipeline views (`gridType: 'leads'`)." },
    ],
  },
};
