import React from "react";
import SuperDataGrid, {
  type SuperDataGridActionRequest,
  type SuperDataGridAllDataRequest,
  type SuperDataGridAllRowsRequest,
  type SuperDataGridCellComponent,
  type SuperDataGridCellProps,
  type SuperDataGridBulkDeleteRequest,
  type SuperDataGridColumnType,
  type SuperDataGridColumnOptions,
  type SuperDataGridExportRequest,
  type SuperDataGridFilterField,
  type SuperDataGridFilterModel,
  type SuperDataGridView,
  type SuperDataGridRowClassNameParams,
  type SuperDataGridRowsApi,
} from "./SuperDataGrid";

import Box from "@mui/material/Box";
import type {
  DataGridProps,
  GridCallbackDetails,
  GridColDef,
  GridColumnGroupingModel,
  GridColumnVisibilityModel,
  GridColSpanFn,
  GridDensity as MuiGridDensity,
  GridPaginationModel,
  GridRenderCellParams,
  GridRowHeightParams,
  GridRowSelectionModel,
  GridSortModel,
  GridValidRowModel,
} from "@mui/x-data-grid";
import { GridLogicOperator } from "@mui/x-data-grid";
import { useGridPreference } from "./hooks/useGridPreference";
import { useGridPreferenceAdapter } from "./context/GridPreferenceAdapterContext";
import type {
  SuperDataGridLabels,
  SuperDataGridLegacyFilterCondition,
  SuperDataGridLegacyFilterGroup,
} from "./types";
import type { ProductImageGalleryLabels } from "../Product/ProductImageGallery";
import type { SimpleToolbarProps } from "./SimpleToolbar";
import SuperDataGridHostActions from "./components/SuperDataGridHostActions";

export enum GridDensity {
  COMPACT = "compact",
  STANDARD = "standard",
  COMFORTABLE = "comfortable",
}

export type GridDensityType = `${GridDensity}`;

export enum LogicOperator {
  AND = "AND",
  OR = "OR",
}

export type LogicOperatorType = `${LogicOperator}`;

export type FilterCondition = SuperDataGridLegacyFilterCondition;
export type FilterGroup = SuperDataGridLegacyFilterGroup;

export interface PaginatedGridInterface {
  start: number;
  end: number;
  pageSize: number;
  includeDeleted?: boolean;
  includeExpired?: boolean;
  columnName?: string;
  condition?: string;
}

export interface ColumnGroup {
  groupId: string;
  headerName: string;
  children: string[];
  description?: string;
}

/**
 * Transitional SimpliShelf integration props. The grid itself, toolbar,
 * pagination, filtering, sorting, selection, and view UI are rendered by the
 * published SuperDataGrid package; these callbacks bridge existing API and
 * database-preference services while feature pages migrate their data code.
 */
export interface StyledDataGridProps extends Omit<
  DataGridProps<GridValidRowModel>,
  "columnGroupingModel" | "sx" | "filterModel" | "onFilterModelChange"
  | "getRowClassName"
