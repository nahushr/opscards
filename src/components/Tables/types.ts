import type { ComponentType, ReactNode } from "react";
import type {
  GridColSpanFn,
  GridColumnGroupingModel,
  GridColumnVisibilityModel,
  GridDensity,
  GridRowId,
  GridRowHeightParams,
  GridRenderCellParams,
  GridRowSelectionModel,
  GridSlotsComponent,
  GridSortModel,
  GridValidRowModel,
  GridFeatureMode,
  GridFilterModel,
  GridPaginationModel,
} from "@mui/x-data-grid";
import type { GridPackageDetailsCellLabels } from "../Grid/GridPackageDetailsCell";
import type { ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import type { GridChipAddressLabels } from "../Grid/GridChip";
import type { GridShippingAddressCellLabels } from "../Grid/GridShippingAddressCell";
import type { LocationDetailsLabels } from "../FulfillmentCenters/LocationDetails";
import type { ProductStockLocationListLabels } from "../FulfillmentCenters/ProductStockLocationList";
import type { PickupLocationInventoryDialogOptions } from "../FulfillmentCenters/PickupLocationInventoryGrid";

/** A row passed to SuperDataGrid. */
export type SuperDataGridRow = object;

/**
 * Narrow imperative row access for integrations that need to add transient
 * presentation rows without rebuilding the host page's controlled data prop.
 */
export interface SuperDataGridRowsApi<Row extends SuperDataGridRow = GridValidRowModel> {
  getRows: () => Row[];
  setRows: (rows: readonly Row[]) => void;
  /** Update MUI's internal selection without making the host control every selection change. */
  setRowSelectionModel: (model: GridRowSelectionModel) => void;
}

export type SuperDataGridFilterCombinator = "and" | "or";

/** Data semantics used by filter controls and server filter expressions. */
export type SuperDataGridFilterDataType =
  | "string"
  | "number"
  | "boolean"
  | "list"
  | "date"
  | "dateTime"
  | "time";

export interface SuperDataGridFilterRule {
  id?: string;
  field: string;
  operator: string;
  value?: unknown;
}

export interface SuperDataGridFilterGroup {
  id?: string;
  combinator: SuperDataGridFilterCombinator;
  rules: Array<SuperDataGridFilterRule | SuperDataGridFilterGroup>;
}

/** Legacy flat-filter contract retained by the MUI compatibility adapter. */
export interface SuperDataGridLegacyFilterCondition {
  id: string;
  column: string;
  operator: string;
  value: unknown;
}

export interface SuperDataGridLegacyFilterGroup {
  logicOperator: "AND" | "OR";
  filters: SuperDataGridLegacyFilterCondition[];
  filterQuery?: SuperDataGridFilterGroup;
}

/** MUI's flat filter items plus the package-owned nested filter expression. */
export type SuperDataGridFilterModel = GridFilterModel & {
  filterQuery?: SuperDataGridFilterGroup;
};

/** Built-in renderers modeled after SimpliShelf's shared data-grid cells. */
export type SuperDataGridColumnType =
  | "user"
  | "peopleDetails"
  | "locationDetails"
  | "peopleAuditPair"
  | "activity"
  | "address"
  | "audit"
  | "actions"
  | "badge"
  | "currency"
  | "date"
  | "dateTime"
  | "email"
  | "phone"
  | "longText"
  | "badgeList"
  | "pickupStock"
  | "metricList"
  | "countChip"
  | "inventoryCounts"
  | "audience"
  | "titleDescription"
  | "promotionDetails"
  | "promotionPricingRedemption"
  | "promotionLifecycle"
  | "productDetails"
  | "packageDetails"
  | "packageOverview"
  | "packageMetrics"
  | "packageLocations"
  | "packagePrice"
  | "packageWeight"
  | "packageImageGallery"
  | "purchaseOrderDetails"
  | "purchaseOrderResources"
  | "editableNumber"
  | "companyDetails"
  | "imageDetails"
  | "json"
  | "image"
  | "priceBreakdown";

/** Named badge colors that can be mapped to app-specific statuses. */
export const SUPER_DATA_GRID_BADGE_COLORS = {
  PRIMARY: "primary",
  INFO: "info",
  SUCCESS: "success",
  WARNING: "warning",
  ERROR: "error",
  PURPLE: "purple",
  NEUTRAL: "neutral",
  TEAL: "teal",
  CYAN: "cyan",
  INDIGO: "indigo",
  ORANGE: "orange",
  SLATE: "slate",
} as const;

export type SuperDataGridColor =
  (typeof SUPER_DATA_GRID_BADGE_COLORS)[keyof typeof SUPER_DATA_GRID_BADGE_COLORS];

export interface SuperDataGridBadgeOptions {
  /** Display labels keyed by the raw status value. */
  labels?: Readonly<Record<string, string>>;
  /** Named CSS color tokens keyed by the raw status value. */
  colors?: Readonly<Record<string, SuperDataGridColor>>;
  /** Independent text color tokens keyed by the raw status value. */
  fontColors?: Readonly<Record<string, SuperDataGridColor>>;
  /** Optional React icons keyed by the raw status value. */
  icons?: Readonly<Record<string, ReactNode>>;
  fallbackIcon?: ReactNode;
  fallbackLabel?: string;
  fallbackColor?: SuperDataGridColor;
  fallbackFontColor?: SuperDataGridColor;
}

export interface SuperDataGridCurrencyOptions {
  /** Fixed currency code. If absent, the value is formatted as a number without assuming a currency. */
  currency?: string;
  /** Row property to read when the currency varies by row. */
  currencyField?: string;
  locale?: string;
  /** Treat the numeric amount as an integer in minor units, such as cents. */
  amountInMinorUnits?: boolean;
  /** Number of decimal places in the minor unit; defaults to 2 when enabled. */
  minorUnits?: number;
  showIcon?: boolean;
}

export interface SuperDataGridDateOptions {
  locale?: string;
  timeZone?: string;
  /** Show the built-in calendar icon before the formatted date. Defaults to true. */
  showIcon?: boolean;
  /** Overrides the built-in date or date-time defaults. */
  formatOptions?: Intl.DateTimeFormatOptions;
}

export interface SuperDataGridEmailOptions {
  showIcon?: boolean;
}

export interface SuperDataGridPhoneOptions {
  showIcon?: boolean;
  showFlag?: boolean;
  /** Country used to interpret national-format values. */
  countryCode?: string;
  format?: "international" | "national" | "original";
}

export interface SuperDataGridLongTextOptions {
  /** Maximum characters shown in the cell preview; the full text stays in a tooltip. */
  maxPreviewLength?: number;
}

export interface SuperDataGridBadgeListOptions {
  /** Object property used as the chip label. Defaults to name, label, value, or id. */
  labelField?: string;
  /** Object property displayed as the chip tooltip. Defaults to description. */
  titleField?: string;
  /** Maximum number of chips shown before a compact remainder counter is added. */
  maxItems?: number;
  /** Named fallback chip color. */
  color?: SuperDataGridColor;
  /** Called when an interactive badge is selected. */
  onItemClick?: (item: unknown, row: Readonly<Record<string, unknown>>) => void;
}

export interface SuperDataGridPickupStockLocation {
  id?: string | number;
  name: string;
  quantity: number;
  address?: string;
  /** Optional source record passed through to a host-provided location-card renderer. */
  metadata?: unknown;
}

/** Pickup-location stock summary rendered as one chip with a location mapping dialog. */
export interface SuperDataGridPickupStockValue {
  totalUnits: number;
  locations: readonly SuperDataGridPickupStockLocation[];
}

export interface SuperDataGridPickupStockOptions {
  /** Optional override for labels.title. */
  title?: string;
  /** Required user-facing copy used by the stock chip and its location dialog. */
  labels: SuperDataGridPickupStockLabels;
  /** Optional card renderer for integrations with a shared inventory-location card. */
  renderLocation?: (
    location: Readonly<SuperDataGridPickupStockLocation>,
    index: number,
  ) => ReactNode;
}

export interface SuperDataGridPickupStockLabels {
  title: string;
  locationSingular: string;
  locationPlural: string;
  unitSingular: string;
  unitPlural: string;
  locationCountTemplate: string;
  stockAriaLabelTemplate: string;
  stockTitleTemplate: string;
  totalUnitsTemplate: string;
  locationNameTemplate: string;
  noAddressLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  totalStockLabel: string;
  closeDialogLabel: string;
}

export interface SuperDataGridCountChipOptions {
  /** Singular label, such as "Product" or "Package". */
  label?: string;
  /** Optional caller-owned text shown instead of the numeric zero. */
  zeroLabel?: string;
  /** Named chip tone. */
  color?: SuperDataGridColor;
  /** Optional leading icon, such as a users or groups glyph. */
  icon?: ReactNode;
  /** Optional accessible name for the chip. */
  ariaLabel?: string;
  /** Called when the count chip is selected. */
  onClick?: (value: unknown, row: Readonly<Record<string, unknown>>) => void;
}

/** Product and package count chips rendered together for a pickup location. */
export interface SuperDataGridInventoryCountsValue {
  products: number;
  packages: number;
}

export interface SuperDataGridInventoryCountsOptions {
  /** Called when the combined inventory chip is selected. */
  onClick?: (
    value: SuperDataGridInventoryCountsValue,
    row: Readonly<Record<string, unknown>>,
  ) => void;
  /** Optional accessible name for the combined chip. */
  ariaLabel?: string;
}

/** One compact audience chip representing targeted users and groups together. */
export interface SuperDataGridAudienceValue {
  users: number;
  groups: number;
}

export interface SuperDataGridAudienceOptions {
  /** Called when the combined audience chip is selected. */
  onClick?: (row: Readonly<Record<string, unknown>>) => void;
  /** Row field used to create a stable per-row test id. Defaults to `id`. */
  rowIdField?: string;
}

export interface SuperDataGridTitleDescriptionOptions {
  /** Row field shown under the primary cell value. */
  descriptionField?: string;
  /** Interpret the description field as rich HTML and display its text content. */
  descriptionFormat?: "text" | "html";
  /** Show a rendered HTML preview action using this row field. */
  previewHtmlField?: string;
  /** Optional override for the HTML preview action; otherwise the grid-level label is used. */
  previewButtonLabel?: string;
  /** Supporting text shown under the preview dialog title. */
  previewDialogSubtitle?: string;
}

export interface SuperDataGridActivityOptions {
  /** Row field shown as the primary activity label. Defaults to `action`. */
  actionField?: string;
  /** Row field shown as the activity description. Defaults to `description`. */
  descriptionField?: string;
  /** Row field shown as the compact log-level badge. Defaults to `logLevel`. */
  levelField?: string;
}

export type SuperDataGridMetricFormat =
  | "text"
  | "number"
  | "currency"
  | "percent"
  | "currencyOrPercent"
  | "date"
  | "dateRangeStatus"
  | "color"
  | "country"
  | "boolean";

/** A row-backed value rendered as one item in a compact metric summary cell. */
export interface SuperDataGridMetricField {
  field: string;
  label: string;
  /** Optional leading icon for card-style metric layouts. */
  icon?: ReactNode;
  format?: SuperDataGridMetricFormat;
  tone?: SuperDataGridColor;
  trueTone?: SuperDataGridColor;
  falseTone?: SuperDataGridColor;
  currencyField?: string;
  percentField?: string;
  unit?: string;
  unitPlural?: string;
  trueLabel?: string;
  falseLabel?: string;
  emptyText?: string;
  /** Let a metric occupy the complete row in a multi-column metric list. */
  fullWidth?: boolean;
  /** Date fields used to derive an Active, Scheduled, Expired, or Inactive state. */
  startDateField?: string;
  endDateField?: string;
  inactiveField?: string;
  activeLabel?: string;
  scheduledLabel?: string;
  expiredLabel?: string;
  inactiveLabel?: string;
  activeTone?: SuperDataGridColor;
  scheduledTone?: SuperDataGridColor;
  expiredTone?: SuperDataGridColor;
  inactiveTone?: SuperDataGridColor;
}

/** Options for the package-owned, compact metric summary renderer. */
export interface SuperDataGridMetricListOptions {
  fields: readonly SuperDataGridMetricField[];
  columns?: 1 | 2 | 3 | 4;
  /** Locale used by Intl number/date formatters. Omission uses the host runtime locale. */
  locale?: string;
  /** Optional package-owned visual treatment for dense, semantically grouped values. */
  appearance?:
    | "default"
    | "plain"
    | "featureCards"
    | "specificationSheet"
    | "pricingSummary"
    | "dateTimeline"
    | "messageDelivery";
}

export interface SuperDataGridPeopleDetailsOptions {
  /** Render addresses included in the people value beneath its contact details. */
  showAddress?: boolean;
  /** Property in the people value containing the address object or list. Defaults to `address`. */
  addressField?: string;
  /** Render one compact chip per address instead of the inline address block. */
  addressDisplay?: "inline" | "chips";
  /** Display and accessibility copy for nested address chips and popovers. */
  addressLabels?: GridChipAddressLabels;
  /** Show an avatar next to the name. Defaults to the grid's existing avatar behavior. */
  showAvatar?: boolean;
  /** Show the fallback person icon when no avatar is displayed. Defaults to true. */
  showNameIcon?: boolean;
}

/** A person shown in one side of a two-person assignment and audit cell. */
export interface SuperDataGridAuditPerson {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  loginName?: string | null;
  avatarUrl?: string | null;
  createdAt?: string | Date | null;
}

/** Values rendered by the `peopleAuditPair` cell type. */
export interface SuperDataGridPeopleAuditPairValue {
  assignedTo?: SuperDataGridAuditPerson | null;
  createdBy?: SuperDataGridAuditPerson | null;
}

/** Display options for OpsCards' assigned-person and audit grid cell. */
export interface SuperDataGridPeopleAuditPairOptions {
  assignedTitle?: string;
  createdTitle?: string;
  showEmptyFields?: boolean;
  showAvatar?: boolean;
}

/** Labels for OpsCards' purchase-order summary cell. */
export interface SuperDataGridPurchaseOrderCellOptions {
  heading?: string;
  vendor?: string;
  expectedDelivery?: string;
  unscheduled?: string;
}

/** Address contact visibility options for OpsCards' shipping-address cell. */
export interface SuperDataGridShippingAddressOptions {
  showContactInfo?: boolean;
  showEmptyContactFields?: boolean;
  emptyText?: string;
  labels?: GridShippingAddressCellLabels;
}

export type SuperDataGridPurchaseOrderResourceKind =
  | "products"
  | "shipments"
  | "financials"
  | "payments"
  | "attachments";

/** Customize the reusable resource chips without replacing the cell renderer. */
export interface SuperDataGridPurchaseOrderResourcesOptions {
  chipsPerRow?: number;
  items?: Partial<Record<SuperDataGridPurchaseOrderResourceKind, {
    label?: string;
    title?: string;
    color?: string;
    icon?: ReactNode;
    variant?: "soft" | "outlined" | "solid";
    showCount?: boolean;
  }>>;
}

export interface SuperDataGridCompanyDetailsOptions {
  /** Optional override for labels.cells.companyEmployeeLabel. */
  employeeLabel?: string;
  /** Optional override for labels.cells.companyRevenueLabel. */
  revenueLabel?: string;
  /** Optional currency override. Otherwise labels.cells.defaultCurrencyCode is used. */
  revenueCurrencyCode?: string;
  /** Locale override for compact currency formatting. */
  locale?: string;
  companyColor?: string;
  metricsColor?: string;
  showLogo?: boolean;
}

/** Shared presentation options for package dimensions and type labels. */
export interface SuperDataGridPackageDetailsOptions {
  /** Unit appended to dimensions when supplied. */
  dimensionUnit?: string;
  /** Prefix shown before the dimension values when supplied. */
  dimensionLabel?: string;
  /** Captions for numeric package metrics. Missing captions are omitted. */
  labels?: GridPackageDetailsCellLabels;
  /** Caller-owned fallback content. No fallback is rendered when omitted. */
  fallbackTitle?: string;
  fallbackLabel?: string;
  emptyText?: string;
  /** Package image thumbnail size in pixels. Defaults to `72`. */
  imageSize?: number;
  /** Selectively hide package details shown in the cell. */
  showImage?: boolean;
  showTitle?: boolean;
  showType?: boolean;
  showDimensions?: boolean;
  /** Render package metrics as cards within the details cell. */
  showMetricCards?: boolean;
  /** Built-in type-chip surface. */
  typeVariant?: "soft" | "outlined" | "solid";
  /** Display labels keyed by normalized package type. */
  typeLabels?: Readonly<Record<string, string>>;
  /** Exact display swatches keyed by normalized package type. */
  typeColors?: Readonly<Record<string, string>>;
}

/** Caller-owned labels and scroll sizing for the package-only pickup location list. */
export interface SuperDataGridPackageLocationsOptions {
  labels: ProductStockLocationListLabels;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  maxHeight?: number;
  /** Color override for single-type count chips; dual product/package chips keep their semantic colors. */
  chipColor?: string;
}

export interface SuperDataGridProductDetailsOptions {
  imageSize?: number;
  showImage?: boolean;
  showTitle?: boolean;
  showCategories?: boolean;
  showBrand?: boolean;
  categoryColor?: string;
  brandColor?: string;
}

/** Structured purchase-order summary rendered directly in the grid cell. */
export interface SuperDataGridPurchaseOrderDetailsValue {
  purchaseOrderNumber?: string | number;
  vendor?: string;
  status?: string;
  priority?: string;
  expectedDelivery?: string;
}

export type SuperDataGridPurchaseOrderResourceTab =
  | "products"
  | "shipments"
  | "financials"
  | "payments"
  | "attachments";

/** Actions and counts shown by the reusable purchase-order resources cell. */
export interface SuperDataGridPurchaseOrderResourcesValue {
  productCount: number;
  shipmentCount: number;
  shipmentLabel?: string;
  hasFinancials: boolean;
  paymentCount: number;
  attachmentCount?: number;
  attachmentsAvailable?: boolean;
  onDownloadAttachments?: () => void | Promise<void>;
  isDeleted?: boolean;
  onOpen?: (tab: SuperDataGridPurchaseOrderResourceTab) => void;
}

export interface SuperDataGridEditableNumberOptions {
  min?: number;
  placeholder?: string;
  showWhenEmpty?: boolean;
  /** Render the resolved numeric value as read-only text instead of an input. */
  readOnly?: boolean;
  onChange?: (value: number, row: Readonly<Record<string, unknown>>) => void;
}

export interface SuperDataGridJsonOptions {
  /** Maximum characters shown before the user opens the formatted JSON dialog. */
  maxPreviewLength?: number;
  /** Display text used when the grid does not provide a field name. */
  fieldFallback?: string;
}

export interface SuperDataGridImageOptions {
  /** Package-owned layout treatment for variant summaries. */
  appearance?: "default" | "variant";
  /** Singular entity name used in image preview labels. Otherwise uses the caller's productFallbackLabel. */
  entityLabel?: string;
  thumbnailAlt?: string;
  /** Row property to use as the product title in the cell and image gallery. */
  titleField?: string;
  /** Optional property on an object cell value to use as its alt text. */
  altField?: string;
  /** Optional property on an object cell value to use as a caption. */
  labelField?: string;
  /** Captions for conventional product-image fields when the row has no label data. */
  imageFieldLabels?: Readonly<Record<string, string>>;
  /** Letter shown in the square fallback tile when the image list is empty. */
  fallbackLetter?: string;
  /** Render only the interactive thumbnail when composing it with another cell. */
  thumbnailOnly?: boolean;
  /** Thumbnail dimensions used by package-owned composite cells. */
  thumbnailSize?: "default" | "large";
}

export interface SuperDataGridProductImage {
  url: string;
  label?: string;
  alt?: string;
}

/** Content rendered by the reusable image-and-details cell. */
export interface SuperDataGridImageDetailsValue {
  title?: string;
  /** Product title used by the gallery when a composite cell shows a variant photo. */
  galleryTitle?: string;
  description?: string;
  images?: readonly SuperDataGridProductImage[];
  /** Optional variant-specific photo sets shown in the image gallery. */
  imageVariants?: readonly SuperDataGridImageVariant[];
  /** Gallery variant selected when this row's image is opened. */
  selectedImageVariantId?: string;
  /** Optional product/variant color used for a package-rendered swatch. */
  accentColor?: string;
  badges?: readonly string[];
  metadata?: readonly string[];
}

export interface SuperDataGridImageVariant {
  id: string;
  label: string;
  images: readonly SuperDataGridProductImage[];
  fallbackLetter?: string;
}

/** Common purchase-order totals accepted by the `priceBreakdown` cell type. */
export interface SuperDataGridPriceBreakdown {
  currency?: string;
  currencyCode?: string;
  grossSubtotal?: number;
  productsSubtotal?: number;
  productSubtotal?: number;
  totalDiscount?: number;
  discount?: number;
  subtotal?: number;
  subtotalBeforeTax?: number;
  packagingFee?: number;
  totalPackagingCost?: number;
  totalPackagingFee?: number;
  shipping?: number;
  shippingFee?: number;
  totalShipping?: number;
  totalShippingCost?: number;
  totalShippingFee?: number;
  serviceFee?: number;
  gstPercentage?: number;
  gstAmount?: number;
  tax?: number;
  taxAmount?: number;
  grandTotal?: number;
  total?: number;
}

export type SuperDataGridPriceBreakdownLine =
  | "productsSubtotal"
  | "discount"
  | "subtotal"
  | "packaging"
  | "shipping"
  | "serviceFee"
  | "tax"
  | "grandTotal";

export interface SuperDataGridPriceBreakdownOptions
  extends SuperDataGridCurrencyOptions {
  title?: string;
  /** Override line-item labels in the purchase-order breakdown dialog. */
  labels?: Readonly<Partial<Record<SuperDataGridPriceBreakdownLine, string>>>;
}

/** Per-column settings for predefined cell renderers. */
export interface SuperDataGridColumnOptions {
  audit?: { showAvatar?: boolean };
  badge?: SuperDataGridBadgeOptions;
  currency?: SuperDataGridCurrencyOptions;
  date?: SuperDataGridDateOptions;
  dateTime?: SuperDataGridDateOptions;
  email?: SuperDataGridEmailOptions;
  phone?: SuperDataGridPhoneOptions;
  longText?: SuperDataGridLongTextOptions;
  badgeList?: SuperDataGridBadgeListOptions;
  pickupStock?: SuperDataGridPickupStockOptions;
  metricList?: SuperDataGridMetricListOptions;
  countChip?: SuperDataGridCountChipOptions;
  inventoryCounts?: SuperDataGridInventoryCountsOptions;
  audience?: SuperDataGridAudienceOptions;
  titleDescription?: SuperDataGridTitleDescriptionOptions;
  activity?: SuperDataGridActivityOptions;
  peopleDetails?: SuperDataGridPeopleDetailsOptions;
  locationDetails?: { labels?: Partial<LocationDetailsLabels>; showFacilityTag?: boolean; showCard?: boolean };
  /** Options for the reusable OpsCards user-details renderer. */
  user?: SuperDataGridPeopleDetailsOptions;
  companyDetails?: SuperDataGridCompanyDetailsOptions;
  address?: SuperDataGridShippingAddressOptions;
  peopleAuditPair?: SuperDataGridPeopleAuditPairOptions;
  purchaseOrderDetails?: SuperDataGridPurchaseOrderCellOptions;
  purchaseOrderResources?: SuperDataGridPurchaseOrderResourcesOptions;
  packageDetails?: SuperDataGridPackageDetailsOptions;
  packageLocations?: SuperDataGridPackageLocationsOptions;
  productDetails?: SuperDataGridProductDetailsOptions;
  editableNumber?: SuperDataGridEditableNumberOptions;
  /** Optional row-aware display value resolver for predefined cell renderers. */
  valueGetter?: (value: unknown, row: Readonly<Record<string, unknown>>) => unknown;
  json?: SuperDataGridJsonOptions;
  image?: SuperDataGridImageOptions;
  imageDetails?: SuperDataGridImageOptions;
  priceBreakdown?: SuperDataGridPriceBreakdownOptions;
}

/** Optional layout metadata when a field needs a custom label or width. */
export interface SuperDataGridColumnConfiguration {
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
  /** Optional consumer class applied to the column's body cells. */
  cellClassName?: string;
  /** Optional consumer class applied to the column header. */
  headerClassName?: string;
  /** Span a cell across adjacent columns for host-provided detail rows. */
  colSpan?: number | GridColSpanFn;
}

/** Minimal row metadata exposed to host callbacks without leaking MUI types. */
export interface SuperDataGridRowClassNameParams<
  Row extends SuperDataGridRow = GridValidRowModel,
> {
  row: Row;
  indexRelativeToCurrentPage: number;
}

/** A filterable row field, including nested values not shown as grid columns. */
export interface SuperDataGridFilterField {
  field: string;
  headerName: string;
  /** Required so the filter builder offers operators appropriate to the value. */
  type: SuperDataGridFilterDataType;
  filterable?: boolean;
  parentField?: string;
  nestedPath?: string;
}

/** Predefined row actions with matching labels, icons, and colors. */
export const SUPER_DATA_GRID_ACTIONS = {
  VIEW: "view",
  EDIT: "edit",
  DEACTIVATE: "deactivate",
  DELETE: "delete",
  SHARE: "share",
} as const;

export type SuperDataGridActionType =
  (typeof SUPER_DATA_GRID_ACTIONS)[keyof typeof SUPER_DATA_GRID_ACTIONS];

export type SuperDataGridExportFormat = "xlsx" | "csv" | "json" | "sql";
export type SuperDataGridExportScope = "currentPage" | "allMatching";

/**
 * All copy used by the reusable grid shell and its built-in controls.
 * Templates use named tokens (for example `{count}`) so callers can localize
 * the complete surface without replacing the grid implementation.
 */
export interface SuperDataGridLabels {
  /** Caller-owned column headings used by the built-in entity grid adapters. */
  /** Grid-specific keys use `<gridName>.<field>` (for example, `users.email`). */
  columns: Readonly<Record<string, string>>;
  toolbar: {
    accessibleName: string;
    views: string;
    viewsTooltip: string;
    clearSelection: string;
    clearSelectionTemplate: string;
    filter: string;
    filterTooltip: string;
    columns: string;
    columnsTooltipTemplate: string;
    columnsAriaTemplate: string;
    additionalColumns: string;
    density: string;
    densityTooltip: string;
    densityOptions: Readonly<Record<GridDensity, string>>;
    export: string;
    exportTooltip: string;
    exporting: string;
    exportingTooltip: string;
    exportFormats: Readonly<Record<SuperDataGridExportFormat, string>>;
    resetToDefault: string;
    bulkDelete: string;
    selectedRowsTooltipTemplate: string;
    enableBulkDeleteHint: string;
    bulkDeleteWorking: string;
    includeDeleted: string;
  };
  pagination: {
    rowsPerPage: string;
    rangeTemplate: string;
    pagesAccessibleName: string;
  };
  filterPanel: {
    title: string;
    subtitle: string;
    closeButtonLabel: string;
    removeAll: string;
    cancel: string;
    apply: string;
    addFilter: string;
  };
  filterBuilder: {
    formAccessibleName: string;
    nestedFieldDescription: string;
    matchConditions: string;
    matchWithinGroup: string;
    combinators: Readonly<Record<SuperDataGridFilterCombinator, string>>;
    groupCombinatorAriaTemplate: string;
    addGroup: string;
    addSubgroup: string;
    removeGroupTemplate: string;
    condition: string;
    removeConditionTemplate: string;
    column: string;
    chooseColumn: string;
    operator: string;
    chooseOperator: string;
    value: string;
    chooseValue: string;
    enterValue: string;
    separateValuesPlaceholder: string;
    noValueRequired: string;
    conditionsAccessibleName: string;
    booleanValues: Readonly<Record<"true" | "false", string>>;
    operators: Readonly<Record<string, string>>;
    dateTimeZone: string;
  };
  addViewDialog: {
    addTitle: string;
    editTitle: string;
    subtitle: string;
    closeButtonLabel: string;
    cancel: string;
    save: string;
    saveChanges: string;
    nameLabel: string;
    namePlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    filterTitle: string;
    addCondition: string;
    emptyConditions: string;
  };
  exportDialog: {
    titleTemplate: string;
    closeButtonLabel: string;
    cancel: string;
    description: string;
    currentView: string;
    currentViewDescription: string;
    allMatching: string;
    allMatchingDescription: string;
    getAllDataHint: string;
  };
  selectionDialog: {
    titleTemplate: string;
    itemLabel: string;
    closeButtonLabel: string;
    cancel: string;
    currentPage: string;
    selectAll: string;
    selecting: string;
    descriptionTemplate: string;
    getAllRowsHint: string;
  };
  savedViews: {
    accessibleName: string;
    workspaceLabel: string;
    title: string;
    addView: string;
    allData: string;
    allRows: string;
    emptyMessage: string;
    editTemplate: string;
    deleteTemplate: string;
    closePanel: string;
    namePlaceholder?: string;
    saveName?: string;
    cancelName?: string;
  };
  noRows: {
    filteredTitle: string;
    filteredDescription: string;
    savedViewTitle: string;
    savedViewDescriptionTemplate: string;
    emptyTitle: string;
    emptyDescription: string;
  };
  hostActions: {
    bulkActions: string;
    selectedTemplate: string;
    selectionHint: string;
  };
  errors: {
    exportCreate: string;
    exportLoad: string;
    bulkDelete: string;
    selectAll: string;
  };
  cells: {
    emptyValue: string;
    defaultCurrencyCode: string;
    metricList: {
      activeStatus: string;
      inactiveStatus: string;
      scheduledStatus: string;
      expiredStatus: string;
      booleanTrue: string;
      booleanFalse: string;
      colorValueAriaTemplate: string;
    };
    promotion: {
      discount: string;
      usageLimit: string;
      useSingular: string;
      usePlural: string;
      starts: string;
      expires: string;
      noExpiry: string;
      status: string;
      activeStatus: string;
      scheduledStatus: string;
      expiredStatus: string;
      inactiveStatus: string;
    };
    activityFallback: string;
    activityLevelAriaTemplate: string;
    columnSortHint: string;
    companyUnavailable: string;
    companyEmployeeLabel: string;
    companyRevenueLabel: string;
    quantityAriaLabel: string;
    packageWeightUnit: string;
    audience: {
      users: string;
      groups: string;
      ariaTemplate: string;
    };
    inventoryCounts: {
      products: string;
      packages: string;
      ariaTemplate: string;
    };
    actions: {
      activate: string;
      view: string;
      edit: string;
      deactivate: string;
      /** Copy for the delete action; defaults to the caller's deactivate label if omitted. */
      delete?: string;
      share: string;
      approve: string;
      reject: string;
      approved: string;
      rejected: string;
    };
    contactHistory: {
      subject: string;
      recipientUnavailable: string;
      smsSent: string;
      emailSent: string;
      emailChannel: string;
      phoneChannel: string;
      yes: string;
      no: string;
      emailContactedAriaTemplate: string;
      phoneContactedAriaTemplate: string;
      viewContactHistory: string;
      closeDialog: string;
      sentMessageDescription: string;
      prospectFallback: string;
      emailHistoryTitle: string;
      phoneHistoryTitle: string;
      channelStatusTemplate: string;
      emailContactedYesAria: string;
      emailContactedNoAria: string;
      phoneContactedYesAria: string;
      phoneContactedNoAria: string;
      searchMessages: string;
      searchMessagesPlaceholder: string;
      messageCountTemplate: string;
      noMessagesMatch: string;
    };
    jsonPreview: {
      fieldFallback: string;
      openTemplate: string;
      title: string;
      copy: string;
      close: string;
      copied: string;
      clipboardUnavailable: string;
    };
    peopleAuditPair: {
      assignedTo: string;
      createdBy: string;
    };
    placeSummary: {
      openLink: string;
      reviewSingular: string;
      reviewPlural: string;
      untitledPlace: string;
      openInNewTabTemplate: string;
      searchQueryTitleTemplate: string;
      reviewCountTemplate: string;
    };
    titleDescription: {
      previewButton: string;
      previewButtonAriaTemplate: string;
      emptyPreviewTitle: string;
      previewDialogSubtitle: string;
      closeButtonLabel: string;
      renderedMessageTitleTemplate: string;
      untitledMessage: string;
    };
    priceBreakdown: {
      openTemplate: string;
      viewBreakdown: string;
      grandTotal: string;
      title: string;
      closeButtonLabel: string;
      lines: Readonly<Record<SuperDataGridPriceBreakdownLine, string>>;
    };
    productHtml: {
      emptyValue: string;
      unavailableTemplate: string;
      openTemplate: string;
      modalSubtitle: string;
      closeTemplate: string;
      description: string;
      emptyDescription: string;
    };
    purchaseOrderDetails: {
      accessibleNameTemplate: string;
      title: string;
      notScheduled: string;
      idPrefix: string;
      emptyId: string;
      vendor: string;
      expectedDelivery: string;
      priorityTemplate: string;
    };
    purchaseOrderResources: {
      accessibleName: string;
      countAriaTemplate: string;
      product: string;
      productTitle: string;
      itemSingular: string;
      itemPlural: string;
      shipments: string;
      shipmentTitle: string;
      shipmentSingular: string;
      shipmentPlural: string;
      financials: string;
      financialsTitle: string;
      payments: string;
      paymentTitle: string;
      paymentSingular: string;
      paymentPlural: string;
      attachments: string;
      deletedAttachmentsTitle: string;
      attachmentsTitle: string;
      emptyAttachmentsTitle: string;
      downloadAttachmentsTemplate: string;
      fileSingular: string;
      filePlural: string;
    };
    shareActions: {
      productResource: string;
      packageResource: string;
      purchaseOrderResource: string;
      share: string;
      copyLink: string;
      emailLink: string;
      whatsappLink: string;
      emailTitleTemplate: string;
      closeEmailTemplate: string;
      cancel: string;
      sendLink: string;
      sending: string;
      descriptionTemplate: string;
      recipientEmail: string;
      emailPlaceholder: string;
      sendHelperText: string;
      invalidEmail: string;
      linkGenerationUnconfigured: string;
      emailUnconfigured: string;
      clipboardUnavailable: string;
      copiedTemplate: string;
      createLinkErrorTemplate: string;
      copyLinkErrorTemplate: string;
      emailLinkErrorTemplate: string;
      emailSentTemplate: string;
      whatsappMessageTemplate: string;
      emptyValue: string;
    };
  };
}


/** Select which package-owned toolbar controls are rendered for a grid. */
export type SuperDataGridToolbarFeature =
  | "filter"
  | "columns"
  | "density"
  | "export"
  | "reset"
  | "views";

/** A visibility toggle for a related column rendered by a nested grid. */
export interface SuperDataGridColumnMenuOption {
  /** Stable identifier for the checkbox; it does not need to match a grid column field. */
  id: string;
  label: string;
  visible: boolean;
  onVisibilityChange: (visible: boolean) => void;
}

/** The minimal input for a SuperDataGrid: field names and object rows. */
export interface SuperDataGridDataRequest {
  page: number;
  pageSize: number;
  viewId?: string | null;
  /** Ad-hoc filters. Ignored when `viewId` is non-null (filters strictly through the saved view). */
  filterModel?: SuperDataGridFilterModel | null;
  sortModel?: GridSortModel;
  includeDeleted?: boolean;
}

export interface SuperDataGridDataResponse<Row extends GridValidRowModel = GridValidRowModel> {
  rows: readonly Row[];
  rowCount: number;
}

export interface SuperDataGridSaveViewPayload {
  /** Provided when editing an existing view; omitted when adding a new view. */
  viewId?: string;
  name: string;
  notes?: string;
  filterModel: SuperDataGridFilterModel;
}

export interface SuperDataGridViewEndpoints {
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  deleteView?: (viewId: string) => Promise<void>;
}

export interface SuperDataGridEndpoints<Row extends GridValidRowModel = GridValidRowModel> extends SuperDataGridViewEndpoints {
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<Row>>;
}

export interface SuperDataGridActionButtonsConfig {
  showView?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showDeactivate?: boolean;
  showRestore?: boolean;
  showShare?: boolean;
}

export interface SuperDataGridToolbarConfig {
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  showAllView?: boolean;
  hideToolbar?: boolean;
  features?: readonly SuperDataGridToolbarFeature[];
  actions?: ReactNode;
  actionsPlacement?: "trailing" | "above";
  onActionClick?: (feature: SuperDataGridToolbarFeature) => void;
}

export interface SuperDataGridQueryConfig {
  paginationMode?: GridFeatureMode;
  paginationModel?: GridPaginationModel;
  onPaginationModelChange?: (model: GridPaginationModel) => void;
  rowCount?: number;
  pageSizeOptions?: number[];
  filterMode?: GridFeatureMode;
  filterModel?: SuperDataGridFilterModel;
  onFilterModelChange?: (model: SuperDataGridFilterModel) => void;
  sortingMode?: GridFeatureMode;
  sortModel?: GridSortModel;
  onSortModelChange?: (model: GridSortModel) => void;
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

export interface SuperDataGridDataSourceConfig<Row extends SuperDataGridRow = GridValidRowModel> {
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<Row>>;
  endpoints?: SuperDataGridEndpoints<Row>;
  pageSizeOptions?: number[];
  hideFooter?: boolean;
  hideFooterSelectedRowCount?: boolean;
}

export interface SuperDataGridProps<
  Row extends SuperDataGridRow = GridValidRowModel,
> {
  /** Consumer class added to the outer grid workspace for full-theme overrides. */
  className?: string;
  /** Consumer class added to the MUI grid root. */
  gridClassName?: string;
  /** Consumer class added to every data cell. */
  cellClassName?: string;
  /** Consumer class added to every column header. */
  columnHeaderClassName?: string;
  /** Consumer class added to every data row. */
  rowClassName?: string;
  /** Object keys to show as columns, in display order. */
  columns: readonly string[];
  /** All gallery fallback, image, dialog, and accessible copy used by image-bearing cells. */
  imageGalleryLabels: ProductImageGalleryLabels;
  /** Complete caller-owned copy for the grid shell, dialogs, toolbar, and filter controls. */
  labels: SuperDataGridLabels;
  /** Optional labels and sizing for generated columns. */
  columnConfiguration?: Partial<Record<string, SuperDataGridColumnConfiguration>>;
  /** Optional built-in renderer for common cells, audit cells, and actions. */
  columnTypes?: Partial<Record<string, SuperDataGridColumnType>>;
  /** Options for built-in cell renderers, keyed by column field. */
  columnOptions?: Partial<Record<string, SuperDataGridColumnOptions>>;
  /** Extra filter fields, including stable fields absent from the current page. */
  filterFields?: readonly SuperDataGridFilterField[];
  /** Use the supplied filter list exactly, preserving its order and excluding discovered fields. */
  filterFieldsMode?: "merge" | "replace";
  /** Row objects whose keys match the names in `columns` (optional when `fetchData` or `endpoints.fetchData` is supplied). */
  data?: readonly Row[];
  /** Main grid data endpoint. If `viewId` is passed, ignores external `filterModel` and filters through the view while respecting pagination. */
  fetchData?: (request: SuperDataGridDataRequest) => Promise<SuperDataGridDataResponse<Row>>;
  /** Fetch saved views for this grid (GET /views). */
  getViews?: () => Promise<readonly SuperDataGridView[]>;
  /** Create or edit a saved view; when `viewId` is passed it edits that view, otherwise creates a new one. */
  addEditView?: (payload: SuperDataGridSaveViewPayload) => Promise<SuperDataGridView>;
  /** Delete a saved view by `viewId` (DELETE /views/:viewId). */
  deleteView?: (viewId: string) => Promise<void>;
  /** Grouped server endpoints (`fetchData`, `getViews`, `addEditView`, `deleteView`) for main data grids. */
  endpoints?: SuperDataGridEndpoints<Row>;
  /**
   * Expose the grid's internal row store for transient presentation rows.
   * Data changes supplied through `data` remain controlled by the host.
   */
  onRowsApiReady?: (api: SuperDataGridRowsApi<Row> | null) => void;
  /** Minimum height for the grid workspace. Numbers are pixels; defaults to 800px. */
  minHeight?: number | string;
  /** Override automatic content measurement; false keeps configured column widths stable. */
  autoSizeColumns?: boolean;
  /** Workspace height. Numbers are pixels; omit to use the responsive default. */
  height?: number | string;
  /** Vertical spacing around the grid workspace. Use none for grids embedded in cards. */
  workspacePadding?: "default" | "none";
  /** Use the package's compact, content-sized layout for a nested grid. */
  embedded?: boolean;
  /** Render the nested grid's own frame when the host does not supply a card. */
  embeddedFrame?: boolean;
  /** Extend a nested detail grid into the host grid's leading expander column. */
  embeddedBleedLeft?: boolean;
  /** Optional MUI column groups for related fields. */
  columnGroupingModel?: GridColumnGroupingModel;
  /** Optional header height override in pixels. Defaults to content-based sizing. */
  columnHeaderHeight?: number;
  /** Fixed row height when `getRowHeight` is not provided. */
  rowHeight?: number;
  /** Measure the tallest row on the current page and apply that height to every row. */
  uniformRowHeight?: boolean;
  /** Dynamic row height resolver for host-rendered cells. */
  getRowHeight?: (params: GridRowHeightParams) => number | "auto" | null | undefined;
  /** Approximation used while automatic row heights are being measured. */
  getEstimatedRowHeight?: (params: GridRowHeightParams) => number;
  /** Host row classes, for example to mark soft-deleted records. */
  getRowClassName?: (params: SuperDataGridRowClassNameParams<Row>) => string;
  /** Animate selected rows when they are first inserted into the grid. */
  animateRowEnter?: (params: SuperDataGridRowClassNameParams<Row>) => boolean;
  /** Animate selected rows out before the host removes them from the grid. */
  animateRowExit?: (params: SuperDataGridRowClassNameParams<Row>) => boolean;
  /** Supported page-size choices; defaults to 10, 25, 50, 100, and 500. */
  pageSizeOptions?: number[];
  /** Hide the pagination footer for embedded and selection grids. */
  hideFooter?: boolean;
  /** Hide the selected-row total in the footer while retaining pagination. Defaults to true. */
  hideFooterSelectedRowCount?: boolean;
  /** Hide the package toolbar for compact embedded grids. */
  hideToolbar?: boolean;
  /** Disable the toolbar Filter button. */
  disableFilter?: boolean;
  /** Disable the toolbar Density button. */
  disableDensity?: boolean;
  /** Disable the toolbar Export button. */
  disableExport?: boolean;
  /** Disable the toolbar Columns button. */
  disableColumns?: boolean;
  /** Disable saved views sidebar and toolbar Views button. */
  disableViews?: boolean;
  /** Grouped toolbar configuration. */
  toolbar?: SuperDataGridToolbarConfig;
  /** Grouped pagination, filtering, and sorting state configuration. */
  query?: SuperDataGridQueryConfig;
  /** Grouped layout and sizing configuration. */
  layout?: SuperDataGridLayoutConfig;
  /** Grouped data fetching and pagination configuration. */
  dataSource?: SuperDataGridDataSourceConfig<Row>;
  /** Individual visibility flags for built-in row action buttons. */
  actionButtons?: SuperDataGridActionButtonsConfig;
  /** Root test id forwarded to toolbar, cells, and pagination controls. */
  dataTestId?: string;
  /** Limit a visible toolbar to selected controls; omitted means the standard toolbar. */
  toolbarFeatures?: readonly SuperDataGridToolbarFeature[];
  /** Observe clicks on built-in toolbar controls. Host-supplied actions retain their own handlers. */
  onToolbarActionClick?: (feature: SuperDataGridToolbarFeature) => void;
  /** Additional related-column toggles shown in this grid's existing Columns menu. */
  additionalColumnVisibilityOptions?: readonly SuperDataGridColumnMenuOption[];
  /** Optional host-provided empty and loading overlays. */
  dataGridSlots?: Partial<Pick<GridSlotsComponent, "noRowsOverlay" | "loadingOverlay">>;
  /** Optional host actions rendered beside Views, Filter, Columns, Density, and Export when the toolbar is visible. */
  cardHeaderActions?: ReactNode;
  /** Optional content rendered after the toolbar and before the table. */
  beforeTable?: ReactNode;
  /** Optional host actions rendered at the right side of the main toolbar. */
  toolbarActions?: ReactNode;
  /** Place host actions in a separate row above the main toolbar. */
  toolbarActionsPlacement?: "trailing" | "above";
  /** Reset host-managed grid preferences to their configured defaults. */
  onResetToDefault?: () => void | Promise<void>;
  /** Controlled row density. Omit to let the grid manage density internally. */
  density?: GridDensity;
  /** Called when the user selects a new row density. */
  onDensityChange?: (density: GridDensity) => void;
  /** Whether filtering is performed by the grid or by the host application. */
  filterMode?: GridFeatureMode;
  /** Whether pagination is performed by the grid or by the host application. */
  paginationMode?: GridFeatureMode;
  /** Total number of rows when `paginationMode` is `server`. */
  rowCount?: number;
  /** Controlled pagination model for server-side or externally managed grids. */
  paginationModel?: GridPaginationModel;
  /** Called when the current page or rows-per-page value changes. */
  onPaginationModelChange?: (model: GridPaginationModel) => void;
  /** Called when the zero-based current page changes. */
  onPageChange?: (page: number) => void;
  /** Called when the rows-per-page value changes. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Controlled filter model for server-side or externally managed grids. */
  filterModel?: SuperDataGridFilterModel;
  /** Called when the filter model changes. */
  onFilterModelChange?: (model: SuperDataGridFilterModel) => void;
  /** Whether sorting is performed by the grid or by the host application. */
  sortingMode?: GridFeatureMode;
  /** Controlled sort model for server-side or externally managed grids. */
  sortModel?: GridSortModel;
  /** Called when a column sort or sort direction changes. */
  onSortModelChange?: (model: GridSortModel) => void;
  /**
   * Fetch all rows matching the active filters for a server-side export.
   * Implementations can request data in chunks and should honor `signal`.
   */
  getAllData?: (request: SuperDataGridAllDataRequest) => Promise<readonly Row[]>;
  /** Observe a built-in export request after its format and scope are selected. */
  onExport?: (request: SuperDataGridExportRequest) => void;
  /** Controlled visibility state for columns. */
  columnVisibilityModel?: GridColumnVisibilityModel;
  /** Called when the user changes column visibility. */
  onColumnVisibilityModelChange?: (
    model: GridColumnVisibilityModel,
  ) => void;
  /** Custom React component for rendering a cell in a specific column. */
  cellComponents?: Partial<
    Record<string, ComponentType<SuperDataGridCellProps<Row>>>
  >;
  /** Handle clicks on predefined actions in columns marked with `actions`. */
  onAction?: (request: SuperDataGridActionRequest<Row>) => void;
  /** Saved filter views. Omit to keep views in this grid instance's state. */
  views?: readonly SuperDataGridView[];
  /** Hide the saved-views sidebar and its toolbar button for embedded grids. */
  hideViews?: boolean;
  /** Show the all-rows entry in the saved views panel. Defaults to true. */
  showAllView?: boolean;
  /** Initial open state of the views panel. Defaults to the desktop breakpoint. */
  defaultViewsOpen?: boolean;
  /** Whether the host user can create saved views. Defaults to true. */
  canAddViews?: boolean;
  /** Whether the host user can edit saved views. Defaults to true. */
  canEditViews?: boolean;
  /** Whether the host user can delete saved views. Defaults to true. */
  canDeleteViews?: boolean;
  /** Receives updates when a view is added, edited, or removed. */
  onViewsChange?: (views: SuperDataGridView[]) => void;
  /** Called after a saved view is added. */
  onViewAdded?: (view: SuperDataGridView) => void;
  /** Called after a saved view is edited. */
  onViewUpdated?: (view: SuperDataGridView) => void;
  /** Called after a saved view is deleted. */
  onViewDeleted?: (view: SuperDataGridView) => void;
  /** Called when the saved-views sidebar is opened or closed. */
  onViewsOpenChange?: (open: boolean) => void;
  /** Called when the Add/Edit View dialog is opened or closed. */
  onAddViewOpenChange?: (open: boolean) => void;
  /** Called when the filter dialog is opened or closed. */
  onFilterPanelOpenChange?: (open: boolean) => void;
  /** Controlled selected saved view ID; `null` selects all rows. */
  selectedViewId?: string | null;
  /** Keep a selected view active while standalone filters are adjusted; selecting a view loads its saved conditions into Filter Data. */
  separateViewFilters?: boolean;
  /** Called when the selected saved view changes. */
  onSelectedViewChange?: (viewId: string | null) => void;
  /** Show the grid's loading overlay. */
  loading?: boolean;
  /** Show a selection checkbox beside each selectable row. Omit or pass false to hide them. */
  checkboxSelection?: boolean;
  /** Compatibility alias for `checkboxSelection` used by shared grid surfaces. */
  showCheckboxes?: boolean;
  /** Whether configured action columns are included. Defaults to true. */
  showActionsColumn?: boolean;
  /** Column fields treated as actions when `showActionsColumn` is false. */
  actionColumnFields?: readonly string[];
  /** Hide the checkbox on rows rejected by `isRowSelectable`, while preserving its column alignment. */
  hideCheckboxForUnselectableRows?: boolean;
  /** Controlled selection model. Omit to let the grid manage selection internally. */
  rowSelectionModel?: GridRowSelectionModel;
  /** Keep selected IDs in include mode for hosts that store explicit selections. */
  disableRowSelectionExcludeModel?: boolean;
  /** Receives changes to the selected row IDs. */
  onRowSelectionModelChange?: (model: GridRowSelectionModel) => void;
  /** Return false to disable selection for a row. */
  isRowSelectable?: (params: { row: Row }) => boolean;
  /** Return a stable row ID when rows use a custom ID field. */
  getRowId?: (row: Row) => GridRowId;
  /** Label used in the server-side selection scope dialog (for example, "users"). */
  selectionLabel?: string;
  /** Fetch every row matching the current filters for server-side Select all. */
  getAllRows?: (
    request: SuperDataGridAllRowsRequest,
  ) => Promise<readonly Row[]>;
  /** Whether soft-deleted rows should be included in host-side data requests. */
  includeDeleted?: boolean;
  /** Called when the Include Deleted checkbox changes. */
  onIncludeDeletedChange?: (includeDeleted: boolean) => void;
  /** Hide the Include Deleted checkbox. */
  hideIncludeDeleted?: boolean;
  /** Called immediately when the user clicks the Bulk delete button. */
  onBulkDelete?: (
    request: SuperDataGridBulkDeleteRequest<Row>,
  ) => void | Promise<void>;
  /** Optional override for the host's bulk operation button; otherwise the grid-level label is used. */
  bulkDeleteLabel?: string;
  /** Hide the Bulk delete button, even when `onBulkDelete` is provided. */
  hideBulkDelete?: boolean;
}

/** Context supplied to a host-side bulk delete operation. */
export interface SuperDataGridBulkDeleteRequest<
  Row extends SuperDataGridRow = GridValidRowModel,
> {
  /** MUI selection model; an `exclude` model means all matching rows except these IDs. */
  rowSelectionModel: GridRowSelectionModel;
  /** Active filters, which define the scope of an `exclude` selection. */
  filterModel: SuperDataGridFilterModel;
  /** Current page and page size at the time deletion was confirmed. */
  paginationModel: GridPaginationModel;
  /** Current Include Deleted state. */
  includeDeleted: boolean;
  /** Number of selected rows represented by the grid's current selection model. */
  selectedCount: number;
  /** Selected rows currently loaded into the grid; server mode may contain only one page. */
  loadedSelectedRows: readonly Row[];
}

export interface SuperDataGridCellProps<Row extends SuperDataGridRow = object> {
  field: string;
  value: unknown;
  row: Row;
  /** The originating grid cell params, for host-defined renderers. */
  gridCellParams?: GridRenderCellParams;
}

/** Context passed to the handler for a predefined action button. */
export interface SuperDataGridActionRequest<
  Row extends SuperDataGridRow = GridValidRowModel,
> {
  action: SuperDataGridActionType;
  field: string;
  row: Row;
}

/** Details for an export started from the grid toolbar. */
export interface SuperDataGridExportRequest {
  format: SuperDataGridExportFormat;
  scope: SuperDataGridExportScope;
  columns: readonly string[];
  filterModel: SuperDataGridFilterModel;
  paginationModel: GridPaginationModel;
  includeDeleted: boolean;
}

export interface SuperDataGridAllDataRequest {
  columns: readonly string[];
  filterModel: SuperDataGridFilterModel;
  paginationModel: GridPaginationModel;
  includeDeleted: boolean;
  signal: AbortSignal;
}

export interface SuperDataGridAllRowsRequest {
  filterModel: SuperDataGridFilterModel;
  paginationModel: GridPaginationModel;
  includeDeleted: boolean;
  signal: AbortSignal;
}

export interface SuperDataGridView {
  id: string;
  name: string;
  notes?: string;
  filterModel: SuperDataGridFilterModel;
}

export type SuperDataGridAllDataFetcher = (
  request: SuperDataGridAllDataRequest,
) => Promise<readonly SuperDataGridRow[]>;

export type SuperDataGridCellComponent<Row extends SuperDataGridRow = object> =
  ComponentType<SuperDataGridCellProps<Row>>;
