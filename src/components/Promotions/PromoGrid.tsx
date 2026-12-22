import { forwardRef, useMemo } from "react";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import type { OpsGridColumnsConfig } from "../../models";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridActionType, SuperDataGridCellProps, SuperDataGridFilterField } from "../Tables/types";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { toast } from "../Toast";
import { PROMOTION_GRID_TOOLBAR_FEATURES } from "./utils/promotionGridToolbar";

export const PROMO_GRID_COLUMNS = {
  PROMO_ID: "promoId",
  PROMO_DETAILS: "promoDetails",
  PRICING_REDEMPTION: "pricingRedemption",
  PROMOTION_LIFECYCLE: "promotionLifecycle",
  CREATED_BY: "createdBy",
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

export interface PromoGridActionHandlers {
  onView?: (promoId: string | number, row?: GridValidRowModel) => void;
  onToggleActive?: (promoId: string | number, row?: GridValidRowModel) => void;
  onShare?: (promoId: string | number, row?: GridValidRowModel) => void;
}

function buildPromoColumns(): GridColDef[] {
  return [
    { field: "promoDetails", headerName: "Promotion Details", flex: 1.65, minWidth: 320, sortable: false },
    { field: "pricingRedemption", headerName: "Pricing & Redemptions", flex: 1.3, minWidth: 260, sortable: false },
    { field: "promotionLifecycle", headerName: "Schedule & Status", flex: 1.4, minWidth: 280, sortable: false },
    {
      field: "createdBy",
      headerName: "Created By",
      flex: 1.05,
      minWidth: 320,
      renderCell: (params: GridRenderCellParams) => (
        <GridAssignedCreatedByCell
          value={{
            createdBy: params.row.createdByUser ?? {
              name: "Sofia Bennett",
              email: "sofia.bennett@simplishelf.com",
              createdAt: params.row.createdAt,
            },
          }}
          showAvatar
        />
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1.2,
      minWidth: 360,
      sortable: false,
      filterable: false,
    },
  ];
}

function buildPromoActionsCell(
  handlers: PromoGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function PromoActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const promoId = row.promoId ?? row.promotionId ?? row.id;
    const isDeleted = Boolean(row.isDeleted);
    const promoLabel = String(row.promoCode ?? `#${promoId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: PromoGridActionHandlers[keyof PromoGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(promoId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `promo-action-view-${promoId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing promotion ${promoLabel}`)),
      },
      {
        key: isDeleted ? "activate" : "deactivate",
        label: isDeleted ? "Activate" : "Deactivate",
        icon: isDeleted ? <CheckCircleOutlineOutlinedIcon fontSize="small" /> : <CancelOutlinedIcon fontSize="small" />,
        color: isDeleted ? "success" : "error",
        dataTestId: `promo-action-${isDeleted ? "activate" : "deactivate"}-${promoId}`,
        onClick: () => dispatchAction("deactivate", handlers.onToggleActive, () => toast.info(`${isDeleted ? "Activated" : "Deactivated"} promotion ${promoLabel}`)),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `promo-action-share-${promoId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied share link for ${promoLabel}`)),
      },
    ];

    return <GridActionsCell actions={actions} />;
  };
}

const defaultPromoColumns: GridColDef[] = buildPromoColumns();

const PromoGridBase = createEntityGrid("promos", defaultPromoColumns, {
  promoDetails: "promotionDetails",
  pricingRedemption: "promotionPricingRedemption",
  promotionLifecycle: "promotionLifecycle",
});

export interface PromoGridProps extends EntityGridProps, PromoGridActionHandlers {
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
      minHeight = 960,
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
      onView,
      onToggleActive,
      onShare,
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
      const builtCols = buildPromoColumns();
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols = !columns && visibleColumns?.length
        ? visibleColumns
            .map((field) => builtCols.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? builtCols);
      return additionalColumns?.length
        ? [
            ...baseCols.filter((c) => c.field !== "actions"),
            ...additionalColumns,
            ...baseCols.filter((c) => c.field === "actions"),
          ]
        : baseCols;
    }, [columns, columnsConfig, onView, onToggleActive, onShare]);

    const resolvedCellComponents = useMemo(
      () => ({
        ...props.cellComponents,
        actions: buildPromoActionsCell(
          { onView, onToggleActive, onShare },
          props.onAction,
        ),
      }),
      [onShare, onToggleActive, onView, props.cellComponents, props.onAction],
    );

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
          cellComponents={resolvedCellComponents}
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
          toolbarFeatures={props.toolbarFeatures ?? PROMOTION_GRID_TOOLBAR_FEATURES}
          disableViews={props.disableViews ?? false}
          cardHeaderActions={props.cardHeaderActions ?? defaultHeaderActions}
          getRowHeight={props.getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={props.getEstimatedRowHeight ?? (() => 165)}
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

PromoGrid.displayName = "PromoGrid";
