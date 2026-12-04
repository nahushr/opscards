import type { ComponentDoc } from "../../../types";

export const pickupLocationGridApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "pickup-location-grid",
  name: "PickupLocationGrid",
  description: "Prop-driven pickup-location DataGrid with nested filter queries, server paging, saved views, inventory dialogs, stock editing, and row actions.",
  tags: ["Fulfillment", "Locations", "Inventory", "Carrier IDs", "DataGrid"],
  props: [
    { name: "rows / columns", type: "GridValidRowModel[] / GridColDef[]", required: false, description: "Controlled location records and optional column definitions." },
    { name: "endpoints / fetchData", type: "SuperDataGridEndpoints / callback", required: false, description: "Server query endpoints for rows and saved views." },
    { name: "onServerRequest", type: "(request: PickupLocationGridServerRequest) => void", required: false, description: "Receives current view, flat/nested filters, pagination, sort, and include-deleted state." },
    { name: "columnsConfig / visibleColumns / additionalColumns", type: "PickupLocationGridColumnsConfig / readonly PickupLocationGridColumn[] / GridColDef[]", required: false, description: "Column visibility and additional columns." },
    { name: "display / locationDetailsLabels / externalIdentifierOptions", type: "PickupLocationGridDisplayConfig / FulfillmentCenterDetailsCardLabels / PickupLocationExternalIdentifierOptions", required: false, description: "Nested location-card labels and external identifier display options." },
    { name: "inventory / inventoryDialog / inventoryEndpoints", type: "PickupLocationGridInventoryConfig / PickupLocationInventoryDialogOptions / PickupLocationInventoryEndpoints", required: false, description: "Nested product/package modal grid options and endpoints." },
    { name: "stock / stockMap / stock change props", type: "PickupLocationGridStockConfig / Record<string, PickupLocationStockEntry> / callback", required: false, description: "Inline quantity and last-restocked configuration keyed by location ID." },
    { name: "onAddLocation / onImportLocations", type: "() => void", required: false, description: "Header action callbacks for adding and importing locations." },
    { name: "labels / imageGalleryLabels / filterFields", type: "SuperDataGridLabels / ProductImageGalleryLabels / SuperDataGridFilterField[]", required: false, description: "Nested grid copy, gallery copy, and filter-field definitions." },
    { name: "dataTestId / paginationTestId / gridKey", type: "string", required: false, description: "Grid root, pagination control, and preference-storage IDs/keys." },
    { name: "disabledBgCard / style / height / minHeight", type: "boolean / CSSProperties / number | string", required: false, description: "Outer frame, root style, and grid sizing." },
  ],
  dataSchema: {
    name: "PickupLocationGridProps, row data, and server query",
    description: "Expandable DataGrid contract. Expand rows, columns, query/filter groups, endpoint callbacks, nested inventory grids, labels, and test IDs to their leaf values.",
    typescriptInterface: `export interface PickupLocationGridProps extends EntityGridProps {
  columnsConfig?: PickupLocationGridColumnsConfig;
  display?: PickupLocationGridDisplayConfig;
  inventory?: PickupLocationGridInventoryConfig;
  stock?: PickupLocationGridStockConfig;
  additionalColumns?: readonly GridColumn[];
  visibleColumns?: readonly PickupLocationGridColumn[];
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
  externalIdentifierOptions?: PickupLocationExternalIdentifierOptions;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  showStockQuantityColumn?: boolean;
  showRestockDateColumn?: boolean;
  stockQuantityField?: string;
  stockQuantityHeaderName?: string;
  restockDateField?: string;
  restockDateHeaderName?: string;
  stockMap?: Record<string, PickupLocationStockEntry>;
  onStockChange?: (nextStock: Record<string, PickupLocationStockEntry>) => void;
  stockReadOnly?: boolean;
  onAddLocation?: () => void;
  addLocationLabel?: string;
  onImportLocations?: () => void;
  importLocationsLabel?: string;
  onServerRequest?: (request: PickupLocationGridServerRequest) => void;
}

export interface EntityGridProps extends StyledDataGridProps {
  rows?: readonly PickupLocationGridRow[];
  columns?: readonly GridColumn[];
  checkboxSelection?: boolean;
  disabledBgCard?: boolean;
}

export interface StyledDataGridProps {
  labels?: SuperDataGridLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  rows?: readonly PickupLocationGridRow[];
  columns?: readonly GridColumn[];
  columnsConfig?: PickupLocationGridColumnsConfig;
  filterModel?: SuperDataGridFilterModel;
  onFilterModelChange?: (model: SuperDataGridFilterModel) => void;
  paginationModel?: GridPaginationModel;
  onPaginationModelChange?: (model: GridPaginationModel) => void;
  sortModel?: readonly GridSortItem[];
  onSortModelChange?: (model: readonly GridSortItem[]) => void;
  endpoints?: SuperDataGridEndpoints;
  fetchData?: (request: PickupLocationGridDataRequest) => Promise<PickupLocationGridDataResponse>;
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
  views?: readonly SuperDataGridView[];
  onViewsChange?: (views: readonly SuperDataGridView[]) => void;
  onViewAdded?: (view: SuperDataGridView) => void;
  onViewUpdated?: (view: SuperDataGridView) => void;
  onViewDeleted?: (view: SuperDataGridView) => void;
  onSelectedViewChange?: (viewId: string | null) => void;
  onViewsOpenChange?: (open: boolean) => void;
  filterFields?: readonly SuperDataGridFilterField[];
  filterFieldsMode?: "merge" | "replace";
  columnTypes?: Readonly<Record<string, string>>;
  columnOptions?: Readonly<Record<string, ColumnOptions>>;
  cellComponents?: Readonly<Record<string, Function>>;
  toolbar?: SuperDataGridToolbarConfig;
  actionButtons?: SuperDataGridActionButtonsConfig;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  showToolbar?: boolean;
  showActionsColumn?: boolean;
  showCheckboxes?: boolean;
  showAllView?: boolean;
  defaultViewsOpen?: boolean;
  hideViews?: boolean;
  hideIncludeDeleted?: boolean;
  includeDeleted?: boolean;
  onIncludeDeletedChange?: (includeDeleted: boolean) => void;
  paginationMode?: "client" | "server";
  filterMode?: "client" | "server";
  sortingMode?: "client" | "server";
  pageSizeOptions?: readonly number[];
  gridPreferenceDefaultPageSize?: number;
  paginationTestId?: string;
  dataTestId?: string;
  gridKey?: string;
  minHeight?: number | string;
  height?: number | string;
  autoSizeColumns?: boolean;
  embedded?: boolean;
  embeddedFrame?: boolean;
  workspacePadding?: "default" | "none";
  columnHeaderHeight?: number;
  getRowHeight?: (params: GridRowHeightParams) => number | "auto" | null;
  getEstimatedRowHeight?: (params: GridRowHeightParams) => number;
  style?: CSSProperties;
  className?: string;
  disabledBgCard?: boolean;
}

export interface PickupLocationGridRow {
  id?: string | number;
  pickupLocationId: number | string;
  locationName: string;
  name?: string;
  facilityType?: string;
  address?: PickupLocationAddress | string;
  addresses?: readonly PickupLocationAddress[];
  externalIds?: readonly (string | PickupLocationExternalId)[];
  shipRocketPickupLocationId?: string;
  shippoAddressId?: string;
  productCount?: number;
  packageCount?: number;
  inventory?: PickupLocationInventorySummary;
  contact?: PickupLocationContact;
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string | number;
  status?: string;
  country?: string;
  isDeleted?: boolean;
  tags?: readonly PickupLocationTag[];
  createdByUserInfo?: PickupLocationAuditUser;
  createdAt?: string | number | Date;
  currency?: string;
  notes?: string;
  productStock?: number;
  lastRestockedAt?: string | null;
  [field: string]: unknown;
}

export interface PickupLocationAddress {
  addressId?: number | string;
  nickname?: string;
  addressNickName?: string;
  addressType?: string;
  isPrimary?: boolean;
  streetAddress?: string;
  streetAddress2?: string;
  streetAddress3?: string;
  street1?: string;
  street2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

export interface PickupLocationContact { firstName?: string; lastName?: string; name?: string; email?: string; phone?: string; role?: string; avatarUrl?: string; }
export interface PickupLocationExternalId { label?: string; description?: string; id?: string | number; color?: string; }
export interface PickupLocationTag { label: string; tone?: string; color?: string; }
export interface PickupLocationAuditUser { firstName?: string; lastName?: string; email?: string; avatarUrl?: string; }
export interface PickupLocationInventorySummary {
  products?: number; packages?: number; reorderPoint?: number; criticalStockLevel?: number; maxStockLevel?: number; restockDate?: string;
  inventoryValue?: number; packageReorderPoint?: number; packageCriticalStockLevel?: number; packageMaxStockLevel?: number;
  packageRestockDate?: string; packageInventoryValue?: number; ordersPendingPickup?: number; ordersInTransit?: number;
  returnsInTransit?: number; uniqueProductsCount?: number; uniquePackagesCount?: number;
}

export type PickupLocationGridColumn = "locationName" | "externalIds" | "inventory" | "createdAt" | "productStock" | "lastRestockedAt" | "actions";
export interface PickupLocationGridColumnsConfig { visibleColumns?: readonly PickupLocationGridColumn[]; additionalColumns?: readonly GridColumn[]; }
export interface PickupLocationGridDisplayConfig { locationDetailsLabels?: FulfillmentCenterDetailsCardLabels; externalIdentifierOptions?: PickupLocationExternalIdentifierOptions; }
export interface PickupLocationGridInventoryConfig { dialog?: PickupLocationInventoryDialogOptions; endpoints?: PickupLocationInventoryEndpoints; }
export interface PickupLocationGridStockConfig {
  showQuantityColumn?: boolean; showRestockDateColumn?: boolean; quantityField?: string; quantityHeaderName?: string;
  restockDateField?: string; restockDateHeaderName?: string; stockMap?: Record<string, PickupLocationStockEntry>;
  onStockChange?: (nextStock: Record<string, PickupLocationStockEntry>) => void; readOnly?: boolean;
}
export interface PickupLocationStockEntry { quantity?: number; lastRestockDate?: string; }
export interface PickupLocationGridServerRequest { viewId?: string | null; filterModel?: SuperDataGridFilterModel | null; paginationModel?: GridPaginationModel | null; sortModel?: readonly GridSortItem[]; includeDeleted?: boolean; }

export interface PickupLocationGridDataRequest {
  page: number; pageSize: number; filterModel?: SuperDataGridFilterModel | null; sortModel?: readonly GridSortItem[];
  viewId?: string | null; includeDeleted?: boolean;
}
export interface PickupLocationGridDataResponse { rows: readonly PickupLocationGridRow[]; rowCount: number; }
export interface SuperDataGridEndpoints { fetchData?: (request: PickupLocationGridDataRequest) => Promise<PickupLocationGridDataResponse>; getViews?: () => Promise<readonly SuperDataGridView[]>; addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>; deleteView?: (viewId: string) => Promise<void>; }
export interface SuperDataGridView { id: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridSaveViewPayload { viewId?: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridFilterModel { items: readonly GridFilterItem[]; logicOperator?: "and" | "or"; quickFilterValues?: readonly unknown[]; filterQuery?: SuperDataGridFilterGroup; }
export interface GridFilterItem { id?: number | string; field: string; operator: string; value?: unknown; }
export interface SuperDataGridFilterGroup { id?: string; combinator: "and" | "or"; rules: readonly (SuperDataGridFilterRule | SuperDataGridFilterGroup)[]; }
export interface SuperDataGridFilterRule { id?: string; field: string; operator: string; value?: unknown; }
export interface SuperDataGridToolbarConfig { disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; showAllView?: boolean; hideToolbar?: boolean; features?: readonly string[]; actions?: ReactNode; actionsPlacement?: "trailing" | "above"; onActionClick?: (feature: string) => void; }
export interface SuperDataGridActionButtonsConfig { showView?: boolean; showEdit?: boolean; showDelete?: boolean; showDeactivate?: boolean; showRestore?: boolean; showShare?: boolean; }
export interface ColumnOptions { audit?: { showAvatar?: boolean }; inventoryCounts?: { ariaLabel?: string }; editableNumber?: { min?: number; max?: number; readOnly?: boolean; showWhenEmpty?: boolean; onChange?: (value: number, row: Readonly<Record<string, unknown>>) => void }; [option: string]: unknown; }
export interface GridColumn { field: string; headerName?: string; type?: string; width?: number; minWidth?: number; maxWidth?: number; flex?: number; sortable?: boolean; filterable?: boolean; hideable?: boolean; align?: "left" | "center" | "right"; headerAlign?: "left" | "center" | "right"; }
export interface GridPaginationModel { page: number; pageSize: number; }
export interface GridSortItem { field: string; sort?: "asc" | "desc" | null; }
export interface GridRowHeightParams { id: string | number; densityFactor: number; model: PickupLocationGridRow; }
export interface PickupLocationInventoryDialogOptions { labels: PickupLocationInventoryDialogLabels; productGrid: InventoryProductGridOptions; packageGrid: InventoryPackageGridOptions; maxWidth?: "xs" | "sm" | "md" | "lg" | "xl"; dataTestId?: string; }
export interface PickupLocationInventoryDialogLabels { titleTemplate: string; tabsAriaLabel: string; productsTab: string; packagesTab: string; closeButtonLabel: string; }
export interface PickupLocationInventoryEndpoints { products?: PickupLocationInventoryEndpointConfig; packages?: PickupLocationInventoryEndpointConfig; }
export interface PickupLocationInventoryEndpointConfig { fetchData?: (request: PickupLocationInventoryDataRequest) => Promise<PickupLocationInventoryDataResponse>; columns?: readonly string[]; dataTestId?: string; disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; hideIncludeDeleted?: boolean; toolbar?: SuperDataGridToolbarConfig; actionButtons?: SuperDataGridActionButtonsConfig; }
export interface PickupLocationInventoryDataRequest extends PickupLocationGridDataRequest { pickupLocationId?: string | number; location?: PickupLocationGridRow; }
export interface PickupLocationInventoryDataResponse { rows: readonly GridRow[]; rowCount: number; }
export interface InventoryProductGridOptions extends InventoryGridBaseOptions { variantDetails?: ProductGridVariantOptions; }
export interface InventoryPackageGridOptions extends InventoryGridBaseOptions {}
export interface InventoryGridBaseOptions { rows?: readonly GridRow[] | ((location: PickupLocationGridRow, counts: { products: number; packages: number }) => readonly GridRow[]); dataTestId?: string; labels?: SuperDataGridLabels; imageGalleryLabels?: ProductImageGalleryLabels; columns?: readonly GridColumn[]; filterFields?: readonly SuperDataGridFilterField[]; endpoints?: SuperDataGridEndpoints; paginationMode?: "client" | "server"; filterMode?: "client" | "server"; sortingMode?: "client" | "server"; pageSizeOptions?: readonly number[]; height?: number | string; minHeight?: number | string; columnTypes?: Readonly<Record<string, string>>; columnOptions?: Readonly<Record<string, ColumnOptions>>; }
export interface ProductGridVariantOptions { expandLabelTemplate: string; collapseLabelTemplate: string; productItemLabels: Readonly<Record<string, unknown>>; locationLabels: ProductStockLocationListLabels; imageGalleryLabels?: ProductImageGalleryLabels; testId?: string; }
export interface ProductStockLocationListLabels { title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string; packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string; unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string; summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string; productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string; }
export interface PickupLocationExternalIdentifierOptions { triggerLabel: string; listLabels: GridIdentifierListLabels; title?: string; subtitle?: string; emptyText?: string; field?: string; sources?: readonly PickupLocationExternalIdentifierSource[]; }
export interface PickupLocationExternalIdentifierSource { field: string; label: string; }
export interface GridIdentifierListLabels { titleTemplate: string; defaultSubtitle: string; emptyText: string; totalTemplate: string; identifiersAriaTemplate: string; triggerAriaTemplate: string; }
export interface FulfillmentCenterDetailsCardLabels { rootAriaLabelTemplate: string; locationFallbackTemplate: string; fallbackInitials: string; fallbackContactName: string; fallbackRole: string; fallbackTag: string; distanceTemplate: string; approximateDistanceTemplate: string; distanceUnit: string; defaultPhoneCountry: string; emailTitleTemplate: string; phoneTitleTemplate: string; countryFallbackLabel: string; }
`,
    fields: [
      { name: "rows", type: "GridValidRowModel[]", required: false, description: "Expand the known pickup-location row fields to inspect their nested location/contact/inventory data." },
      { name: "endpoints.fetchData", type: "(request) => Promise<{ rows, rowCount }>", required: false, description: "Request contains page, pageSize, filters, sort, view ID, and include-deleted flag; response has rows and rowCount." },
      { name: "inventoryDialog / inventoryEndpoints", type: "PickupLocationInventoryDialogOptions / PickupLocationInventoryEndpoints", required: false, description: "Expand dialog labels, nested product/package grids, API endpoints, and their test IDs." },
      { name: "dataTestId / paginationTestId", type: "string", required: false, description: "Caller-supplied grid and pagination test IDs." },
    ],
  },
};
