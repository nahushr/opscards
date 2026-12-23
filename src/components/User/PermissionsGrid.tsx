import { forwardRef, useMemo } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import type { OpsGridColumnsConfig } from "../../models";
import { createEntityGrid, type EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridActionType, SuperDataGridCellProps, SuperDataGridFilterField } from "../Tables/types";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { GridChip } from "../Grid/GridChip";
import { PermissionDetailsCell, getPermissionCategoryColor } from "../Grid/PermissionDetailsCell";
import { toast } from "../Toast";

export const PERMISSIONS_GRID_COLUMNS = {
  PERMISSION_DETAILS: "permissionDetails",
  CODE_AND_CATEGORY: "codeAndCategory",
  ACTIONS: "actions",
} as const;

export type PermissionsGridColumn = typeof PERMISSIONS_GRID_COLUMNS[keyof typeof PERMISSIONS_GRID_COLUMNS];
export type PermissionsGridColumnsConfig = OpsGridColumnsConfig<PermissionsGridColumn>;
export type PermissionsGridServerRequest = GridServerRequestPayload;

/** Canonical Permission catalog filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PERMISSION_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "permissionName", headerName: "Permission Name", type: "string" },
  { field: "permissionCode", headerName: "Permission Code", type: "string" },
  { field: "category", headerName: "Category", type: "string" },
  { field: "description", headerName: "Description", type: "string" },
];

const permissionActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 0.75,
  minWidth: 220,
  sortable: false,
  filterable: false,
};

const defaultPermissionColumns: GridColDef[] = [
  { field: "permissionDetails", headerName: "Permission Details", flex: 2.0, minWidth: 380 },
  { field: "codeAndCategory", headerName: "Code & Category", flex: 1.2, minWidth: 260, sortable: false },
  permissionActionColumn,
];

const PermissionsGridBase = createEntityGrid("permissions", defaultPermissionColumns, {});

export interface PermissionsGridActionHandlers {
  onView?: (permissionId: string | number, row?: GridValidRowModel) => void;
  onEdit?: (permissionId: string | number, row?: GridValidRowModel) => void;
  onShare?: (permissionId: string | number, row?: GridValidRowModel) => void;
}

export interface PermissionsGridProps extends EntityGridProps, PermissionsGridActionHandlers {
  /** Subset or extend the canonical PermissionsGrid columns. */
  columnsConfig?: PermissionsGridColumnsConfig;
  /** Maximum characters shown for description before truncating with a "See more" modal trigger. */
  descriptionPreviewLimit?: number;
  /** Default color for the permission code chip (overridden by `row.codeChipColor`). */
  codeChipColor?: string;
  /** Optional custom formatter for the permission code chip text (overridden by `row.codeChipLabel`). */
  getCodeChipLabel?: (row: GridValidRowModel) => string;
  /** Default color for the category chip (overridden by `row.categoryChipColor` / `categoryChipColors`). */
  categoryChipColor?: string;
  /** Optional map of category name -> chip color. */
  categoryChipColors?: Readonly<Record<string, string>>;
  /** Optional custom formatter for the category chip text (overridden by `row.categoryChipLabel`). */
  getCategoryChipLabel?: (row: GridValidRowModel) => string;
  /** Built-in header CTA for adding a permission policy. */
  onAddPermission?: () => void;
  addPermissionLabel?: string;
  /** Built-in header CTA for importing permissions. */
  onImportPermissions?: () => void;
  importPermissionsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: PermissionsGridServerRequest) => void;
}

