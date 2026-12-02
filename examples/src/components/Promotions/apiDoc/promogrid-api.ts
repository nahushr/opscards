import type { ComponentDoc } from "../../../types";

export const promoGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "promo-grid",
  name: "PromoGrid",
  description: "Prop-driven promotions and discount DataGrid with server pagination/sorting/filtering, header Add/Import CTA buttons, saved views CRUD (`defaultViewsOpen`), lifecycle tracking, and nested `filterQuery` support.",
  tags: ["Promotions", "Discounts", "Vouchers", "Campaigns", "Marketing", "Lifecycle", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping filters to DB columns and honoring active `viewId` and `includeDeleted`." },
    { name: "onServerRequest", type: "(request: PromoGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddPromo / onImportPromos", type: "() => void", required: false, description: "Renders built-in teal Add Promotion / Import Promos header buttons." },
    { name: "columnsConfig", type: "PromoGridColumnsConfig", required: false, description: "Subset or extend canonical promo columns (`OpsGridColumnsConfig<PromoGridColumn>`)." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Controlled promotion rows when not using server `endpoints`." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "English grid copy and canonical `DEFAULT_PROMO_FILTER_FIELDS` default automatically." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel initially when views are enabled." },
    { name: "style / dataTestId", type: "CSSProperties / string", required: false, description: "Root wrapper style and test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "PromoGrid Endpoints & Campaign Schema",
    description: "100-promotion mock service (`gridType: 'promos'`) and saved view CRUD contract.",
    typescriptInterface: `export interface PromoGridProps extends EntityGridProps {
  columnsConfig?: PromoGridColumnsConfig;
  onAddPromo?: () => void;
  onImportPromos?: () => void;
  onServerRequest?: (request: PromoGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Queries paginated promotions matching `filterModel`, `viewId`, and `includeDeleted`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved promo views (`gridType: 'promos'`)." },
    ],
  },
};
