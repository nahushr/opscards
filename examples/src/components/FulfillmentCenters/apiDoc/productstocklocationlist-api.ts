import type { ComponentDoc } from "../../../types";

export const productStockLocationListApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "product-inventory-by-location",
  name: "ProductStockLocationList",
  description: "Scrollable pickup-location inventory list with product/package count chips and an optional tabbed inventory dialog.",
  tags: ["Fulfillment", "Locations", "Inventory", "Stock", "Modal"],
  props: [
    { name: "locations", type: "readonly ProductStockLocation[]", required: true, description: "Location rows with required name and optional identifier and product/package quantities." },
    { name: "labels", type: "Partial<ProductStockLocationListLabels>", required: false, description: "Overrides for visible copy, summaries, and accessible names." },
    { name: "title", type: "string", required: false, description: "Heading override; defaults to labels.title." },
    { name: "showTitle / showSummary / showQuantity", type: "boolean", required: false, default: "true", description: "Controls the heading, totals, and count chips." },
    { name: "chipColor", type: "string", required: false, description: "Override color for product and package count chips." },
    { name: "minHeight", type: "number", required: false, description: "Minimum visible list height in pixels." },
    { name: "maxHeight", type: "number", required: false, default: "116", description: "Maximum list height in pixels before scrolling." },
    { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Tab labels, modal test ID, and complete ProductGrid and PackageGrid options." },
    { name: "inventoryMode", type: '"auto" | "products" | "packages"', required: false, default: '"auto"', description: "Selects a single inventory grid for the modal, or infers one or both grids from each location's counts." },
    { name: "onLocationCountsClick", type: "(location: ProductStockLocation) => void", required: false, description: "Callback invoked when a location count chip is selected." },
    { name: "disabledBgCard", type: "boolean", required: false, default: "false", description: "Hides the outer white card frame." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root class/style and test ID prefix used to derive the location, count, title, and dialog test IDs." },
  ],
  dataSchema: {
    name: "ProductStockLocationListProps",
    description: "Expandable location rows, label overrides, and full inventory dialog configuration. Each nested grid accepts rows or a row resolver plus query, label, column, endpoint, and dataTestId props.",
    typescriptInterface: `export interface ProductStockLocationListProps {
  locations: readonly ProductStockLocation[];
  labels?: Partial<ProductStockLocationListLabels>;
  title?: string;
  showTitle?: boolean;
  chipColor?: string;
  minHeight?: number;
  maxHeight?: number;
  showSummary?: boolean;
  showQuantity?: boolean;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  inventoryMode?: "auto" | "products" | "packages";
  onLocationCountsClick?: (location: ProductStockLocation) => void;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
}

export interface ProductStockLocation {
  id?: number | string;
  name: string;
  quantity?: number | null;
  packageQuantity?: number | null;
}

export interface ProductStockLocationListLabels {
  title: string;
  locationSingular: string;
  locationPlural: string;
  productSingular: string;
  productPlural: string;
  packageSingular: string;
  packagePlural: string;
  productsLabel: string;
  packagesLabel: string;
  unavailableProductSummary: string;
  incompletePackageSummary: string;
  unknownCount: string;
  emptyText: string;
  summarySeparator: string;
  inventoryAriaLabel: string;
  dualCountAtLocationAriaLabel: string;
  productCountAtLocationAriaLabel: string;
  unavailableProductCountAtLocationAriaLabel: string;
  packageCountAtLocationAriaLabel: string;
}

export interface PickupLocationInventoryDialogOptions {
  labels: PickupLocationInventoryDialogLabels;
  productGrid: PickupLocationInventoryProductGridOptions;
  packageGrid: PickupLocationInventoryPackageGridOptions;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  dataTestId?: string;
}

export interface PickupLocationInventoryDialogLabels {
  titleTemplate: string;
  tabsAriaLabel: string;
  productsTab: string;
  packagesTab: string;
  closeButtonLabel: string;
}

export type PickupLocationInventoryRowsSource = readonly GridRow[] | ((location: GridRow, counts: ProductPackageCounts) => readonly GridRow[]);

export interface ProductPackageCounts { products: number; packages: number; }

export interface PickupLocationInventoryProductGridOptions extends SharedInventoryGridProps {
  variantDetails?: ProductGridVariantOptions;
}

export interface PickupLocationInventoryPackageGridOptions extends SharedInventoryGridProps {
  columnOptions?: Readonly<Record<string, PackageColumnOptions>>;
}

export interface SharedInventoryGridProps {
  rows?: PickupLocationInventoryRowsSource;
  dataTestId?: string;
  labels?: SuperDataGridLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  columns?: readonly GridColumn[];
  additionalColumns?: readonly GridColumn[];
  columnsConfig?: Readonly<Record<string, ColumnConfiguration>>;
  visibleColumns?: readonly string[];
  filterFields?: readonly SuperDataGridFilterField[];
  filterModel?: SuperDataGridFilterModel;
  paginationModel?: GridPaginationModel;
  sortModel?: readonly GridSortItem[];
  endpoints?: SuperDataGridEndpoints;
  fetchData?: (request: SuperDataGridRequest) => Promise<SuperDataGridResponse>;
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
  pageSizeOptions?: readonly number[];
  paginationMode?: "client" | "server";
  filterMode?: "client" | "server";
  sortingMode?: "client" | "server";
  loading?: boolean;
  checkboxSelection?: boolean;
  showToolbar?: boolean;
  showActionsColumn?: boolean;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  hideIncludeDeleted?: boolean;
  showAllView?: boolean;
  defaultViewsOpen?: boolean;
  variantDetails?: ProductGridVariantOptions;
  columnTypes?: Readonly<Record<string, string>>;
  height?: number | string;
  minHeight?: number | string;
  style?: CSSProperties;
}

export interface ProductGridVariantOptions {
  expandLabelTemplate: string;
  collapseLabelTemplate: string;
  productItemLabels: Readonly<Record<string, JsonValue>>;
  locationLabels: ProductStockLocationListLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  testId?: string;
}

export interface ColumnConfiguration {
  headerName?: string;
  description?: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  flex?: number;
  align?: "left" | "center" | "right";
  headerAlign?: "left" | "center" | "right";
  sortable?: boolean;
  hideable?: boolean;
}

export interface PackageColumnOptions {
  packageDetails?: { labels?: Readonly<Record<string, string>>; dimensionUnit?: string; showMetricCards?: boolean };
  packageLocations?: { labels?: ProductStockLocationListLabels; maxHeight?: number; chipColor?: string };
  audit?: { showAvatar?: boolean };
}

export interface GridColumn { field: string; headerName?: string; type?: string; width?: number; minWidth?: number; maxWidth?: number; flex?: number; sortable?: boolean; filterable?: boolean; hideable?: boolean; align?: "left" | "center" | "right"; }
export interface GridRow { id: string | number; [field: string]: JsonValue; }
export type JsonValue = string | number | boolean | null | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export interface GridPaginationModel { page: number; pageSize: number; }
export interface GridSortItem { field: string; sort?: "asc" | "desc" | null; }
export interface GridFilterItem { id?: number | string; field: string; operator: string; value?: JsonValue; }
export interface SuperDataGridFilterModel { items: readonly GridFilterItem[]; logicOperator?: "and" | "or"; quickFilterValues?: readonly JsonValue[]; filterQuery?: SuperDataGridFilterGroup; }
export interface SuperDataGridFilterGroup { id?: string; combinator: "and" | "or"; rules: readonly (SuperDataGridFilterRule | SuperDataGridFilterGroup)[]; }
export interface SuperDataGridFilterRule { id?: string; field: string; operator: string; value?: JsonValue; }
export interface SuperDataGridFilterField { field: string; headerName: string; type: "string" | "number" | "boolean" | "date" | "dateTime" | "singleSelect"; filterable?: boolean; parentField?: string; nestedPath?: string; }
export interface SuperDataGridRequest { page: number; pageSize: number; viewId?: string | null; filterModel?: SuperDataGridFilterModel | null; sortModel?: readonly GridSortItem[]; includeDeleted?: boolean; }
export interface SuperDataGridResponse { rows: readonly GridRow[]; rowCount: number; }
export interface SuperDataGridEndpoints { fetchData?: (request: SuperDataGridRequest) => Promise<SuperDataGridResponse>; getViews?: () => Promise<readonly SuperDataGridView[]>; addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>; deleteView?: (viewId: string) => Promise<void>; }
export interface SuperDataGridView { id: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridSaveViewPayload { viewId?: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridLabels { columns: Readonly<Record<string, string>>; toolbar: Readonly<Record<string, JsonValue>>; pagination: Readonly<Record<string, JsonValue>>; filterPanel: Readonly<Record<string, JsonValue>>; filterBuilder: Readonly<Record<string, JsonValue>>; addViewDialog: Readonly<Record<string, JsonValue>>; exportDialog: Readonly<Record<string, JsonValue>>; selectionDialog: Readonly<Record<string, JsonValue>>; savedViews: Readonly<Record<string, JsonValue>>; noRows: Readonly<Record<string, JsonValue>>; hostActions: Readonly<Record<string, JsonValue>>; errors: Readonly<Record<string, JsonValue>>; cells: Readonly<Record<string, JsonValue>>; }
export interface ProductImageGalleryLabels { [labelOrImageType: string]: string | Readonly<Record<string, string>>; }
`,
    fields: [
      { name: "locations", type: "readonly ProductStockLocation[]", required: true, description: "Each location object has a required name and optional ID and product/package quantity." },
      { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Expand for dialog copy, modal test ID, product grid options, package grid options, and row resolver signature." },
      { name: "testId", type: "string", required: false, description: "Root prefix for all generated location and nested grid IDs." },
    ],
  },
};
