import type { ComponentDoc } from "../../../types";

export const productGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-grid",
  name: "ProductGrid",
  description: "Prop-driven enterprise product catalog grid extending EntityGridProps with expandable variant details, server pagination/sorting/filtering (flat & nested AND/OR filterQuery trees), and saved views CRUD.",
  tags: ["Catalog", "Products", "Variants", "DataGrid", "Saved Views", "Nested Filtering"],
  props: [
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Async server endpoints (`fetchData` receiving POST JSON query `{ page, pageSize, viewId, filterModel, sortModel, includeDeleted }`, plus `getViews`, `addEditView`, `deleteView`)." },
    { name: "rows", type: "readonly GridValidRowModel[]", required: false, description: "Controlled product rows when rendering without server `endpoints.fetchData`." },
    { name: "filterFields", type: "readonly SuperDataGridFilterField[]", required: false, default: "DEFAULT_PRODUCT_FILTER_FIELDS", description: "Product, compliance, terms, audit, and nested `variants.*` / pickup stock fields exposed in the filter & view builder (all QueryBuilder fields built in by default)." },
    { name: "columnsConfig / visibleColumns / additionalColumns", type: "ProductGridColumnsConfig / ProductGridColumn[] / GridColDef[]", required: false, description: "Grouped visible column selection (`productDetails`, `taxCategory`, `tags`, `orderWarrantyReturns`, `createdByUserInfo`, `actions`) and custom column extensions." },
    { name: "variants", type: "ProductGridVariantsConfig", required: false, description: "Grouped variant expansion options extending OpsExpandableGridConfig (showExpander, details, expandedIds, onExpandedIdsChange)." },
    { name: "filterMode / paginationMode / sortingMode", type: "'server' | 'client'", required: false, default: "'server' when endpoints.fetchData is passed", description: "Controls server-side vs client-side execution of pagination, filtering, and sorting." },
    { name: "paginationModel / onPaginationModelChange / pageSizeOptions", type: "GridPaginationModel / callback / number[]", required: false, description: "Controlled or uncontrolled pagination state & page-change callback." },
    { name: "filterModel / onFilterModelChange", type: "SuperDataGridFilterModel / callback", required: false, description: "Controlled or uncontrolled flat (`items`) or nested AND/OR (`filterQuery`) filter model & change callback." },
    { name: "sortModel / onSortModelChange", type: "GridSortModel / callback", required: false, description: "Controlled or uncontrolled sort state & change callback." },
    { name: "selectedViewId / onSelectedViewChange / showAllView / defaultViewsOpen", type: "string | null / callback / boolean / boolean", required: false, default: "defaultViewsOpen: true", description: "Saved view selection state (strict `viewId` server filtering precedence) and sidebar visibility." },
    { name: "includeDeleted / onIncludeDeletedChange", type: "boolean / callback", required: false, default: "false", description: "Controls whether soft-deleted products are included in POST search requests." },
    { name: "onServerRequest / onAction", type: "callbacks", required: false, description: "Full serializable request snapshot callback and row action handler (`view`, `edit`, `share`, `delete`, `activate`)." },
    { name: "onAddProduct / onImportProducts / addProductLabel / importProductsLabel", type: "callbacks / strings", required: false, description: "Built-in teal header action buttons rendered automatically when callbacks are supplied." },
    { name: "labels / imageGalleryLabels / variantDetails", type: "SuperDataGridLabels / ProductImageGalleryLabels / ProductGridVariantOptions", required: false, description: "Optional localization and variant-detail overrides (built-in English defaults used when omitted)." },
    { name: "checkboxSelection", type: "boolean", required: false, default: "false", description: "Enables multi-row checkboxes and bulk actions." },
    { name: "disabledBgCard / dataTestId", type: "boolean / string", required: false, default: '"opscards-products-grid"', description: "Hides outer card frame (`disabledBgCard`), and forwards root test id to toolbar, header actions (`-add-product`, `-import-products`), expanders, terms, policy chips, variant details, and cells." },
  ],
  dataSchema: {
    typescriptInterface: `// Shared base models from "@simplishelf/opscards":
// EntityGridProps, OpsGridColumnsConfig<TCol>, OpsExpandableGridConfig,
// SuperDataGridDataRequest, SuperDataGridFilterModel, SuperDataGridFilterField

export type ProductGridColumn =
  | "productDetails"
  | "taxCategory"
  | "tags"
  | "orderWarrantyReturns"
  | "createdByUserInfo"
  | "actions";

export interface ProductGridServerRequest {
  viewId?: string | null;
  filterModel?: SuperDataGridFilterModel | null; // includes nested filterQuery AND/OR tree
  paginationModel?: { page: number; pageSize: number } | null;
  sortModel?: readonly { field: string; sort?: "asc" | "desc" | null }[];
  includeDeleted?: boolean;
}

export interface SavedGridViewRecord {
  id: string | number;
  gridType: string; // e.g. "products"
  name: string;
  description?: string;
  isActive: boolean;
  isDeleted?: boolean;
  query: {
    combinator: "and" | "or";
    rules: Array<
      | { id?: string; field: string; operator: string; value: unknown }
      | { combinator: "and" | "or"; rules: unknown[] }
    >;
  };
}`,
  },
};
