import type { ComponentDoc } from "../../../types";

export const addEditFulfillmentCenterApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-fulfillment-center",
  name: "AddEditFulfillmentCenter",
  description: "Schema-driven fulfillment-center editor. Its cards, form fields, inventory grids, values, callbacks, and test IDs are supplied as props.",
  tags: ["Fulfillment", "Pickup Location", "PolyForm", "Create", "Edit", "Address"],
  props: [
    { name: "cards", type: "readonly AddEditProductCardConfig[]", required: false, description: "Caller-owned cards, sections, field definitions, and field-level test IDs." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Selects create or edit behavior." },
    { name: "initialValues", type: "Partial<AddEditFulfillmentCenterValues>", required: false, description: "Initial location name, address, notes, and product/package stock values." },
    { name: "onFieldChange", type: "(name: string, value: unknown) => void", required: false, description: "Receives the changed dot path and value." },
    { name: "dataPreview", type: "unknown", required: false, description: "Optional preview data forwarded to the schema-driven form." },
    { name: "allowedCountries", type: "readonly string[]", required: false, description: "Country names allowed by the address field." },
    { name: "productGrid / packageGrid", type: "ProductGridPropsWithRows / PackageGridPropsWithRows", required: false, description: "Product and package rows and full grid configuration used by the legacy inventory editor." },
    { name: "onSubmit", type: "(values: AddEditFulfillmentCenterValues) => void | Promise<void>", required: false, description: "Receives the complete validated location and inventory payload." },
    { name: "onCancel", type: "() => void", required: false, description: "Optional cancel action callback." },
    { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables form controls and submission." },
    { name: "title / subtitle / submitLabel / cancelLabel", type: "string", required: false, description: "Optional form heading, supporting text, and action labels." },
    { name: "testData", type: "Partial<AddEditFulfillmentCenterValues>", required: false, description: "Values filled when the Fill test data control is activated." },
    { name: "testId", type: "string", required: false, description: "Root ID prefix. Card, field, label, input, and nested grid IDs are supplied independently in their configs." },
    { name: "className / style / disabledBgCard", type: "string / CSSProperties / boolean", required: false, description: "Root CSS class, inline styles, and outer card-frame visibility." },
  ],
  dataSchema: {
    name: "AddEditFulfillmentCenterProps and submitted values",
    description: "Expandable prop tree. Expand cards to inspect every card, section, and field member; expand the DataGrid query/response and nested location stock records to their primitive fields.",
    typescriptInterface: `export interface AddEditFulfillmentCenterProps {
  cards?: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditFulfillmentCenterValues>;
  onFieldChange?: (name: string, value: unknown) => void;
  dataPreview?: unknown;
  allowedCountries?: readonly string[];
  productGrid?: ProductGridPropsWithRows;
  packageGrid?: PackageGridPropsWithRows;
  onSubmit?: (values: AddEditFulfillmentCenterValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  cancelLabel?: string;
  testData?: Partial<AddEditFulfillmentCenterValues>;
  testId?: string;
  className?: string;
  style?: CSSProperties;
  disabledBgCard?: boolean;
}

export interface AddEditFulfillmentCenterValues {
  pickupLocationId?: number | string;
  addressNickName: string;
  address: AddressFormData;
  notes: string;
  productStock: Record<string, LocationInventoryStock>;
  packageStock: Record<string, LocationInventoryStock>;
}

export interface AddressFormData {
  streetAddress: string;
  streetAddress2?: string;
  streetAddress3?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  addressType: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
}

export interface LocationInventoryStock {
  quantity: number;
  lastRestockDate?: string;
}

export interface AddEditProductCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  dataTestId?: string;
  icon?: ReactNode | "inventory" | "sell" | "notes" | "location" | "package" | "warehouse" | "order" | "delivery" | "items" | "financials";
  sections: readonly AddEditProductSectionConfig[];
  repeatable?: AddEditProductRepeatableConfig;
  data?: readonly GridRow[];
}

export interface AddEditProductRepeatableConfig {
  path: string;
  itemTitle?: string;
  addLabel?: string;
  minItems?: number;
  testItemCount?: readonly [number, number];
}

export interface AddEditProductSectionConfig {
  id?: string;
  title?: string;
  fields: readonly AddEditProductFieldConfig[];
}

export interface AddEditProductFieldConfig {
  name: string;
  label: string;
  type: FieldType;
  dataTestId?: string;
  labelTestId?: string;
  inputTestId?: string;
  imageTestId?: string;
  required?: boolean;
  fullRow?: boolean;
  gridSize?: { xs: number; sm: number };
  defaultValue?: JsonValue | Date | ReactNode;
  data?: readonly JsonValue[] | readonly FormOption[];
  options?: readonly FormOption[];
  helperText?: string;
  placeholder?: string;
  rows?: number;
  accept?: string;
  maxSizeMB?: number;
  disabled?: boolean;
  multiple?: boolean;
  minimum?: number;
  maximum?: number;
  integer?: boolean;
  preserveEmptyNumber?: boolean;
  allowedCountries?: readonly string[];
  onChange?: (value: unknown, name: string) => void;
  onImageChange?: (value: string) => void;
  render?: (context: ProductFormFieldContext) => ReactNode;
  component?: ReactNode;
  fetchData?: (request: DataGridQuery) => Promise<DataGridResult>;
  columns?: readonly string[];
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  toolbar?: SuperDataGridToolbarConfig;
  actionButtons?: SuperDataGridActionButtonsConfig;
}

export type FieldType = "text" | "email" | "url" | "phone" | "password" | "number" | "date" | "date-range" | "datetime" | "time" | "select" | "autocomplete" | "lazy-autocomplete" | "textarea" | "richtext" | "image" | "multiple-image" | "multiple-file" | "code" | "checkbox" | "multi-checkbox" | "radio" | "radio-group" | "multi-select" | "lead-labels" | "address" | "switch" | "currency" | "slider" | "range-slider" | "rating" | "emoji-text" | "color" | "key-value" | "key-value-select" | "category" | "datagrid" | "opscard" | "custom";

export interface FormOption {
  value: string | number;
  label: string;
  color?: string;
  disabled?: boolean;
}

export interface ProductFormFieldContext {
  name: string;
  value: unknown;
  data?: unknown;
  fetchData?: (request: DataGridQuery) => Promise<DataGridResult>;
  columns?: readonly string[];
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
}

export interface DataGridQuery {
  page: number;
  pageSize: number;
  filterModel?: SuperDataGridFilterModel;
  sortModel?: readonly GridSortItem[];
}

export interface DataGridResult {
  rows: readonly GridRow[];
  rowCount: number;
}

export interface GridRow { id?: string | number; [field: string]: JsonValue | undefined; }
export interface GridSortItem { field: string; sort?: "asc" | "desc" | null; }
export type JsonValue = string | number | boolean | null | { readonly [key: string]: JsonValue } | readonly JsonValue[];

export interface ProductGridPropsWithRows extends SharedEntityGridProps { rows: readonly GridRow[]; }
export interface PackageGridPropsWithRows extends SharedEntityGridProps { rows: readonly GridRow[]; }
export interface SharedEntityGridProps {
  dataTestId?: string;
  rows?: readonly GridRow[];
  columns?: readonly GridColumn[];
  additionalColumns?: readonly GridColumn[];
  columnTypes?: Readonly<Record<string, string>>;
  columnOptions?: Readonly<Record<string, JsonValue>>;
  labels?: SuperDataGridLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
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
  showAllView?: boolean;
  defaultViewsOpen?: boolean;
  hideIncludeDeleted?: boolean;
  embedded?: boolean;
  embeddedFrame?: boolean;
  height?: number | string;
  minHeight?: number | string;
  gridPreferenceDefaultPageSize?: number;
  columnHeaderHeight?: number;
  style?: CSSProperties;
}

export interface GridColumn {
  field: string;
  headerName?: string;
  type?: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  flex?: number;
  sortable?: boolean;
  filterable?: boolean;
  align?: "left" | "center" | "right";
}

export interface GridPaginationModel { page: number; pageSize: number; }
export interface SuperDataGridRequest { page: number; pageSize: number; viewId?: string | null; filterModel?: SuperDataGridFilterModel | null; sortModel?: readonly GridSortItem[]; includeDeleted?: boolean; }
export interface SuperDataGridResponse { rows: readonly GridRow[]; rowCount: number; }
export interface SuperDataGridEndpoints { fetchData?: (request: SuperDataGridRequest) => Promise<SuperDataGridResponse>; getViews?: () => Promise<readonly SuperDataGridView[]>; addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>; deleteView?: (viewId: string) => Promise<void>; }
export interface SuperDataGridSaveViewPayload { viewId?: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridView { id: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SuperDataGridFilterModel { items: readonly GridFilterItem[]; logicOperator?: "and" | "or"; quickFilterValues?: readonly unknown[]; filterQuery?: SuperDataGridFilterGroup; }
export interface GridFilterItem { id?: number | string; field: string; operator: string; value?: unknown; }
export interface SuperDataGridFilterGroup { id?: string; combinator: "and" | "or"; rules: readonly (SuperDataGridFilterRule | SuperDataGridFilterGroup)[]; }
export interface SuperDataGridFilterRule { id?: string; field: string; operator: string; value?: unknown; }
export interface SuperDataGridFilterField { field: string; headerName: string; type: "string" | "number" | "boolean" | "date" | "dateTime" | "singleSelect"; filterable?: boolean; parentField?: string; nestedPath?: string; }
export interface SuperDataGridToolbarConfig { disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; showAllView?: boolean; hideToolbar?: boolean; features?: readonly string[]; actions?: ReactNode; actionsPlacement?: "trailing" | "above"; onActionClick?: (feature: string) => void; }
export interface SuperDataGridActionButtonsConfig { showView?: boolean; showEdit?: boolean; showDelete?: boolean; showDeactivate?: boolean; showRestore?: boolean; showShare?: boolean; }
export interface SuperDataGridLabels { columns: Readonly<Record<string, string>>; toolbar: Readonly<Record<string, unknown>>; pagination: Readonly<Record<string, unknown>>; filterPanel: Readonly<Record<string, unknown>>; filterBuilder: Readonly<Record<string, unknown>>; addViewDialog: Readonly<Record<string, unknown>>; exportDialog: Readonly<Record<string, unknown>>; selectionDialog: Readonly<Record<string, unknown>>; savedViews: Readonly<Record<string, unknown>>; noRows: Readonly<Record<string, unknown>>; hostActions: Readonly<Record<string, unknown>>; errors: Readonly<Record<string, unknown>>; cells: Readonly<Record<string, unknown>>; }
export interface ProductImageGalleryLabels { [labelOrImageType: string]: string | Readonly<Record<string, string>>; }
export interface PickupLocationInventoryEndpoints { products?: PickupLocationInventoryEndpointConfig; packages?: PickupLocationInventoryEndpointConfig; }
export interface PickupLocationInventoryEndpointConfig { fetchData?: (request: SuperDataGridRequest & { pickupLocationId?: string | number; location?: GridRow }) => Promise<SuperDataGridResponse>; columns?: readonly string[]; dataTestId?: string; disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; hideIncludeDeleted?: boolean; toolbar?: SuperDataGridToolbarConfig; actionButtons?: SuperDataGridActionButtonsConfig; }
`,
    fields: [
      { name: "cards", type: "readonly AddEditProductCardConfig[]", required: false, description: "Expand for cards, sections, fields, nested DataGrid callbacks, and test IDs." },
      { name: "initialValues / testData", type: "Partial<AddEditFulfillmentCenterValues>", required: false, description: "Expand to see address fields and the product/package stock records." },
      { name: "productGrid / packageGrid", type: "grid props with required rows", required: false, description: "Expand for row/column data, query models, labels, endpoints, and grid test IDs." },
    ],
  },
};
