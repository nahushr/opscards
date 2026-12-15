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

export const LEADS_GRID_COLUMNS = {
  COMPANY_DETAILS: "companyDetails",
  CONTACT: "contact",
  SOURCE: "source",
  STAGE: "stage",
  ASSIGNED_TO: "assignedTo",
  CREATED_AT: "createdAt",
  ACTIONS: "actions",
} as const;

export type LeadsGridColumn = typeof LEADS_GRID_COLUMNS[keyof typeof LEADS_GRID_COLUMNS];
export type LeadsGridColumnsConfig = OpsGridColumnsConfig<LeadsGridColumn>;
export type LeadsGridServerRequest = GridServerRequestPayload;

/** Canonical CRM lead filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_LEAD_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "company", headerName: "Company", type: "string", parentField: "companyDetails", nestedPath: "company" },
  { field: "title", headerName: "Role / Title", type: "string", parentField: "companyDetails", nestedPath: "title" },
  { field: "companySize", headerName: "Company Size", type: "number", parentField: "companyDetails", nestedPath: "companySize" },
  { field: "annualRevenue", headerName: "Annual Revenue", type: "number", parentField: "companyDetails", nestedPath: "annualRevenue" },
  { field: "email", headerName: "Contact Email", type: "string", parentField: "contact", nestedPath: "email" },
  { field: "source", headerName: "Source", type: "string" },
  { field: "stage", headerName: "Stage", type: "string" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

const leadActionColumn: GridColDef = {
  field: "actions",
  type: "string",
  width: 148,
  minWidth: 148,
  sortable: false,
  filterable: false,
};

const defaultLeadColumns: GridColDef[] = [
  { field: "companyDetails", flex: 1.2, minWidth: 210 },
  { field: "contact", flex: 1.15, minWidth: 220 },
  { field: "source", minWidth: 130 },
  { field: "stage", minWidth: 140 },
  { field: "assignedTo", minWidth: 190 },
  { field: "createdAt", type: "dateTime", minWidth: 170 },
  leadActionColumn,
];

const LeadsGridBase = createEntityGrid("leads", defaultLeadColumns, {
  companyDetails: "companyDetails",
  contact: "user",
  source: "badge",
  stage: "badge",
  assignedTo: "user",
  createdAt: "dateTime",
  actions: "actions",
});

export interface LeadsGridProps extends EntityGridProps {
  /** Subset or extend the canonical LeadsGrid columns. */
  columnsConfig?: LeadsGridColumnsConfig;
  /** Built-in header CTA for adding a lead. */
  onAddLead?: () => void;
  addLeadLabel?: string;
  /** Built-in header CTA for importing leads. */
  onImportLeads?: () => void;
  importLeadsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: LeadsGridServerRequest) => void;
}

/** Prop-driven B2B Lead pipeline DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const LeadsGrid = forwardRef<HTMLDivElement, LeadsGridProps>(
  function LeadsGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      filterFields = [...DEFAULT_LEAD_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-leads-grid",
      onAddLead,
      addLeadLabel = "Add Lead",
      onImportLeads,
      importLeadsLabel = "Import Leads",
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
            .map((field) => defaultLeadColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultLeadColumns);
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
      onAdd: onAddLead,
      addLabel: addLeadLabel,
      addTestIdSuffix: "add-lead",
      onImport: onImportLeads,
      importLabel: importLeadsLabel,
      importTestIdSuffix: "import-leads",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <LeadsGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-leads"}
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

LeadsGrid.displayName = "LeadsGrid";
