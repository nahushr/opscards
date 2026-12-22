import { forwardRef, useMemo, useState } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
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
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridResourceChipsCell } from "../Grid/GridResourceChipsCell";
import { OpsModalWithTabs, type OpsModalWithTabsLabels, type OpsModalWithTabsTab } from "../Dialog/OpsModalWithTabs";
import { UsersGrid, type UsersGridProps } from "./UsersGrid";
import { toast } from "../Toast";
import styles from "../../styles/grid.module.scss";

export const USER_GROUP_GRID_COLUMNS = {
  GROUP_DETAILS: "groupDetails",
  MEMBERS: "members",
  CREATED_BY: "createdBy",
  ACTIONS: "actions",
} as const;

export type UserGroupGridColumn = typeof USER_GROUP_GRID_COLUMNS[keyof typeof USER_GROUP_GRID_COLUMNS];
export type UserGroupGridColumnsConfig = OpsGridColumnsConfig<UserGroupGridColumn>;
export type UserGroupGridServerRequest = GridServerRequestPayload;

/** Canonical UserGroup filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_USER_GROUP_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "name", headerName: "Group Name", type: "string", parentField: "groupDetails", nestedPath: "name" },
  { field: "description", headerName: "Description", type: "string", parentField: "groupDetails", nestedPath: "description" },
  { field: "members", headerName: "Users", type: "number" },
  { field: "status", headerName: "Status", type: "string" },
  { field: "createdBy", headerName: "Created By", type: "string" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

const userGroupActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 1.0,
  minWidth: 260,
  sortable: false,
  filterable: false,
};

const defaultUserGroupColumns: GridColDef[] = [
  { field: "groupDetails", headerName: "Group Details", flex: 1.5, minWidth: 280 },
  { field: "members", headerName: "Users", flex: 0.95, minWidth: 220, sortable: false },
  { field: "createdBy", headerName: "Created By", flex: 1.35, minWidth: 340, sortable: false },
  userGroupActionColumn,
];

const UserGroupGridBase = createEntityGrid(
  "user-groups",
  defaultUserGroupColumns,
  {
    groupDetails: "titleDescription",
  },
  {
    groupDetails: { titleDescription: { descriptionField: "description" } },
  },
);

export interface UserGroupGridActionHandlers {
  onView?: (groupId: string | number, row?: GridValidRowModel) => void;
  onEdit?: (groupId: string | number, row?: GridValidRowModel) => void;
  onToggleActive?: (groupId: string | number, row?: GridValidRowModel) => void;
  onShare?: (groupId: string | number, row?: GridValidRowModel) => void;
}

function resolveGroupMemberRows(
  row: GridValidRowModel,
  resolveUsers?: (row: GridValidRowModel) => readonly GridValidRowModel[],
  userCatalog?: readonly GridValidRowModel[],
): GridValidRowModel[] {
  if (resolveUsers) return [...resolveUsers(row)];
  if (Array.isArray(row.memberUsers)) return row.memberUsers as GridValidRowModel[];
  const memberIds = Array.isArray(row.memberUserIds) ? row.memberUserIds.map((id) => Number(id)) : [];
  if (memberIds.length > 0 && userCatalog?.length) {
    const idSet = new Set(memberIds);
    const matched = userCatalog.filter((u) => idSet.has(Number(u.userId ?? u.id)));
    if (matched.length > 0) return matched;
  }
  const groupName = String(row.name ?? row.groupDetails ?? "").toLowerCase();
  if (groupName && userCatalog?.length) {
    const matchedByGroup = userCatalog.filter((u) =>
      Array.isArray(u.userGroups) &&
      u.userGroups.some((g) => String(g).toLowerCase() === groupName),
    );
    if (matchedByGroup.length > 0) return matchedByGroup;
  }
  return [];
}

function buildUserGroupActionsCell(
  handlers: UserGroupGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function UserGroupActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const groupId = row.userGroupId ?? row.id;
    const isDeleted = Boolean(row.isDeleted);
    const groupLabel = String(row.name ?? row.groupDetails ?? `#${groupId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: UserGroupGridActionHandlers[keyof UserGroupGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(groupId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `user-group-action-view-${groupId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing group ${groupLabel}`)),
      },
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlinedIcon fontSize="small" />,
        dataTestId: `user-group-action-edit-${groupId}`,
        onClick: () => dispatchAction("edit", handlers.onEdit, () => toast.info(`Editing group ${groupLabel}`)),
      },
      {
        key: isDeleted ? "activate" : "deactivate",
        label: isDeleted ? "Activate" : "Deactivate",
        icon: isDeleted ? <CheckCircleOutlineOutlinedIcon fontSize="small" /> : <CancelOutlinedIcon fontSize="small" />,
        color: isDeleted ? "success" : "error",
        dataTestId: `user-group-action-${isDeleted ? "activate" : "deactivate"}-${groupId}`,
        onClick: () =>
          dispatchAction("delete", handlers.onToggleActive, () =>
            toast.info(`${isDeleted ? "Activated" : "Deactivated"} group ${groupLabel}`),
          ),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `user-group-action-share-${groupId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied share link for ${groupLabel}`)),
      },
    ];
    return <GridActionsCell actions={actions} />;
  };
}

export interface UserGroupGridProps extends EntityGridProps, UserGroupGridActionHandlers {
  /** Subset or extend the canonical UserGroupGrid columns. */
  columnsConfig?: UserGroupGridColumnsConfig;
  /** Default color for the Users resource chip (overridden by `row.resourceColors.users`). */
  usersChipColor?: string;
  /** Optional catalog of UsersGrid rows used to hydrate the Users modal. */
  userCatalog?: readonly GridValidRowModel[];
  /** Optional resolver returning UsersGrid rows for a given user group row. */
  resolveUsers?: (row: GridValidRowModel) => readonly GridValidRowModel[];
  /** Optional overrides passed to the UsersGrid inside the Users modal. */
  usersGridProps?: Partial<UsersGridProps>;
  /** Built-in header CTA for creating a user group. */
  onAddUserGroup?: () => void;
  addUserGroupLabel?: string;
  /** Built-in header CTA for importing user groups. */
  onImportUserGroups?: () => void;
  importUserGroupsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: UserGroupGridServerRequest) => void;
}

