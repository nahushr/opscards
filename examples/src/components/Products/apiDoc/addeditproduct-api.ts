import type { ComponentDoc } from "../../../types";

export const addEditProductApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-product",
  name: "AddEditProduct",
  description: "Schema-driven product editor. The host supplies every card, section, field type, required rule, default, data source, and custom renderer.",
  tags: ["Product Catalog", "PolyForm", "Create", "Edit", "Variants", "Inventory"],
  props: [
    { name: "cards", type: "readonly AddEditProductCardConfig[]", required: true, description: "Caller-owned card and section schema. Each card defines its title, subtitle, prop-driven icon, optional repeatable config, and sections/fields." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Chooses the default top-right submit label for create or edit mode." },
    { name: "initialValues", type: "Partial<AddEditProductValues>", required: false, description: "Initial JSON values matching the field paths provided in cards." },
    { name: "onFieldChange", type: "(name: string, value: unknown) => void", required: false, description: "Single form-level change callback receiving the exact dot path (e.g. variants.0.price, variants.0.images.main) and value, including variant prepend/remove updates." },
    { name: "onSubmit", type: "(values: AddEditProductValues) => void | Promise<void>", required: false, description: "Receives the schema-shaped, validated API payload. Persistence stays with the host app." },
    { name: "onCancel / cancelLabel", type: "() => void / string", required: false, description: "Optional cancel callback and button label." },
    { name: "testData", type: "Partial<AddEditProductValues>", required: false, description: "Prop-supplied sample data filled across regular, repeatable variant, all 12 variant image slots, and per-variant pickupLocationQuantities across all pickup locations." },
    { name: "pickupLocationGridProps", type: "Partial<PickupLocationGridProps>", required: false, description: "Props forwarded to the embedded PickupLocationGrid for DataGrid fields (e.g. labels, imageGalleryLabels, locationDetailsLabels, externalIdentifierOptions, showRestockDateColumn)." },
    { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables all product fields, variant actions, and submit controls." },
    { name: "submitLabel", type: "string", required: false, description: "Overrides the top-right submit action label." },
    { name: "successMessage / errorMessage", type: "string / string", required: false, description: "Optional toast/feedback messages shown on submit success or failure." },
    { name: "dataPreview", type: "unknown", required: false, description: "Optional JSON schema/data shown in the showcase Data tab." },
    { name: "testId", type: "string", required: false, default: '"add-edit-product"', description: "Root test id; child actions and cards receive stable test ids." },
  ],
  dataSchema: {
    typescriptInterface: `export interface AddEditProductProps {
  cards: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditProductValues>;
  onFieldChange?: (name: string, value: unknown) => void;
  onSubmit?: (values: AddEditProductValues) => void | Promise<void>;
  onCancel?: () => void;
  testData?: Partial<AddEditProductValues>;
  dataPreview?: unknown;
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
  disabled?: boolean;
  submitLabel?: string;
  cancelLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  testId?: string;
}

export type AddEditProductCardIcon =
  | ReactNode
  | "inventory"
  | "sell"
  | "notes"
  | "location"
  | "package"
  | "warehouse"
  | "order"
  | "delivery"
  | "items"
  | "financials";

export interface AddEditProductRepeatableConfig {
  path: string;
  itemTitle?: string;
  addLabel?: string;
  minItems?: number;
  testItemCount?: readonly [number, number];
}

export interface AddEditProductCardConfig {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  dataTestId?: string;
  icon?: AddEditProductCardIcon;
  sections: readonly AddEditProductSectionConfig[];
  repeatable?: AddEditProductRepeatableConfig;
  data?: readonly Record<string, unknown>[];
}

export interface AddEditProductSectionConfig {
  id?: string;
  title?: string;
  fields: readonly AddEditProductFieldConfig[];
}

export type AddEditProductFieldType =
  | "text" | "email" | "url" | "phone" | "password" | "number"
  | "date" | "date-range" | "datetime" | "time"
  | "select" | "autocomplete" | "lazy-autocomplete"
  | "textarea" | "richtext" | "image" | "multiple-image" | "multiple-file" | "code"
  | "checkbox" | "multi-checkbox" | "radio" | "radio-group" | "multi-select"
  | "lead-labels" | "address" | "switch" | "currency" | "slider" | "range-slider"
  | "rating" | "emoji-text" | "color" | "key-value" | "key-value-select"
  | "category" | "datagrid" | "opscard" | "custom";

export interface AddEditProductOption {
  value: string | number;
  label: string;
  color?: string;
  [key: string]: unknown;
}

export interface AddEditProductFieldConfig {
  name: string;
  label: string;
  type: AddEditProductFieldType;
  dataTestId?: string;
  labelTestId?: string;
  inputTestId?: string;
  imageTestId?: string;
  required?: boolean;
  fullRow?: boolean;
  gridSize?: { xs: number; sm: number };
  defaultValue?: unknown;
  placeholder?: string;
  helperText?: string;
  rows?: number;
  data?: readonly unknown[] | readonly AddEditProductOption[];
  options?: readonly AddEditProductOption[];
  minDate?: Date;
  maxDate?: Date;
  minDateTime?: Date;
  maxDateTime?: Date;
  minimum?: number;
  maximum?: number;
  integer?: boolean;
  currencyFieldName?: string;
  percentToggleFieldName?: string;
  preserveEmptyNumber?: boolean;
  maxSizeMB?: number;
  accept?: string;
  displayPathName?: string;
  initialSelectedLabel?: string;
  initialParentId?: number | null;
  onChange?: (value: unknown, name: string) => void;
  onImageChange?: (value: string) => void;
  render?: (context: ProductFormFieldContext) => ReactNode;
  component?: ReactNode;
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  columns?: readonly PickupLocationGridColumn[];
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  toolbar?: {
    disableFilter?: boolean;
    disableDensity?: boolean;
    disableExport?: boolean;
    disableColumns?: boolean;
    disableViews?: boolean;
    hideToolbar?: boolean;
  };
  actionButtons?: {
    showView?: boolean;
    showEdit?: boolean;
    showDelete?: boolean;
    showDeactivate?: boolean;
    showRestore?: boolean;
    showShare?: boolean;
  };
  fetchOptions?: (parentId: number | null) => Promise<unknown[]>;
  getOptionId?: (option: unknown) => number;
  getOptionName?: (option: unknown) => string;
  getOptionPath?: (option: unknown) => string;
  isOptionLeaf?: (option: unknown) => boolean;
  getOptionById?: (id: number, data: readonly unknown[]) => unknown;
}

export interface ProductFormFieldContext {
  name: string;
  value: unknown;
  data?: unknown;
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  columns?: readonly PickupLocationGridColumn[];
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  toolbar?: {
    disableFilter?: boolean;
    disableDensity?: boolean;
    disableExport?: boolean;
    disableColumns?: boolean;
    disableViews?: boolean;
    hideToolbar?: boolean;
  };
  actionButtons?: {
    showView?: boolean;
    showEdit?: boolean;
    showDelete?: boolean;
    showDeactivate?: boolean;
    showRestore?: boolean;
    showShare?: boolean;
  };
  disabled: boolean;
  error?: string;
  onChange: (value: unknown) => void;
  setValue: (name: string, value: unknown) => void;
}

export interface AddEditProductDataGridQuery {
  page: number;
  pageSize: number;
  filterModel?: {
    items: Array<{ field: string; operator: string; value?: unknown }>;
    logicOperator?: "and" | "or";
  };
  sortModel?: Array<{ field: string; sort?: "asc" | "desc" | null }>;
}

export interface AddEditProductDataGridResult {
  rows: readonly Record<string, unknown>[];
  rowCount: number;
}

export type PickupLocationGridColumn =
  | "locationName"
  | "externalIds"
  | "inventory"
  | "createdAt"
  | "productStock"
  | "lastRestockedAt"
  | "actions";

export type ProductGridColumn =
  | "productDetails"
  | "taxCategory"
  | "tags"
  | "orderWarrantyReturns"
  | "createdByUserInfo"
  | "actions";

export type PackageGridColumn =
  | "packageDetails"
  | "packageMetrics"
  | "pickupLocations"
  | "createdByUserInfo"
  | "actions";

export interface PickupLocationInventoryEndpointConfig<TColumn extends string = string> {
  fetchData?: (params: AddEditProductDataGridQuery) => Promise<AddEditProductDataGridResult>;
  columns?: readonly TColumn[];
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  toolbar?: PickupLocationGridProps["toolbar"];
  actionButtons?: PickupLocationGridProps["actionButtons"];
}

export interface PickupLocationInventoryEndpoints {
  products?: PickupLocationInventoryEndpointConfig<ProductGridColumn>;
  packages?: PickupLocationInventoryEndpointConfig<PackageGridColumn>;
}

export interface PickupLocationStockEntry {
  quantity?: number;
  lastRestockDate?: string | null;
}

export interface PickupLocationGridProps {
  columnsConfig?: {
    visibleColumns?: readonly PickupLocationGridColumn[];
    additionalColumns?: Record<string, unknown>[];
  };
  display?: {
    locationDetailsLabels?: Record<string, unknown>;
    externalIdentifierOptions?: Record<string, unknown>;
  };
  inventory?: {
    dialog?: Record<string, unknown>;
    endpoints?: PickupLocationInventoryEndpoints;
  };
  stock?: {
    showQuantityColumn?: boolean;
    showRestockDateColumn?: boolean;
    quantityField?: string;
    quantityHeaderName?: string;
    restockDateField?: string;
    restockDateHeaderName?: string;
    stockMap?: Record<string, PickupLocationStockEntry>;
    onStockChange?: (nextStock: Record<string, PickupLocationStockEntry>) => void;
    readOnly?: boolean;
  };
  toolbar?: {
    disableFilter?: boolean;
    disableDensity?: boolean;
    disableExport?: boolean;
    disableColumns?: boolean;
    disableViews?: boolean;
    hideToolbar?: boolean;
  };
  actionButtons?: {
    showView?: boolean;
    showEdit?: boolean;
    showDelete?: boolean;
    showDeactivate?: boolean;
    showRestore?: boolean;
    showShare?: boolean;
  };
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  dataTestId?: string;
  labels?: Record<string, unknown>;
  imageGalleryLabels?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface AddEditProductVariantImages {
  main: string;
  top: string;
  bottom: string;
  front: string;
  back: string;
  right: string;
  left: string;
  details: string;
  defect?: string;
  additional1?: string;
  additional2?: string;
  additional3?: string;
  [slot: string]: string | undefined;
}

export interface AddEditProductVariantValues {
  sizeLabel: string;
  colorLabel: string;
  color: string;
  sku: string;
  condition: "New" | "Like New" | "Used" | "Refurbished" | string;
  countryOfManufacture: string;
  currency: string;
  price: number | "";
  discount: number;
  isDiscountPercent: boolean;
  availableQuantity: number | "";
  material: string;
  weightKgs: number | "";
  length: number | "";
  breadth: number | "";
  height: number | "";
  descriptionHtml: string;
  images: AddEditProductVariantImages;
  pickupLocationQuantities: Record<string, PickupLocationStockEntry>;
  [key: string]: unknown;
}

export interface AddEditProductValues {
  title?: string;
  brand?: string;
  taxCategory?: string;
  categoryId?: number;
  categoryFullPath?: string;
  descriptionHtml?: string;
  minOrderQuantity?: number;
  maxOrderQuantity?: number;
  returnWindowDays?: number;
  requiresShipping?: boolean;
  isFragile?: boolean;
  isHazardous?: boolean;
  isAlcohol?: boolean;
  warrantyInformation?: string;
  returnPolicy?: string;
  variants?: AddEditProductVariantValues[];
  notes?: string;
  [key: string]: unknown;
}`,
  },
};
