import { forwardRef, useMemo, useState } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import type { OpsGridColumnsConfig } from "../../models";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import AllInboxOutlinedIcon from "@mui/icons-material/AllInboxOutlined";
import {
  DEFAULT_FULFILLMENT_CENTER_DETAILS_CARD_LABELS,
  FulfillmentCenterDetailsCard,
  type FulfillmentCenterDetailsCardLabels,
  type FulfillmentCenterLocationData,
} from "./FulfillmentCenterDetailsCard";
import {
  getGridExternalIdentifierSearchValue,
  GridExternalIdentifiersCell,
  type GridExternalIdentifierSource,
  type GridExternalIdentifiersCellOptions,
} from "../Grid/GridExternalIdentifiersCell";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import type {
  SuperDataGridCellComponent,
  SuperDataGridEndpoints,
  SuperDataGridFilterField,
  SuperDataGridInventoryCountsValue,
} from "../Tables/types";
import type { ProductGridColumn } from "../Products/ProductGrid";
import type { PackageGridColumn } from "../Packaging/PackageGrid";
import { OpsModalWithTabs } from "../Dialog/OpsModalWithTabs";
import { PickupLocationInventoryGrid } from "./PickupLocationInventoryGrid";
import type {
  PickupLocationInventoryDialogOptions,
  PickupLocationInventoryRowsSource,
} from "./PickupLocationInventoryGrid";

export type {
  PickupLocationInventoryDialogLabels,
  PickupLocationInventoryDialogOptions,
  PickupLocationInventoryGridDataRequest,
  PickupLocationInventoryPackageGridOptions,
  PickupLocationInventoryProductGridOptions,
  PickupLocationInventoryRowsSource,
} from "./PickupLocationInventoryGrid";

export type PickupLocationExternalIdentifierSource = GridExternalIdentifierSource;
export type PickupLocationExternalIdentifierOptions = GridExternalIdentifiersCellOptions;

export const PICKUP_LOCATION_GRID_COLUMNS = {
  LOCATION_NAME: "locationName",
  EXTERNAL_IDS: "externalIds",
  INVENTORY: "inventory",
  CREATED_AT: "createdAt",
  PRODUCT_STOCK: "productStock",
  LAST_RESTOCKED_AT: "lastRestockedAt",
  ACTIONS: "actions",
} as const;

export type PickupLocationGridColumn =
  typeof PICKUP_LOCATION_GRID_COLUMNS[keyof typeof PICKUP_LOCATION_GRID_COLUMNS];

export interface PickupLocationInventoryDataRequest extends Record<string, unknown> {
  page: number;
  pageSize: number;
  filterModel?: SuperDataGridEndpoints["fetchData"] extends (req: infer R) => any ? R extends { filterModel?: infer F } ? F : never : never;
  sortModel?: SuperDataGridEndpoints["fetchData"] extends (req: infer R) => any ? R extends { sortModel?: infer S } ? S : never : never;
  viewId?: string | null;
  includeDeleted?: boolean;
  pickupLocationId?: string | number;
  location?: GridValidRowModel;
}

export interface PickupLocationInventoryEndpointConfig<TColumn extends string = string> {
  fetchData?: (
    request: Parameters<NonNullable<SuperDataGridEndpoints["fetchData"]>>[0] & {
      pickupLocationId?: string | number;
      location?: GridValidRowModel;
    },
  ) => ReturnType<NonNullable<SuperDataGridEndpoints["fetchData"]>>;
  columns?: readonly TColumn[];
  dataTestId?: string;
  disableFilter?: boolean;
  disableDensity?: boolean;
  disableExport?: boolean;
  disableColumns?: boolean;
  disableViews?: boolean;
  hideIncludeDeleted?: boolean;
  toolbar?: PickupLocationGridProps["toolbar"];
  actionButtons?: PickupLocationGridProps["actionButtons"];
}

export interface PickupLocationInventoryEndpoints {
  products?: PickupLocationInventoryEndpointConfig<ProductGridColumn>;
  packages?: PickupLocationInventoryEndpointConfig<PackageGridColumn>;
}

export interface PickupLocationStockEntry {
  quantity?: number;
  lastRestockDate?: string;
}

export type PickupLocationGridColumnsConfig = OpsGridColumnsConfig<PickupLocationGridColumn>;