> {
  /** Labels for product and package image galleries rendered inside cells. */
  imageGalleryLabels: ProductImageGalleryLabels;
  /** Complete caller-owned copy for the grid shell, dialogs, toolbar, and filters. */
  labels: SuperDataGridLabels;
  filterModel?: SuperDataGridFilterModel;
  onFilterModelChange?: (
    model: SuperDataGridFilterModel,
    details: GridCallbackDetails<"filter">,
  ) => void;
  totalCount?: number;
  paginationModelState?: PaginatedGridInterface;
  setPaginationModel?: React.Dispatch<React.SetStateAction<PaginatedGridInterface>>;
  dataTestId?: string;
  /** Include row action columns such as View, Edit, and Delete. */
  showActionsColumn?: boolean;
  /** Compatibility alias for checkboxSelection used by reusable grids. */
  showCheckboxes?: boolean;
  /** Fields hidden when action columns are disabled. */
  actionColumnFields?: readonly string[];
  onRowsApiReady?: (api: SuperDataGridRowsApi<GridValidRowModel> | null) => void;
  paginationTestId?: string;
  columnGroupingModel?: ColumnGroup[];
  gridKey?: string;
  gridPreferenceDefaultPageSize?: number;
  minHeight?: number | string;
  height?: number | string;
  workspacePadding?: "default" | "none";
  /** Let the package grid size itself to its contents inside a host card. */
  embedded?: boolean;
  /** Keep or remove the package frame when an embedded host already has a card. */
  embeddedFrame?: boolean;
  uniformRowHeight?: boolean;
  /** Override package grid classes without reimplementing its default theme. */
  gridClassName?: string;
  cellClassName?: string;
  columnHeaderClassName?: string;
  rowClassName?: string;
  columnTypes?: Partial<Record<string, SuperDataGridColumnType>>;
  columnOptions?: Partial<Record<string, SuperDataGridColumnOptions>>;
  filterFields?: readonly SuperDataGridFilterField[];
  filterFieldsMode?: "merge" | "replace";
  /** Place host-provided toolbar actions on their own row above the grid controls. */
  toolbarActionsPlacement?: "trailing" | "above";
  cellComponents?: Partial<Record<string, SuperDataGridCellComponent<GridValidRowModel>>>;
  cardHeaderActions?: React.ReactNode;
  beforeTable?: React.ReactNode;
  views?: readonly SuperDataGridView[];
  canAddViews?: boolean;
  canEditViews?: boolean;
  canDeleteViews?: boolean;
  hideViews?: boolean;
  defaultViewsOpen?: boolean;
  selectedViewId?: string | null;
  separateViewFilters?: boolean;
  onSelectedViewChange?: (viewId: string | null) => void;
  onViewsChange?: (views: SuperDataGridView[]) => void;
  onViewAdded?: (view: SuperDataGridView) => void;
  onViewUpdated?: (view: SuperDataGridView) => void;
  onViewDeleted?: (view: SuperDataGridView) => void;
  onViewsOpenChange?: (open: boolean) => void;
  onAddViewOpenChange?: (open: boolean) => void;
  onFilterPanelOpenChange?: (open: boolean) => void;
  selectionLabel?: string;
  hideCheckboxForUnselectableRows?: boolean;
  getAllRows?: (request: SuperDataGridAllRowsRequest) => Promise<readonly GridValidRowModel[]>;
  getAllData?: (request: SuperDataGridAllDataRequest) => Promise<readonly GridValidRowModel[]>;
  getRowClassName?: (
    params: SuperDataGridRowClassNameParams<GridValidRowModel>,
  ) => string;
  animateRowEnter?: (
    params: SuperDataGridRowClassNameParams<GridValidRowModel>,
  ) => boolean;
  animateRowExit?: (
    params: SuperDataGridRowClassNameParams<GridValidRowModel>,
  ) => boolean;
  onExport?: (request: SuperDataGridExportRequest) => void;
  onAction?: (request: SuperDataGridActionRequest<GridValidRowModel>) => void;
  onBulkDelete?: (request: SuperDataGridBulkDeleteRequest<GridValidRowModel>) => void | Promise<void>;
  bulkDeleteLabel?: string;
  hideBulkDelete?: boolean;
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100, 500];

const isSimpleToolbarProps = (value: unknown): value is SimpleToolbarProps =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const filterGroupToModel = (group: FilterGroup): SuperDataGridFilterModel => ({
  items: group.filters.map((filter) => ({
    id: filter.id,
    field: filter.column,
    operator: filter.operator,
    value: filter.value,
  })),
  logicOperator:
    group.logicOperator === LogicOperator.OR
      ? GridLogicOperator.Or
      : GridLogicOperator.And,
  ...(group.filterQuery ? { filterQuery: group.filterQuery } : {}),
});

const modelToFilterGroup = (model: SuperDataGridFilterModel): FilterGroup => ({
  logicOperator:
    model.logicOperator === GridLogicOperator.Or
      ? LogicOperator.OR
      : LogicOperator.AND,
  filters: model.items
    .filter((item) => item.field !== "" && item.operator !== "")
    .map((item, index) => ({
      id: String(item.id ?? `filter-${index}`),
      column: item.field,
      operator: item.operator,
      value: item.value,
    })),
  ...(model.filterQuery ? { filterQuery: model.filterQuery } : {}),
});

const toColumnGroupingModel = (
  groups?: ColumnGroup[],
): GridColumnGroupingModel | undefined =>
  groups?.map((group) => ({
    groupId: group.groupId,
    headerName: group.headerName,
    description: group.description,
    children: group.children.map((field) => ({ field })),
  }));

