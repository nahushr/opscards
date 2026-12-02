import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_PICKUP_LOCATION_FILTER_FIELDS,
  toast,
  type PickupLocationGridProps,
  type PickupLocationGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockPickupLocationService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { pickupLocationExternalIdentifierOptions } from "../../Grid/entityGridData";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Grid/pickupLocationInventoryGridOptions";

export const pickupLocationGridTestId = "pickup-location-grid";

/** API endpoints emulated by `pickupLocationGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PICKUP_LOCATION_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/pickup-locations/search",
  getViewsUrl: "/api/v1/views?gridType=pickupLocations",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

export const pickupLocationGridEndpoints: NonNullable<PickupLocationGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "pickupLocations",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[PickupLocationGrid] POST ${PICKUP_LOCATION_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    const response = await mockPickupLocationService.fetchData(request);
    logToShowcaseConsole(`[PickupLocationGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[PickupLocationGrid] GET ${PICKUP_LOCATION_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockPickupLocationService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[PickupLocationGrid] POST ${PICKUP_LOCATION_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "pickupLocations", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockPickupLocationService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PickupLocationGrid] DELETE ${PICKUP_LOCATION_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockPickupLocationService.deleteView(viewId);
  },
};

export const pickupLocationGridProps: PickupLocationGridProps = {
  dataTestId: pickupLocationGridTestId,
  gridKey: "fulfillment-showcase-pickup-location-grid",
  endpoints: pickupLocationGridEndpoints,
  filterFields: DEFAULT_PICKUP_LOCATION_FILTER_FIELDS,
  externalIdentifierOptions: pickupLocationExternalIdentifierOptions,
  inventoryDialog: {
    labels: {
      titleTemplate: "Inventory · {location}",
      tabsAriaLabel: "Location inventory",
      productsTab: "Products",
      packagesTab: "Packages",
      closeButtonLabel: "Close location inventory",
    },
    productGrid: { rows: pickupLocationInventoryProductRows, ...pickupLocationInventoryProductGridOptions },
    packageGrid: { rows: pickupLocationInventoryPackageRows, ...pickupLocationInventoryPackageGridOptions },
  },
  columnOptions: {
    inventory: { inventoryCounts: { ariaLabel: "View products and packages at this location" } },
    createdAt: { audit: { showAvatar: true } },
  },
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 5,
  checkboxSelection: true,
  minHeight: 440,
  height: 800,
  getRowHeight: () => "auto",
  getEstimatedRowHeight: () => 108,
  onPaginationModelChange: (model) => logToShowcaseConsole(`[PickupLocationGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[PickupLocationGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[PickupLocationGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[PickupLocationGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[PickupLocationGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: PickupLocationGridServerRequest) => logToShowcaseConsole(`[PickupLocationGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddLocation: () => {
    logToShowcaseConsole("[PickupLocationGrid] headerAction: Add Location");
    toast.info("Add Location clicked");
  },
  onImportLocations: () => {
    logToShowcaseConsole("[PickupLocationGrid] headerAction: Import Locations");
    toast.info("Import Locations clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[PickupLocationGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Location action "${action}" on #${String(row.id)}`);
  },
};

export const samplePickupLocationGridPreviewRows = mockPickupLocationService.getAllRowsSnapshot().slice(0, 5);
