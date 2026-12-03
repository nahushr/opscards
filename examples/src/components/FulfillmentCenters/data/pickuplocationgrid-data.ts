import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_IMAGE_GALLERY_LABELS,
  DEFAULT_PICKUP_LOCATION_FILTER_FIELDS,
  DEFAULT_SUPER_DATA_GRID_LABELS,
  toast,
  type GridExternalIdentifiersCellOptions,
  type PickupLocationGridProps,
  type PickupLocationGridServerRequest,
  type PickupLocationInventoryDialogOptions,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import {
  filterModelToServerQuery,
  mockPackageService,
  mockPickupLocationService,
  mockProductService,
} from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleGridProductItemLabels } from "../../Products/data/productvariantgriddetails-data";
import { sampleProductStockLocationLabels } from "./productstocklocationlist-data";

export const pickupLocationExternalIdentifierOptions: GridExternalIdentifiersCellOptions = {
  triggerLabel: "View external IDs",
  title: "External carrier identifiers",
  subtitle: "Courier and fulfillment partner identifiers mapped to this pickup location",
  emptyText: "No external identifiers are configured for this location.",
  listLabels: {
    titleTemplate: "{label}",
    defaultSubtitle: "Courier and fulfillment partner identifiers mapped to this pickup location",
    emptyText: "No external identifiers are configured for this location.",
    totalTemplate: "{count} identifiers",
    identifiersAriaTemplate: "{count} {label} identifiers",
    triggerAriaTemplate: "Show {count} {label}",
  },
};

export const pickupLocationInventoryProductRows = mockProductService.getAllRowsSnapshot();
export const pickupLocationInventoryPackageRows = mockPackageService.getAllRowsSnapshot();

export const pickupLocationInventoryProductVariantDetails = {
  productItemLabels: sampleGridProductItemLabels,
  locationLabels: sampleProductStockLocationLabels,
  expandLabelTemplate: "Expand variants for {product}",
  collapseLabelTemplate: "Collapse variants for {product}",
};

export const pickupLocationInventoryProductGridOptions: Omit<PickupLocationInventoryDialogOptions["productGrid"], "rows"> = {
  labels: DEFAULT_SUPER_DATA_GRID_LABELS,
  imageGalleryLabels: DEFAULT_IMAGE_GALLERY_LABELS,
  variantDetails: pickupLocationInventoryProductVariantDetails,
};

export const pickupLocationInventoryPackageGridOptions: Omit<PickupLocationInventoryDialogOptions["packageGrid"], "rows"> = {
  labels: DEFAULT_SUPER_DATA_GRID_LABELS,
  imageGalleryLabels: DEFAULT_IMAGE_GALLERY_LABELS,
  columnOptions: {
    packageDetails: {
      packageDetails: {
        labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" },
        dimensionUnit: "cm",
      },
    },
    packageMetrics: {
      packageDetails: {
        labels: {
          maxWeight: "Max weight",
          pricePerUnit: "Price per unit",
          capacity: "Total units",
          capacityUnit: "units",
        },
      },
    },
    pickupLocations: {
      packageLocations: {
        labels: sampleProductStockLocationLabels,
        maxHeight: 176,
        chipColor: "#7c3aed",
      },
    },
    createdByUserInfo: { audit: { showAvatar: true } },
  },
};

export const pickupLocationGridTestId = "pickup-location-grid";

/** API endpoints emulated by `pickupLocationGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PICKUP_LOCATION_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/pickup-locations/search",
  getViewsUrl: "/api/v1/views?gridType=pickupLocations",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

/**
 * Prop-driven server endpoints for `PickupLocationGrid`.
 * Swap the `mockPickupLocationService.*` calls below with `fetch(...)` POST/GET/DELETE requests
 * to integrate `PickupLocationGrid` with your backend (`PickupLocationFilterQueryBuilder` / `EntityView` API).
 */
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
    // Production replacement:
    // const res = await fetch(PICKUP_LOCATION_GRID_API_ENDPOINTS.searchUrl, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(postPayload),
    // });
    // return res.json();
    const response = await mockPickupLocationService.fetchData(request);
    logToShowcaseConsole(`[PickupLocationGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },

  getViews: async () => {
    logToShowcaseConsole(`[PickupLocationGrid] GET ${PICKUP_LOCATION_GRID_API_ENDPOINTS.getViewsUrl}`);
    // Production replacement:
    // return fetch(PICKUP_LOCATION_GRID_API_ENDPOINTS.getViewsUrl).then((res) => res.json());
    const views = await mockPickupLocationService.getViews();
    logToShowcaseConsole(`[PickupLocationGrid] 200 OK loaded ${views.length} active views from views.json`);
    return views;
  },

  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    const postPayload = {
      ...(payload.viewId ? { id: payload.viewId } : {}),
      gridType: "pickupLocations",
      name: payload.name,
      description: payload.notes ?? "",
      isActive: true,
      query: filterModelToServerQuery(payload.filterModel),
    };
    logToShowcaseConsole(`[PickupLocationGrid] POST ${PICKUP_LOCATION_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify(postPayload)}`);
    // Production replacement:
    // return fetch(PICKUP_LOCATION_GRID_API_ENDPOINTS.saveViewUrl, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(postPayload),
    // }).then((res) => res.json());
    return mockPickupLocationService.addEditView(payload);
  },

  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PickupLocationGrid] DELETE ${PICKUP_LOCATION_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    // Production replacement:
    // await fetch(`${PICKUP_LOCATION_GRID_API_ENDPOINTS.deleteViewUrl}/${encodeURIComponent(viewId)}`, { method: "DELETE" });
    await mockPickupLocationService.deleteView(viewId);
  },
};

/**
 * Complete prop-driven configuration for `PickupLocationGrid`.
 * Copy or customize this props object with your API endpoints and action handlers.
 */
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
  height: 900,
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
    logToShowcaseConsole(`[PickupLocationGrid] rowAction: ${JSON.stringify({ action, rowId: row.id, pickupLocationId: row.pickupLocationId })}`);
    toast.info(`Location action "${action}" on #${String(row.pickupLocationId ?? row.id)}`);
  },
};

export const samplePickupLocationGridPreviewRows = mockPickupLocationService.getAllRowsSnapshot().slice(0, 5);
