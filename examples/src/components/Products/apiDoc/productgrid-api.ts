import type { ComponentDoc } from "../../../types";

export const productGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-grid",
  name: "ProductGrid",
  description: "Enterprise product catalog grid with expandable variant details, server pagination/sorting/filtering, saved views CRUD endpoints (`getViews`, `addEditView`, `deleteView`, `fetchData`), and database column query translation.",
  tags: ["Catalog", "Products", "Variants", "DataGrid", "Saved Views"],
  props: [
    { name: "columnsConfig", type: "ProductGridColumnsConfig", required: false, description: "Grouped visibleColumns and additionalColumns configuration." },
    { name: "variants", type: "ProductGridVariantsConfig", required: false, description: "Grouped variant expansion options (showExpander, details, expandedIds, onExpandedIdsChange)." },
    { name: "dataSource", type: "SuperDataGridDataSourceConfig", required: false, description: "Grouped dataSource controlling fetchData, endpoints, pageSizeOptions, and footer options." },
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / (req: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse>", required: false, description: "Server query callback and saved-view CRUD callbacks (getViews, addEditView, deleteView, fetchData)." },
    { name: "rows", type: "Record<string, unknown>[]", required: false, description: "Visible product rows when controlled manually rather than via fetchData." },
    { name: "toolbar", type: "SuperDataGridToolbarConfig", required: false, description: "Grouped toolbar visibility flags (disableFilter, disableDensity, disableExport, disableColumns, disableViews, hideToolbar)." },
    { name: "disableFilter / disableDensity / disableExport / disableColumns / disableViews", type: "boolean", required: false, default: "false", description: "Individual flags to hide toolbar controls and saved views." },
    { name: "actionButtons", type: "SuperDataGridActionButtonsConfig", required: false, description: "Per-button visibility flags for row actions (showView, showEdit, showDelete, showDeactivate, showRestore, showShare)." },
    { name: "labels / imageGalleryLabels", type: "SuperDataGridLabels / ProductImageGalleryLabels", required: false, description: "Optional localization overrides (built-in English defaults are used when omitted)." },
    { name: "onAction", type: "(payload: { action: string; row: Record<string, unknown> }) => void", required: false, description: "Row action handler (view, edit, share, delete)." },
    { name: "checkboxSelection", type: "boolean", required: false, default: "false", description: "Displays multi-row checkboxes and bulk actions." },
    { name: "dataTestId", type: "string", required: false, default: '"opscards-products-grid"', description: "Root test id forwarded to toolbar, cells, and action buttons." },
  ],
  dataSchema: {
    typescriptInterface: `export interface ProductGridProps {
  columnsConfig?: ProductGridColumnsConfig;
  variants?: ProductGridVariantsConfig;
  dataSource?: SuperDataGridDataSourceConfig;
  endpoints?: SuperDataGridEndpoints;
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse>;
  rows?: readonly Record<string, unknown>[];
  toolbar?: SuperDataGridToolbarConfig;
  query?: SuperDataGridQueryConfig;
  layout?: SuperDataGridLayoutConfig;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  actionButtons?: SuperDataGridActionButtonsConfig;
  labels?: Record<string, unknown>;
  imageGalleryLabels?: Record<string, unknown>;
  onAction?: (request: { action: string; field: string; row: Record<string, unknown> }) => void;
  onServerRequest?: (request: ProductGridServerRequest) => void;
  checkboxSelection?: boolean;
  dataTestId?: string;
}

export type ProductGridColumn =
  | "productDetails"
  | "taxCategory"
  | "tags"
  | "orderWarrantyReturns"
  | "createdByUserInfo"
  | "actions";

export interface ProductGridColumnsConfig {
  visibleColumns?: readonly ProductGridColumn[];
  additionalColumns?: Record<string, unknown>[];
}

export interface ProductGridVariantsConfig {
  showExpander?: boolean;
  details?: ProductGridVariantOptions;
  expandedIds?: readonly (string | number)[];
  onExpandedIdsChange?: (ids: readonly (string | number)[]) => void;
}

export interface ProductGridVariantOptions {
  expandLabelTemplate?: string;
  collapseLabelTemplate?: string;
  productItemLabels?: Record<string, string>;
  locationLabels?: Record<string, string>;
}

export interface SuperDataGridToolbarConfig {
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  showAllView?: boolean;
  hideToolbar?: boolean;
  features?: readonly ("filter" | "columns" | "density" | "export" | "reset" | "views")[];
  actions?: ReactNode;
  actionsPlacement?: "trailing" | "above";
  onActionClick?: (feature: "filter" | "columns" | "density" | "export" | "reset" | "views") => void;
}

export interface SuperDataGridQueryConfig {
  paginationMode?: "client" | "server";
  paginationModel?: { page: number; pageSize: number };
  onPaginationModelChange?: (model: { page: number; pageSize: number }) => void;
  rowCount?: number;
  pageSizeOptions?: number[];
  filterMode?: "client" | "server";
  filterModel?: Record<string, unknown>;
  onFilterModelChange?: (model: Record<string, unknown>) => void;
  sortingMode?: "client" | "server";
  sortModel?: Array<{ field: string; sort?: "asc" | "desc" | null }>;
  onSortModelChange?: (model: Array<{ field: string; sort?: "asc" | "desc" | null }>) => void;
}

export interface SuperDataGridLayoutConfig {
  embedded?: boolean;
  embeddedFrame?: boolean;
  embeddedBleedLeft?: boolean;
  height?: number | string;
  minHeight?: number | string;
  columnHeaderHeight?: number;
  workspacePadding?: "default" | "none";
}

export interface SuperDataGridActionButtonsConfig {
  showView?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showDeactivate?: boolean;
  showRestore?: boolean;
  showShare?: boolean;
}

export interface SuperDataGridDataSourceConfig {
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse>;
  endpoints?: SuperDataGridEndpoints;
  pageSizeOptions?: number[];
  hideFooter?: boolean;
  hideFooterSelectedRowCount?: boolean;
}

export interface SuperDataGridDataRequest {
  page: number;
  pageSize: number;
  filterModel?: {
    items: Array<{ field: string; operator: string; value?: unknown }>;
    logicOperator?: "and" | "or";
  } | null;
  sortModel?: Array<{ field: string; sort?: "asc" | "desc" | null }>;
  viewId?: string | null;
  includeDeleted?: boolean;
}

export interface SuperDataGridDataResponse {
  rows: readonly Record<string, unknown>[];
  rowCount: number;
}

export interface SuperDataGridView {
  id: string;
  name: string;
  notes?: string;
  filterModel?: Record<string, unknown>;
}

export interface SuperDataGridSaveViewPayload {
  viewId?: string;
  name: string;
  notes?: string;
  filterModel: Record<string, unknown>;
}

export interface SuperDataGridEndpoints {
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse>;
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
}

export interface ProductGridServerRequest {
  viewId: string | null;
  filterModel: Record<string, unknown> | null;
  sortModel: Array<{ field: string; sort?: "asc" | "desc" | null }>;
  paginationModel: { page: number; pageSize: number };
  includeDeleted: boolean;
}`,
  },
};
