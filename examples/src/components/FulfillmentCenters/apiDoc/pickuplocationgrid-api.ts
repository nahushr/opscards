import type { ComponentDoc } from "../../../types";

export const pickupLocationGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "pickup-location-grid",
  name: "PickupLocationGrid",
  description: "Prop-driven pickup location DataGrid with facility cards, external carrier IDs, tabbed inventory modal inspection, header Add/Import actions, saved views CRUD (`defaultViewsOpen`), and nested `filterQuery` server support.",
  tags: ["Fulfillment", "Locations", "Inventory", "Carrier IDs", "DataGrid"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoint mapping flat & nested filters and honoring viewId + includeDeleted." },
    { name: "onServerRequest", type: "(request: PickupLocationGridServerRequest) => void", required: false, description: "Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on query changes." },
    { name: "onAddLocation / onImportLocations", type: "() => void", required: false, description: "Renders built-in teal Add Location / Import Locations action buttons in the grid header." },
    { name: "rows", type: "GridValidRowModel[]", required: false, description: "Pickup location rows when controlled directly without server endpoints." },
    { name: "columnsConfig", type: "PickupLocationGridColumnsConfig", required: false, description: "Subset or extend canonical location columns (`OpsGridColumnsConfig<PickupLocationGridColumn>`)." },
    { name: "labels / imageGalleryLabels / filterFields", type: "Optional (defaulted)", required: false, description: "All English copy and canonical `DEFAULT_PICKUP_LOCATION_FILTER_FIELDS` default automatically." },
    { name: "locationDetailsLabels / externalIdentifierOptions / inventoryDialog", type: "Facility/Carrier/Inventory configs", required: false, description: "Facility card labels, carrier badge config, and modal inventory preview options." },
    { name: "defaultViewsOpen", type: "boolean", required: false, default: "true", description: "Opens saved views panel by default when views are enabled." },
    { name: "onAction", type: "(payload: { action: string; row: GridValidRowModel }) => void", required: false, description: "Row action handler (view, edit, share, delete)." },
    { name: "disabledBgCard / style / dataTestId", type: "boolean / CSSProperties / string", required: false, description: "Hides outer card frame, sets root wrapper style, and configures grid test ID (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "PickupLocationGrid Endpoints & Data",
    description: "500-location mock dataset, DB column mappings, and View CRUD endpoint signatures.",
    typescriptInterface: `export interface PickupLocationGridProps extends EntityGridProps {
  columnsConfig?: PickupLocationGridColumnsConfig;
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
  externalIdentifierOptions?: PickupLocationExternalIdentifierOptions;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  onAddLocation?: () => void;
  onImportLocations?: () => void;
  onServerRequest?: (request: PickupLocationGridServerRequest) => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "Returns paginated fulfillment hubs matching `filterModel`, `viewId`, `sortModel`, and `includeDeleted`." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "Manages saved warehouse filter views (`gridType: 'pickupLocations'`)." },
    ],
  },
};
