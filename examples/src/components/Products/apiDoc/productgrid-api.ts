import type { ComponentDoc } from "../../../types";

export const productGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-grid",
  name: "ProductGrid",
  description: "Server-capable product catalog grid with filtering, sorting, pagination, saved views, row actions, and expandable variant details.",
  tags: ["Catalog", "Products", "Variants", "DataGrid", "Saved Views", "Nested Filtering"],
  props: [
    { name: "endpoints / fetchData / rows", type: "SuperDataGridEndpoints<ProductGridRow> / async endpoint / ProductGridRow[]", required: false, description: "Supply a paginated endpoint or controlled rows. The endpoint receives the request object below and returns rows plus the total row count." },
    { name: "filterFields", type: "readonly SuperDataGridFilterField[]", required: false, description: "Fields offered by the filter builder, including nested product, variant, policy, audit, and inventory values." },
    { name: "columnsConfig / visibleColumns / additionalColumns", type: "ProductGridColumnsConfig / ProductGridColumn[] / GridColDef[]", required: false, description: "Select standard columns and add caller-owned grid columns." },
    { name: "variants / variantDetails / expandedProductIds", type: "ProductGridVariantsConfig / ProductGridVariantOptions / GridRowId[]", required: false, description: "Configure variant row expansion, nested variant-grid labels, location-scoped inventory dialogs, quantity controls, and expanded row state." },
    { name: "filterMode / paginationMode / sortingMode", type: '"client" | "server"', required: false, description: "Select client-side or server-side grid operations." },
    { name: "paginationModel / filterModel / sortModel", type: "GridPaginationModel / SuperDataGridFilterModel / GridSortModel", required: false, description: "Controlled paging, flat and nested filters, and ordered sort fields." },
    { name: "selectedViewId / includeDeleted / showAllView / defaultViewsOpen", type: "string | null / boolean", required: false, description: "Saved-view selection, soft-deleted row inclusion, all-rows view, and initial sidebar visibility." },
    { name: "labels / imageGalleryLabels", type: "SuperDataGridLabels / ProductImageGalleryLabels", required: false, description: "Localized grid copy and gallery copy. Product terms are supplied on each row as `orderWarrantyReturns`." },
    { name: "onServerRequest / onFilterModelChange / onPaginationModelChange / onSortModelChange", type: "callbacks", required: false, description: "Receive serializable query state and controlled grid changes." },
    { name: "onAction / onAddProduct / onImportProducts", type: "callbacks", required: false, description: "Handle row actions and optional header actions. Row action values are `view`, `edit`, `deactivate`, `delete`, or `share`." },
    { name: "dataTestId / gridKey / minHeight / height / checkboxSelection / disabledBgCard", type: "string / string / number | string / number | string / boolean", required: false, description: "Grid test selector, preference key, sizing, checkbox selection, and outer card frame." },
  ],
  dataSchema: {
    name: "ProductGrid props, requests, rows, and saved views",
    description: "The complete package-owned prop and payload structure. The example's `endpoints.fetchData` sends page, pageSize, viewId, includeDeleted, sortModel, and either a filter model or its nested query. Product rows, variant records, columns, filter rules, saved-view payloads, and primitive leaf fields are expanded below.",
    typescriptInterface: `export interface ProductGridProps extends ProductGridEntityGridProps {
  columnsConfig?: ProductGridColumnsConfig;
  variants?: ProductGridVariantsConfig;
  additionalColumns?: GridColDef[];
  visibleColumns?: readonly ProductGridColumn[];
  showVariantExpander?: boolean;
  variantDetails?: ProductGridVariantOptions;
  expandedProductIds?: readonly (string | number)[];
  onExpandedProductIdsChange?: (ids: readonly (string | number)[]) => void;
  onServerRequest?: (request: ProductGridServerRequest) => void;
  onAddProduct?: () => void;
  onImportProducts?: () => void;
  addProductLabel?: string;
  importProductsLabel?: string;
}

// EntityGridProps combines these package-owned properties with the MUI DataGrid
// passthrough properties supported by StyledDataGrid.
export interface ProductGridEntityGridProps {
  rows?: ProductGridRow[];
  columns?: GridColDef[];
  checkboxSelection?: boolean;
  disabledBgCard?: boolean;
  imageGalleryLabels?: ProductImageGalleryLabels;
  labels?: SuperDataGridLabels;
  disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean;
  disableColumns?: boolean; disableViews?: boolean;
  toolbar?: SuperDataGridToolbarConfig;
  query?: SuperDataGridQueryConfig;
  layout?: SuperDataGridLayoutConfig;
  dataSource?: SuperDataGridDataSourceConfig;
  actionButtons?: SuperDataGridActionButtonsConfig;
  filterModel?: SuperDataGridFilterModel;
  onFilterModelChange?: (model: SuperDataGridFilterModel) => void;
  totalCount?: number;
  paginationModelState?: { start: number; end: number; pageSize: number; includeDeleted?: boolean; includeExpired?: boolean; columnName?: string; condition?: string };
  setPaginationModel?: ReactDispatch<ReactSetStateAction<PaginatedGridInterface>>;
  dataTestId?: string; showActionsColumn?: boolean; showCheckboxes?: boolean;
  actionColumnFields?: readonly string[]; paginationTestId?: string;
  columnGroupingModel?: Array<{ groupId: string; headerName: string; children: string[]; description?: string }>;
  gridKey?: string; gridPreferenceDefaultPageSize?: number; minHeight?: number | string;
  autoSizeColumns?: boolean; height?: number | string; workspacePadding?: "default" | "none";
  paginationMode?: "client" | "server"; paginationModel?: GridPaginationModel;
  onPaginationModelChange?: (model: GridPaginationModel) => void; pageSizeOptions?: readonly number[];
  filterMode?: "client" | "server"; sortingMode?: "client" | "server";
  sortModel?: GridSortModel; onSortModelChange?: (model: GridSortModel) => void;
  embedded?: boolean; embeddedFrame?: boolean; uniformRowHeight?: boolean;
  gridClassName?: string; cellClassName?: string; columnHeaderClassName?: string; rowClassName?: string;
  columnTypes?: Readonly<Record<string, SuperDataGridColumnType>>; columnOptions?: Readonly<Record<string, SuperDataGridColumnOptions>>;
  filterFields?: readonly SuperDataGridFilterField[]; filterFieldsMode?: "merge" | "replace";
  toolbarActionsPlacement?: "trailing" | "above"; cardHeaderActions?: ReactNode; beforeTable?: ReactNode;
  views?: readonly SuperDataGridView[];
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<ProductGridRow>>;
  endpoints?: SuperDataGridEndpoints<ProductGridRow>;
  canAddViews?: boolean; canEditViews?: boolean; canDeleteViews?: boolean; hideViews?: boolean;
  showAllView?: boolean; defaultViewsOpen?: boolean;
  selectedViewId?: string | null; separateViewFilters?: boolean;
  onSelectedViewChange?: (viewId: string | null) => void;
  onViewsChange?: (views: readonly SuperDataGridView[]) => void;
  onViewAdded?: (view: SuperDataGridView) => void; onViewUpdated?: (view: SuperDataGridView) => void;
  onViewDeleted?: (view: SuperDataGridView) => void; onViewsOpenChange?: (open: boolean) => void;
  onAddViewOpenChange?: (open: boolean) => void; onFilterPanelOpenChange?: (open: boolean) => void;
  selectionLabel?: string; hideCheckboxForUnselectableRows?: boolean;
  includeDeleted?: boolean; onIncludeDeletedChange?: (includeDeleted: boolean) => void; hideIncludeDeleted?: boolean;
  getAllRows?: (request: SuperDataGridAllRowsRequest) => Promise<readonly ProductGridRow[]>;
  getAllData?: (request: SuperDataGridAllDataRequest) => Promise<readonly ProductGridRow[]>;
  onExport?: (request: SuperDataGridExportRequest) => void;
  onAction?: (request: SuperDataGridActionRequest<ProductGridRow>) => void;
  onBulkDelete?: (request: SuperDataGridBulkDeleteRequest<ProductGridRow>) => void | Promise<void>;
  bulkDeleteLabel?: string; hideBulkDelete?: boolean;
  className?: string; style?: CSSProperties;
}

export type ProductGridColumn = "productDetails" | "taxCategory" | "tags" | "orderWarrantyReturns" | "createdByUserInfo" | "actions";
export interface ProductGridColumnsConfig {
  visibleColumns?: readonly ProductGridColumn[];
  additionalColumns?: GridColDef[];
}
export interface ProductGridVariantsConfig {
  showExpander?: boolean;
  expandedIds?: readonly (string | number)[];
  onExpandedIdsChange?: (ids: readonly (string | number)[]) => void;
  details?: ProductGridVariantOptions;
}
export interface ProductGridVariantOptions {
  expandLabelTemplate: string;
  collapseLabelTemplate: string;
  productItemLabels: GridProductItemCellLabels;
  locationLabels: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  imageGalleryLabels?: ProductImageGalleryLabels;
  productId?: number;
  pickupLocationId?: number;
  showZeroWhenUnmapped?: boolean; bleedLeft?: boolean; quantityVisible?: boolean; quantityEditable?: boolean;
  columnVisibilityModel?: Readonly<Record<string, boolean>>;
  variantModalType?: "tabs" | "picker" | "auto";
  getQuantity?: (productId: number, productVariantId: number) => number | undefined;
  onQuantityChange?: (productId: number, productVariantId: number, quantity: number) => void;
  formatDate?: (value?: string, format?: string, timezone?: string) => string;
  getConditionColor?: (condition: string) => ProductBadgeColor;
  getConditionLabel?: (condition: string) => string;
  chips?: readonly OpsChipSpec[];
  className?: string; style?: CSSProperties; testId?: string; disabledBgCard?: boolean;
}

export interface ProductGridRow {
  id: string | number; productId?: number; title?: string; brand?: string; sku?: string; category?: string;
  categoryFullPath?: string; categoryId?: number; price?: number; minOrderQuantity?: number; maxOrderQuantity?: number;
  returnWindowDays?: number; warrantyInformation?: string; returnPolicy?: string;
  requiresShipping?: boolean; isFragile?: boolean; isHazardous?: boolean; isAlcohol?: boolean; notes?: string;
  isDeleted?: boolean; productDetails?: GridProductDetailsData; taxCategory?: string; taxCategoryLabel?: string;
  taxCategoryCode?: string; tags?: readonly GridChipItem[]; orderWarrantyReturns?: ProductGridTerms;
  createdByUserInfo?: GridAuditActor; createdAt?: string; modifiedAt?: string;
  variants?: ProductVariantGridInfo[]; actions?: readonly ProductGridAction[];
}
export interface GridProductDetailsData {
  productId?: number; title?: string | null; brand?: string | null; sku?: string | null;
  category?: string | null; categories?: readonly string[]; sizeLabel?: string | null;
  colorLabel?: string | null; color?: string | null; packagingLabel?: string | null; packageType?: string | null;
  variantLabel?: string | null; images?: OpsGalleryImageSource;
  imageVariants?: readonly ProductGalleryVariantSource[]; chips?: readonly OpsChipSpec[];
}
export interface ProductVariantGridInfo extends Partial<CatalogVariantCore> {
  productVariantId?: number; productId?: number; descriptionHtml?: string; notes?: string; modificationHtml?: string;
  images?: OpsGalleryImageSource; pickupLocationQuantities?: Readonly<Record<number, number>>;
  pickupLocations?: GridProductItemLocation[];
}
export interface GridProductItemLocation {
  pickupLocation?: { pickupLocationId?: number; addressNickName?: string };
  pickupLocationId?: number; addressNickName?: string; locationName?: string;
  availableStock?: number; packageQuantity?: number | null;
}
export interface ProductGridTerms { chips?: readonly GridChipItem[]; policies?: readonly ProductGridPolicy[]; }
export interface ProductGridPolicy { label: string; title: string; html?: string; subtitle?: string; tone?: "green" | "amber"; }
export type ProductGridAction = "view" | "edit" | "deactivate" | "delete" | "share";

// Data sent to the example search endpoint. When viewId is set, the example
// omits ad-hoc filters and sends query: null; otherwise query is generated from filterModel.
export interface ProductGridExampleSearchBody {
  gridType: "products"; page: number; pageSize: number; viewId: string | null;
  includeDeleted: boolean; sortModel: GridSortItem[];
  filterModel: SuperDataGridFilterModel | null;
  query: ProductFilterQuery | null;
}
export interface SuperDataGridDataRequest {
  page: number; pageSize: number; viewId?: string | null;
  filterModel?: SuperDataGridFilterModel | null; sortModel?: GridSortItem[]; includeDeleted?: boolean;
}
export interface SuperDataGridDataResponse<TRow> { rows: readonly TRow[]; rowCount: number; }
export interface GridSortItem { field: string; sort?: "asc" | "desc" | null; }
export interface GridPaginationModel { page: number; pageSize: number; }
export type GridSortModel = readonly GridSortItem[];
export interface SuperDataGridFilterModel {
  items: Array<{ id?: number | string; field: string; operator: string; value?: string | number | boolean | null }>;
  logicOperator?: "and" | "or";
  filterQuery?: ProductFilterGroup;
}
export interface ProductFilterGroup { id?: string; combinator: "and" | "or"; rules: Array<ProductFilterRule | ProductFilterGroup>; }
export interface ProductFilterRule { id?: string; field: string; operator: string; value?: string | number | boolean | null; }
export interface ProductFilterQuery { combinator: "and" | "or"; rules: Array<ProductFilterRule | ProductFilterQuery>; }
export interface SuperDataGridFilterField {
  field: string; headerName: string; type: "string" | "number" | "boolean" | "list" | "date" | "dateTime" | "time";
  filterable?: boolean; parentField?: string; nestedPath?: string;
}
export interface SuperDataGridEndpoints<TRow> extends SuperDataGridViewEndpoints {
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<TRow>>;
}
export interface SuperDataGridViewEndpoints {
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
}
export interface SuperDataGridView { id: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridSaveViewPayload { viewId?: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SavedViewQuery { combinator: "and" | "or"; rules: Array<ProductFilterRule | ProductFilterQuery>; }
export interface ProductGridServerRequest {
  viewId: string | null; filterModel: SuperDataGridFilterModel | null;
  paginationModel: { page: number; pageSize: number } | null; sortModel: GridSortItem[]; includeDeleted: boolean;
}
export interface ProductGridFilterField { field: string; headerName: string; type: string; filterable?: boolean; parentField?: string; nestedPath?: string; }
export interface SuperDataGridLabels {
  columns: Readonly<Record<string, string>>;
  toolbar: Readonly<Record<string, string | Readonly<Record<string, string>>>>;
  pagination: Readonly<Record<string, string>>;
  filterPanel: Readonly<Record<string, string>>;
  filterBuilder: Readonly<Record<string, string | Readonly<Record<string, string>>>>;
  addViewDialog: Readonly<Record<string, string>>; exportDialog: Readonly<Record<string, string>>;
  selectionDialog: Readonly<Record<string, string>>; savedViews: Readonly<Record<string, string>>;
  noRows: Readonly<Record<string, string>>; hostActions: Readonly<Record<string, string>>;
  errors: Readonly<Record<string, string>>; cells: Readonly<Record<string, string | Readonly<Record<string, string>>>>;
}
export interface SuperDataGridToolbarConfig {
  disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean;
  disableViews?: boolean; showAllView?: boolean; hideToolbar?: boolean;
  features?: readonly ("filter" | "columns" | "density" | "export" | "reset" | "views")[];
  actions?: ReactNode; actionsPlacement?: "trailing" | "above";
  onActionClick?: (feature: "filter" | "columns" | "density" | "export" | "reset" | "views") => void;
}
export interface SuperDataGridQueryConfig {
  paginationMode?: "client" | "server"; paginationModel?: { page: number; pageSize: number };
  onPaginationModelChange?: (model: { page: number; pageSize: number }) => void; rowCount?: number;
  pageSizeOptions?: number[]; filterMode?: "client" | "server"; sortingMode?: "client" | "server";
  sortModel?: GridSortItem[]; onSortModelChange?: (model: GridSortItem[]) => void;
}
export interface SuperDataGridLayoutConfig {
  embedded?: boolean; embeddedFrame?: boolean; embeddedBleedLeft?: boolean; height?: number | string;
  minHeight?: number | string; columnHeaderHeight?: number; workspacePadding?: "default" | "none";
}
export interface SuperDataGridDataSourceConfig {
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<ProductGridRow>>;
  endpoints?: SuperDataGridEndpoints<ProductGridRow>; pageSizeOptions?: number[];
  hideFooter?: boolean; hideFooterSelectedRowCount?: boolean;
}
export interface SuperDataGridActionButtonsConfig {
  showView?: boolean; showEdit?: boolean; showDelete?: boolean; showDeactivate?: boolean; showRestore?: boolean; showShare?: boolean;
}
export type SuperDataGridColumnType =
  | "user" | "peopleDetails" | "peopleAuditPair" | "activity" | "address" | "audit" | "actions" | "badge"
  | "currency" | "date" | "dateTime" | "email" | "phone" | "longText" | "badgeList" | "pickupStock"
  | "metricList" | "countChip" | "inventoryCounts" | "audience" | "titleDescription" | "promotionDetails"
  | "promotionPricingRedemption" | "promotionLifecycle" | "productDetails" | "packageDetails" | "packageOverview"
  | "packageMetrics" | "packageLocations" | "packagePrice" | "packageWeight" | "packageImageGallery"
  | "purchaseOrderDetails" | "purchaseOrderResources" | "editableNumber" | "companyDetails" | "imageDetails"
  | "json" | "image" | "priceBreakdown";
export interface SuperDataGridColumnOptions { [option: string]: JsonValue | undefined; }
export interface GridColDef { field: string; headerName?: string; width?: number; minWidth?: number; flex?: number; sortable?: boolean; }
export interface GridProductItemCellLabels { [label: string]: string | Readonly<Record<string, string>>; }
export interface ProductStockLocationListLabels { [label: string]: string; }
export interface ProductImageGalleryLabels { [label: string]: string | Readonly<Record<string, string>>; }
export interface GridChipItem { label?: ReactNode; value?: ReactNode; color?: string; variant?: "soft" | "outlined" | "solid"; tone?: string; icon?: ReactNode; leadingIcon?: ReactNode; title?: string; id?: string | number; }
export interface OpsChipSpec { text?: string; label?: string; color?: string; tone?: GridChipTone; variant?: "soft" | "outlined" | "solid"; }
export type GridChipTone = "primary" | "info" | "success" | "warning" | "error" | "purple" | "neutral" | "teal" | "cyan" | "indigo" | "orange" | "slate" | "blue" | "green" | "amber" | "rose";
export interface GridAuditActor {
  fullName?: string; firstName?: string; lastName?: string; name?: string; email?: string;
  loginName?: string; avatarUrl?: string; profilePicture?: string; profilePictureUrl?: string; photoUrl?: string; imageUrl?: string;
}
export interface CatalogVariantCore {
  sku?: string; upc?: string; model?: string; hsCode?: string; certificate?: string; condition?: string; taxCategory?: string;
  price?: number; pricePerUnit?: number; listPrice?: number; finalPrice?: number; discount?: number; isDiscountPercent?: boolean;
  currency?: string; currencyCountryCode?: string; amountInMinorUnits?: boolean; minorUnits?: number; currencyOptions?: CurrencyOption[]; locale?: string;
  timeZone?: string; currencyDisplay?: "symbol" | "narrowSymbol" | "code"; sizeLabel?: string; colorLabel?: string;
  color?: string; colorHex?: string; material?: string; length?: number; breadth?: number; height?: number; weightKgs?: number;
  itemModified?: boolean; packageType?: string; packagingLabel?: string; packageQuantity?: number; packageUnit?: string;
  packageLength?: number; packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number;
  availableQuantity?: number; availableStock?: number; totalAvailableStock?: number | null; minOrderQuantity?: number;
  maxOrderQuantity?: number; countryOfManufacture?: string; dateOfManufacture?: string; expiryDate?: string;
  itemAvailableFrom?: string; itemAvailableFromTimezone?: string; isFragile?: boolean; requiresShipping?: boolean;
  isHazardous?: boolean; isAlcohol?: boolean; descriptionHtml?: string | null; modificationHtml?: string | null;
  notes?: string | null; warrantyInformation?: string | null; returnPolicy?: string | null; returnWindowDays?: number;
}
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export type OpsGalleryImageSource = Readonly<Record<string, string>> | readonly ({ src?: string; alt?: string; url?: string; label?: string; name?: string; key?: string } | string)[];
export interface ProductGalleryVariantSource extends Partial<CatalogVariantCore> {
  id: string | number; label: string; dimensions?: { length?: number; breadth?: number; height?: number; unit?: string };
  pickupLocations?: readonly unknown[]; previewUrl?: string; image?: string; images?: OpsGalleryImageSource;
  fallbackLabel?: string; [additionalVariantField: string]: unknown;
}
export type ProductBadgeColor = "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" | "slate" | "purple";
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Readonly<Record<string, unknown>>; key?: string | null; }
export type ReactSetStateAction<T> = T | ((previous: T) => T);
export type ReactDispatch<T> = (value: T) => void;
export interface PaginatedGridInterface { start: number; end: number; pageSize: number; includeDeleted?: boolean; includeExpired?: boolean; columnName?: string; condition?: string; }
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export interface CSSProperties { [property: string]: string | number | boolean | undefined; }`,
  },
};
