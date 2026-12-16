import type { ComponentDoc } from "../../../types";

export const viewPickupLocationDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-pickup-location-details",
  name: "ViewPickupLocationDetails",
  description: "Read-only fulfillment-center details with address, inventory summary, product/package grids, operating notes, and audit history.",
  tags: ["Fulfillment", "Locations", "Details", "Read-only", "AuditTrail"],
  props: [
    { name: "data", type: "ViewPickupLocationData", required: true, description: "Location identity (including the required pickupLocationId used to scope both inventory grids), address, inventory, products/packages, notes, and audit values." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "labels", type: "Partial<ViewPickupLocationLabels>", required: false, description: "Optional overrides for all headings, captions, field labels, audit copy, and nested inventory labels." },
    { name: "icons", type: "ViewPickupLocationIcons", required: false, description: "Optional semantic section and field icons for location name, facility type, status, carrier IDs, operating country, and currency." },
    { name: "productGrid / packageGrid", type: "ViewPickupLocationProductGridOptions / ViewPickupLocationPackageGridOptions", required: false, description: "Nested grid props, including columns, labels, endpoints, and their own dataTestId values." },
    { name: "className / style / testId / disabledBgCard", type: "string / CSSProperties / string / boolean", required: false, description: "Root class/style, root test ID prefix for headings/labels/values/nested grids, and outer card frame setting." },
  ],
  dataSchema: {
    name: "ViewPickupLocationDetailsProps",
    description: "Expandable location data, field labels, icon values, inventory card metrics, audit values, and nested ProductGrid/PackageGrid options down to their primitive properties.",
    typescriptInterface: `export interface ViewPickupLocationDetailsProps {
  detailFields?: readonly OpsViewDetailField[];
  data: ViewPickupLocationData;
  labels?: Partial<ViewPickupLocationLabels>;
  icons?: ViewPickupLocationIcons;
  productGrid?: ViewPickupLocationProductGridOptions;
  packageGrid?: ViewPickupLocationPackageGridOptions;
  className?: string;
  style?: CSSProperties;
  testId?: string;
  disabledBgCard?: boolean;
}

export interface ViewPickupLocationData {
  pickupLocationId: number | string;
  locationName: string;
  status?: string;
  facilityType?: string;
  operatingCountries?: readonly string[];
  country?: string;
  currency?: string;
  shipRocketPickupLocationId?: string;
  shippoAddressId?: string;
  address?: ViewPickupLocationAddress;
  addresses?: readonly ViewPickupLocationAddress[];
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string | number;
  inventory?: Partial<InventoryLocationCardData>;
  notes?: string;
  products?: readonly ViewPickupLocationProduct[];
  packages?: readonly ViewPickupLocationPackage[];
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewPickupLocationAddress {
  nickname?: string;
  addressNickName?: string;
  addressType?: string;
  isPrimary?: boolean;
  streetAddress?: string;
  street1?: string;
  streetAddress2?: string;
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

export interface ViewPickupLocationProduct {
  sku: string;
  title: string;
  brand?: string;
  category?: string;
  variant?: string;
  quantity: number;
  lastRestockDate?: string;
  reorderPoint?: number;
  status?: string;
}

export interface ViewPickupLocationPackage {
  name: string;
  type: string;
  dimensions?: string;
  maxWeight?: number;
  capacity?: number;
  capacityUnit?: string;
  quantity: number;
  lastRestockDate?: string;
  unitPrice?: number;
  currency?: string;
}

export interface InventoryLocationCardData extends RegionFormat {
  id?: string;
  name: string;
  code?: string;
  address?: string;
  city?: string;
  country?: string;
  onHand: number;
  reorderPoint?: number | null;
  criticalStockLevel?: number | null;
  maxStockLevel?: number | null;
  unitLabel?: string;
  restockDate?: string;
  contactName?: string;
  contactPhone?: string;
  contactPhoneHref?: string;
  contactCountryCode?: string;
  contactEmail?: string;
  inventoryValue?: number;
  currency?: string;
  status?: string | null;
  packageOnHand?: number;
  packageReorderPoint?: number | null;
  packageCriticalStockLevel?: number | null;
  packageMaxStockLevel?: number | null;
  packageUnitLabel?: string;
  packageInventoryValue?: number;
  packageStockValue?: number;
  packageRestockDate?: string;
  uniqueProductsCount?: number;
  uniqueProducts?: number;
  uniquePackagesCount?: number;
  uniquePackages?: number;
  ordersPendingPickup?: number;
  pendingPickupOrders?: number;
  pendingPickupCount?: number;
  ordersInTransit?: number;
  inTransitOrders?: number;
  inTransitCount?: number;
  returnsInTransit?: number;
  returnsInTransitCount?: number;
}

export interface ViewPickupLocationLabels {
  title: string;
  subtitle?: string;
  addressTitle: string;
  addressSubtitle?: string;
  notesTitle: string;
  notesSubtitle?: string;
  productsTitle: string;
  productsSubtitle?: string;
  packagesTitle: string;
  packagesSubtitle?: string;
  audit: AuditTrailCardLabels;
  inventoryLocationCard: InventoryLocationCardLabels;
  locationName: string;
  facilityType: string;
  status: string;
  shipRocketId: string;
  shippoId: string;
  country: string;
  currency: string;
  empty: string;
}

export interface InventoryLocationCardLabels {
  rootAriaLabelTemplate: string; interactiveHint: string; criticalStock: string; reorderSoon: string; healthyStock: string; missingValue: string;
  uniqueProductsTitleTemplate: string; uniquePackagesTitleTemplate: string; uniqueProductLabelTemplate: string; uniquePackageLabelTemplate: string;
  uniqueProductSingular: string; uniqueProductsPlural: string; uniquePackageSingular: string; uniquePackagesPlural: string;
  productsOnHand: string; productsInStock: string; productStockValue: string; packagesOnHand: string; packagesInStock: string; packageStockValue: string;
  storageCapacity: string; maximumSuffix: string; capacityValueTemplate: string; productCapacityAriaLabelTemplate: string; packageCapacityAriaLabelTemplate: string;
  reorderThreshold: string; maximumThreshold: string; productUnitSingular: string; productUnitPlural: string; packageUnitSingular: string; packageUnitPlural: string;
  thresholdTitleTemplate: string; lastRestockedTitleTemplate: string; restockedTemplate: string; ordersAndLogistics: string; pendingPickup: string;
  pendingPickupTitleTemplate: string; inTransit: string; inTransitTitleTemplate: string; returnsInTransit: string; returnsInTransitTitleTemplate: string;
}

export interface ViewPickupLocationIcons {
  details?: OpsIconValue;
  locationName?: OpsIconValue;
  facilityType?: OpsIconValue;
  status?: OpsIconValue;
  shipRocketId?: OpsIconValue;
  shippoId?: OpsIconValue;
  country?: OpsIconValue;
  currency?: OpsIconValue;
  address?: OpsIconValue;
  products?: OpsIconValue;
  packages?: OpsIconValue;
  notes?: OpsIconValue;
  audit?: OpsIconValue;
}

export type OpsIconValue = ReactNode | string;

export interface AuditTrailCardLabels { title: string; createdBy: string; modifiedBy: string; emptyValue: string; locale?: string; timeZone?: string; }
export interface GridAuditActor { id?: string | number; firstName?: string; lastName?: string; fullName?: string; name?: string; email?: string; loginName?: string; avatarUrl?: string; profilePicture?: string; profilePictureUrl?: string; photoUrl?: string; imageUrl?: string; }

export interface ViewPickupLocationProductGridOptions extends SharedGridOptions {
  rows?: readonly GridRow[];
  variantDetails?: ProductGridVariantOptions;
}

export interface ViewPickupLocationPackageGridOptions extends SharedGridOptions {
  rows?: readonly GridRow[];
}

export interface SharedGridOptions {
  dataTestId?: string;
  columns?: readonly GridColumn[];
  additionalColumns?: readonly GridColumn[];
  visibleColumns?: readonly string[];
  columnsConfig?: { visibleColumns?: readonly string[]; additionalColumns?: readonly GridColumn[] };
  labels?: SuperDataGridLabels;
  imageGalleryLabels?: ProductImageGalleryLabels;
  columnTypes?: Readonly<Record<string, string>>;
  columnOptions?: Readonly<Record<string, JsonValue>>;
  filterFields?: readonly SuperDataGridFilterField[];
  filterModel?: SuperDataGridFilterModel;
  paginationModel?: GridPaginationModel;
  sortModel?: readonly GridSortItem[];
  endpoints?: SuperDataGridEndpoints;
  fetchData?: (request: SuperDataGridRequest) => Promise<SuperDataGridResponse>;
  pageSizeOptions?: readonly number[];
  paginationMode?: "client" | "server";
  filterMode?: "client" | "server";
  sortingMode?: "client" | "server";
  loading?: boolean;
  checkboxSelection?: boolean;
  showCheckboxes?: boolean;
  showActionsColumn?: boolean;
  showToolbar?: boolean;
  hideToolbar?: boolean;
  disableViews?: boolean;
  hideViews?: boolean;
  hideIncludeDeleted?: boolean;
  showAllView?: boolean;
  height?: number | string;
  minHeight?: number | string;
  gridPreferenceDefaultPageSize?: number;
  columnHeaderHeight?: number;
  style?: CSSProperties;
}

export interface ProductGridVariantOptions { expandLabelTemplate: string; collapseLabelTemplate: string; productItemLabels: Readonly<Record<string, JsonValue>>; locationLabels: ProductStockLocationListLabels; imageGalleryLabels?: ProductImageGalleryLabels; testId?: string; }
export interface ProductStockLocationListLabels { title: string; locationSingular: string; locationPlural: string; productSingular: string; productPlural: string; packageSingular: string; packagePlural: string; productsLabel: string; packagesLabel: string; unavailableProductSummary: string; incompletePackageSummary: string; unknownCount: string; emptyText: string; summarySeparator: string; inventoryAriaLabel: string; dualCountAtLocationAriaLabel: string; productCountAtLocationAriaLabel: string; unavailableProductCountAtLocationAriaLabel: string; packageCountAtLocationAriaLabel: string; }
export interface GridColumn { field: string; headerName?: string; type?: string; width?: number; minWidth?: number; maxWidth?: number; flex?: number; sortable?: boolean; filterable?: boolean; align?: "left" | "center" | "right"; }
export interface GridRow { id: string | number; [field: string]: JsonValue; }
export type JsonValue = string | number | boolean | null | { readonly [key: string]: JsonValue } | readonly JsonValue[];
export interface GridPaginationModel { page: number; pageSize: number; }
export interface GridSortItem { field: string; sort?: "asc" | "desc" | null; }
export interface GridFilterItem { id?: number | string; field: string; operator: string; value?: JsonValue; }
export interface SuperDataGridFilterModel { items: readonly GridFilterItem[]; logicOperator?: "and" | "or"; filterQuery?: SuperDataGridFilterGroup; }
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
      { name: "data", type: "ViewPickupLocationData", required: true, description: "Expand the location data, address, product/package arrays, inventory metrics, and audit actors." },
      { name: "productGrid / packageGrid", type: "nested ProductGridProps / PackageGridProps", required: false, description: "Expand nested rows, columns, labels, query models, endpoints, and dataTestId values." },
      { name: "testId", type: "string", required: false, description: "Root test ID prefix. Field labels, values, audit, stock cells, and nested grids receive derived IDs." },
    ],
  },
};