function buildPermissionActionsCell(
  handlers: PermissionsGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function PermissionActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const permissionId = row.permissionId ?? row.id;
    const label = String(row.permissionName ?? row.permissionCode ?? `#${permissionId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: PermissionsGridActionHandlers[keyof PermissionsGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(permissionId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `permission-action-view-${permissionId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing permission ${label}`)),
      },
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlinedIcon fontSize="small" />,
        dataTestId: `permission-action-edit-${permissionId}`,
        onClick: () => dispatchAction("edit", handlers.onEdit, () => toast.info(`Editing permission ${label}`)),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `permission-action-share-${permissionId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied link for ${label}`)),
      },
    ];
    return <GridActionsCell actions={actions} />;
  };
}

/** Prop-driven Enterprise Permissions DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const PermissionsGrid = forwardRef<HTMLDivElement, PermissionsGridProps>(
  function PermissionsGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      descriptionPreviewLimit = 140,
      codeChipColor = "#334e44",
      getCodeChipLabel,
      categoryChipColor,
      categoryChipColors,
      getCategoryChipLabel,
      checkboxSelection = false,
      gridKey,
      minHeight = 680,
      height,
      filterFields = [...DEFAULT_PERMISSION_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-permissions-grid",
      onAddPermission,
      addPermissionLabel = "Add Permission",
      onImportPermissions,
      importPermissionsLabel = "Import Permissions",
      onView,
      onEdit,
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
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols = !columns && visibleColumns?.length
        ? visibleColumns
            .map((field) => defaultPermissionColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultPermissionColumns);
      return additionalColumns?.length
        ? [
            ...baseCols.filter((c) => c.field !== "actions"),
            ...additionalColumns,
            ...baseCols.filter((c) => c.field === "actions"),
          ]
        : baseCols;
    }, [columns, columnsConfig]);

    const resolvedCellComponents = useMemo(
      () => ({
        ...props.cellComponents,
        permissionDetails: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <PermissionDetailsCell
            name={String(row.permissionName ?? row.name ?? row.permissionCode ?? "Permission")}
            description={row.description ? String(row.description) : undefined}
            descriptionPreviewLimit={descriptionPreviewLimit}
            testId={`${dataTestId}-details-${String(row.id ?? row.permissionId ?? "")}`}
          />
        ),
        codeAndCategory: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const rawCode = String(row.permissionCode ?? row.code ?? "").trim();
          const rawCategory = String(row.category ?? "").trim();
          const codeText =
            typeof row.codeChipLabel === "string" && row.codeChipLabel.trim()
              ? row.codeChipLabel
              : getCodeChipLabel
                ? getCodeChipLabel(row)
                : rawCode;
          const categoryText =
            typeof row.categoryChipLabel === "string" && row.categoryChipLabel.trim()
              ? row.categoryChipLabel
              : getCategoryChipLabel
                ? getCategoryChipLabel(row)
                : rawCategory;
          const resolvedCodeColor =
            typeof row.codeChipColor === "string" && row.codeChipColor.trim()
              ? row.codeChipColor
              : codeChipColor;
          const resolvedCategoryColor =
            typeof row.categoryChipColor === "string" && row.categoryChipColor.trim()
              ? row.categoryChipColor
              : typeof row.categoryColor === "string" && row.categoryColor.trim()
                ? row.categoryColor
                : categoryChipColors?.[rawCategory] ??
                  categoryChipColor ??
                  (rawCategory ? getPermissionCategoryColor(rawCategory) : "#0f766e");

          return (
            <div
              data-testid={`${dataTestId}-code-category-${String(row.id ?? row.permissionId ?? "")}`}
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 8,
                padding: "10px 4px",
              }}
            >
              {codeText && (
                <GridChip
                  label={codeText}
                  color={resolvedCodeColor}
                  variant="outlined"
                  size="small"
                />
              )}
              {categoryText && (
                <GridChip
                  label={categoryText}
                  color={resolvedCategoryColor}
                  variant="soft"
                  size="small"
                />
              )}
            </div>
          );
        },
        actions: buildPermissionActionsCell({ onView, onEdit, onShare }, props.onAction),
      }),
      [
        categoryChipColor,
        categoryChipColors,
        codeChipColor,
        dataTestId,
        descriptionPreviewLimit,
        getCategoryChipLabel,
        getCodeChipLabel,
        onEdit,
        onShare,
        onView,
        props.cellComponents,
        props.onAction,
      ],
    );

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddPermission,
      addLabel: addPermissionLabel,
      addTestIdSuffix: "add-permission",
      onImport: onImportPermissions,
      importLabel: importPermissionsLabel,
      importTestIdSuffix: "import-permissions",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <PermissionsGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          cellComponents={resolvedCellComponents}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-permissions"}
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
          getRowHeight={props.getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={props.getEstimatedRowHeight ?? (() => 120)}
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

PermissionsGrid.displayName = "PermissionsGrid";
