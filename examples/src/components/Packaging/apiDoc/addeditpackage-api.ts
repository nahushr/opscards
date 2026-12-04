import type { ComponentDoc } from "../../../types";

export const addEditPackageApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "add-edit-package",
  name: "AddEditPackage",
  description: "Schema-driven package editor. The caller supplies the full card/section/field schema, test IDs, package values, and pickup-location inventory-grid configuration.",
  tags: ["Packaging", "PolyForm", "Create", "Edit", "Inventory"],
  props: [
    { name: "cards", type: "readonly AddEditProductCardConfig[]", required: false, description: "Caller-owned cards containing IDs, titles, icons, sections, fields, field-level label/input/image IDs, and DataGrid endpoints." },
    { name: "mode", type: '"add" | "edit"', required: false, default: '"add"', description: "Controls create/edit submit wording and success messages." },
    { name: "initialValues", type: "Partial<AddEditPackageValues>", required: false, description: "Initial field values. Pickup quantities are keyed by numeric location ID and normalized to quantity/date entries." },
    { name: "onFieldChange", type: "(name: string, value: unknown) => void", required: false, description: "Receives a dot-path and the changed field value." },
    { name: "onSubmit", type: "(values: AddEditPackageValues) => void | Promise<void>", required: false, description: "Receives the complete validated package payload." },
    { name: "onCancel / cancelLabel", type: "(() => void) / string", required: false, description: "Optional cancel action and visible button copy." },
    { name: "disabled / submitLabel / testData", type: "boolean / string / Partial<AddEditPackageValues>", required: false, description: "Disables the editor, replaces submit copy, or supplies the fill-test-data payload." },
    { name: "pickupLocations", type: "readonly PackagePickupLocationOption[]", required: false, description: "Legacy-mode location rows with location ID, name, optional address, and additional source fields." },
    { name: "pickupLocationGridLabels / pickupLocationGridImageGalleryLabels", type: "SuperDataGridLabels / ProductImageGalleryLabels", required: false, description: "Full nested copy for the legacy embedded location grid and its image gallery." },
    { name: "pickupLocationGridOptions", type: "PickupLocationGridOptions", required: false, description: "Legacy embedded grid labels, external IDs, inventory dialog, endpoint actions, toolbar/action buttons, and disable flags." },
    { name: "pickupLocationGridProps", type: "Partial<PickupLocationGridProps>", required: false, description: "Nested shared grid props; can pass its data ID, location-card copy, external identifiers, inventory endpoints, stock columns, and restock settings." },
    { name: "dataPreview", type: "unknown", required: false, description: "Optional consumer preview value forwarded to the shared product schema form." },
    { name: "className / style / disabledBgCard / testId", type: "string / CSSProperties / boolean / string", required: false, description: "Root layout, frame, and test ID prefix. Form field configs set independent IDs for each card, field, label, input, image, and nested grid." },
  ],
  dataSchema: {
    name: "AddEditPackageProps, form schema, and API payload",
    description: "The data tab contains the full component props object, not only the submit payload. Cards and fields include their labels, PolyForm type, defaults, options, IDs, nested server-grid query function, inventory endpoints, and submit/change handlers. The submitted value object is expanded below to primitive leaves.",
    typescriptInterface: `export interface AddEditPackageProps {
  cards?: readonly AddEditProductCardConfig[];
  mode?: "add" | "edit";
  initialValues?: Partial<AddEditPackageValues> & {
    attachment1Url?: string; attachment2Url?: string; attachment3Url?: string;
    attachment4Url?: string; attachment5Url?: string;
  };
  onFieldChange?: (name: string, value: unknown) => void;
  dataPreview?: unknown;
  pickupLocations?: readonly PackagePickupLocationOption[];
  pickupLocationGridLabels?: SuperDataGridLabels;
  pickupLocationGridImageGalleryLabels?: ProductImageGalleryLabels;
  pickupLocationGridOptions?: PickupLocationGridOptions;
  onSubmit?: (values: AddEditPackageValues) => void | Promise<void>;
  onCancel?: () => void;
  disabled?: boolean;
  submitLabel?: string; cancelLabel?: string;
  testData?: Partial<AddEditPackageValues>;
  pickupLocationGridProps?: Partial<PickupLocationGridProps>;
  className?: string;
  style?: { [cssProperty: string]: string | number | boolean | undefined };
  disabledBgCard?: boolean;
  testId?: string;
}
export interface AddEditPackageValues {
  packageId?: number | string;
  packageName: string;
  packageType: "STANDARD" | "FRAGILE" | "OVERSIZED" | "ENVELOPE" | "BOX" | "TUBE" | "CUSTOM";
  length: number; breadth: number; height: number; maxWeight: number;
  standardCapacity: number; packingWeightLimit: number;
  currency: "USD" | "INR"; pricePerUnit: number; notes: string;
  attachment1: string; attachment2: string; attachment3: string;
  attachment4: string; attachment5: string;
  pickupLocationQuantities: Record<number, PackagePickupLocationQuantity>;
}
export interface PackagePickupLocationQuantity { quantity: number; lastRestockDate?: string; }
export interface PackagePickupLocationOption {
  pickupLocationId: number; name: string; address?: string | PackageLocationAddress;
  [additionalField: string]: unknown;
}
export interface PackageLocationAddress {
  addressId?: number | string; nickname?: string; addressNickName?: string;
  streetAddress?: string; streetAddress2?: string; streetAddress3?: string;
  city?: string; state?: string; postalCode?: string; country?: string;
  countryCode?: string; nameOnAddress?: string; emailOnAddress?: string; phoneOnAddress?: string;
}
export interface AddEditProductCardConfig {
  id: string; title: ReactNode; subtitle?: ReactNode; dataTestId?: string;
  icon?: ReactNode | "inventory" | "sell" | "notes" | "location" | "package" | "warehouse" | "order" | "delivery" | "items" | "financials";
  sections: readonly AddEditProductSectionConfig[];
  repeatable?: { path: string; itemTitle?: string; addLabel?: string; minItems?: number; testItemCount?: readonly [number, number] };
  data?: readonly GridRow[];
}
export interface AddEditProductSectionConfig { id?: string; title?: string; fields: readonly AddEditProductFieldConfig[]; }
export interface AddEditProductFieldConfig {
  name: string; label: string; type: PolyFormFieldType;
  dataTestId?: string; labelTestId?: string; inputTestId?: string; imageTestId?: string;
  required?: boolean; fullRow?: boolean; gridSize?: { xs: number; sm: number };
  defaultValue?: unknown; data?: readonly unknown[]; options?: readonly FormOption[];
  helperText?: string; placeholder?: string; rows?: number; accept?: string; maxSizeMB?: number;
  disabled?: boolean; multiple?: boolean; minimum?: number; maximum?: number; integer?: boolean;
  preserveEmptyNumber?: boolean; currencyFieldName?: string; percentToggleFieldName?: string;
  allowedCountries?: readonly string[];
  onChange?: (value: unknown, name: string) => void;
  render?: (context: ProductFormFieldContext) => ReactNode;
  component?: ReactNode;
  fetchData?: (request: DataGridQuery) => Promise<DataGridResult>;
  columns?: readonly string[];
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean;
  disableColumns?: boolean; disableViews?: boolean;
  toolbar?: SuperDataGridToolbarConfig; actionButtons?: SuperDataGridActionButtonsConfig;
}
export interface FormOption { value: string | number; label: string; color?: string; disabled?: boolean; }
export type PolyFormFieldType = "text" | "email" | "url" | "phone" | "password" | "number" | "date" | "date-range" | "datetime" | "time" | "select" | "autocomplete" | "lazy-autocomplete" | "textarea" | "richtext" | "image" | "multiple-image" | "multiple-file" | "code" | "checkbox" | "multi-checkbox" | "radio" | "radio-group" | "multi-select" | "lead-labels" | "address" | "switch" | "currency" | "slider" | "range-slider" | "rating" | "emoji-text" | "color" | "key-value" | "key-value-select" | "custom" | "category" | "datagrid" | "opscard";
export interface DataGridQuery {
  page: number; pageSize: number; filterModel?: SuperDataGridFilterModel; sortModel?: readonly { field: string; sort?: "asc" | "desc" | null }[];
}
export interface DataGridResult { rows: readonly GridRow[]; rowCount: number; }
export interface GridRow { id?: string | number; [field: string]: JsonValue | undefined; }
export interface PickupLocationInventoryEndpoints {
  products?: PickupLocationInventoryEndpointConfig<ProductGridColumn>;
  packages?: PickupLocationInventoryEndpointConfig<PackageGridColumn>;
}
export interface PickupLocationInventoryEndpointConfig<TColumn extends string> {
  fetchData?: (request: DataGridQuery & { viewId?: string | null; includeDeleted?: boolean; pickupLocationId?: number | string; location?: GridRow }) => Promise<DataGridResult>;
  columns?: readonly TColumn[]; dataTestId?: string;
  disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; hideIncludeDeleted?: boolean;
  toolbar?: SuperDataGridToolbarConfig; actionButtons?: SuperDataGridActionButtonsConfig;
}
export interface PickupLocationGridProps { dataTestId?: string; labels?: SuperDataGridLabels; imageGalleryLabels?: ProductImageGalleryLabels; locationDetailsLabels?: FulfillmentCenterDetailsCardLabels; externalIdentifierOptions?: GridExternalIdentifiersCellOptions; inventoryDialog?: PickupLocationInventoryDialogOptions; inventoryEndpoints?: PickupLocationInventoryEndpoints; stockQuantityField?: string; stockQuantityHeaderName?: string; showStockQuantityColumn?: boolean; restockDateField?: string; restockDateHeaderName?: string; showRestockDateColumn?: boolean; stockMap?: Record<string, { quantity?: number; lastRestockDate?: string }>; onStockChange?: (stock: Record<string, { quantity?: number; lastRestockDate?: string }>) => void; stockReadOnly?: boolean; }
export interface SuperDataGridFilterModel { items: readonly { id?: string | number; field: string; operator: string; value?: string | number | boolean | null }[]; logicOperator?: "and" | "or"; filterQuery?: FilterGroup; }
export interface FilterGroup { id?: string; combinator: "and" | "or"; rules: readonly (FilterRule | FilterGroup)[]; }
export interface FilterRule { id?: string; field: string; operator: string; value?: string | number | boolean | null; }
export interface SuperDataGridToolbarConfig { disableFilter?: boolean; disableDensity?: boolean; disableExport?: boolean; disableColumns?: boolean; disableViews?: boolean; showAllView?: boolean; hideToolbar?: boolean; features?: readonly string[]; actions?: ReactNode; actionsPlacement?: "trailing" | "above"; onActionClick?: (feature: string) => void; }
export interface SuperDataGridActionButtonsConfig { showView?: boolean; showEdit?: boolean; showDelete?: boolean; showDeactivate?: boolean; showRestore?: boolean; showShare?: boolean; }
export interface GridExternalIdentifiersCellOptions { triggerLabel?: string; title?: string; subtitle?: string; emptyText?: string; listLabels?: GridIdentifierListLabels; }
export interface GridIdentifierListLabels { titleTemplate: string; defaultSubtitle: string; emptyText: string; totalTemplate: string; identifiersAriaTemplate: string; triggerAriaTemplate: string; }
export interface FulfillmentCenterDetailsCardLabels { rootAriaLabelTemplate: string; locationFallbackTemplate: string; fallbackInitials: string; fallbackContactName: string; fallbackRole: string; fallbackTag: string; distanceTemplate: string; approximateDistanceTemplate: string; distanceUnit: string; defaultPhoneCountry: string; emailTitleTemplate: string; phoneTitleTemplate: string; countryFallbackLabel: string; }
export interface PickupLocationInventoryDialogOptions { labels: { titleTemplate: string; tabsAriaLabel: string; productsTab: string; packagesTab: string; closeButtonLabel: string }; productGrid: InventoryGridOptions; packageGrid: InventoryGridOptions; maxWidth?: "xs" | "sm" | "md" | "lg" | "xl"; dataTestId?: string; }
export interface InventoryGridOptions { rows?: readonly GridRow[]; dataTestId?: string; labels?: SuperDataGridLabels; imageGalleryLabels?: ProductImageGalleryLabels; columnOptions?: Readonly<Record<string, JsonValue>>; variantDetails?: ProductGridVariantOptions; endpoints?: SuperDataGridEndpoints; }
export interface SuperDataGridEndpoints { fetchData?: (request: DataGridQuery & { viewId?: string | null; includeDeleted?: boolean }) => Promise<DataGridResult>; getViews?: () => Promise<readonly SavedView[]>; addEditView?: (payload: SaveViewPayload) => Promise<SavedView>; deleteView?: (viewId: string) => Promise<void>; }
export interface SaveViewPayload { viewId?: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface SavedView { id: string; name: string; notes?: string; filterModel: SuperDataGridFilterModel; }
export interface ProductGridVariantOptions { expandLabelTemplate: string; collapseLabelTemplate: string; productItemLabels: Readonly<Record<string, string>>; locationLabels: ProductStockLocationListLabels; testId?: string; }
export type ProductGridColumn = "productDetails" | "taxCategory" | "tags" | "orderWarrantyReturns" | "createdByUserInfo" | "actions";
export type PackageGridColumn = "packageDetails" | "packageMetrics" | "pickupLocations" | "createdByUserInfo" | "actions";
export interface ProductStockLocationListLabels { title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string; packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string; unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string; summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string; productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string; }
export interface ProductImageGalleryLabels { [labelOrImageType: string]: string | Readonly<Record<string, string>>; }
export interface ReactElement { type: string | Function; props: Readonly<Record<string, unknown>>; key?: string | null; }
export type ReactNode = string | number | boolean | null | undefined | ReactElement | readonly ReactNode[];
export type JsonValue = string | number | boolean | null | { readonly [key: string]: JsonValue } | readonly JsonValue[];`,
    fields: [
      { name: "cards[]", type: "AddEditProductCardConfig[]", required: false, description: "Card root: string ID, React title/subtitle, optional test ID and icon, section array, optional repeatable-field config, and optional grid rows." },
      { name: "cards[].sections[]", type: "AddEditProductSectionConfig[]", required: true, description: "Each section has optional string ID/title and an array of field definitions." },
      { name: "cards[].sections[].fields[]", type: "AddEditProductFieldConfig[]", required: true, description: "Each field includes name, label, field type, default value, option rows, validation/layout settings, field/label/input/image test IDs, and optional callbacks or grid renderer." },
      { name: "cards[].sections[].fields[].data / options", type: "readonly unknown[] / FormOption[]", required: false, description: "Option values are string or number; labels and optional colors are strings and disabled is boolean. Non-option field data follows the configured field type." },
      { name: "cards[].sections[].fields[].inventoryEndpoints", type: "PickupLocationInventoryEndpoints", required: false, description: "Optional products and packages endpoint objects. Each may contain a fetch callback, typed grid columns, a data test ID, toolbar flags, and action-button flags." },
      { name: "pickupLocationGridProps", type: "Partial<PickupLocationGridProps>", required: false, description: "Nested data ID, grid and gallery labels, location card labels, external ID labels, inventory dialog and endpoints, stock field/header names, visibility booleans, stock map, and stock-change callback." },
      { name: "testData / initialValues", type: "Partial<AddEditPackageValues>", required: false, description: "Object with package values and `pickupLocationQuantities`, a record keyed by numeric location ID whose value contains numeric quantity and optional date string." },
      { name: "onSubmit", type: "(values: AddEditPackageValues) => void | Promise<void>", required: false, description: "The submitted payload has string/number package ID, package name/type, numeric measurements and cost, USD/INR currency, five image URL strings, notes, and location-keyed stock/date values." },
      { name: "testId / cards[].dataTestId / fields[].dataTestId / labelTestId / inputTestId / imageTestId", type: "string", required: false, description: "Root, card, field wrapper, field label, actual input, and attachment image selectors are independently supplied. Embedded pickup/inventory grids also receive `dataTestId` strings." },
    ],
  },
};
