import type { ComponentDoc } from "../../../types";

export const addEditProductApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-product",
  name: "AddEditProduct",
  description: "Schema-driven product editor extending OpsAddEditFormProps. The host supplies cards, sections, field types, validation rules, and data sources.",
  tags: ["Product Catalog", "PolyForm", "Create", "Edit", "Variants", "Inventory"],
  props: [
    { name: "cards", type: "readonly AddEditProductCardConfig[]", required: true, description: "Caller-owned card and section schema defining fields, icons, and repeatable variant groups." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Selects create vs. edit submit labeling (inherited from OpsAddEditFormProps)." },
    { name: "initialValues / testData", type: "Partial<AddEditProductValues>", required: false, description: "Initial form values matching schema paths and optional sample prefill payload." },
    { name: "onFieldChange / onSubmit / onCancel", type: "callbacks", required: false, description: "Form change, validated submit, and cancel callbacks." },
    { name: "pickupLocationGridProps", type: "Partial<PickupLocationGridProps>", required: false, description: "Props forwarded to embedded PickupLocationGrid DataGrid fields." },
    { name: "disabled / submitLabel / cancelLabel", type: "boolean / string / string", required: false, description: "Disables fields and overrides action labels." },
    { name: "successMessage / errorMessage / dataPreview", type: "string / string / unknown", required: false, description: "Feedback messages and optional JSON schema preview." },
    { name: "disabledBgCard / className / style / testId", type: "boolean / string / CSSProperties / string", required: false, default: 'testId: "add-edit-product"', description: "Hides outer white background card frames (`disabledBgCard`), and forwards standard OpsBaseComponentProps layout and testability attributes." },
  ],
  dataSchema: {
    name: "AddEditProduct props and nested form data",
    description: "Complete example shape. Pickup-location inventory fields are DataGrid form fields; their request, response, rows, stock values, endpoint columns, and primitive field types are expanded below.",
    typescriptInterface: `// ReactNode is string | number | boolean | null | undefined | ReactElement | readonly ReactNode[].
// Callback props are functions, so they appear in the live JSON data tree as ƒ callback() and are not JSON values.

export interface AddEditProductProps {
  cards: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditProductValues>;
  onSubmit?: (values: AddEditProductValues) => void | Promise<void>;
  onCancel?: () => void;
  onFieldChange?: (name: string, value: unknown) => void;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  testData?: Partial<AddEditProductValues>;
  dataPreview?: unknown;
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
}

export interface AddEditProductValues {
  title: string;
  brand: string;
  taxCategory: string;
  categoryId: number;
  categoryFullPath: string;
  descriptionHtml: string;
  isFragile: boolean;
  requiresShipping: boolean;
  isHazardous: boolean;
  isAlcohol: boolean;
  minOrderQuantity: number;
  maxOrderQuantity: number;
  returnWindowDays: number;
  warrantyInformation: string;
  returnPolicy: string;
  notes: string;
  variants: AddEditProductVariantValues[];
}

export interface AddEditProductVariantValues {
  sizeLabel: string;
  colorLabel: string;
  color: string;
  sku: string;
  price: number;
  discount: number;
  isDiscountPercent: boolean;
  currency: string;
  availableQuantity: number;
  countryOfManufacture: string;
  condition: string;
  material: string;
  descriptionHtml: string;
  weightKgs: number;
  length: number;
  breadth: number;
  height: number;
  packageWeightKgs: number;
  packageLength: number;
  packageBreadth: number;
  packageHeight: number;
  images: Record<string, string>;
  pickupLocationQuantities: Record<string, PickupLocationStockValue>;
}

export interface PickupLocationStockValue {
  quantity: number;
  lastRestockDate: string | null;
}

export interface AddEditProductCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  dataTestId?: string;
  icon?: ReactNode | "inventory" | "sell" | "notes" | "location" | "package" | "warehouse" | "order" | "delivery" | "items" | "financials";
  sections: readonly AddEditProductSectionConfig[];
  repeatable?: { path: string; itemTitle?: string; addLabel?: string; minItems?: number; testItemCount?: readonly [number, number] };
  data?: readonly GridRow[];
}

export interface AddEditProductSectionConfig {
  id?: string;
  title?: string;
  fields: readonly AddEditProductFieldConfig[];
}

export interface AddEditProductFieldConfig {
  name: string;
  label: string;
  type: FieldType | AddEditProductFieldType;
  startAdornment?: ReactNode;
  variant?: "outlined" | "filled" | "standard";
  dataTestId?: string;
  labelTestId?: string;
  inputTestId?: string;
  imageTestId?: string;
  required?: boolean;
  disabled?: boolean;
  compact?: boolean;
  row?: boolean;
  sortOptions?: boolean;
  maxHeight?: number;
  fullRow?: boolean;
  gridSize?: { xs: number; sm: number };
  defaultValue?: JsonValue | Date | ReactNode;
  data?: readonly JsonValue[] | readonly AddEditProductOption[];
  options?: readonly AddEditProductOption[];
  leadLabelOptions?: readonly AddEditProductOption[];
  currencyOptions?: readonly CurrencyOption[];
  helperText?: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  maxSizeMB?: number;
  maxFiles?: number;
  accept?: string;
  minDate?: Date;
  maxDate?: Date;
  dateFormat?: string;
  minTime?: Date;
  maxTime?: Date;
  timeFormat?: string;
  ampm?: boolean;
  minutesStep?: number;
  minDateTime?: Date;
  maxDateTime?: Date;
  hideTimezone?: boolean;
  dateTimeLabel?: string;
  timezoneLabel?: string;
  dateTimeLayout?: "vertical" | "horizontal";
  autocomplete?: "current-password" | "new-password" | "off";
  codeLanguage?: string;
  showLanguageSelector?: boolean;
  formatHtmlOnLoad?: boolean;
  states?: string[];
  cities?: string[];
  allowedCountries?: string[];
  switchLabel?: string;
  switchLabelPlacement?: "start" | "end" | "top" | "bottom";
  sliderMin?: number;
  sliderMax?: number;
  sliderStep?: number | null;
  sliderMarks?: boolean | Array<{ value: number; label?: string }>;
  sliderValueLabelDisplay?: "auto" | "on" | "off";
  sliderUnit?: string;
  unit?: string;
  ratingMax?: number;
  ratingPrecision?: number;
  lazyPageSize?: number;
  lazyDebounceMs?: number;
  initialOption?: AddEditProductOption;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  addButtonLabel?: string;
  keyOptions?: readonly AddEditProductOption[];
  valueOptions?: readonly AddEditProductOption[];
  valueOptionsByKey?: Readonly<Record<string, readonly AddEditProductOption[]>>;
  uploadAction?: ReactNode;
  afterContent?: ReactNode;
  endContent?: ReactNode;
  customContent?: () => ReactNode;
  viewContent?: (value: JsonValue, values?: AddEditProductValues) => ReactNode;
  testValue?: () => JsonValue;
  minimum?: number;
  maximum?: number;
  integer?: boolean;
  currencyFieldName?: string;
  percentToggleFieldName?: string;
  preserveEmptyNumber?: boolean;
  onChange?: (value: unknown, name: string) => void;
  onImageChange?: (value: string) => void;
  render?: (context: ProductFormFieldContext) => ReactNode;
  component?: ReactNode;
  fetchData?: (params: PickupLocationGridQuery) => Promise<PickupLocationGridResult>;
  columns?: readonly PickupLocationGridColumn[];
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  toolbar?: {
    disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean;
    disableViews?: boolean; showAllView?: boolean; hideToolbar?: boolean;
    features?: readonly ("filter" | "columns" | "density" | "export" | "reset" | "views")[];
    actions?: ReactNode; actionsPlacement?: "trailing" | "above";
    onActionClick?: (feature: "filter" | "columns" | "density" | "export" | "reset" | "views") => void;
  };
  actionButtons?: { showView?: boolean; showEdit?: boolean; showDelete?: boolean; showDeactivate?: boolean; showRestore?: boolean; showShare?: boolean };
  fetchOptions?: (parentId: number | null) => Promise<JsonValue[]>;
  lazyFetchOptions?: (searchText: string, start: number, pageSize: number) => Promise<LazyFetchResult>;
  getOptionId?: (option: JsonValue) => number;
  getOptionName?: (option: JsonValue) => string;
  getOptionPath?: (option: JsonValue) => string;
  isOptionLeaf?: (option: JsonValue) => boolean;
  getOptionById?: (id: number, data: readonly JsonValue[]) => JsonValue;
  displayPathName?: string;
  initialSelectedLabel?: string;
  initialParentId?: number | null;
}

export type FieldType =
  | "text" | "email" | "url" | "phone" | "password" | "number" | "date" | "date-range" | "datetime" | "time"
  | "select" | "autocomplete" | "lazy-autocomplete" | "textarea" | "richtext" | "image" | "multiple-image"
  | "multiple-file" | "code" | "checkbox" | "multi-checkbox" | "radio" | "radio-group" | "multi-select"
  | "lead-labels" | "address" | "switch" | "currency" | "slider" | "range-slider" | "rating"
  | "emoji-text" | "color" | "key-value" | "key-value-select" | "custom";
export type AddEditProductFieldType = FieldType | "category" | "datagrid" | "opscard";
export interface AddEditProductOption { value: string | number; label: string; color?: string; disabled?: boolean; [key: string]: JsonValue | undefined; }
export interface CurrencyOption { value: string; label: string; code: string; symbol: string; name: string; flag: string; }
export interface LazyOption { value: string | number; label: string; }
export interface LazyFetchResult { options: LazyOption[]; hasMore: boolean; totalCount?: number; }

export interface ProductFormFieldContext {
  name: string;
  value: JsonValue;
  data?: JsonValue;
  fetchData?: (params: PickupLocationGridQuery) => Promise<PickupLocationGridResult>;
  columns?: readonly PickupLocationGridColumn[];
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  toolbar?: SuperDataGridToolbarConfig;
  actionButtons?: SuperDataGridActionButtonsConfig;
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
}

// DataGrid here is the form field type "datagrid": it invokes fetchData with this query and renders rows.
export type PickupLocationGridColumn = "locationName" | "externalIds" | "inventory" | "createdAt" | "productStock" | "lastRestockedAt" | "actions";
export interface PickupLocationGridQuery {
  page: number;
  pageSize: number;
  filterModel?: {
    items: Array<{ id?: number | string; field: string; operator: string; value?: JsonValue }>;
    logicOperator?: "and" | "or";
    filterQuery?: PickupLocationFilterGroup;
  };
  sortModel?: Array<{ field: string; sort?: "asc" | "desc" | null }>;
}
export interface PickupLocationFilterGroup {
  id?: string;
  combinator: "and" | "or";
  rules: Array<{ id?: string; field: string; operator: string; value?: JsonValue } | PickupLocationFilterGroup>;
}
export interface PickupLocationGridResult { rows: PickupLocationRow[]; rowCount: number; }
export interface PickupLocationRow {
  id?: string | number;
  pickupLocationId: number;
  locationName: string;
  name?: string;
  facilityType?: string;
  address?: PickupLocationAddress;
  addresses?: PickupLocationAddress[];
  externalIds?: Array<string | PickupLocationExternalId>;
  shipRocketPickupLocationId?: string;
  shippoAddressId?: string;
  productCount?: number;
  packageCount?: number;
  inventory?: PickupLocationInventorySummary;
  contact?: { firstName?: string; lastName?: string; email?: string; phone?: string; role?: string };
  status?: string;
  country?: string;
  isDeleted?: boolean;
  tags?: Array<{ label: string; tone?: string; color?: string }>;
  createdByUserInfo?: { firstName?: string; lastName?: string; email?: string; avatarUrl?: string };
  createdAt?: string;
  actions?: Array<"view" | "edit" | "share" | "delete" | "deactivate" | "restore">;
  currency?: string;
  notes?: string;
  productStock?: number;
  lastRestockedAt?: string | null;
}
export interface PickupLocationAddress {
  addressId?: number | string; nickname?: string; addressNickName?: string; streetAddress?: string; street1?: string;
  streetAddress2?: string; city?: string; state?: string; postalCode?: string; country?: string; countryCode?: string;
  nameOnAddress?: string; emailOnAddress?: string; phoneOnAddress?: string;
}
export interface PickupLocationExternalId { label?: string; description?: string; id?: string | number; color?: string; }
export interface PickupLocationInventorySummary {
  products?: number; packages?: number; reorderPoint?: number; criticalStockLevel?: number; maxStockLevel?: number;
  restockDate?: string; inventoryValue?: number; packageReorderPoint?: number; packageCriticalStockLevel?: number;
  packageMaxStockLevel?: number; packageRestockDate?: string; packageInventoryValue?: number;
  ordersPendingPickup?: number; ordersInTransit?: number; returnsInTransit?: number;
  uniqueProductsCount?: number; uniquePackagesCount?: number;
}
export interface PickupLocationInventoryEndpoints {
  products?: PickupLocationInventoryEndpoint<ProductGridColumn>;
  packages?: PickupLocationInventoryEndpoint<PackageGridColumn>;
}
export interface PickupLocationInventoryEndpoint<TColumn extends string> {
  fetchData?: (request: PickupLocationInventoryRequest) => Promise<PickupLocationInventoryResult>;
  columns?: readonly TColumn[];
  dataTestId?: string;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  hideIncludeDeleted?: boolean;
  toolbar?: SuperDataGridToolbarConfig;
  actionButtons?: SuperDataGridActionButtonsConfig;
}
export interface PickupLocationInventoryRequest extends PickupLocationGridQuery {
  viewId?: string | null;
  includeDeleted?: boolean;
  pickupLocationId?: string | number;
  location?: PickupLocationRow;
}
export interface PickupLocationInventoryResult {
  rows: readonly (ProductInventoryRow | PackageInventoryRow)[];
  rowCount: number;
}
export interface ProductInventoryRow {
  id: string | number; productId?: number; title?: string; brand?: string; sku?: string; category?: string;
  taxCategory?: string; isFragile?: boolean; requiresShipping?: boolean; isHazardous?: boolean; isAlcohol?: boolean;
  productDetails?: { title?: string; brand?: string; sku?: string; category?: string; images?: OpsGalleryImageSource };
  tags?: Array<{ label: string; tone?: string; color?: string }>;
  orderWarrantyReturns?: { chips?: Array<{ label: string; tone?: string }>; policies?: Array<{ label: string; title: string; tone?: string; html?: string }> };
  createdByUserInfo?: { firstName?: string; lastName?: string; email?: string; loginName?: string; avatarUrl?: string };
  createdAt?: string; variants?: ProductInventoryVariant[];
}
export interface ProductInventoryVariant extends Partial<CatalogInventoryFields> {
  productVariantId: number; productId?: number; pickupLocationId?: number; availableStock?: number;
  pickupLocations?: Array<{ pickupLocationId?: number; locationName?: string; availableStock?: number; packageQuantity?: number | null; lastRestockDate?: string }>;
}
export interface CatalogInventoryFields {
  sku?: string; upc?: string; model?: string; price?: number; currency?: string; discount?: number;
  isDiscountPercent?: boolean; sizeLabel?: string; colorLabel?: string; color?: string; packageType?: string;
  packageQuantity?: number; availableQuantity?: number; totalAvailableStock?: number | null;
  countryOfManufacture?: string; condition?: string; material?: string; certificate?: string; hsCode?: string;
  length?: number; breadth?: number; height?: number; weightKgs?: number; packageLength?: number;
  packageBreadth?: number; packageHeight?: number; packageWeightKgs?: number; descriptionHtml?: string | null;
  notes?: string | null; warrantyInformation?: string | null; returnPolicy?: string | null;
}
export interface PackageInventoryRow {
  id: string | number; packageId?: number; packageName?: string; packageType?: string; isDeleted?: boolean;
  length?: number; breadth?: number; height?: number; maxWeight?: number; weightUnit?: string;
  pricePerUnit?: number; currency?: string; capacity?: number; capacityUnit?: string; images?: string[];
  pickupLocations?: Array<{ id?: number; pickupLocationId?: number; name?: string; packageQuantity?: number }>;
  createdByUserInfo?: { firstName?: string; lastName?: string; email?: string; avatarUrl?: string };
  createdAt?: string;
}
export type ProductGridColumn = "productDetails" | "taxCategory" | "tags" | "orderWarrantyReturns" | "createdByUserInfo" | "actions";
export type PackageGridColumn = "packageDetails" | "packageMetrics" | "pickupLocations" | "createdByUserInfo" | "actions";

export interface PickupLocationGridProps extends PickupLocationEntityGridProps {
  columnsConfig?: { visibleColumns?: readonly PickupLocationGridColumn[]; additionalColumns?: GridColumnDefinition[] };
  display?: { locationDetailsLabels?: FulfillmentCenterDetailsCardLabels; externalIdentifierOptions?: ExternalIdentifierOptions };
  inventory?: { dialog?: PickupLocationInventoryDialogOptions; endpoints?: PickupLocationInventoryEndpoints };
  stock?: PickupLocationGridStockConfig;
  additionalColumns?: GridColumnDefinition[];
  visibleColumns?: readonly PickupLocationGridColumn[];
  dataTestId?: string;
  labels?: SuperDataGridLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
  externalIdentifierOptions?: ExternalIdentifierOptions;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  hideIncludeDeleted?: boolean;
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  showStockQuantityColumn?: boolean;
  showRestockDateColumn?: boolean;
  stockQuantityField?: string;
  stockQuantityHeaderName?: string;
  restockDateField?: string;
  restockDateHeaderName?: string;
  stockMap?: Readonly<Record<string, PickupLocationStockEntry>>;
  onStockChange?: (nextStock: Readonly<Record<string, PickupLocationStockEntry>>) => void;
  stockReadOnly?: boolean;
  onAddLocation?: () => void;
  addLocationLabel?: string;
  onImportLocations?: () => void;
  importLocationsLabel?: string;
  onServerRequest?: (request: PickupLocationGridQuery & { viewId: string | null; includeDeleted: boolean }) => void;
}
export interface PickupLocationEntityGridProps {
  rows?: PickupLocationRow[]; columns?: GridColumnDefinition[]; checkboxSelection?: boolean;
  endpoints?: PickupLocationGridEndpoints; fetchData?: PickupLocationGridEndpoints["fetchData"];
  filterModel?: PickupLocationGridQuery["filterModel"];
  paginationModel?: { page: number; pageSize: number }; sortModel?: Array<{ field: string; sort?: "asc" | "desc" | null }>;
  paginationMode?: "client" | "server"; filterMode?: "client" | "server"; sortingMode?: "client" | "server";
  pageSizeOptions?: number[]; rowCount?: number; includeDeleted?: boolean;
  toolbar?: SuperDataGridToolbarConfig; actionButtons?: SuperDataGridActionButtonsConfig;
  disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean;
  showActionsColumn?: boolean; showAllView?: boolean; defaultViewsOpen?: boolean;
  selectedViewId?: string | null; hideViews?: boolean; canAddViews?: boolean; canEditViews?: boolean; canDeleteViews?: boolean;
  filterFields?: readonly PickupLocationFilterField[]; filterFieldsMode?: "merge" | "replace";
  dataTestId?: string; gridKey?: string; minHeight?: number | string; height?: number | string;
  className?: string; style?: CSSProperties; disabledBgCard?: boolean;
  onPaginationModelChange?: (model: { page: number; pageSize: number }) => void;
  onFilterModelChange?: (model: PickupLocationGridQuery["filterModel"]) => void;
  onSortModelChange?: (model: Array<{ field: string; sort?: "asc" | "desc" | null }>) => void;
  onSelectedViewChange?: (viewId: string | null) => void;
  onIncludeDeletedChange?: (includeDeleted: boolean) => void;
  onAction?: (request: { action: "view" | "edit" | "deactivate" | "delete" | "share"; field: string; row: PickupLocationRow }) => void;
}
export interface PickupLocationGridEndpoints {
  fetchData?: (request: PickupLocationGridDataRequest) => Promise<PickupLocationGridResult>;
  getViews?: () => Promise<SavedGridView[]>;
  addEditView?: (payload: SaveGridViewPayload) => Promise<SavedGridView>;
  deleteView?: (viewId: string) => Promise<void>;
}
export interface PickupLocationGridDataRequest extends PickupLocationGridQuery {
  viewId?: string | null; includeDeleted?: boolean;
}
export interface SavedGridView { id: string; name: string; notes?: string; filterModel: PickupLocationGridQuery["filterModel"]; }
export interface SaveGridViewPayload { viewId?: string; name: string; notes?: string; filterModel: PickupLocationGridQuery["filterModel"]; }
export interface PickupLocationFilterField {
  field: string; headerName: string; type: "string" | "number" | "boolean" | "list" | "date" | "dateTime" | "time";
  filterable?: boolean; parentField?: string; nestedPath?: string;
}
export interface PickupLocationGridStockConfig {
  showQuantityColumn?: boolean; showRestockDateColumn?: boolean; quantityField?: string; quantityHeaderName?: string;
  restockDateField?: string; restockDateHeaderName?: string;
  stockMap?: Readonly<Record<string, PickupLocationStockEntry>>;
  onStockChange?: (nextStock: Readonly<Record<string, PickupLocationStockEntry>>) => void; readOnly?: boolean;
}
export interface PickupLocationStockEntry { quantity?: number; lastRestockDate?: string; }
export interface ExternalIdentifierOptions {
  triggerLabel: string; listLabels: GridIdentifierListLabels; title?: string; subtitle?: string;
  emptyText?: string; field?: string; sources?: readonly { field: string; label: string }[];
}
export interface GridIdentifierListLabels {
  titleTemplate: string; defaultSubtitle: string; emptyText: string; totalTemplate: string;
  identifiersAriaTemplate: string; triggerAriaTemplate: string;
}
export interface PickupLocationInventoryDialogOptions {
  labels: { titleTemplate: string; tabsAriaLabel: string; productsTab: string; packagesTab: string; closeButtonLabel: string };
  productGrid: PickupLocationNestedProductGridOptions;
  packageGrid: PickupLocationNestedPackageGridOptions;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl"; dataTestId?: string;
}
export interface PickupLocationNestedProductGridOptions {
  rows?: ProductInventoryRow[]; endpoints?: { fetchData?: PickupLocationInventoryEndpoint<ProductGridColumn>["fetchData"] };
  columns?: GridColumnDefinition[]; dataTestId?: string; disableFilter?: boolean; disableDensity?: boolean;
  disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean;
}
export interface PickupLocationNestedPackageGridOptions {
  rows?: PackageInventoryRow[]; endpoints?: { fetchData?: PickupLocationInventoryEndpoint<PackageGridColumn>["fetchData"] };
  columns?: GridColumnDefinition[]; dataTestId?: string; disableFilter?: boolean; disableDensity?: boolean;
  disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean;
}
export interface PickupLocationGridDisplayConfig {
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels; externalIdentifierOptions?: ExternalIdentifierOptions;
}
export interface PickupLocationGridInventoryConfig {
  dialog?: PickupLocationInventoryDialogOptions; endpoints?: PickupLocationInventoryEndpoints;
}
export interface FulfillmentCenterDetailsCardLabels {
  rootAriaLabelTemplate: string; locationFallbackTemplate: string; fallbackInitials: string;
  fallbackContactName: string; fallbackRole: string; fallbackTag: string; distanceTemplate: string;
  approximateDistanceTemplate: string; distanceUnit: string; defaultPhoneCountry: string;
  emailTitleTemplate: string; phoneTitleTemplate: string; countryFallbackLabel: string;
}
export interface GridColumnDefinition { field: string; headerName?: string; width?: number; minWidth?: number; flex?: number; sortable?: boolean; }
export interface ProductImageGalleryLabels { [label: string]: string | Readonly<Record<string, string>>; }
export interface SuperDataGridLabels {
  columns: Readonly<Record<string, string>>; toolbar: Readonly<Record<string, string | Readonly<Record<string, string>>>>;
  pagination: Readonly<Record<string, string>>; filterPanel: Readonly<Record<string, string>>;
  filterBuilder: Readonly<Record<string, string | Readonly<Record<string, string>>>>;
  addViewDialog: Readonly<Record<string, string>>; exportDialog: Readonly<Record<string, string>>;
  selectionDialog: Readonly<Record<string, string>>; savedViews: Readonly<Record<string, string>>;
  noRows: Readonly<Record<string, string>>; hostActions: Readonly<Record<string, string>>;
  errors: Readonly<Record<string, string>>; cells: Readonly<Record<string, string | Readonly<Record<string, string>>>>;
}
export type GridRow = { id: string | number; [field: string]: JsonValue };
export type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export interface ReactElement { type: string | Function; props: Readonly<Record<string, JsonValue>>; key?: string | null; }
export type IconName = string;
export type CSSProperties = Readonly<Record<string, string | number | boolean | undefined>>;`,
  },
};