export type PickupLocationGridServerRequest = GridServerRequestPayload;

/** Canonical fulfillment center filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PICKUP_LOCATION_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "pickupLocationId", headerName: "Location ID", type: "number" },
  { field: "locationName", headerName: "Location Name", type: "string" },
  { field: "facilityType", headerName: "Facility Type", type: "string" },
  { field: "city", headerName: "City", type: "string", parentField: "address", nestedPath: "city" },
  { field: "state", headerName: "State", type: "string", parentField: "address", nestedPath: "state" },
  { field: "country", headerName: "Country", type: "string", parentField: "address", nestedPath: "country" },
  { field: "contactName", headerName: "Contact Name", type: "string" },
  { field: "externalIds", headerName: "External IDs", type: "string" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

export interface PickupLocationGridDisplayConfig {
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
  externalIdentifierOptions?: PickupLocationExternalIdentifierOptions;
}

export interface PickupLocationGridInventoryConfig {
  dialog?: PickupLocationInventoryDialogOptions;
  endpoints?: PickupLocationInventoryEndpoints;
}

export interface PickupLocationGridStockConfig {
  showQuantityColumn?: boolean;
  showRestockDateColumn?: boolean;
  quantityField?: string;
  quantityHeaderName?: string;
  restockDateField?: string;
  restockDateHeaderName?: string;
  stockMap?: Record<string, PickupLocationStockEntry>;
  onStockChange?: (nextStock: Record<string, PickupLocationStockEntry>) => void;
  readOnly?: boolean;
}

export interface PickupLocationGridProps extends EntityGridProps {
  /** Grouped column visibility & additional columns configuration. */
  columnsConfig?: PickupLocationGridColumnsConfig;
  /** Grouped display configuration for location details & external IDs. */
  display?: PickupLocationGridDisplayConfig;
  /** Grouped inventory modal configuration (dialog options & nested endpoints). */
  inventory?: PickupLocationGridInventoryConfig;
  /** Grouped inline product stock & restock date configuration. */
  stock?: PickupLocationGridStockConfig;
  /** Extra columns appended to the standard location columns before actions. */
  additionalColumns?: GridColDef[];
  /** Strongly-typed list of columns to display. */
  visibleColumns?: readonly PickupLocationGridColumn[];
  /** Supplies all copy used by the reusable fulfillment-center card in the location cell. */
  locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
  /** Supplies configurable trigger and popover content for long external identifiers. */
  externalIdentifierOptions?: PickupLocationExternalIdentifierOptions;
  /** Configures the tabbed inventory modal opened from the product/package count chip. */
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  /** Endpoints & visible columns for the built-in tabbed inventory modal (Products & Packages grids). */
  inventoryEndpoints?: PickupLocationInventoryEndpoints;
  /** Shows the built-in editable stock quantity column when true. */
  showStockQuantityColumn?: boolean;
  /** Shows the built-in restock date picker column when true (hidden by default). */
  showRestockDateColumn?: boolean;
  /** Field key used for the stock quantity column (default: "productStock"). */
  stockQuantityField?: string;
  /** Header text for the stock quantity column (default: "Product stock"). */
  stockQuantityHeaderName?: string;
  /** Field key used for the restock date column (default: "lastRestockedAt"). */
  restockDateField?: string;
  /** Header text for the restock date column (default: "Last restocked"). */
  restockDateHeaderName?: string;
  /** Controlled per-location stock & restock date map keyed by pickupLocationId / id. */
  stockMap?: Record<string, PickupLocationStockEntry>;
  /** Callback fired when stock quantity or restock date changes for any location. */
  onStockChange?: (nextStock: Record<string, PickupLocationStockEntry>) => void;
  /** Disables inline stock quantity and restock date editing. */
  stockReadOnly?: boolean;
  /** Built-in header CTA for adding a fulfillment center. */
  onAddLocation?: () => void;
  addLocationLabel?: string;
  /** Built-in header CTA for importing fulfillment centers. */
  onImportLocations?: () => void;
  importLocationsLabel?: string;
  /** Emits the unified server query payload whenever page, sort, filter, view, or includeDeleted changes. */
  onServerRequest?: (request: PickupLocationGridServerRequest) => void;
}

interface SelectedInventoryLocation {
  location: GridValidRowModel;
  counts: SuperDataGridInventoryCountsValue;
}