function makeCellComponents(
  columns: readonly GridColDef[],
  supplied?: Partial<Record<string, SuperDataGridCellComponent<GridValidRowModel>>>,
  columnTypes?: Partial<Record<string, SuperDataGridColumnType>>,
): Partial<Record<string, SuperDataGridCellComponent<GridValidRowModel>>> {
  const generated = Object.fromEntries(
    columns
      .filter((column) =>
        !columnTypes?.[column.field] &&
        (column.renderCell || column.valueGetter || column.valueFormatter),
      )
      .map((column) => {
        const renderCell = column.renderCell as
          | ((params: GridRenderCellParams) => React.ReactNode)
          | undefined;
        const valueGetter = column.valueGetter as
          | ((value: unknown, row: GridValidRowModel, column: GridColDef) => unknown)
          | undefined;
        const valueFormatter = column.valueFormatter as
          | ((value: unknown, row: GridValidRowModel, column: GridColDef) => unknown)
          | undefined;

        const component: SuperDataGridCellComponent<GridValidRowModel> = ({
          value,
          row,
          gridCellParams,
        }: SuperDataGridCellProps<GridValidRowModel>) => {
          const rowValue = row[column.field] as unknown;
          const calculatedValue = valueGetter
            ? valueGetter(rowValue, row, column)
            : value;
          const formattedValue = valueFormatter
            ? valueFormatter(calculatedValue, row, column)
            : calculatedValue;
          if (renderCell && gridCellParams) {
            return renderCell({
              ...gridCellParams,
              value: calculatedValue,
              formattedValue,
            });
          }
          return formattedValue == null ? "" : String(formattedValue);
        };

        return [column.field, component] as const;
      }),
  );
  return { ...generated, ...supplied };
}

/**
 * Keeps existing SimpliShelf row/cell definitions compatible while routing
 * every grid surface through SuperDataGrid's package renderer and controls.
 */
