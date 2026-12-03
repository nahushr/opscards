import type { ComponentDoc } from "../../../types";

export const packageGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-grid",
  name: "PackageGrid",
  description: "Prop-driven enterprise packaging administration grid extending EntityGridProps with server pagination, nested filterQuery support, saved views CRUD from views.json, and built-in Add/Import header actions.",
  tags: ["Packages", "DataGrid", "Inventory", "Saved Views", "Nested Filtering"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Async server endpoints (`fetchData` receiving POST JSON query, plus `getViews`, `addEditView`, `deleteView`)." },
    { name: "filterFields", type: "readonly SuperDataGridFilterField[]", required: false, default: "DEFAULT_PACKAGE_FILTER_FIELDS", description: "Package, metric, pickup location, and audit fields exposed in the filter & view builder." },
    { name: "columnsConfig / visibleColumns / additionalColumns", type: "PackageGridColumnsConfig / PackageGridColumn[] / GridColDef[]", required: false, description: "Column visibility selection (`packageDetails`, `packageMetrics`, `pickupLocations`, `createdByUserInfo`, `actions`) and custom columns." },
    { name: "filterMode / paginationMode / sortingMode", type: "'server' | 'client'", required: false, default: "'server' with endpoints.fetchData", description: "Controls server-side vs client-side pagination, filtering, and sorting." },
    { name: "onAddPackage / onImportPackages / onServerRequest / onAction", type: "callbacks", required: false, description: "Teal header action buttons (`+ Add Package`, `Import Packages`), serialized request snapshot, and row action handlers." },
    { name: "labels / imageGalleryLabels", type: "SuperDataGridLabels / ProductImageGalleryLabels", required: false, description: "Optional localization overrides (built-in English defaults used when omitted)." },
    { name: "disabledBgCard / className / style / dataTestId", type: "boolean / string / CSSProperties / string", required: false, default: 'dataTestId: "opscards-packages-grid"', description: "Hides outer card frame (`disabledBgCard`), and forwards standard layout and testability attributes to toolbar, buttons, and cells." },
  ],
  dataSchema: {
    name: "PackageGrid Endpoints & Row Schema",
    description: "500-item mock package database schema (`serverPackages500.json`), `views.json` (`gridType: \"packages\"`), and POST request contract.",
    typescriptInterface: `export interface PackageGridProps extends EntityGridProps {
  columnsConfig?: PackageGridColumnsConfig;
  visibleColumns?: readonly PackageGridColumn[];
  additionalColumns?: GridColDef[];
  onServerRequest?: (request: PackageGridServerRequest) => void;
  onAddPackage?: () => void;
  onImportPackages?: () => void;
}`,
    fields: [
      { name: "fetchData(request)", type: "Promise<{ rows, rowCount }>", required: false, description: "POST endpoint returning paginated package rows respecting active viewId or nested filterModel." },
      { name: "getViews / addEditView / deleteView", type: "callbacks", required: false, description: "CRUD endpoints seeded from `views.json` (`gridType: \"packages\"`)." },
    ],
  },
};