function interpolate(template: string | undefined, values: Record<string, string | number>): string {
  return (template ?? "Inventory · {location}").replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

function resolveInventoryRows(
  source: PickupLocationInventoryRowsSource,
  location: GridValidRowModel,
  counts: SuperDataGridInventoryCountsValue,
): GridValidRowModel[] {
  const rows = typeof source === "function" ? source(location, counts) : source;
  return [...rows];
}

const actionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 232,
  minWidth: 232,
  sortable: false,
  filterable: false,
};

const defaultLocationColumns: GridColDef[] = [
    { field: "locationName", flex: 2.15, minWidth: 520 },
    { field: "externalIds", flex: 0.95, minWidth: 250 },
    { field: "inventory", flex: 1.3, minWidth: 350, sortable: false, filterable: false },
    { field: "createdAt", type: "dateTime", flex: 1.3, minWidth: 360 },
    actionColumn,
  ];

const PickupLocationGridBase = createEntityGrid(
  "pickup-locations",
  defaultLocationColumns,
  {
    locationName: "peopleDetails",
    externalIds: "longText",
    inventory: "inventoryCounts",
    createdAt: "audit",
    actions: "actions",
  },
);

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function getLocationDetails(row: GridValidRowModel): FulfillmentCenterLocationData {
  const record = row as Record<string, unknown>;
  const contact = asRecord(record.contact) ?? {};
  const address = asRecord(record.address) ?? asRecord(Array.isArray(record.addresses) ? record.addresses[0] : undefined);
  const contactName = [contact.firstName, contact.lastName].filter(Boolean).join(" ");
  return {
    pickupLocationId: record.pickupLocationId as string | number | undefined,
    locationName: String(record.locationName ?? record.name ?? ""),
    name: String(record.name ?? record.locationName ?? ""),
    addressNickName: String(record.addressNickName ?? address?.addressNickName ?? address?.nickname ?? ""),
    facilityType: typeof record.facilityType === "string" ? record.facilityType : undefined,
    address: address ?? (typeof record.address === "string" ? record.address : undefined),
    contactName: String(record.contactName ?? contact.name ?? contactName ?? ""),
    contactEmail: String(record.contactEmail ?? contact.email ?? ""),
    contactPhone: (record.contactPhone ?? contact.phone) as string | number | undefined,
    contactAvatarUrl: String(record.contactAvatarUrl ?? contact.avatarUrl ?? ""),
    role: typeof record.role === "string" ? record.role : undefined,
  };
}

const PickupLocationRestockDateCell: SuperDataGridCellComponent<GridValidRowModel> = ({ value, row }) => {
  const record = row as Record<string, unknown>;
  const today = new Date().toISOString().slice(0, 10);
  const readOnly = Boolean(record.__stockReadOnly);
  const onDateChange = record.__onRestockDateChange as ((date: string) => void) | undefined;
  return (
    <input
      aria-label={`Last restocked at ${String(record.locationName ?? record.name ?? "pickup location")}`}
      type="date"
      max={today}
      disabled={readOnly}
      value={String(value ?? "")}
      onClick={(event) => event.stopPropagation()}
      onChange={(event) => {
        const next = event.target.value;
        if (!next || next <= today) onDateChange?.(next);
      }}
      style={{ border: "1px solid #cbd5e1", borderRadius: 8, font: "inherit", padding: "7px 8px", width: 164 }}
    />
  );
};

