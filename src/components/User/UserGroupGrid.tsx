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

export const USER_GROUP_GRID_COLUMNS = {
  ID: "id",
  GROUP_DETAILS: "groupDetails",
  MEMBERS: "members",
  PERMISSIONS: "permissions",
  CREATED_AT: "createdAt",
  ACTIONS: "actions",
} as const;

export type UserGroupGridColumn = typeof USER_GROUP_GRID_COLUMNS[keyof typeof USER_GROUP_GRID_COLUMNS];
export type UserGroupGridColumnsConfig = OpsGridColumnsConfig<UserGroupGridColumn>;
export type UserGroupGridServerRequest = GridServerRequestPayload;

/** Canonical UserGroup filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_USER_GROUP_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "id", headerName: "Group ID", type: "number" },
  { field: "name", headerName: "Group Name", type: "string", parentField: "groupDetails", nestedPath: "name" },
  { field: "description", headerName: "Description", type: "string", parentField: "groupDetails", nestedPath: "description" },
  { field: "members", headerName: "Members", type: "number" },
  { field: "permissions", headerName: "Permissions", type: "string" },
  { field: "status", headerName: "Status", type: "string" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

const userGroupActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

const defaultUserGroupColumns: GridColDef[] = [
  { field: "id", minWidth: 90 },
  { field: "groupDetails", flex: 1.5, minWidth: 280 },
  { field: "members", type: "number", minWidth: 130 },
  { field: "permissions", flex: 1.2, minWidth: 200 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  userGroupActionColumn,
];

const UserGroupGridBase = createEntityGrid(
  "user-groups",
  defaultUserGroupColumns,
  {
    groupDetails: "titleDescription",
    members: "countChip",
    permissions: "badgeList",
    createdAt: "dateTime",
    actions: "actions",
  },
  {
    groupDetails: { titleDescription: { descriptionField: "description" } },
  },
);

export interface UserGroupGridProps extends EntityGridProps {
  /** Subset or extend the canonical UserGroupGrid columns. */
  columnsConfig?: UserGroupGridColumnsConfig;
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
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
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

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddUserGroup,
      addLabel: addUserGroupLabel,
      addTestIdSuffix: "add-user-group",
      onImport: onImportUserGroups,
      importLabel: importUserGroupsLabel,
      importTestIdSuffix: "import-user-groups",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <UserGroupGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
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
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

UserGroupGrid.displayName = "UserGroupGrid";
