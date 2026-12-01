import { useContext, useEffect, useRef, useState } from "react";
import {
  Alert,
  Badge,
  CircularProgress,
  Divider,
  Snackbar,
  Tooltip,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import DensityMediumIcon from "@mui/icons-material/DensityMedium";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import FilterListIcon from "@mui/icons-material/FilterList";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import ViewSidebarIcon from "@mui/icons-material/ViewSidebar";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import {
  gridFilteredSortedRowIdsSelector,
  gridPaginatedVisibleSortedGridRowIdsSelector,
  useGridApiContext,
  useGridSelector,
  type GridDensity,
  type GridRowId,
  type GridValidRowModel,
} from "@mui/x-data-grid";
import { SuperDataGridContext } from "../context/SuperDataGridContext";
import { AppButton, AppCheckbox, AppFormControlLabel, AppMenuItem } from "../../Primitives/inputs";
import { AppListItemIcon, AppListItemText, AppListSubheader, AppMenu } from "../../Primitives/navigation";
import SuperDataGridExportScopeDialog from "./SuperDataGridExportScopeDialog";
import { exportGridData, type ExportFormat } from "../utils/export";
import styles from "../styles/toolbar.module.css";

const toolbarButtonClasses =
  "tw:min-h-9 tw:rounded-xl tw:px-3 tw:py-1.5 tw:text-sm tw:font-medium tw:normal-case tw:tracking-normal tw:shadow-sm tw:transition-all tw:duration-200 tw:focus-visible:outline-none tw:focus-visible:ring-2 tw:focus-visible:ring-[#cffafe] tw:disabled:cursor-not-allowed tw:disabled:opacity-50";
const viewsToolbarButtonClasses =
  "tw:border-[#c4b5fd] tw:bg-[#f5f3ff] tw:text-[#6d28d9] tw:[&_.MuiButton-startIcon]:text-[#7c3aed] tw:hover:-translate-y-px tw:hover:border-[#8b5cf6] tw:hover:bg-[#ede9fe] tw:hover:text-[#5b21b6] tw:hover:shadow-md";
const utilityToolbarButtonClasses =
  "tw:border-slate-200 tw:bg-white tw:text-slate-700 tw:[&_.MuiButton-startIcon]:text-[#0e7490] tw:hover:-translate-y-px tw:hover:border-[#a5f3fc] tw:hover:bg-[#f0fdfa] tw:hover:text-[#0e7490] tw:hover:shadow-md";
const activeFilterToolbarButtonClasses =
  "tw:border-[#67e8f9] tw:bg-[#cffafe] tw:text-[#0e7490] tw:[&_.MuiButton-startIcon]:text-[#0e7490] tw:hover:border-[#67e8f9] tw:hover:bg-[#cffafe] tw:hover:text-[#0e7490]";
const clearSelectionToolbarButtonClasses =
  "tw:border-[#edc95b] tw:bg-[#fff8d7] tw:text-[#815100] tw:[&_.MuiButton-startIcon]:text-[#a66a00] tw:hover:border-[#dfb332] tw:hover:bg-[#fff1ad] tw:hover:text-[#714600]";
const resetToolbarButtonClasses =
  "tw:border-amber-300 tw:bg-amber-50 tw:text-amber-900 tw:[&_.MuiButton-startIcon]:text-amber-600 tw:hover:border-amber-300 tw:hover:bg-amber-100 tw:hover:text-amber-900";
const DENSITY_OPTIONS: Array<{ value: GridDensity }> = [
  { value: "compact" },
  { value: "standard" },
  { value: "comfortable" },
];

const EXPORT_FORMATS: Array<{ value: ExportFormat }> = [
  { value: "xlsx" },
  { value: "csv" },
  { value: "json" },
  { value: "sql" },
];

const formatLabel = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));

function rowsForIds(
  ids: readonly GridRowId[],
  rows: readonly GridValidRowModel[],
  columns: readonly { field: string }[],
): Record<string, unknown>[] {
  const rowById = new Map(rows.map((row) => [row.id, row] as const));
  return ids.flatMap((id) => {
    const row = rowById.get(id);
    if (row == null) return [];
    return [
      Object.fromEntries(columns.map((column) => [column.field, row[column.field]])),
    ];
  });
}

