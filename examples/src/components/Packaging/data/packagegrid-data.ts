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

export const packageGridTestId = "package-grid";

/** API endpoints emulated by `packageGridEndpoints` for server pagination, filtering, sorting, and views CRUD. */
export const PACKAGE_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/packages/search",
  getViewsUrl: "/api/v1/views?gridType=packages",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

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
    const response = await mockPackageService.fetchData(request);
    logToShowcaseConsole(`[PackageGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`);
    return response;
  },
  getViews: async () => {
    logToShowcaseConsole(`[PackageGrid] GET ${PACKAGE_GRID_API_ENDPOINTS.getViewsUrl}`);
    return mockPackageService.getViews();
  },
  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    logToShowcaseConsole(`[PackageGrid] POST ${PACKAGE_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify({ ...payload, gridType: "packages", query: filterModelToServerQuery(payload.filterModel) })}`);
    return mockPackageService.addEditView(payload);
  },
  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[PackageGrid] DELETE ${PACKAGE_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    await mockPackageService.deleteView(viewId);
  },
};

export const packageGridProps: PackageGridProps = {
  dataTestId: packageGridTestId,
  gridKey: "packaging-showcase-package-grid",
  endpoints: packageGridEndpoints,
  filterFields: DEFAULT_PACKAGE_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 5,
  checkboxSelection: true,
  minHeight: 440,
  height: 760,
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
    logToShowcaseConsole(`[PackageGrid] rowAction: ${JSON.stringify({ action, rowId: row.id })}`);
    toast.info(`Package action "${action}" on #${String(row.id)}`);
  },
};

export const samplePackageGridPreviewRows = mockPackageService.getAllRowsSnapshot().slice(0, 5);