export const PickupLocationGrid = forwardRef<HTMLDivElement, PickupLocationGridProps>(
  function PickupLocationGrid(
    {
      columnsConfig,
      display,
      inventory,
      stock,
      locationDetailsLabels: suppliedLocationDetailsLabels,
      externalIdentifierOptions: suppliedExternalIdentifierOptions,
      inventoryDialog: suppliedInventoryDialog,
      inventoryEndpoints: suppliedInventoryEndpoints,
      visibleColumns: suppliedVisibleColumns,
      additionalColumns: suppliedAdditionalColumns,
      columns,
      cellComponents,
      columnTypes,
      columnOptions,
      getRowHeight,
      getEstimatedRowHeight,
      showStockQuantityColumn: suppliedShowStockQuantityColumn = false,
      showRestockDateColumn: suppliedShowRestockDateColumn = false,
      stockQuantityField: suppliedStockQuantityField = "productStock",
      stockQuantityHeaderName: suppliedStockQuantityHeaderName = "Product stock",
      restockDateField: suppliedRestockDateField = "lastRestockedAt",
      restockDateHeaderName: suppliedRestockDateHeaderName = "Last restocked",
      stockMap: suppliedStockMap,
      onStockChange: suppliedOnStockChange,
      stockReadOnly: suppliedStockReadOnly = false,
      onAddLocation,
      addLocationLabel = "Add Location",
      onImportLocations,
      importLocationsLabel = "Import Locations",
      onServerRequest,
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      filterFields = [...DEFAULT_PICKUP_LOCATION_FILTER_FIELDS],
      defaultViewsOpen = true,
      dataTestId = "opscards-pickup-locations-grid",
      style,
      rows,
      ...props
    },
    ref,
  ) {
    const visibleColumns = columnsConfig?.visibleColumns ?? suppliedVisibleColumns;
    const additionalColumns = columnsConfig?.additionalColumns ?? suppliedAdditionalColumns;
    const locationDetailsLabels =
      display?.locationDetailsLabels ?? suppliedLocationDetailsLabels ?? DEFAULT_FULFILLMENT_CENTER_DETAILS_CARD_LABELS;
    const externalIdentifierOptions = display?.externalIdentifierOptions ?? suppliedExternalIdentifierOptions;
    const inventoryDialog = inventory?.dialog ?? suppliedInventoryDialog;
    const inventoryEndpoints = inventory?.endpoints ?? suppliedInventoryEndpoints;
    const showStockQuantityColumn = stock?.showQuantityColumn ?? suppliedShowStockQuantityColumn;
    const showRestockDateColumn = stock?.showRestockDateColumn ?? suppliedShowRestockDateColumn;
    const stockQuantityField = stock?.quantityField ?? suppliedStockQuantityField;
    const stockQuantityHeaderName = stock?.quantityHeaderName ?? suppliedStockQuantityHeaderName;
    const restockDateField = stock?.restockDateField ?? suppliedRestockDateField;
    const restockDateHeaderName = stock?.restockDateHeaderName ?? suppliedRestockDateHeaderName;
    const stockMap = stock?.stockMap ?? suppliedStockMap;
    const onStockChange = stock?.onStockChange ?? suppliedOnStockChange;
    const stockReadOnly = stock?.readOnly ?? suppliedStockReadOnly;

    const serverGrid = useServerGridController({
      rows,
      rowCount: props.rowCount,
      loading: props.loading,
      defaultPageSize: props.gridPreferenceDefaultPageSize ?? 10,
      paginationModel: props.paginationModel,
      onPaginationModelChange: props.onPaginationModelChange,
      filterModel: props.filterModel,
      onFilterModelChange: props.onFilterModelChange,
      sortModel: props.sortModel,
      onSortModelChange: props.onSortModelChange,
      includeDeleted: props.includeDeleted,
      onIncludeDeletedChange: props.onIncludeDeletedChange,
      selectedViewId: props.selectedViewId,
      onSelectedViewChange: props.onSelectedViewChange,
      paginationMode: props.paginationMode,
      filterMode: props.filterMode,
      sortingMode: props.sortingMode,
      fetchData: props.fetchData,
      endpoints: props.endpoints,
      dataSource: props.dataSource,
      onServerRequest,
    });

    const [selectedInventoryLocation, setSelectedInventoryLocation] = useState<SelectedInventoryLocation | null>(null);
    const [activeInventoryTab, setActiveInventoryTab] = useState("products");
    const resolvedCellComponents: PickupLocationGridProps["cellComponents"] = { ...cellComponents };

    const effectiveShowStock = showStockQuantityColumn || Boolean(visibleColumns?.includes(PICKUP_LOCATION_GRID_COLUMNS.PRODUCT_STOCK));
    const effectiveShowRestock = showRestockDateColumn || Boolean(visibleColumns?.includes(PICKUP_LOCATION_GRID_COLUMNS.LAST_RESTOCKED_AT));

    if (effectiveShowRestock && !resolvedCellComponents[restockDateField]) {
      resolvedCellComponents[restockDateField] = PickupLocationRestockDateCell;
    }

    const builtInStockColumns: GridColDef[] = [
      ...(effectiveShowStock
        ? [{ field: stockQuantityField, headerName: stockQuantityHeaderName, type: "number" as const, width: 170, minWidth: 170 }]
        : []),
      ...(effectiveShowRestock
        ? [{ field: restockDateField, headerName: restockDateHeaderName, type: "string" as const, width: 200, minWidth: 200 }]
        : []),
    ];
    const allDefaultColumns = [...defaultLocationColumns.filter((column) => column.field !== "actions"), ...builtInStockColumns, ...(additionalColumns ?? []), ...defaultLocationColumns.filter((column) => column.field === "actions")];
    const resolvedGridColumns = columns
      ? (additionalColumns?.length || builtInStockColumns.length
        ? [...columns.filter((column) => column.field !== "actions"), ...builtInStockColumns, ...(additionalColumns ?? []), ...columns.filter((column) => column.field === "actions")]
        : columns)
      : visibleColumns?.length
        ? visibleColumns
            .map((field) => allDefaultColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
            .concat(additionalColumns ?? [])
        : (builtInStockColumns.length || additionalColumns?.length ? allDefaultColumns : undefined);

    const activeSourceRows = serverGrid.rows;
    const resolvedRows = useMemo(
      () =>
        (effectiveShowStock || effectiveShowRestock) && stockMap && activeSourceRows.length > 0
          ? activeSourceRows.map((location) => {
              const locationId = String(location.pickupLocationId ?? location.id);
              const locationStock = stockMap[locationId] ?? {};
              const resolvedQuantity = Number(locationStock.quantity ?? 0);
              const resolvedRestockDate = locationStock.lastRestockDate ?? location[restockDateField] ?? null;
              return {
                ...location,
                [stockQuantityField]: resolvedQuantity,
                [restockDateField]: resolvedRestockDate,
                __stockReadOnly: stockReadOnly,
                __onRestockDateChange: (date: string) =>
                  onStockChange?.({
                    ...stockMap,
                    [locationId]: { quantity: resolvedQuantity, lastRestockDate: date },
                  }),
              };
            })
          : activeSourceRows,
      [effectiveShowStock, effectiveShowRestock, stockMap, activeSourceRows, stockQuantityField, restockDateField, stockReadOnly, onStockChange],
    );

    if (!cellComponents?.locationName) {
      const LocationDetailsCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row }) => (
        <FulfillmentCenterDetailsCard
          location={getLocationDetails(row)}
          labels={locationDetailsLabels}
          showCard={false}
          showFacilityTag={false}
        />
      );
      resolvedCellComponents.locationName = LocationDetailsCell;
    }

    if (externalIdentifierOptions && !cellComponents?.externalIds) {
      const ExternalIdentifiersCell: SuperDataGridCellComponent<GridValidRowModel> = ({ row }) => (
        <GridExternalIdentifiersCell
          {...externalIdentifierOptions}
          row={row}
        />
      );
      resolvedCellComponents.externalIds = ExternalIdentifiersCell;
    }

    const externalIdsColumn = columnOptions?.externalIds;
    const createdColumn = columnOptions?.createdAt;
    const inventoryColumn = columnOptions?.inventory;
    const inventoryCountsOptions = inventoryColumn?.inventoryCounts;

    const handleInventoryClick = (
      counts: SuperDataGridInventoryCountsValue,
      row: Readonly<Record<string, unknown>>,
    ): void => {
      setSelectedInventoryLocation({ location: row as GridValidRowModel, counts });
      setActiveInventoryTab("products");
      inventoryCountsOptions?.onClick?.(counts, row);
    };

    const resolvedDialogLabels = {
      titleTemplate: inventoryDialog?.labels?.titleTemplate ?? "Inventory · {location}",
      tabsAriaLabel: inventoryDialog?.labels?.tabsAriaLabel ?? "Location inventory",
      productsTab: inventoryDialog?.labels?.productsTab ?? "Products",
      packagesTab: inventoryDialog?.labels?.packagesTab ?? "Packages",
      closeButtonLabel: inventoryDialog?.labels?.closeButtonLabel ?? "Close location inventory",
    };

    const renderInventoryTab = (tab: "products" | "packages"): JSX.Element | null => {
      if (!selectedInventoryLocation) return null;
      const locationRow = selectedInventoryLocation.location as Record<string, unknown>;
      const clickedLocationId = (locationRow.pickupLocationId ?? locationRow.id) as string | number | undefined;

      if (tab === "products") {
        const productEndpoint = inventoryEndpoints?.products;
        const { rows: rowsSource, ...options } = inventoryDialog?.productGrid ?? {
          labels,
          imageGalleryLabels,
          visibleColumns: productEndpoint?.columns,
          dataTestId: productEndpoint?.dataTestId,
          endpoints: productEndpoint?.fetchData
            ? {
                fetchData: (request) =>
                  productEndpoint.fetchData!({
                    ...request,
                    pickupLocationId: clickedLocationId,
                    location: selectedInventoryLocation.location,
                  }),
              }
            : undefined,
          disableFilter: productEndpoint?.disableFilter,
          disableDensity: productEndpoint?.disableDensity,
          disableExport: productEndpoint?.disableExport,
          disableColumns: productEndpoint?.disableColumns,
          disableViews: productEndpoint?.disableViews,
          hideIncludeDeleted: productEndpoint?.hideIncludeDeleted ?? true,
          toolbar: productEndpoint?.toolbar,
          actionButtons: productEndpoint?.actionButtons,
        };
        const resolvedProductRows = rowsSource
          ? resolveInventoryRows(rowsSource, selectedInventoryLocation.location, selectedInventoryLocation.counts)
          : Array.isArray(locationRow.products)
            ? [...(locationRow.products as GridValidRowModel[])]
            : undefined;
        return (
          <PickupLocationInventoryGrid
            variant="products"
            options={options}
            rows={resolvedProductRows}
            toolbarTopPadding={16}
            fillHeight
          />
        );
      }

      const packageEndpoint = inventoryEndpoints?.packages;
      const { rows: rowsSource, ...options } = inventoryDialog?.packageGrid ?? {
        labels,
        imageGalleryLabels,
        visibleColumns: packageEndpoint?.columns,
        dataTestId: packageEndpoint?.dataTestId,
        endpoints: packageEndpoint?.fetchData
          ? {
              fetchData: (request) =>
                packageEndpoint.fetchData!({
                  ...request,
                  pickupLocationId: clickedLocationId,
                  location: selectedInventoryLocation.location,
                }),
            }
          : undefined,
        disableFilter: packageEndpoint?.disableFilter,
        disableDensity: packageEndpoint?.disableDensity,
        disableExport: packageEndpoint?.disableExport,
        disableColumns: packageEndpoint?.disableColumns,
        disableViews: packageEndpoint?.disableViews,
        hideIncludeDeleted: packageEndpoint?.hideIncludeDeleted ?? true,
        toolbar: packageEndpoint?.toolbar,
        actionButtons: packageEndpoint?.actionButtons,
      };
      const resolvedPackageRows = rowsSource
        ? resolveInventoryRows(rowsSource, selectedInventoryLocation.location, selectedInventoryLocation.counts)
        : Array.isArray(locationRow.packages)
          ? [...(locationRow.packages as GridValidRowModel[])]
          : undefined;
      return (
        <PickupLocationInventoryGrid
          variant="packages"
          options={options}
          rows={resolvedPackageRows}
          toolbarTopPadding={16}
          fillHeight
        />
      );
    };

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddLocation,
      addLabel: addLocationLabel,
      addTestIdSuffix: "add-location",
      onImport: onImportLocations,
      importLabel: importLocationsLabel,
      importTestIdSuffix: "import-locations",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <PickupLocationGridBase
          {...props}
          ref={ref}
          rows={resolvedRows}
          fetchData={undefined}
          endpoints={serverGrid.endpoints}
          dataSource={serverGrid.dataSource}
          rowCount={serverGrid.rowCount}
          loading={serverGrid.loading}
          paginationMode={serverGrid.paginationMode}
          filterMode={serverGrid.filterMode}
          sortingMode={serverGrid.sortingMode}
          paginationModel={serverGrid.paginationModel}
          onPaginationModelChange={serverGrid.onPaginationModelChange}
          filterModel={serverGrid.filterModel}
          onFilterModelChange={serverGrid.onFilterModelChange}
          sortModel={serverGrid.sortModel}
          onSortModelChange={serverGrid.onSortModelChange}
          includeDeleted={serverGrid.includeDeleted}
          onIncludeDeletedChange={serverGrid.onIncludeDeletedChange}
          onSelectedViewChange={serverGrid.onSelectedViewChange}
          cardHeaderActions={props.cardHeaderActions ?? defaultHeaderActions}
          labels={labels}
          imageGalleryLabels={imageGalleryLabels}
          filterFields={filterFields}
          defaultViewsOpen={defaultViewsOpen}
          dataTestId={dataTestId}
          columns={resolvedGridColumns}
          cellComponents={resolvedCellComponents}
          columnTypes={{
            ...(effectiveShowStock ? { [stockQuantityField]: "editableNumber" } : {}),
            ...(effectiveShowRestock ? { [restockDateField]: "longText" } : {}),
            ...columnTypes,
          }}
          columnOptions={{
            ...(effectiveShowStock
              ? {
                  [stockQuantityField]: {
                    editableNumber: {
                      min: 0,
                      showWhenEmpty: true,
                      readOnly: stockReadOnly,
                      onChange: (quantity: number, row: GridValidRowModel) => {
                        if (!stockMap || !onStockChange) return;
                        const locationId = String(row.pickupLocationId ?? row.id);
                        const current = stockMap[locationId] ?? {
                          lastRestockDate: String(row[restockDateField] ?? ""),
                        };
                        onStockChange({ ...stockMap, [locationId]: { ...current, quantity } });
                      },
                    },
                  },
                }
              : {}),
            ...columnOptions,
            externalIds: {
              ...externalIdsColumn,
              valueGetter: externalIdsColumn?.valueGetter ?? ((_value, row) =>
                getGridExternalIdentifierSearchValue(row, externalIdentifierOptions)),
            },
            inventory: {
              ...inventoryColumn,
              inventoryCounts: {
                ...inventoryCountsOptions,
                onClick: handleInventoryClick,
              },
            },
            createdAt: {
              ...createdColumn,
              audit: { showAvatar: true, ...createdColumn?.audit },
            },
          }}
          autoSizeColumns={props.autoSizeColumns ?? false}
          getRowHeight={getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 112)}
        />
        {selectedInventoryLocation && (
          <OpsModalWithTabs
            open
            onClose={() => setSelectedInventoryLocation(null)}
            labels={{
              ...(inventoryDialog?.productGrid.imageGalleryLabels ?? imageGalleryLabels ?? DEFAULT_IMAGE_GALLERY_LABELS),
              modalTabsAriaLabel: resolvedDialogLabels.tabsAriaLabel,
              closeModalLabel: resolvedDialogLabels.closeButtonLabel,
            }}
            title={interpolate(resolvedDialogLabels.titleTemplate, {
              location: String(selectedInventoryLocation.location.locationName ?? selectedInventoryLocation.location.name ?? ""),
              products: selectedInventoryLocation.counts.products,
              packages: selectedInventoryLocation.counts.packages,
            })}
            closeButtonLabel={resolvedDialogLabels.closeButtonLabel}
            tabs={[
              {
                id: "products",
                label: (
                  <span className="product-details-gallery__variant-label">
                    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                      <Inventory2OutlinedIcon fontSize="small" />
                    </span>
                    <span className="product-details-gallery__variant-text">
                      <span className="product-details-gallery__variant-size">{resolvedDialogLabels.productsTab}</span>
                    </span>
                  </span>
                ),
                content: renderInventoryTab("products"),
              },
              {
                id: "packages",
                label: (
                  <span className="product-details-gallery__variant-label">
                    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
                      <AllInboxOutlinedIcon fontSize="small" />
                    </span>
                    <span className="product-details-gallery__variant-text">
                      <span className="product-details-gallery__variant-size">{resolvedDialogLabels.packagesTab}</span>
                    </span>
                  </span>
                ),
                content: renderInventoryTab("packages"),
              },
            ]}
            activeTabId={activeInventoryTab}
            onTabChange={(tabId) => setActiveInventoryTab(String(tabId))}
            maxWidth={inventoryDialog?.maxWidth ?? "xl"}
            fullWidth
            surfaceClassName="pickup-location-inventory-modal-surface"
            dataTestId={inventoryDialog?.dataTestId ?? "pickup-location-inventory-dialog"}
            className="pickup-location-inventory-modal-content"
          />
        )}
      </div>
    );
  },
);

PickupLocationGrid.displayName = "PickupLocationGrid";
