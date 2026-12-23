import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  DEFAULT_PRODUCT_FILTER_FIELDS,
  toast,
  type ProductGridProps,
  type ProductGridServerRequest,
  type SuperDataGridDataRequest,
  type SuperDataGridFilterModel,
  type SuperDataGridSaveViewPayload,
} from "@simplishelf/opscards";
import { filterModelToServerQuery, mockProductService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleProductVariantGridProps } from "./productvariantgriddetails-data";

export const productGridTestId = "product-grid";

/** API endpoints emulated by `productGridEndpoints` for server pagination, nested filtering, sorting, and views CRUD. */
export const PRODUCT_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/products/search",
  getViewsUrl: "/api/v1/views?gridType=products",
  saveViewUrl: "/api/v1/views",
  deleteViewUrl: "/api/v1/views",
} as const;

/**
 * Prop-driven server endpoints for `ProductGrid`.
 * Swap the `mockProductService.*` calls below with `fetch(...)` POST/GET/DELETE requests
 * to integrate `ProductGrid` with your backend (`ProductFilterQueryBuilder` / `EntityView` API).
 */
export const productGridEndpoints: NonNullable<ProductGridProps["endpoints"]> = {
  fetchData: async (request: SuperDataGridDataRequest) => {
    const postPayload = {
      gridType: "products",
      page: request.page,
      pageSize: request.pageSize,
      viewId: request.viewId ?? null,
      includeDeleted: Boolean(request.includeDeleted),
      sortModel: request.sortModel ?? [],
      filterModel: request.viewId ? null : request.filterModel ?? null,
      query: request.viewId ? null : filterModelToServerQuery(request.filterModel),
    };
    logToShowcaseConsole(
      `[ProductGrid] POST ${PRODUCT_GRID_API_ENDPOINTS.searchUrl} body=${JSON.stringify(postPayload)}`,
    );
    // Production replacement:
    // const res = await fetch(PRODUCT_GRID_API_ENDPOINTS.searchUrl, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(postPayload),
    // });
    // return res.json();
    const response = await mockProductService.fetchData(request);
    logToShowcaseConsole(
      `[ProductGrid] 200 OK rows=${response.rows.length}/${response.rowCount} sql="${response.translatedQuery.whereClause}"`,
    );
    return response;
  },

  getViews: async () => {
    logToShowcaseConsole(`[ProductGrid] GET ${PRODUCT_GRID_API_ENDPOINTS.getViewsUrl}`);
    // Production replacement:
    // return fetch(PRODUCT_GRID_API_ENDPOINTS.getViewsUrl).then((res) => res.json());
    const views = await mockProductService.getViews();
    logToShowcaseConsole(`[ProductGrid] 200 OK loaded ${views.length} active views from views.json`);
    return views;
  },

  addEditView: async (payload: SuperDataGridSaveViewPayload) => {
    const postPayload = {
      ...(payload.viewId ? { id: payload.viewId } : {}),
      gridType: "products",
      name: payload.name,
      description: payload.notes ?? "",
      isActive: true,
      query: filterModelToServerQuery(payload.filterModel),
    };
    logToShowcaseConsole(
      `[ProductGrid] POST ${PRODUCT_GRID_API_ENDPOINTS.saveViewUrl} body=${JSON.stringify(postPayload)}`,
    );
    // Production replacement:
    // return fetch(PRODUCT_GRID_API_ENDPOINTS.saveViewUrl, {
    //   method: "POST",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify(postPayload),
    // }).then((res) => res.json());
    return mockProductService.addEditView(payload);
  },

  deleteView: async (viewId: string) => {
    logToShowcaseConsole(`[ProductGrid] DELETE ${PRODUCT_GRID_API_ENDPOINTS.deleteViewUrl}/${viewId}`);
    // Production replacement:
    // await fetch(`${PRODUCT_GRID_API_ENDPOINTS.deleteViewUrl}/${encodeURIComponent(viewId)}`, { method: "DELETE" });
    await mockProductService.deleteView(viewId);
  },
};

/**
 * Complete prop-driven configuration for `ProductGrid`.
 * Copy or customize this props object with your API endpoints and action handlers.
 */
export const productGridProps: ProductGridProps = {
  dataTestId: productGridTestId,
  gridKey: "products-showcase-product-grid",
  variantDetails: {
    productItemLabels: sampleProductVariantGridProps.productItemLabels,
    locationLabels: sampleProductVariantGridProps.locationLabels,
    inventoryDialog: sampleProductVariantGridProps.inventoryDialog,
    expandLabelTemplate: "Expand variants for {product}",
    collapseLabelTemplate: "Collapse variants for {product}",
  },
  endpoints: productGridEndpoints,
  filterFields: DEFAULT_PRODUCT_FILTER_FIELDS,
  showAllView: true,
  defaultViewsOpen: true,
  filterMode: "server",
  paginationMode: "server",
  sortingMode: "server",
  pageSizeOptions: [5, 10, 20, 50],
  gridPreferenceDefaultPageSize: 10,
  checkboxSelection: true,
  minHeight: 440,
  height: 900,
  onPaginationModelChange: (model) => {
    logToShowcaseConsole(`[ProductGrid] onPaginationModelChange: ${JSON.stringify(model)}`);
  },
  onFilterModelChange: (model: SuperDataGridFilterModel) => {
    logToShowcaseConsole(
      `[ProductGrid] onFilterModelChange: ${JSON.stringify({
        logicOperator: model.logicOperator,
        items: model.items,
        query: filterModelToServerQuery(model),
      })}`,
    );
  },
  onSortModelChange: (model) => {
    logToShowcaseConsole(`[ProductGrid] onSortModelChange: ${JSON.stringify(model)}`);
  },
  onSelectedViewChange: (viewId) => {
    logToShowcaseConsole(`[ProductGrid] onSelectedViewChange: ${JSON.stringify({ viewId })}`);
  },
  onIncludeDeletedChange: (includeDeleted) => {
    logToShowcaseConsole(`[ProductGrid] onIncludeDeletedChange: ${JSON.stringify({ includeDeleted })}`);
  },
  onExpandedProductIdsChange: (expandedProductIds) => {
    logToShowcaseConsole(`[ProductGrid] onExpandedProductIdsChange: ${JSON.stringify(expandedProductIds)}`);
  },
  onServerRequest: (request: ProductGridServerRequest) => {
    logToShowcaseConsole(`[ProductGrid] onServerRequest: ${JSON.stringify(request)}`);
  },
  onAddProduct: () => {
    logToShowcaseConsole("[ProductGrid] headerAction: Add Product");
    toast.info("Add Product clicked");
  },
  onImportProducts: () => {
    logToShowcaseConsole("[ProductGrid] headerAction: Import Products");
    toast.info("Import Products clicked");
  },
  onAction: ({ action, row }: { action: string; row: GridValidRowModel }) => {
    logToShowcaseConsole(
      `[ProductGrid] rowAction: ${JSON.stringify({ action, rowId: row.id, productId: row.productId })}`,
    );
    toast.info(`Product action "${action}" on #${String(row.productId ?? row.id)}`);
  },
};
