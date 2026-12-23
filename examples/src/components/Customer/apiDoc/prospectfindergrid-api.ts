import type { ComponentDoc } from "../../../types";

export const prospectFinderGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "customer-prospect-grid",
  name: "ProspectFinderGrid",
  description: "Live Apify prospect results grid using the reusable horizontal ClientCard, email and phone resources, expanded provider details, and a raw actor-response JSON viewer.",
  tags: ["Prospects", "B2B", "Discovery", "Outreach", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: ProspectFinderGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddProspect / onImportProspects", type: "() => void", required: false, description: "Renders built-in teal Add Prospect / Import Prospects header buttons." },
    { name: "columnsConfig", type: "ProspectFinderGridColumnsConfig", required: false, description: "Subset or extend the Business, Google Maps details, Resources, Actor response JSON, and Actions columns (`OpsGridColumnsConfig<ProspectFinderGridColumn>`)." },
    { name: "checkboxSelection / rowSelectionModel / onRowSelectionModelChange", type: "boolean / GridRowSelectionModel / callback", required: false, description: "Opt into host-controlled prospect selection for bulk email or SMS outreach." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Prospect rows when controlled directly without server `endpoints`." },
    { name: "refreshKey", type: "string | number", required: false, description: "Refetches the grid when live Apify search results replace the current result set." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_PROSPECT_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "ProspectFinderGrid Endpoints & Discovery Schema",
    description: "Live Apify results are loaded after a search and displayed with local server-style pagination, filtering, sorting, saved views, and each result's full raw actor metadata.",
    typescriptInterface: `export interface ProspectFinderGridProps extends EntityGridProps {
  columnsConfig?: ProspectFinderGridColumnsConfig;
  checkboxSelection?: boolean;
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
