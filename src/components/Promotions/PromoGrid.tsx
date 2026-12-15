import { forwardRef, useMemo } from "react";
import type { GridColDef } from "@mui/x-data-grid";
import type { OpsGridColumnsConfig } from "../../models";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridFilterField } from "../Tables/types";

export const PROMO_GRID_COLUMNS = {
  PROMO_ID: "promoId",
  PROMO_DETAILS: "promoDetails",
  PRICING_REDEMPTION: "pricingRedemption",
  PROMOTION_LIFECYCLE: "promotionLifecycle",
  CREATED_AT: "createdAt",
  ACTIONS: "actions",
} as const;

export type PromoGridColumn = typeof PROMO_GRID_COLUMNS[keyof typeof PROMO_GRID_COLUMNS];
export type PromoGridColumnsConfig = OpsGridColumnsConfig<PromoGridColumn>;
export type PromoGridServerRequest = GridServerRequestPayload;

/** Canonical promotion filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PROMO_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "promoId", headerName: "Promo ID", type: "number" },
  { field: "promoCode", headerName: "Promo Code", type: "string" },
  { field: "name", headerName: "Campaign Name", type: "string" },
  { field: "description", headerName: "Description", type: "string" },
  { field: "discountValue", headerName: "Discount Value", type: "number" },
  { field: "isDiscountPercent", headerName: "Percentage Discount", type: "boolean" },
  { field: "usageLimit", headerName: "Usage Limit", type: "number" },
  { field: "usageCount", headerName: "Redemptions", type: "number" },
  { field: "status", headerName: "Status", type: "string" },
  { field: "startDate", headerName: "Start Date", type: "date" },
  { field: "expiryDate", headerName: "Expiry Date", type: "date" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

const promoActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

const defaultPromoColumns: GridColDef[] = [
  { field: "promoId", minWidth: 90 },
  { field: "promoDetails", flex: 1.5, minWidth: 260 },
  { field: "pricingRedemption", flex: 1.2, minWidth: 220 },
  { field: "promotionLifecycle", flex: 1.4, minWidth: 250 },
  { field: "createdAt", type: "dateTime", minWidth: 180 },
  promoActionColumn,
];

const PromoGridBase = createEntityGrid("promos", defaultPromoColumns, {
  promoDetails: "promotionDetails",
  pricingRedemption: "promotionPricingRedemption",
  promotionLifecycle: "promotionLifecycle",
  createdAt: "dateTime",
  actions: "actions",
});

export interface PromoGridProps extends EntityGridProps {
  /** Subset or extend the canonical PromoGrid columns. */
  columnsConfig?: PromoGridColumnsConfig;
  /** Built-in header CTA for creating a promotion. */
  onAddPromo?: () => void;
  addPromoLabel?: string;
  /** Built-in header CTA for importing promotions. */
  onImportPromos?: () => void;
  importPromosLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: PromoGridServerRequest) => void;
}

/** Prop-driven promotions DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const PromoGrid = forwardRef<HTMLDivElement, PromoGridProps>(
  function PromoGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      filterFields = [...DEFAULT_PROMO_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-promos-grid",
      onAddPromo,
      addPromoLabel = "Add Promotion",
      onImportPromos,
      importPromosLabel = "Import Promos",
      onServerRequest,
      style,
      ...props
    },
    ref,
  ) {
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

    const resolvedColumns = useMemo(() => {
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols = !columns && visibleColumns?.length
        ? visibleColumns
            .map((field) => defaultPromoColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultPromoColumns);
      return additionalColumns?.length
        ? [
            ...baseCols.filter((c) => c.field !== "actions"),
            ...additionalColumns,
            ...baseCols.filter((c) => c.field === "actions"),
          ]
        : baseCols;
    }, [columns, columnsConfig]);

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddPromo,
      addLabel: addPromoLabel,
      addTestIdSuffix: "add-promo",
      onImport: onImportPromos,
      importLabel: importPromosLabel,
      importTestIdSuffix: "import-promos",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <PromoGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-promos"}
          minHeight={minHeight}
          height={height}
          filterFields={filterFields}
          labels={labels}
          imageGalleryLabels={imageGalleryLabels}
          defaultViewsOpen={defaultViewsOpen}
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
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

PromoGrid.displayName = "PromoGrid";