/** Prop-driven Enterprise User Groups DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const UserGroupGrid = forwardRef<HTMLDivElement, UserGroupGridProps>(
  function UserGroupGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      usersChipColor = "#0f766e",
      userCatalog,
      resolveUsers,
      usersGridProps,
      checkboxSelection = false,
      gridKey,
      minHeight = 820,
      height,
      filterFields = [...DEFAULT_USER_GROUP_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-user-groups-grid",
      onAddUserGroup,
      addUserGroupLabel = "Add Group",
      onImportUserGroups,
      importUserGroupsLabel = "Import Groups",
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
    const [activeGroupRow, setActiveGroupRow] = useState<GridValidRowModel | null>(null);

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
            .map((field) => defaultUserGroupColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultUserGroupColumns);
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
        members: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const memberRows = resolveGroupMemberRows(row, resolveUsers, userCatalog);
          const count = memberRows.length > 0
            ? memberRows.length
            : Number(row.members ?? (Array.isArray(row.memberUserIds) ? row.memberUserIds.length : 0));
          const rowColor =
            row.resourceColors && typeof row.resourceColors === "object" && typeof (row.resourceColors as Record<string, unknown>).users === "string"
              ? String((row.resourceColors as Record<string, unknown>).users)
              : usersChipColor;
          return (
            <GridResourceChipsCell
              chipsPerRow={1}
              testId={`${dataTestId}-members-chip-${String(row.id ?? row.userGroupId ?? "")}`}
              resources={[
                {
                  key: "users",
                  label: "Users",
                  ariaLabel: `View ${count} users`,
                  icon: <PeopleAltOutlinedIcon />,
                  color: rowColor,
                  count,
                  onClick: () => setActiveGroupRow(row),
                },
              ]}
            />
          );
        },
        createdBy: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridAssignedCreatedByCell
            value={{
              createdBy: row.createdByUser ?? row.createdBy ?? {
                name: "Sofia Bennett",
                email: "sofia.bennett@simplishelf.com",
                createdAt: row.createdAt,
              },
            }}
            showAvatar
          />
        ),
        actions: buildUserGroupActionsCell(
          { onView, onEdit, onToggleActive, onShare },
          props.onAction,
        ),
      }),
      [
        dataTestId,
        onEdit,
        onShare,
        onToggleActive,
        onView,
        props.cellComponents,
        props.onAction,
        resolveUsers,
        userCatalog,
        usersChipColor,
      ],
    );

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddUserGroup,
      addLabel: addUserGroupLabel,
      addTestIdSuffix: "add-user-group",
      onImport: onImportUserGroups,
      importLabel: importUserGroupsLabel,
      importTestIdSuffix: "import-user-groups",
    });

    const modalMemberRows = useMemo(
      () => (activeGroupRow ? resolveGroupMemberRows(activeGroupRow, resolveUsers, userCatalog) : []),
      [activeGroupRow, resolveUsers, userCatalog],
    );

    const activeGroupName = activeGroupRow
      ? String(activeGroupRow.name ?? activeGroupRow.groupDetails ?? "Group")
      : "Group";

    const modalTabs: OpsModalWithTabsTab[] = [
      {
        id: "users",
        label: (
          <span className="product-details-gallery__variant-label">
            <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
              <PeopleAltOutlinedIcon fontSize="small" />
            </span>
            <span className="product-details-gallery__variant-text">
              <span className="product-details-gallery__variant-size">Users</span>
            </span>
            <span className="ops-modal__tab-count">{modalMemberRows.length}</span>
          </span>
        ),
        content: (
          <div className={styles.purchaseOrderResourcePayments} style={{ paddingTop: 16 }}>
            <UsersGrid
              rows={modalMemberRows}
              columnsConfig={{ visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"] }}
              showActionsColumn={false}
              checkboxSelection={false}
              hideViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              autoSizeColumns={false}
              minHeight="100%"
              height="100%"
              gridKey={`${dataTestId}-modal-users-${String(activeGroupRow?.id ?? activeGroupRow?.userGroupId ?? "")}`}
              dataTestId={`${dataTestId}-modal-users`}
              {...usersGridProps}
            />
          </div>
        ),
      },
    ];

    const modalLabels: OpsModalWithTabsLabels = {
      ...imageGalleryLabels,
      modalTabsAriaLabel: "Group users",
      closeModalLabel: "Close",
    };

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <UserGroupGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          cellComponents={resolvedCellComponents}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-user-groups"}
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
        {activeGroupRow && (
          <OpsModalWithTabs
            open={Boolean(activeGroupRow)}
            onClose={() => setActiveGroupRow(null)}
            labels={modalLabels}
            title={`Users · ${activeGroupName}`}
            closeButtonLabel="Close"
            tabs={modalTabs}
            activeTabId="users"
            onTabChange={() => undefined}
            maxWidth={false}
            fullWidth
            surfaceClassName={`${styles.purchaseOrderResourcesModalSurface} pickup-location-inventory-modal-surface`}
            dataTestId={`${dataTestId}-users-modal`}
            className={`pickup-location-inventory-modal-content ${styles.purchaseOrderResourcesModalContent}`}
          />
        )}
      </div>
    );
  },
);

UserGroupGrid.displayName = "UserGroupGrid";