export const StyledDataGrid = React.forwardRef<HTMLDivElement, StyledDataGridProps>(
  (props, ref) => {
    const {
      rows = [],
      columns = [],
      rowCount: muiRowCount,
      totalCount,
      loading = false,
      paginationModelState,
      setPaginationModel,
      paginationModel: suppliedPaginationModel,
      pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
      paginationMode: suppliedPaginationMode,
      filterMode: suppliedFilterMode,
      sortingMode: suppliedSortingMode,
      filterModel: suppliedFilterModel,
      onPaginationModelChange: originalPaginationChange,
      onFilterModelChange: originalFilterChange,
      onSortModelChange: originalSortChange,
      onColumnVisibilityModelChange: originalVisibilityChange,
      dataTestId,
      onRowsApiReady,
      imageGalleryLabels,
      labels,
      paginationTestId: _paginationTestId,
      columnGroupingModel,
      columnHeaderHeight,
      gridKey,
      gridPreferenceDefaultPageSize,
      minHeight,
      height,
      workspacePadding,
      embedded,
      embeddedFrame,
      gridClassName,
      cellClassName,
      columnHeaderClassName,
      rowClassName,
      columnTypes,
      columnOptions,
      filterFields,
      filterFieldsMode,
      toolbarActionsPlacement,
      cellComponents,
      cardHeaderActions,
      beforeTable,
      views,
      canAddViews = true,
      canEditViews = true,
      canDeleteViews = true,
      hideViews,
      defaultViewsOpen,
      selectedViewId,
      separateViewFilters,
      onSelectedViewChange,
      onViewsChange,
      onViewAdded,
      onViewUpdated,
      onViewDeleted,
      onViewsOpenChange,
      onAddViewOpenChange,
      onFilterPanelOpenChange,
      selectionLabel,
      getAllRows,
      getAllData,
      onExport,
      onAction,
      onBulkDelete,
      bulkDeleteLabel,
      hideBulkDelete,
      hideCheckboxForUnselectableRows,
      checkboxSelection = false,
      showCheckboxes,
      showActionsColumn = true,
      actionColumnFields,
      rowSelectionModel,
      onRowSelectionModelChange,
      isRowSelectable,
      getRowId,
      columnVisibilityModel,
      density: suppliedDensity,
      sortModel: suppliedSortModel,
      getRowHeight,
      getEstimatedRowHeight,
      rowHeight,
      uniformRowHeight,
      getRowClassName,
      animateRowEnter,
      animateRowExit,
      hideFooter = false,
      hideFooterSelectedRowCount = true,
      slots,
      slotProps,
      className,
      autoHeight,
      showToolbar = true,
      disableRowSelectionExcludeModel = false,
      ..._legacyGridProps
    } = props;
    void _paginationTestId;
    void _legacyGridProps;

    const containerRef = React.useRef<HTMLDivElement>(null);
    const defaultViewsOpenApplied = React.useRef(false);
    React.useImperativeHandle(ref, () => containerRef.current as HTMLDivElement, []);

    React.useEffect(() => {
      if (
        defaultViewsOpen !== false ||
        defaultViewsOpenApplied.current ||
        hideViews ||
        views == null
      ) {
        return;
      }

      const closeButton = Array.from(
        containerRef.current?.querySelectorAll<HTMLButtonElement>("button[aria-label]") ?? [],
      ).find((button) => button.getAttribute("aria-label") === labels.savedViews.closePanel);
      if (closeButton) {
        defaultViewsOpenApplied.current = true;
        closeButton.click();
      }
    }, [defaultViewsOpen, hideViews, labels.savedViews.closePanel, views]);

    const resolvedPageSizeOptions = React.useMemo(
      () =>
        pageSizeOptions.map((option) =>
          typeof option === "number" ? option : option.value,
        ),
      [pageSizeOptions],
    );

    const toolbarValue = slotProps?.toolbar;
    const toolbar = isSimpleToolbarProps(toolbarValue) ? toolbarValue : undefined;
    const hasHostPreferences =
      toolbar != null ||
      suppliedDensity != null ||
      suppliedSortModel != null ||
      suppliedFilterModel != null ||
      columnVisibilityModel != null ||
      paginationModelState != null ||
      suppliedPaginationModel != null;
    const hasInternalPreferenceStore = gridKey != null && !hasHostPreferences;
    const defaultPageSize =
      gridPreferenceDefaultPageSize ??
      paginationModelState?.pageSize ??
      suppliedPaginationModel?.pageSize ??
      25;
    const preferenceAdapter = useGridPreferenceAdapter();
    const preference = useGridPreference<FilterGroup>({
      gridKey: gridKey ?? "SuperDataGrid.Disabled",
      enabled: hasInternalPreferenceStore,
      defaultPageSize,
      defaultDensity: (toolbar?.density ??
        suppliedDensity ??
        GridDensity.STANDARD) as GridDensityType,
      defaultFilterModel: toolbar?.activeFilterGroup ?? {
        logicOperator: LogicOperator.AND,
        filters: [],
      },
      defaultSortModel: suppliedSortModel ?? [],
      defaultColumnVisibilityModel:
        toolbar?.columnVisibilityModel ?? columnVisibilityModel ?? {},
      allowedPageSizes: resolvedPageSizeOptions,
      adapter: preferenceAdapter ?? undefined,
      cloneFilterModel: (filterGroup) => ({
        logicOperator: filterGroup.logicOperator,
        filters: filterGroup.filters.map((filter) => ({ ...filter })),
        ...(filterGroup.filterQuery ? { filterQuery: filterGroup.filterQuery } : {}),
      }),
    });
    const preferenceResetRequest = React.useRef(0);
    const [clientPaginationModel, setClientPaginationModel] = React.useState<GridPaginationModel>({
      page: 0,
      pageSize: defaultPageSize,
    });

    const preferenceEnabled =
      hasInternalPreferenceStore && preference.isHydrated;
    const activeFilterGroup =
      toolbar?.activeFilterGroup ??
      (preferenceEnabled ? preference.activeFilterModel : undefined);
    const effectiveDensity = (
      toolbar?.density ??
      (preferenceEnabled ? preference.density : suppliedDensity ?? GridDensity.STANDARD)
    ) as MuiGridDensity;
    const effectiveColumnVisibilityModel =
      toolbar?.columnVisibilityModel ??
      (preferenceEnabled
        ? preference.columnVisibilityModel
        : columnVisibilityModel ?? {});
    const effectiveSortModel =
      suppliedSortModel ?? (preferenceEnabled ? preference.sortModel : undefined);
    const legacyPaginationModel = paginationModelState
      ? {
          page: Math.floor(paginationModelState.start / paginationModelState.pageSize),
          pageSize: paginationModelState.pageSize,
        }
      : undefined;
    const effectivePaginationModel =
      suppliedPaginationModel ??
      legacyPaginationModel ??
      (preferenceEnabled
        ? { page: 0, pageSize: preference.pageSize }
        : gridKey != null
          ? clientPaginationModel
          : undefined);
    const effectiveFilterModel =
      suppliedFilterModel ??
      (activeFilterGroup ? filterGroupToModel(activeFilterGroup) : undefined);

    const handleDensityChange = (nextDensity: MuiGridDensity): void => {
      const appDensity = nextDensity as GridDensityType;
      toolbar?.onDensityChange?.(appDensity);
      if (hasInternalPreferenceStore) preference.setDensity(appDensity);
    };

    const handleFilterModelChange = (model: SuperDataGridFilterModel): void => {
      const nextFilterGroup = modelToFilterGroup(model);
      if (toolbar?.onFiltersChange) {
        toolbar.onFiltersChange(nextFilterGroup);
        setPaginationModel?.((current) => ({
          ...current,
          start: 0,
          end: current.pageSize,
        }));
      } else if (hasInternalPreferenceStore) {
        preference.setActiveFilterModel(nextFilterGroup);
        preference.persist({ activeFilterModel: nextFilterGroup });
      } else {
        originalFilterChange?.(model, {} as GridCallbackDetails<"filter">);
      }
    };

    const handlePaginationModelChange = (model: GridPaginationModel): void => {
      originalPaginationChange?.(model, {} as GridCallbackDetails<"pagination">);
      if (setPaginationModel && paginationModelState && !originalPaginationChange) {
        setPaginationModel((current) => ({
          ...current,
          pageSize: model.pageSize,
          start: model.page * model.pageSize,
          end: (model.page + 1) * model.pageSize,
        }));
      } else if (!paginationModelState && !suppliedPaginationModel) {
        setClientPaginationModel(model);
      }
      if (
        hasInternalPreferenceStore &&
        model.pageSize !== preference.pageSize
      ) {
        preference.setPageSize(model.pageSize);
      }
    };

    const handleSortModelChange = (model: GridSortModel): void => {
      originalSortChange?.(model, {} as GridCallbackDetails);
      if (hasInternalPreferenceStore) preference.setSortModel(model);
    };

    const handleColumnVisibilityChange = (
      model: GridColumnVisibilityModel,
    ): void => {
      if (toolbar?.onColumnVisibilityChange) {
        toolbar.onColumnVisibilityChange(model);
      } else {
        originalVisibilityChange?.(model, {} as GridCallbackDetails);
      }
      if (hasInternalPreferenceStore) preference.setColumnVisibilityModel(model);
    };

    const handleIncludeDeletedChange = (checked: boolean): void => {
      if (toolbar?.onIncludeDeletedChange) {
        toolbar.onIncludeDeletedChange(checked);
      } else if (hasInternalPreferenceStore) {
        preference.setIncludeDeleted(checked);
        preference.persist({ includeDeleted: checked });
      }
    };

    const handleResetToDefault = async (): Promise<void> => {
      const requestId = ++preferenceResetRequest.current;
      await toolbar?.onResetToDefault?.();
      if (requestId !== preferenceResetRequest.current) return;
      if (hasInternalPreferenceStore) {
        await preference.reset();
        if (requestId !== preferenceResetRequest.current) return;
        setClientPaginationModel({ page: 0, pageSize: defaultPageSize });
      }
    };

    const toolbarFilterControlled =
      toolbar?.activeFilterGroup != null || preferenceEnabled || suppliedFilterModel != null;
    const resolvedFilterMode =
      suppliedFilterMode ??
      (toolbarFilterControlled || originalFilterChange ? "server" : "client");
    const resolvedPaginationMode =
      suppliedPaginationMode ??
      (paginationModelState != null ||
      suppliedPaginationModel != null ||
      originalPaginationChange != null
        ? "server"
        : "client");
    const resolvedSortingMode =
      suppliedSortingMode ?? (originalSortChange ? "server" : "client");

    const columnFields = React.useMemo(
      () => columns.map((column) => column.field),
      [columns],
    );
    const columnConfiguration = React.useMemo(
      () =>
        Object.fromEntries(
          columns.map((column) => {
            const colSpan = column.colSpan;
            return [
              column.field,
              {
              headerName:
                typeof column.headerName === "string"
                  ? column.headerName
                  : column.field,
              description: column.description,
              width: column.width,
              minWidth: column.minWidth,
              maxWidth: column.maxWidth,
              flex: column.flex,
              align: column.align,
              headerAlign: column.headerAlign,
              sortable: column.sortable,
              hideable: column.hideable,
              ...(typeof column.cellClassName === "string"
                ? { cellClassName: column.cellClassName }
                : {}),
              ...(typeof column.headerClassName === "string"
                ? { headerClassName: column.headerClassName }
                : {}),
              colSpan:
                typeof colSpan === "function"
                  ? (
                      value: unknown,
                      row: GridValidRowModel,
                      _gridColumn: { field: string },
                      apiRef: Parameters<GridColSpanFn>[3],
                    ) => colSpan(value, row, column, apiRef)
                  : colSpan,
              },
            ];
          }),
        ),
      [columns],
    );
    const packageCells = React.useMemo(
      () => makeCellComponents(columns, cellComponents, columnTypes),
      [cellComponents, columnTypes, columns],
    );
    const packageColumnOptions = React.useMemo(
      () => Object.fromEntries(columns.map((column) => {
        const provided = columnOptions?.[column.field];
        const valueGetter = column.valueGetter as
          | ((value: unknown, row: GridValidRowModel, column: GridColDef) => unknown)
          | undefined;
        return [column.field, {
          ...provided,
          ...(!provided?.valueGetter && valueGetter
            ? {
                valueGetter: (value: unknown, row: Readonly<Record<string, unknown>>) =>
                  valueGetter(value, row as GridValidRowModel, column),
              }
            : {}),
        }];
      })),
      [columns, columnOptions],
    );
    const grouping = React.useMemo(
      () => toColumnGroupingModel(columnGroupingModel),
      [columnGroupingModel],
    );
    const packageEstimatedRowHeight = React.useCallback(
      (params: GridRowHeightParams): number =>
        getEstimatedRowHeight?.(params) ?? rowHeight ?? 76,
      [getEstimatedRowHeight, rowHeight],
    );
    const packageSlots = React.useMemo(
      () => ({
        ...(slots?.noRowsOverlay ? { noRowsOverlay: slots.noRowsOverlay } : {}),
        ...(slots?.loadingOverlay ? { loadingOverlay: slots.loadingOverlay } : {}),
      }),
      [slots?.noRowsOverlay, slots?.loadingOverlay],
    );
    const hostActions = (
        <SuperDataGridHostActions
        labels={labels.hostActions}
        customActions={toolbar?.customActionButtons}
        bulkItems={toolbar?.bulkActionItems}
        bulkTestId={toolbar?.bulkActionTestId}
        bulkColor={toolbar?.bulkActionColor}
        bulkActiveVariant={toolbar?.bulkActionActiveVariant}
        bulkActiveColor={toolbar?.bulkActionActiveColor}
        bulkLabel={toolbar?.bulkActionLabel}
        selectionCount={toolbar?.selectionCount}
      />
    );
    const beforeTableContent = beforeTable;
    let resolvedMinHeight = minHeight;
    if (resolvedMinHeight == null && !embedded) {
      resolvedMinHeight = autoHeight || hideFooter ? 420 : 800;
    }

    return (
      <Box
        ref={containerRef}
        className={className}
        data-test-id={dataTestId}
      >
        <SuperDataGrid
          className={className}
          gridClassName={gridClassName}
          cellClassName={cellClassName}
          columnHeaderClassName={columnHeaderClassName}
          rowClassName={rowClassName}
          columns={columnFields}
          imageGalleryLabels={imageGalleryLabels}
          labels={labels}
          columnConfiguration={columnConfiguration}
          columnGroupingModel={grouping}
          columnTypes={columnTypes}
          columnOptions={packageColumnOptions}
          filterFields={filterFields}
          filterFieldsMode={filterFieldsMode}
          cellComponents={packageCells}
          data={rows}
          onRowsApiReady={onRowsApiReady}
          minHeight={resolvedMinHeight}
          height={height}
          workspacePadding={workspacePadding}
          embedded={embedded}
          embeddedFrame={embeddedFrame}
          columnHeaderHeight={columnHeaderHeight}
          cardHeaderActions={cardHeaderActions}
          beforeTable={beforeTableContent}
          toolbarActions={hostActions}
          toolbarActionsPlacement={
            toolbarActionsPlacement ?? toolbar?.hostActionsPlacement
          }
          onResetToDefault={
            toolbar?.onResetToDefault ? handleResetToDefault : undefined
          }
          density={effectiveDensity}
          onDensityChange={handleDensityChange}
          filterMode={resolvedFilterMode}
          paginationMode={resolvedPaginationMode}
          sortingMode={resolvedSortingMode}
          rowCount={totalCount ?? muiRowCount ?? rows.length}
          paginationModel={effectivePaginationModel}
          onPaginationModelChange={handlePaginationModelChange}
          filterModel={effectiveFilterModel}
          onFilterModelChange={handleFilterModelChange}
          sortModel={effectiveSortModel}
          onSortModelChange={handleSortModelChange}
          columnVisibilityModel={effectiveColumnVisibilityModel}
          additionalColumnVisibilityOptions={toolbar?.additionalColumnVisibilityOptions}
          onColumnVisibilityModelChange={handleColumnVisibilityChange}
          pageSizeOptions={resolvedPageSizeOptions}
          dataGridSlots={packageSlots}
          hideToolbar={!showToolbar}
          rowHeight={rowHeight}
          uniformRowHeight={uniformRowHeight}
          getRowHeight={getRowHeight}
          getEstimatedRowHeight={
            getEstimatedRowHeight
              ? packageEstimatedRowHeight
              : undefined
          }
          getRowClassName={getRowClassName}
          animateRowEnter={animateRowEnter}
          animateRowExit={animateRowExit}
          loading={loading}
          hideFooter={hideFooter}
          hideFooterSelectedRowCount={hideFooterSelectedRowCount}
          views={views}
          hideViews={hideViews ?? views == null}
          canAddViews={canAddViews}
          canEditViews={canEditViews}
          canDeleteViews={canDeleteViews}
          selectedViewId={selectedViewId}
          separateViewFilters={separateViewFilters}
          onSelectedViewChange={onSelectedViewChange}
          onViewsChange={onViewsChange}
          onViewAdded={onViewAdded}
          onViewUpdated={onViewUpdated}
          onViewDeleted={onViewDeleted}
          onViewsOpenChange={onViewsOpenChange}
          onAddViewOpenChange={onAddViewOpenChange}
          onFilterPanelOpenChange={onFilterPanelOpenChange}
          checkboxSelection={checkboxSelection}
          showCheckboxes={showCheckboxes}
          showActionsColumn={showActionsColumn}
          actionColumnFields={actionColumnFields}
          rowSelectionModel={rowSelectionModel as GridRowSelectionModel | undefined}
          onRowSelectionModelChange={(model) =>
            onRowSelectionModelChange?.(model, {} as GridCallbackDetails)
          }
          isRowSelectable={
            isRowSelectable
              ? ({ row }) =>
                  isRowSelectable({ row, id: row.id } as Parameters<NonNullable<typeof isRowSelectable>>[0])
              : undefined
          }
          hideCheckboxForUnselectableRows={hideCheckboxForUnselectableRows}
          disableRowSelectionExcludeModel={disableRowSelectionExcludeModel}
          getRowId={getRowId}
          selectionLabel={selectionLabel}
          getAllRows={getAllRows}
          getAllData={getAllData}
          includeDeleted={toolbar?.includeDeleted ?? preference.includeDeleted}
          onIncludeDeletedChange={
            toolbar?.onIncludeDeletedChange || hasInternalPreferenceStore
              ? handleIncludeDeletedChange
              : undefined
          }
          hideIncludeDeleted={toolbar?.hideIncludeDeleted ?? !toolbar?.onIncludeDeletedChange}
          onExport={onExport}
          onAction={onAction}
          onBulkDelete={onBulkDelete}
          bulkDeleteLabel={bulkDeleteLabel}
          hideBulkDelete={hideBulkDelete}
        />
      </Box>
    );
  },
);

StyledDataGrid.displayName = "StyledDataGrid";
