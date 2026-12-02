import type { ComponentDoc } from "../../../types";

export const prospectFinderGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "customer-prospect-grid",
  name: "ProspectFinderGrid",
  description: "Prop-driven prospect discovery and qualification DataGrid with server pagination/sorting/filtering, header Add/Import actions, saved views CRUD (`defaultViewsOpen`), and nested `filterQuery` support.",
  tags: ["Prospects", "B2B", "Discovery", "Outreach", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: ProspectFinderGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddProspect / onImportProspects", type: "() => void", required: false, description: "Renders built-in teal Add Prospect / Import Prospects header buttons." },
    { name: "columnsConfig", type: "ProspectFinderGridColumnsConfig", required: false, description: "Subset or extend canonical prospect columns (`OpsGridColumnsConfig<ProspectFinderGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Prospect rows when controlled directly without server `endpoints`." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_PROSPECT_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "ProspectFinderGrid Endpoints & Discovery Schema",
    description: "80-prospect B2B mock service (`gridType: 'prospectFinds'`) and saved view CRUD contract.",
    typescriptInterface: `export interface ProspectFinderGridProps extends EntityGridProps {
  columnsConfig?: ProspectFinderGridColumnsConfig;
  onAddProspect?: () => void;
  onImportProspects?: () => void;
  onServerRequest?: (request: ProspectFinderGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated B2B prospects." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved prospect discovery views (`gridType: 'prospectFinds'`)." },
    ],
  },
};
