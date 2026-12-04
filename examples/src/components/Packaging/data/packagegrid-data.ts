import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_PACKAGE_FILTER_FIELDS,
  toast,
  type PackageGridProps,
  type PackageGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockPackageService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  pickupLocationInventoryDialog,
  sampleProductStockLocationLabels,
} from "../../FulfillmentCenters/data/pickuplocationinventorydialog-data";

export const packageGridTestId = "package-grid";

/** API endpoints emulated by `packageGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PACKAGE_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/packages/search",
  getViewsUrl: "/api/v1/views?gridType=packages",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

/**
 * Prop-driven server endpoints for `PackageGrid`.
 * Swap the `mockPackageService.*` calls below with `fetch(...)` POST/GET/DELETE requests
 * to integrate `PackageGrid` with your backend (`PackageFilterQueryBuilder` / `EntityView` API).
 */
export const packageGridEndpoints: NonNullable<PackageGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "packages",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(`[PackageGrid] POST ${PACKAGE_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`);
    // Production replacement:
    // const res = await fetch(PACKAGE_GRID_API_ENDPOINTS.searchUrl, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(postPayload),
    // });
    // return res.json();
    const response = await mockPackageService.fetchData(request);
    logToShowcaseConsole(`[PackageGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },

  getViews: async () => {
    logToShowcaseConsole(`[PackageGrid] GET ${PACKAGE_GRID_API_ENDPOINTS.getViewsUrl}`);
    // Production replacement:
    // return fetch(PACKAGE_GRID_API_ENDPOINTS.getViewsUrl).then((res) => res.json());
    const views = await mockPackageService.getViews();
    logToShowcaseConsole(`[PackageGrid] 200 OK loaded ${views.length} active views from views.json`);
    return views;
  },

  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    const postPayload = {
      ...(payload.viewId ? { id: payload.viewId } : {}),
      gridType: "packages",
      name: payload.name,
      description: payload.notes ?? "",
      isActive: true,
      query: filterModelToServerQuery(payload.filterModel),
    };
    logToShowcaseConsole(`[PackageGrid] POST ${PACKAGE_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify(postPayload)}`);
    // Production replacement:
    // return fetch(PACKAGE_GRID_API_ENDPOINTS.saveViewUrl, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(postPayload),
    // }).then((res) => res.json());
    return mockPackageService.addEditView(payload);
  },

  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PackageGrid] DELETE ${PACKAGE_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    // Production replacement:
    // await fetch(`${PACKAGE_GRID_API_ENDPOINTS.deleteViewUrl}/${encodeURIComponent(viewId)}`, { method: "DELETE" });
    await mockPackageService.deleteView(viewId);
  },
};

/**
 * Complete prop-driven configuration for `PackageGrid`.
 * Copy or customize this props object with your API endpoints and action handlers.
 */
export const packageGridProps: PackageGridProps = {
  dataTestId: packageGridTestId,
  gridKey: "packaging-showcase-package-grid",
  endpoints: packageGridEndpoints,
  filterFields: DEFAULT_PACKAGE_FILTER_FIELDS,
  columnOptions: {
    pickupLocations: {
      packageLocations: {
        labels: sampleProductStockLocationLabels,
        inventoryDialog: pickupLocationInventoryDialog,
        maxHeight: 176,
        chipColor: "#7c3aed",
      },
    },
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
  onPaginationModelChange: (model) => logToShowcaseConsole(`[PackageGrid] onPaginationModelChange: ${JSON.stringify(model)}`),
  onFilterModelChange: (model: SuperDataGridFilterModel) =>
    logToShowcaseConsole(`[PackageGrid] onFilterModelChange: ${JSON.stringify({ logicOperator: model.logicOperator, items: model.items, query: filterModelToServerQuery(model) })}`),
  onSortModelChange: (model) => logToShowcaseConsole(`[PackageGrid] onSortModelChange: ${JSON.stringify(model)}`),
  onSelectedViewChange: (viewId) => logToShowcaseConsole(`[PackageGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`),
  onIncludeDeletedChange: (includeDeleted) => logToShowcaseConsole(`[PackageGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`),
  onServerRequest: (request: PackageGridServerRequest) => logToShowcaseConsole(`[PackageGrid] onServerRequest: ${JSON.stringify(request)}`),
  onAddPackage: () => {
    logToShowcaseConsole("[PackageGrid] headerAction: Add Package");
    toast.info("Add Package clicked");
  },
  onImportPackages: () => {
    logToShowcaseConsole("[PackageGrid] headerAction: Import Packages");
    toast.info("Import Packages clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(`[PackageGrid] rowAction: ${JSON.stringify({ action, rowId: row.id, packageId: row.packageId })}`);
    toast.info(`Package action "${action}" on #${String(row.packageId ?? row.id)}`);
  },
};

export const samplePackageGridPreviewRows = mockPackageService.getAllRowsSnapshot().slice(0, 5);