export default function SuperDataGridToolbar() {
  const apiRef = useGridApiContext();
  const filteredSortedRowIds = useGridSelector(
    apiRef,
    gridFilteredSortedRowIdsSelector,
  );
  const currentPageRowIds = useGridSelector(
    apiRef,
    gridPaginatedVisibleSortedGridRowIdsSelector,
  );
  const gridState = useContext(SuperDataGridContext);
  const [columnsAnchor, setColumnsAnchor] = useState<HTMLElement | null>(null);
  const [densityAnchor, setDensityAnchor] = useState<HTMLElement | null>(null);
  const [exportAnchor, setExportAnchor] = useState<HTMLElement | null>(null);
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null);
  const [scopeDialogOpen, setScopeDialogOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [bulkDeleteError, setBulkDeleteError] = useState<string | null>(null);
  const exportControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const abortExport = () => exportControllerRef.current?.abort();
    window.addEventListener("pagehide", abortExport);
    return () => {
      window.removeEventListener("pagehide", abortExport);
      abortExport();
    };
  }, []);

  useEffect(() => {
    if (!gridState?.checkboxSelection) return undefined;
    return apiRef.current.subscribeEvent(
      "headerSelectionCheckboxChange",
      ({ value }) => gridState.onHeaderSelectionIntent(value),
    );
  }, [apiRef, gridState?.checkboxSelection, gridState?.onHeaderSelectionIntent]);

  if (gridState == null) return null;

  const showFeature = (feature: "filter" | "columns" | "density" | "export" | "reset" | "views"): boolean => {
    if (feature === "filter" && gridState.disableFilter) return false;
    if (feature === "columns" && gridState.disableColumns) return false;
    if (feature === "density" && gridState.disableDensity) return false;
    if (feature === "export" && gridState.disableExport) return false;
    if (feature === "views" && (gridState.disableViews || gridState.hideViews)) return false;
    return gridState.toolbarFeatures == null || gridState.toolbarFeatures.includes(feature);
  };

  const countCompleteRules = (rules: readonly unknown[]): number =>
    rules.reduce<number>((count, rule) => {
      if (typeof rule !== "object" || rule === null) return count;
      if ("rules" in rule && Array.isArray(rule.rules)) {
        return count + countCompleteRules(rule.rules);
      }
      if (!("field" in rule) || !("operator" in rule)) return count;
      const field = rule.field;
      const operator = rule.operator;
      if (typeof field !== "string" || field.length === 0) return count;
      if (typeof operator !== "string" || operator.length === 0) return count;
      const valueOptional = operator === "isEmpty" || operator === "isNotEmpty";
      if (valueOptional || ("value" in rule && rule.value != null && String(rule.value).trim() !== "")) {
        return count + 1;
      }
      return count;
    }, 0);
  const activeFilterCount = gridState.filterModel.filterQuery
    ? countCompleteRules(gridState.filterModel.filterQuery.rules)
    : countCompleteRules(gridState.filterModel.items);
  const toggleableColumns = gridState.columns.filter(
    (column) => column.hideable !== false,
  );
  const additionalColumnVisibilityOptions =
    gridState.additionalColumnVisibilityOptions ?? [];
  const selectedColumnCount = toggleableColumns.filter(
    (column) => gridState.columnVisibilityModel[column.field] !== false,
  ).length + additionalColumnVisibilityOptions.filter((option) => option.visible).length;
  const exportColumns = gridState.columns
    .filter((column) => gridState.columnVisibilityModel[column.field] !== false)
    .map((column) => ({ field: column.field, headerName: column.headerName }));
  const serverSide =
    gridState.filterMode === "server" || gridState.paginationMode === "server";
  const labels = gridState.labels;
  const exportFormatLabel = exportFormat == null
    ? ""
    : labels.toolbar.exportFormats[exportFormat];

  const reportExport = (format: ExportFormat, scope: "currentPage" | "allMatching") => {
    gridState.onExport?.({
      format,
      scope,
      columns: exportColumns.map((column) => column.field),
      filterModel: gridState.filterModel,
      paginationModel: gridState.paginationModel,
      includeDeleted: gridState.includeDeleted,
    });
  };

  const updateColumnVisibility = (field: string, visible: boolean) => {
    const nextModel = { ...gridState.columnVisibilityModel };
    if (visible) {
      delete nextModel[field];
    } else {
      nextModel[field] = false;
    }
    gridState.onColumnVisibilityModelChange(nextModel);
  };

  const runExport = async (
    format: ExportFormat,
    selectedRows: Record<string, unknown>[],
    signal?: AbortSignal,
  ) => {
    setExportError(null);
    setIsExporting(true);
    const fileName = `export_${new Date().toISOString().slice(0, 10)}`;

    try {
      await exportGridData(format, exportColumns, selectedRows, fileName, signal);
    } catch (error) {
      if (!signal?.aborted) {
        setExportError(
          error instanceof Error ? error.message : labels.errors.exportCreate,
        );
      }
    } finally {
      setIsExporting(false);
    }
  };

  const chooseExportFormat = (format: ExportFormat) => {
    setExportAnchor(null);
    setExportFormat(format);
    if (serverSide) {
      setScopeDialogOpen(true);
      return;
    }

    reportExport(format, "allMatching");
    const rows = rowsForIds(
      filteredSortedRowIds,
      gridState.rows,
      exportColumns,
    );
    void runExport(format, rows);
  };

  const exportCurrentView = () => {
    if (exportFormat == null) return;
    setScopeDialogOpen(false);
    reportExport(exportFormat, "currentPage");
    const rows = rowsForIds(
      currentPageRowIds,
      gridState.rows,
      exportColumns,
    );
    void runExport(exportFormat, rows);
  };

  const exportAllData = async () => {
    if (exportFormat == null || gridState.getAllData == null) return;

    setScopeDialogOpen(false);
    reportExport(exportFormat, "allMatching");
    const controller = new AbortController();
    exportControllerRef.current?.abort();
    exportControllerRef.current = controller;
    setExportError(null);
    setIsExporting(true);

    try {
      const allRows = await gridState.getAllData({
        columns: exportColumns.map((column) => column.field),
        filterModel: gridState.filterModel,
        paginationModel: gridState.paginationModel,
        includeDeleted: gridState.includeDeleted,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      const selectedRows = allRows.map((row) => {
        const record = row as Record<string, unknown>;
        return Object.fromEntries(
          exportColumns.map((column) => [column.field, record[column.field]]),
        );
      });
      await runExport(exportFormat, selectedRows, controller.signal);
    } catch (error) {
      if (!controller.signal.aborted) {
        setExportError(
          error instanceof Error ? error.message : labels.errors.exportLoad,
        );
      }
    } finally {
      if (exportControllerRef.current === controller) {
        exportControllerRef.current = null;
      }
      setIsExporting(false);
    }
  };

  const closeScopeDialog = () => {
    setScopeDialogOpen(false);
    setExportFormat(null);
  };

  const deleteSelectedRows = async () => {
    if (isDeleting || gridState.selectionCount === 0) return;
    setBulkDeleteError(null);
    setIsDeleting(true);
    try {
      await gridState.onBulkDelete();
    } catch (error) {
      setBulkDeleteError(
        error instanceof Error ? error.message : labels.errors.bulkDelete,
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <div
        className={[
          styles.toolbar,
          gridState.embedded ? styles.toolbarEmbedded : "",
          "tw:relative tw:z-20 tw:w-full",
        ].filter(Boolean).join(" ")}
        role="toolbar"
        aria-label={labels.toolbar.accessibleName}
      >
        {gridState.toolbarActionsPlacement === "above" && gridState.toolbarActions != null && (
          <div className={styles.hostActionsAbove}>
            {gridState.toolbarActions}
          </div>
        )}
        <div className={`${styles.toolbarRow} ${styles.primaryToolbarRow}`} data-toolbar-row="primary">
          <div
            className={`${styles.actions} tw:flex tw:min-w-0 tw:flex-1 tw:items-center tw:gap-2`}
          >
            {showFeature("views") && !gridState.hideViews && (
              <Tooltip title={labels.toolbar.viewsTooltip}>
                <AppButton
                  size="small"
                  variant="outlined"
                  startIcon={<ViewSidebarIcon />}
                  className={`${styles.toolbarButton} ${toolbarButtonClasses} ${viewsToolbarButtonClasses}`}
                  data-grid-action="views"
                  data-testid={gridState.dataTestId ? `${gridState.dataTestId}-toolbar-views` : "grid-toolbar-views"}
                  aria-pressed={gridState.viewsOpen}
                  onClick={() => { gridState.onToolbarActionClick?.("views"); gridState.onToggleViews(); }}
                >
                  {labels.toolbar.views}
                </AppButton>
              </Tooltip>
            )}
            {showFeature("filter") && <Tooltip title={labels.toolbar.filterTooltip}>
              <Badge
                badgeContent={activeFilterCount}
                color="primary"
                className={`${styles.filterBadge} tw:relative tw:z-30 tw:overflow-visible tw:[&_.MuiBadge-badge]:z-10 tw:[&_.MuiBadge-badge]:border-2 tw:[&_.MuiBadge-badge]:border-white tw:[&_.MuiBadge-badge]:bg-[#0e7490] tw:[&_.MuiBadge-badge]:font-bold tw:[&_.MuiBadge-badge]:text-white`}
              >
                <AppButton
                  size="small"
                  variant="outlined"
                  startIcon={<FilterListIcon />}
                  data-testid={gridState.dataTestId ? `${gridState.dataTestId}-toolbar-filter` : "grid-toolbar-filter"}
                  className={`${styles.toolbarButton} ${toolbarButtonClasses} ${activeFilterCount > 0 ? activeFilterToolbarButtonClasses : utilityToolbarButtonClasses}`}
                  onClick={() => { gridState.onToolbarActionClick?.("filter"); gridState.onFilterClick(); }}
                >
                  {labels.toolbar.filter}
                </AppButton>
              </Badge>
            </Tooltip>}

            {showFeature("columns") && (toggleableColumns.length > 0 || additionalColumnVisibilityOptions.length > 0) && (
              <Tooltip title={formatLabel(labels.toolbar.columnsTooltipTemplate, { count: selectedColumnCount })}>
                <AppButton
                  size="small"
                  variant="outlined"
                  startIcon={<ViewColumnIcon />}
                  data-testid={gridState.dataTestId ? `${gridState.dataTestId}-toolbar-columns` : "grid-toolbar-columns"}
                  className={`${styles.toolbarButton} ${toolbarButtonClasses} ${utilityToolbarButtonClasses}`}
                  aria-label={formatLabel(labels.toolbar.columnsAriaTemplate, { count: selectedColumnCount })}
                  aria-haspopup="true"
                  aria-expanded={columnsAnchor ? "true" : undefined}
                  onClick={(event) => { gridState.onToolbarActionClick?.("columns"); setColumnsAnchor(event.currentTarget); }}
                >
                  {labels.toolbar.columns}
                </AppButton>
              </Tooltip>
            )}
            <AppMenu
              anchorEl={columnsAnchor}
              open={Boolean(columnsAnchor)}
              onClose={() => setColumnsAnchor(null)}
            >
              {toggleableColumns.map((column) => (
                <AppMenuItem key={column.field}>
                  <AppFormControlLabel
                    control={
                      <AppCheckbox
                        size="small"
                        checked={gridState.columnVisibilityModel[column.field] !== false}
                        onChange={(event) =>
                          updateColumnVisibility(column.field, event.target.checked)
                        }
                      />
                    }
                    label={column.headerName ?? column.field}
                  />
                </AppMenuItem>
              ))}
              {additionalColumnVisibilityOptions.length > 0 && (
                <>
                  {toggleableColumns.length > 0 && <Divider />}
                  <AppListSubheader disableSticky>{labels.toolbar.additionalColumns}</AppListSubheader>
                  {additionalColumnVisibilityOptions.map((option) => (
                    <AppMenuItem key={option.id}>
                      <AppFormControlLabel
                        control={
                          <AppCheckbox
                            size="small"
                            checked={option.visible}
                            onChange={(event) =>
                              option.onVisibilityChange(event.target.checked)
                            }
                          />
                        }
                        label={option.label}
                      />
                    </AppMenuItem>
                  ))}
                </>
              )}
            </AppMenu>

            {showFeature("density") && (
              <>
                <Tooltip title={labels.toolbar.densityTooltip}>
                  <AppButton
                    size="small"
                    variant="outlined"
                    startIcon={<DensityMediumIcon />}
                    data-testid={gridState.dataTestId ? `${gridState.dataTestId}-toolbar-density` : "grid-toolbar-density"}
                    className={`${styles.toolbarButton} ${toolbarButtonClasses} ${utilityToolbarButtonClasses}`}
                    aria-haspopup="true"
                    aria-expanded={densityAnchor ? "true" : undefined}
                    onClick={(event) => { gridState.onToolbarActionClick?.("density"); setDensityAnchor(event.currentTarget); }}
                  >
                    {labels.toolbar.density}
                  </AppButton>
                </Tooltip>
                <AppMenu
                  anchorEl={densityAnchor}
                  open={Boolean(densityAnchor)}
                  onClose={() => setDensityAnchor(null)}
                  anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                  transformOrigin={{ vertical: "top", horizontal: "left" }}
                >
                  {DENSITY_OPTIONS.map((option) => (
                    <AppMenuItem
                      key={option.value}
                      onClick={() => {
                        gridState.onDensityChange(option.value);
                        setDensityAnchor(null);
                      }}
                    >
                      <AppListItemIcon>
                        {gridState.density === option.value ? (
                          <CheckIcon fontSize="small" />
                        ) : null}
                      </AppListItemIcon>
                      <AppListItemText>{labels.toolbar.densityOptions[option.value]}</AppListItemText>
                    </AppMenuItem>
                  ))}
                </AppMenu>
              </>
            )}

            {showFeature("export") && (
              <>
                <Tooltip title={isExporting ? labels.toolbar.exportingTooltip : labels.toolbar.exportTooltip}>
                  <span>
                    <AppButton
                      size="small"
                      variant="outlined"
                      data-testid={gridState.dataTestId ? `${gridState.dataTestId}-toolbar-export` : "grid-toolbar-export"}
                      startIcon={
                        isExporting ? (
                          <CircularProgress size={14} color="inherit" />
                        ) : (
                          <FileDownloadIcon />
                        )
                      }
                      className={`${styles.toolbarButton} ${toolbarButtonClasses} ${utilityToolbarButtonClasses}`}
                      aria-haspopup="menu"
                      aria-expanded={exportAnchor ? "true" : undefined}
                      disabled={isExporting}
                      onClick={(event) => { gridState.onToolbarActionClick?.("export"); setExportAnchor(event.currentTarget); }}
                    >
                      {isExporting ? labels.toolbar.exporting : labels.toolbar.export}
                    </AppButton>
                  </span>
                </Tooltip>
                <AppMenu
                  anchorEl={exportAnchor}
                  open={Boolean(exportAnchor)}
                  onClose={() => setExportAnchor(null)}
                  anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
                  transformOrigin={{ vertical: "top", horizontal: "left" }}
                >
                  {EXPORT_FORMATS.map((format) => (
                    <AppMenuItem
                      key={format.value}
                      onClick={() => chooseExportFormat(format.value)}
                    >
                      {labels.toolbar.exportFormats[format.value]}
                    </AppMenuItem>
                  ))}
                </AppMenu>
              </>
            )}
            {showFeature("reset") && gridState.onResetToDefault != null && (
              <AppButton
                size="small"
                variant="outlined"
                startIcon={<RestartAltIcon />}
                className={`${styles.toolbarButton} ${toolbarButtonClasses} ${resetToolbarButtonClasses}`}
                onClick={() => void gridState.onResetToDefault?.()}
                data-testid="super-data-grid-reset-default-button"
              >
                {labels.toolbar.resetToDefault}
              </AppButton>
            )}
          </div>
          <div
            className={`${styles.trailingActions} tw:flex tw:flex-wrap tw:items-center tw:justify-end tw:gap-2`}
          >
            {gridState.toolbarActionsPlacement !== "above" && gridState.toolbarActions}
          </div>
        </div>
        {(gridState.checkboxSelection && gridState.selectionCount > 0 ||
          gridState.canBulkDelete && gridState.selectionCount > 0 ||
          gridState.showIncludeDeleted) && (
          <div className={`${styles.toolbarRow} ${styles.secondaryToolbarRow}`} data-toolbar-row="selection">
            <div className={styles.secondaryActions}>
              <div className={styles.selectionActions}>
                {gridState.checkboxSelection && gridState.selectionCount > 0 && (
                  <Tooltip title={formatLabel(labels.toolbar.clearSelectionTemplate, { count: gridState.selectionCount })}>
                    <span className={styles.clearSelectionAction}>
                      <AppButton
                        size="small"
                        variant="outlined"
                        startIcon={<ClearAllIcon />}
                        className={`${styles.toolbarButton} ${styles.clearSelectionButton} ${toolbarButtonClasses} ${clearSelectionToolbarButtonClasses}`}
                        data-grid-action="clear-selection"
                        onClick={gridState.onClearSelection}
                        aria-label={formatLabel(labels.toolbar.clearSelectionTemplate, { count: gridState.selectionCount })}
                      >
                        {labels.toolbar.clearSelection}
                      </AppButton>
                      <span className={styles.selectionCountBadge} aria-hidden="true">
                        {gridState.selectionCount}
                      </span>
                    </span>
                  </Tooltip>
                )}
              </div>
              <div className={styles.secondaryTrailingActions}>
                {gridState.canBulkDelete && gridState.selectionCount > 0 && (
              <Tooltip
                title={
                  gridState.selectionCount > 0
                    ? formatLabel(labels.toolbar.selectedRowsTooltipTemplate, { count: gridState.selectionCount, item: gridState.selectionLabel })
                    : labels.toolbar.enableBulkDeleteHint
                }
              >
                <span
                  className={
                    gridState.selectionCount === 0 || isDeleting
                      ? styles.bulkDeleteTooltipTargetDisabled
                      : styles.bulkDeleteTooltipTarget
                  }
                >
                  <AppButton
                    size="small"
                    variant="outlined"
                    startIcon={
                      isDeleting ? (
                        <CircularProgress size={14} color="inherit" />
                      ) : (
                        <DeleteOutlineIcon />
                      )
                    }
                    className={`${styles.toolbarButton} ${styles.bulkDeleteButton} ${toolbarButtonClasses}`}
                    disabled={gridState.selectionCount === 0 || isDeleting}
                    data-grid-action="bulk-delete"
                    onClick={() => void deleteSelectedRows()}
                  >
                    {isDeleting ? labels.toolbar.bulkDeleteWorking : gridState.bulkDeleteLabel}
                    {gridState.selectionCount > 0 ? ` (${gridState.selectionCount})` : ""}
                  </AppButton>
                </span>
              </Tooltip>
                )}
                {gridState.showIncludeDeleted && (
              <AppFormControlLabel
                className={`${styles.includeDeletedLabel} tw:m-0 tw:rounded-xl tw:px-2 tw:py-1 tw:text-sm tw:font-medium tw:text-slate-600 tw:transition-colors tw:hover:bg-slate-100`}
                control={
                  <AppCheckbox
                    size="small"
                    className="tw:rounded-lg tw:text-slate-500 tw:hover:bg-blue-50"
                    checked={gridState.includeDeleted}
                    onChange={(event) =>
                      gridState.onIncludeDeletedChange?.(event.target.checked)
                    }
                  />
                }
                label={labels.toolbar.includeDeleted}
              />
                )}
              </div>
            </div>
          </div>
        )}
        {gridState.beforeTable != null && (
          <div className={styles.beforeTableContent}>
            {gridState.beforeTable}
          </div>
        )}
      </div>

      <SuperDataGridExportScopeDialog
        labels={labels.exportDialog}
        open={scopeDialogOpen}
        formatLabel={exportFormatLabel}
        canExportAllData={gridState.getAllData != null}
        onClose={closeScopeDialog}
        onCurrentView={exportCurrentView}
        onAllData={() => void exportAllData()}
      />

      <Snackbar
        open={exportError != null}
        autoHideDuration={5000}
        onClose={() => setExportError(null)}
      >
        <Alert severity="error" onClose={() => setExportError(null)}>
          {exportError}
        </Alert>
      </Snackbar>
      <Snackbar
        open={bulkDeleteError != null}
        autoHideDuration={5000}
        onClose={() => setBulkDeleteError(null)}
      >
        <Alert severity="error" onClose={() => setBulkDeleteError(null)}>
          {bulkDeleteError}
        </Alert>
      </Snackbar>
    </>
  );
}
