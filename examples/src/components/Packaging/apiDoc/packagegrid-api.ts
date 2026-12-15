import type { ComponentDoc } from "../../../types";

export const packageGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "package-grid",
  name: "PackageGrid",
  description: "Server-capable package catalog grid with saved views, pagination, filtering, sorting, package rows, row actions, and host-controlled test IDs.",
  tags: ["Packaging", "DataGrid", "Server Queries", "Saved Views"],
  props: [
    { name: "rows / endpoints / fetchData", type: "PackageGridRow[] / SuperDataGridEndpoints<PackageGridRow> / async endpoint", required: false, description: "Supply controlled rows or server callbacks. Fetch receives the query shape shown in the schema and returns rows plus total row count." },
    { name: "filterFields", type: "readonly SuperDataGridFilterField[]", required: false, description: "Filterable field definitions. Each item provides a field key, visible label, data type, and optional parent/nested path." },
    { name: "columnsConfig / visibleColumns / additionalColumns / columns", type: "PackageGridColumnsConfig / readonly PackageGridColumn[] / GridColDef[]", required: false, description: "Select the standard package columns, add custom columns, or replace the default grid column definitions." },
    { name: "paginationMode / filterMode / sortingMode", type: '"client" | "server"', required: false, description: "Choose client-side or server-side data operations." },
    { name: "paginationModel / filterModel / sortModel", type: "GridPaginationModel / SuperDataGridFilterModel / GridSortModel", required: false, description: "Controlled page, flat and nested filters, and ordered sort rules." },
    { name: "endpoints", type: "SuperDataGridEndpoints<PackageGridRow>", required: false, description: "Optional fetchData, getViews, addEditView, and deleteView callbacks. Saved-view callbacks receive and return the complete view/filter schema." },
    { name: "labels / imageGalleryLabels / columnOptions / columnTypes", type: "SuperDataGridLabels / ProductImageGalleryLabels / SuperDataGridColumnOptions / SuperDataGridColumnType map", required: false, description: "Nested labels for grid controls/cells and configuration for package-detail, package-metric, location, audit, and action cells. Package location options can configure the location-scoped inventory dialog." },
    { name: "showAllView / defaultViewsOpen / selectedViewId / includeDeleted", type: "boolean / boolean / string | null / boolean", required: false, description: "Controls the all-rows view, initial views panel, selected saved view, and soft-deleted rows." },
    { name: "onServerRequest / onPaginationModelChange / onFilterModelChange / onSortModelChange / onSelectedViewChange / onIncludeDeletedChange", type: "callbacks", required: false, description: "Receives each query state change. `onServerRequest` gets view ID, filter model, page model, sort rules, and include-deleted state." },
    { name: "onAddPackage / onImportPackages / onAction", type: "callbacks", required: false, description: "Optional header actions and row action callback. Row actions receive an action string and the selected package row." },
    { name: "dataTestId / gridKey / pageSizeOptions / gridPreferenceDefaultPageSize / height / minHeight / checkboxSelection / disabledBgCard / className / style", type: "string / string / number[] / number / number|string / number|string / boolean / boolean / string / CSSProperties", required: false, description: "Grid/root selector, preference key, page sizes, initial page size, dimensions, row selection, outer frame, and layout." },
  ],
  dataSchema: {
    name: "PackageGrid props, server request, and result rows",
    description: "The expandable tree starts with every PackageGrid prop. Open `endpoints.fetchData` to inspect its request and return types, then open filter rules, package rows, location rows, actor data, and saved views to their primitive leaves. The example endpoint posts gridType, page/pageSize, viewId, includeDeleted, sortModel, filterModel, and generated filter query.",
    typescriptInterface: `export interface PackageGridProps extends PackageGridEntityGridProps {
  columnsConfig?: PackageGridColumnsConfig;
  additionalColumns?: GridColDef[];
  visibleColumns?: readonly PackageGridColumn[];
  onServerRequest?: (request: PackageGridServerRequest) => void;
  onAddPackage?: () => void;
  onImportPackages?: () => void;
  addPackageLabel?: string;
  importPackagesLabel?: string;
}
export interface PackageGridEntityGridProps {
  rows?: PackageGridRow[];
  columns?: GridColDef[];
  checkboxSelection?: boolean;
  disabledBgCard?: boolean;
  labels?: SuperDataGridLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  columnTypes?: Partial<Record<string, SuperDataGridColumnType>>;
  columnOptions?: Partial<Record<string, PackageGridColumnOptions>>;
  filterFields?: readonly SuperDataGridFilterField[];
  filterFieldsMode?: "merge" | "replace";
  endpoints?: SuperDataGridEndpoints<PackageGridRow>;
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<PackageGridRow>>;
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
  dataTestId?: string;
  gridKey?: string;
  gridPreferenceDefaultPageSize?: number;
  minHeight?: number | string;
  height?: number | string;
  autoSizeColumns?: boolean;
  pageSizeOptions?: readonly number[];
  paginationMode?: "client" | "server";
  paginationModel?: GridPaginationModel;
  onPaginationModelChange?: (model: GridPaginationModel) => void;
  rowCount?: number;
  filterMode?: "client" | "server";
  filterModel?: SuperDataGridFilterModel;
  onFilterModelChange?: (model: SuperDataGridFilterModel) => void;
  sortingMode?: "client" | "server";
  sortModel?: GridSortModel;
  onSortModelChange?: (model: GridSortModel) => void;
  selectedViewId?: string | null;
  onSelectedViewChange?: (viewId: string | null) => void;
  includeDeleted?: boolean;
  onIncludeDeletedChange?: (includeDeleted: boolean) => void;
  showAllView?: boolean;
  defaultViewsOpen?: boolean;
  hideViews?: boolean;
  hideIncludeDeleted?: boolean;
  showActionsColumn?: boolean;
  onAction?: (request: { action: string; row: PackageGridRow }) => void;
  onRowsApiReady?: (api: SuperDataGridRowsApi<PackageGridRow> | null) => void;
  onExport?: (request: SuperDataGridExportRequest) => void;
  onBulkDelete?: (request: SuperDataGridBulkDeleteRequest<PackageGridRow>) => void | Promise<void>;
  disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean;
  disableColumns?: boolean; disableViews?: boolean;
  toolbar?: SuperDataGridToolbarConfig;
  actionButtons?: SuperDataGridActionButtonsConfig;
  embedded?: boolean; embeddedFrame?: boolean; embeddedBleedLeft?: boolean;
  columnHeaderHeight?: number; workspacePadding?: "default" | "none";
  className?: string; gridClassName?: string; cellClassName?: string;
  columnHeaderClassName?: string; rowClassName?: string;
  style?: CSSProperties;
}
export type PackageGridColumn = "packageDetails" | "packageMetrics" | "pickupLocations" | "createdByUserInfo" | "actions";
export interface PackageGridColumnsConfig { visibleColumns?: readonly PackageGridColumn[]; additionalColumns?: GridColDef[]; }
export interface PackageGridServerRequest { viewId?: string | null; filterModel?: SuperDataGridFilterModel | null; paginationModel?: GridPaginationModel | null; sortModel?: GridSortItem[]; includeDeleted?: boolean; }
export interface PackageGridRow {
  id: string | number; packageId?: number | string; packageName?: string; packageType?: string;
  isDeleted?: boolean; length?: number; breadth?: number; height?: number; maxWeight?: number;
  weightUnit?: string; pricePerUnit?: number; currency?: string; capacity?: number; capacityUnit?: string;
  images?: readonly string[]; pickupLocations?: readonly PackageStockLocationRow[];
  createdByUserInfo?: GridAuditActor; createdAt?: string; modifiedAt?: string;
  actions?: readonly ("view" | "edit" | "deactivate" | "delete" | "share")[];
}
export interface PackageStockLocationRow { id?: number | string; pickupLocationId?: number | string; name: string; packageQuantity?: number; }
export interface PackageGridExampleSearchBody {
  gridType: "packages"; page: number; pageSize: number; viewId: string | null;
  includeDeleted: boolean; sortModel: GridSortItem[];
  filterModel: SuperDataGridFilterModel | null; query: PackageFilterQuery | null;
}
export interface PackageFilterQuery { combinator: "and" | "or"; rules: readonly (PackageFilterRule | PackageFilterQuery)[]; }
export interface PackageFilterRule { field: string; operator: string; value?: string | number | boolean | null; }
export interface SuperDataGridDataRequest { page: number; pageSize: number; viewId?: string | null; filterModel?: SuperDataGridFilterModel | null; sortModel?: readonly GridSortItem[]; includeDeleted?: boolean; }
export interface SuperDataGridDataResponse<TRow> { rows: readonly TRow[]; rowCount: number; }
export interface SuperDataGridFilterModel {
  items: readonly { id?: number | string; field: string; operator: string; value?: unknown }[];
  logicOperator?: "and" | "or";
  filterQuery?: SuperDataGridFilterGroup;
}
export interface SuperDataGridFilterGroup { id?: string; combinator: "and" | "or"; rules: readonly (SuperDataGridFilterRule | SuperDataGridFilterGroup)[]; }
export interface SuperDataGridFilterRule { id?: string; field: string; operator: string; value?: unknown; }
export interface SuperDataGridFilterField { field: string; headerName: string; type: "string" | "number" | "boolean" | "list" | "date" | "dateTime" | "time"; filterable?: boolean; parentField?: string; nestedPath?: string; }
export interface GridSortItem { field: string; sort?: "asc" | "desc" | null; }
export interface SuperDataGridEndpoints<TRow> extends SuperDataGridViewEndpoints { fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<TRow>>; }
export interface SuperDataGridViewEndpoints { getViews?: () => Promise<readonly SuperDataGridView[]>; addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>; deleteView?: (viewId: string) => Promise<void>; }
export interface SuperDataGridView { id: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridSaveViewPayload { viewId?: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface PackageGridColumnOptions {
  packageDetails?: { labels?: Partial<GridPackageDetailsCellLabels>; dimensionUnit?: string; showMetricCards?: boolean };
  packageMetrics?: { packageDetails?: { labels?: Partial<GridPackageDetailsCellLabels> } };
  packageLocations?: { packageLocations?: { labels?: ProductStockLocationListLabels; inventoryDialog?: PickupLocationInventoryDialogOptions; maxHeight?: number; chipColor?: string } };
  createdByUserInfo?: { audit?: { showAvatar?: boolean } };
}
export interface GridPackageDetailsCellLabels { price?: string; totalWeight?: string; capacity?: string; capacityUnit?: string; maxWeight?: string; pricePerUnit?: string; }
export interface SuperDataGridToolbarConfig { disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; showAllView?: boolean; hideToolbar?: boolean; features?: readonly string[]; actions?: ReactNode; actionsPlacement?: "trailing" | "above"; onActionClick?: (feature: string) => void; }
export interface SuperDataGridActionButtonsConfig { showView?: boolean; showEdit?: boolean; showDelete?: boolean; showDeactivate?: boolean; showRestore?: boolean; showShare?: boolean; }
export interface SuperDataGridRowsApi<TRow> { getRows: () => TRow[]; setRows: (rows: readonly TRow[]) => void; setRowSelectionModel: (model: readonly (string | number)[]) => void; }
export interface SuperDataGridExportRequest { format: "xlsx" | "csv" | "json" | "sql"; scope: "currentPage" | "allMatching"; }
export interface SuperDataGridBulkDeleteRequest<TRow> { rows: readonly TRow[]; }
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }
export type SuperDataGridColumnType = "user" | "peopleDetails" | "peopleAuditPair" | "activity" | "address" | "audit" | "actions" | "badge" | "currency" | "date" | "dateTime" | "email" | "phone" | "longText" | "badgeList" | "pickupStock" | "metricList" | "countChip" | "inventoryCounts" | "audience" | "titleDescription" | "promotionDetails" | "promotionPricingRedemption" | "promotionLifecycle" | "productDetails" | "packageDetails" | "packageOverview" | "packageMetrics" | "packageLocations" | "packagePrice" | "packageWeight" | "packageImageGallery" | "purchaseOrderDetails" | "purchaseOrderResources" | "editableNumber" | "companyDetails" | "imageDetails" | "json" | "image" | "priceBreakdown";`,
    fields: [
      { name: "rows", type: "PackageGridRow[]", required: false, description: "Controlled package rows when server `fetchData` is not used." },
      { name: "columnsConfig", type: "PackageGridColumnsConfig", required: false, description: "Nested visible standard columns and additional GridColDef objects." },
      { name: "filterFields[]", type: "SuperDataGridFilterField[]", required: false, description: "Each filter field contains field/header strings, a data-type union, optional filterable boolean, and optional nested parent/path strings." },
      { name: "endpoints.fetchData", type: "(request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<PackageGridRow>>", required: false, description: "Receives page/pageSize, optional view ID, filter model, sort model, and includeDeleted; resolves rows and rowCount." },
      { name: "endpoints.getViews", type: "() => Promise<SuperDataGridView[]>", required: false, description: "Resolves saved view ID/name/notes/filterModel records." },
      { name: "endpoints.addEditView", type: "(payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>", required: false, description: "Receives optional viewId, required name, optional notes, and a complete filter model." },
      { name: "endpoints.deleteView", type: "(viewId: string) => Promise<void>", required: false, description: "Deletes one saved view by its string ID." },
      { name: "PackageGridExampleSearchBody", type: "object", required: true, description: "Example HTTP body: gridType is packages; page/pageSize are integers; viewId is string or null; includeDeleted is boolean; sortModel/filterModel/query are nested below." },
      { name: "PackageGridExampleSearchBody.query", type: "PackageFilterQuery | null", required: true, description: "Recursive and/or expression. Each rule has field/operator strings and an optional primitive value; child groups have combinator and rules." },
      { name: "rows[].pickupLocations[]", type: "PackageStockLocationRow[]", required: false, description: "Each mapping has optional numeric/string IDs, a required name string, and optional package quantity number." },
      { name: "rows[].createdByUserInfo", type: "GridAuditActor", required: false, description: "Optional creator identity with first/last/full name, login/email, and avatar URL string leaves." },
      { name: "dataTestId", type: "string", required: false, description: "Root selector prefix used by the grid and generated header action IDs." },
    ],
  },
};
