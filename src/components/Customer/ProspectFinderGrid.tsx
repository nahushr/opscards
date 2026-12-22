import { forwardRef, useMemo } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import InstagramIcon from "@mui/icons-material/Instagram";
import FacebookIcon from "@mui/icons-material/Facebook";
import XIcon from "@mui/icons-material/X";
import YouTubeIcon from "@mui/icons-material/YouTube";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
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
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";
import { toast } from "../Toast";

export const PROSPECT_FINDER_GRID_COLUMNS = {
  BUSINESS: "business",
  CONTACTED: "contacted",
  SOCIAL_PROFILES: "socialProfiles",
  CREATED_BY: "createdBy",
  ACTIONS: "actions",
} as const;

export type ProspectFinderGridColumn = typeof PROSPECT_FINDER_GRID_COLUMNS[keyof typeof PROSPECT_FINDER_GRID_COLUMNS];
export type ProspectFinderGridColumnsConfig = OpsGridColumnsConfig<ProspectFinderGridColumn>;
export type ProspectFinderGridServerRequest = GridServerRequestPayload;

/** Canonical B2B prospect filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PROSPECT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "title", headerName: "Company / Name", type: "string" },
  { field: "industry", headerName: "Industry", type: "string" },
  { field: "city", headerName: "City", type: "string", parentField: "address", nestedPath: "city" },
  { field: "totalScore", headerName: "Fit Rating", type: "number" },
  { field: "contacted", headerName: "Contacted", type: "string" },
  { field: "status", headerName: "Status", type: "string" },
  { field: "createdAt", headerName: "Discovered At", type: "dateTime" },
];

const formatAddress = (address: unknown): string => {
  if (!address || typeof address !== "object") return "";
  const a = address as Record<string, unknown>;
  return [a.streetAddress, a.city, a.state, a.postalCode, a.country]
    .filter((v) => v != null && String(v).trim() !== "")
    .join(", ");
};

const normalizeUrl = (url: string): string =>
  /^https?:\/\//i.test(url) ? url : `https://${url}`;

const prospectActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 0.9,
  minWidth: 230,
  sortable: false,
  filterable: false,
};

const defaultProspectColumns: GridColDef[] = [
  { field: "business", headerName: "Business", flex: 1.75, minWidth: 340 },
  { field: "contacted", headerName: "Status", flex: 0.85, minWidth: 155 },
  { field: "socialProfiles", headerName: "Social", flex: 1.25, minWidth: 250, sortable: false },
  { field: "createdBy", headerName: "Created By", flex: 1.3, minWidth: 320, sortable: false },
  prospectActionColumn,
];

const ProspectFinderGridBase = createEntityGrid("prospect-finder", defaultProspectColumns, {});

export interface ProspectFinderGridActionHandlers {
  onView?: (prospectId: string | number, row?: GridValidRowModel) => void;
  onEdit?: (prospectId: string | number, row?: GridValidRowModel) => void;
  onShare?: (prospectId: string | number, row?: GridValidRowModel) => void;
}

export interface ProspectFinderGridProps extends EntityGridProps, ProspectFinderGridActionHandlers {
  /** Subset or extend the canonical ProspectFinderGrid columns. */
  columnsConfig?: ProspectFinderGridColumnsConfig;
  /** Built-in header CTA for adding a prospect. */
  onAddProspect?: () => void;
  addProspectLabel?: string;
  /** Built-in header CTA for importing prospects. */
  onImportProspects?: () => void;
  importProspectsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` on server query changes. */
  onServerRequest?: (request: ProspectFinderGridServerRequest) => void;
}

function buildProspectActionsCell(
  handlers: ProspectFinderGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function ProspectActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const prospectId = row.prospectId ?? row.id;
    const label = String(row.title ?? `#${prospectId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: ProspectFinderGridActionHandlers[keyof ProspectFinderGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(prospectId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `prospect-action-view-${prospectId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing prospect ${label}`)),
      },
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlinedIcon fontSize="small" />,
        dataTestId: `prospect-action-edit-${prospectId}`,
        onClick: () => dispatchAction("edit", handlers.onEdit, () => toast.info(`Editing prospect ${label}`)),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `prospect-action-share-${prospectId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied link for ${label}`)),
      },
    ];
    return <GridActionsCell actions={actions} />;
  };
}

const renderSocialLink = (
  key: string,
  label: string,
  url: string,
  icon: JSX.Element,
  color: string,
) => (
  <a
    key={key}
    href={normalizeUrl(url)}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => e.stopPropagation()}
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "4px 10px",
      borderRadius: 999,
      border: `1px solid color-mix(in srgb, ${color} 32%, white)`,
      background: `color-mix(in srgb, ${color} 10%, white)`,
      color,
      fontSize: 12,
      fontWeight: 600,
      textDecoration: "none",
    }}
  >
    {icon}
    <span>{label}</span>
  </a>
);

