import { forwardRef, useMemo } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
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
import { toast } from "../Toast";

export const USERS_GRID_COLUMNS = {
  USER_ID: "userId",
  USER_DETAILS: "userDetails",
  ROLE: "role",
  USER_GROUPS: "userGroups",
  ACCOUNT_STATUS: "accountStatus",
  LAST_LOGIN: "lastLogin",
  CREATED_AT: "createdAt",
  ACTIONS: "actions",
} as const;

export type UsersGridColumn = typeof USERS_GRID_COLUMNS[keyof typeof USERS_GRID_COLUMNS];
export type UsersGridColumnsConfig = OpsGridColumnsConfig<UsersGridColumn>;
export type UsersGridServerRequest = GridServerRequestPayload;

/** Canonical User directory filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_USER_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "userId", headerName: "User ID", type: "number" },
  { field: "name", headerName: "Full Name", type: "string", parentField: "userDetails", nestedPath: "name" },
  { field: "email", headerName: "Email", type: "string", parentField: "userDetails", nestedPath: "email" },
  { field: "role", headerName: "Role", type: "string" },
  { field: "userGroups", headerName: "User Groups", type: "string" },
  { field: "accountStatus", headerName: "Account Status", type: "string" },
  { field: "lastLogin", headerName: "Last Login", type: "dateTime" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

const userActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 1.0,
  minWidth: 260,
  sortable: false,
  filterable: false,
};

const defaultUserColumns: GridColDef[] = [
  { field: "userId", headerName: "User ID", minWidth: 96 },
  { field: "userDetails", headerName: "User", flex: 1.65, minWidth: 320 },
  { field: "role", headerName: "Role", type: "string", flex: 0.95, minWidth: 160 },
  { field: "userGroups", headerName: "User Groups", flex: 1.2, minWidth: 200 },
  { field: "accountStatus", headerName: "Status", type: "string", flex: 0.9, minWidth: 140 },
  { field: "lastLogin", headerName: "Last Login", type: "dateTime", flex: 1.15, minWidth: 190 },
  { field: "createdAt", headerName: "Created At", type: "dateTime", flex: 1.15, minWidth: 190 },
  userActionColumn,
];

const UsersGridBase = createEntityGrid("users", defaultUserColumns, {
  userDetails: "user",
  userGroups: "badgeList",
  accountStatus: "badge",
  lastLogin: "dateTime",
  createdAt: "dateTime",
});

export interface UsersGridActionHandlers {
  onView?: (userId: string | number, row?: GridValidRowModel) => void;
  onEdit?: (userId: string | number, row?: GridValidRowModel) => void;
  onToggleActive?: (userId: string | number, row?: GridValidRowModel) => void;
  onShare?: (userId: string | number, row?: GridValidRowModel) => void;
}

function buildUserActionsCell(
  handlers: UsersGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function UserActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const userId = row.userId ?? row.id;
    const isDeleted = Boolean(row.isDeleted);
    const userLabel = String(row.name ?? row.userDetails?.name ?? row.email ?? `#${userId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: UsersGridActionHandlers[keyof UsersGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(userId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `user-action-view-${userId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing user ${userLabel}`)),
      },
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlinedIcon fontSize="small" />,
        dataTestId: `user-action-edit-${userId}`,
        onClick: () => dispatchAction("edit", handlers.onEdit, () => toast.info(`Editing user ${userLabel}`)),
      },
      {
        key: isDeleted ? "activate" : "deactivate",
        label: isDeleted ? "Activate" : "Deactivate",
        icon: isDeleted ? <CheckCircleOutlineOutlinedIcon fontSize="small" /> : <CancelOutlinedIcon fontSize="small" />,
        color: isDeleted ? "success" : "error",
        dataTestId: `user-action-${isDeleted ? "activate" : "deactivate"}-${userId}`,
        onClick: () =>
          dispatchAction("delete", handlers.onToggleActive, () =>
            toast.info(`${isDeleted ? "Activated" : "Deactivated"} user ${userLabel}`),
          ),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `user-action-share-${userId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied profile link for ${userLabel}`)),
      },
    ];
    return <GridActionsCell actions={actions} />;
  };
}

export interface UsersGridProps extends EntityGridProps, UsersGridActionHandlers {
  /** Subset or extend the canonical UsersGrid columns. */
  columnsConfig?: UsersGridColumnsConfig;
  /** Built-in header CTA for inviting/adding a user. */
  onAddUser?: () => void;
  addUserLabel?: string;
  /** Built-in header CTA for importing users. */
  onImportUsers?: () => void;
  importUsersLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: UsersGridServerRequest) => void;
}

/** Prop-driven Enterprise Users DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const UsersGrid = forwardRef<HTMLDivElement, UsersGridProps>(
  function UsersGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 880,
      height,
      filterFields = [...DEFAULT_USER_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-users-grid",
      onAddUser,
      addUserLabel = "Add User",
      onImportUsers,
      importUsersLabel = "Import Users",
      onView,
      onEdit,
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
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols = !columns && visibleColumns?.length
        ? visibleColumns
            .map((field) => defaultUserColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultUserColumns);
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
        actions: buildUserActionsCell(
          { onView, onEdit, onToggleActive, onShare },
          props.onAction,
        ),
      }),
      [props.cellComponents, props.onAction, onView, onEdit, onToggleActive, onShare],
    );

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddUser,
      addLabel: addUserLabel,
      addTestIdSuffix: "add-user",
      onImport: onImportUsers,
      importLabel: importUsersLabel,
      importTestIdSuffix: "import-users",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <UsersGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          cellComponents={resolvedCellComponents}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-users"}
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
          getEstimatedRowHeight={props.getEstimatedRowHeight ?? (() => 130)}
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

UsersGrid.displayName = "UsersGrid";