/** Prop-driven prospect discovery DataGrid supporting server pagination/sorting/filtering and saved views CRUD. */
export const ProspectFinderGrid = forwardRef<HTMLDivElement, ProspectFinderGridProps>(
  function ProspectFinderGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 720,
      height,
      filterFields = [...DEFAULT_PROSPECT_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      dataTestId = "opscards-prospect-finder-grid",
      onAddProspect,
      addProspectLabel = "Add Prospect",
      onImportProspects,
      importProspectsLabel = "Import Prospects",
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
            .map((field) => defaultProspectColumns.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? defaultProspectColumns);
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
        business: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const title = String(row.title ?? "—");
          const description = String(row.description ?? row.industry ?? "").trim();
          const addr = formatAddress(row.address);
          const website = String(row.website ?? "").trim();
          const email = String(row.email ?? "").trim();
          const phone = String(row.phone ?? "").trim();
          const score = row.totalScore != null ? Number(row.totalScore) : null;

          return (
            <div style={{ display: "grid", gap: 5, padding: "8px 0", width: "100%", minWidth: 0 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                <StorefrontOutlinedIcon sx={{ fontSize: 17, color: "#0f766e", flexShrink: 0 }} aria-hidden="true" />
                <OpsText kind="inherit" component="span" sx={{ fontWeight: 700, fontSize: "0.94rem", color: "#173e2c" }}>
                  {title}
                </OpsText>
                {score != null && Number.isFinite(score) && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontSize: 12, fontWeight: 700, color: "#b45309", background: "#fef3c7", padding: "1px 7px", borderRadius: 999 }}>
                    <StarRoundedIcon sx={{ fontSize: 14 }} />
                    {score.toFixed(1)}
                  </span>
                )}
              </div>
              {description && (
                <span style={{ fontSize: 12.5, color: "#4f645b" }}>{description}</span>
              )}
              {addr && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 12, color: "#4f645b" }}>
                  <PlaceOutlinedIcon sx={{ fontSize: 14, color: "#0f766e", flexShrink: 0 }} />
                  {addr}
                </span>
              )}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontSize: 12 }}>
                {website && (
                  <a
                    href={normalizeUrl(website)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#0f766e", textDecoration: "none", fontWeight: 500 }}
                  >
                    <LanguageOutlinedIcon sx={{ fontSize: 14 }} />
                    {website.replace(/^https?:\/\//i, "")}
                  </a>
                )}
                {email && (
                  <a
                    href={`mailto:${email}`}
                    onClick={(e) => e.stopPropagation()}
                    style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#0f766e", textDecoration: "none", fontWeight: 500 }}
                  >
                    <EmailOutlinedIcon sx={{ fontSize: 14 }} />
                    {email}
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                    onClick={(e) => e.stopPropagation()}
                    style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#334e44", textDecoration: "none", fontWeight: 500 }}
                  >
                    <PhoneOutlinedIcon sx={{ fontSize: 14, color: "#0f766e" }} />
                    {phone}
                  </a>
                )}
              </div>
            </div>
          );
        },
        contacted: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const isContacted = String(row.contacted ?? "").toLowerCase() === "yes" || row.contacted === true;
          const status = String(row.status ?? "").trim();
          return (
            <div style={{ display: "grid", gap: 6, alignContent: "center", padding: "6px 0" }}>
              <div>
                <GridChip
                  label={isContacted ? "Contacted" : "Not Contacted"}
                  tone={isContacted ? "green" : "amber"}
                  variant="soft"
                  size="small"
                />
              </div>
              {status && (
                <div>
                  <GridChip label={status} tone="neutral" variant="outlined" size="small" />
                </div>
              )}
            </div>
          );
        },
        socialProfiles: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const links = (row.socialLinks && typeof row.socialLinks === "object"
            ? row.socialLinks
            : {}) as Record<string, string | undefined>;
          const items: JSX.Element[] = [];
          if (links.linkedin) items.push(renderSocialLink("linkedin", "LinkedIn", links.linkedin, <LinkedInIcon sx={{ fontSize: 14 }} />, "#0a66c2"));
          if (links.twitter || links.x) items.push(renderSocialLink("x", "X", String(links.x ?? links.twitter), <XIcon sx={{ fontSize: 13 }} />, "#0f172a"));
          if (links.instagram) items.push(renderSocialLink("instagram", "Instagram", links.instagram, <InstagramIcon sx={{ fontSize: 14 }} />, "#db2777"));
          if (links.facebook) items.push(renderSocialLink("facebook", "Facebook", links.facebook, <FacebookIcon sx={{ fontSize: 14 }} />, "#1877f2"));
          if (links.youtube) items.push(renderSocialLink("youtube", "YouTube", links.youtube, <YouTubeIcon sx={{ fontSize: 14 }} />, "#dc2626"));
          if (links.website) items.push(renderSocialLink("website", "Website", links.website, <LanguageOutlinedIcon sx={{ fontSize: 14 }} />, "#0f766e"));
          if (!items.length) {
            return <span style={{ color: "#64748b", fontSize: 12.5 }}>No social links</span>;
          }
          return (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, padding: "6px 0", alignItems: "center" }}>
              {items}
            </div>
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
        actions: buildProspectActionsCell({ onView, onEdit, onShare }, props.onAction),
      }),
      [onEdit, onShare, onView, props.cellComponents, props.onAction],
    );

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddProspect,
      addLabel: addProspectLabel,
      addTestIdSuffix: "add-prospect",
      onImport: onImportProspects,
      importLabel: importProspectsLabel,
      importTestIdSuffix: "import-prospects",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <ProspectFinderGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          cellComponents={resolvedCellComponents}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-prospect-finder"}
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
          getEstimatedRowHeight={props.getEstimatedRowHeight ?? (() => 145)}
          dataTestId={dataTestId}
        />
      </div>
    );
  },
);

ProspectFinderGrid.displayName = "ProspectFinderGrid";
