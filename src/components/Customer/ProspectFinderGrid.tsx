import { forwardRef, useMemo } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneIphoneOutlinedIcon from "@mui/icons-material/PhoneIphoneOutlined";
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
import { ClientCard } from "./ClientCard";
import { GoogleMapsDetails } from "./GoogleMapsDetails";
import type { ClientCardData } from "../../types";
import { toast } from "../Toast";
import { MetadataViewerCell, type MetadataViewerCellLabels } from "../Tables/components/cells/MetadataViewerCell";
import { DEFAULT_TABLE_AS_JSON_LABELS } from "../Grid/TableAsJson";
import styles from "../../styles/customer.module.scss";

export const PROSPECT_FINDER_GRID_COLUMNS = {
  BUSINESS: "business",
  PROVIDER_DETAILS: "providerDetails",
  API_RESPONSE: "apiResponse",
  ACTIONS: "actions",
} as const;

export type ProspectFinderGridColumn = typeof PROSPECT_FINDER_GRID_COLUMNS[keyof typeof PROSPECT_FINDER_GRID_COLUMNS];
export type ProspectFinderGridColumnsConfig = OpsGridColumnsConfig<ProspectFinderGridColumn>;
export type ProspectFinderGridServerRequest = GridServerRequestPayload;

/** Canonical B2B prospect filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PROSPECT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "title", headerName: "Business name", type: "string" },
  { field: "searchQuery", headerName: "Search query", type: "string" },
  { field: "categoryName", headerName: "Category", type: "string" },
  { field: "street", headerName: "Street", type: "string" },
  { field: "city", headerName: "City", type: "string" },
  { field: "state", headerName: "State / region", type: "string" },
  { field: "postalCode", headerName: "Postal code", type: "string" },
  { field: "countryCode", headerName: "Country", type: "string" },
  { field: "totalScore", headerName: "Rating", type: "number" },
  { field: "reviewsCount", headerName: "Review count", type: "number" },
  { field: "price", headerName: "Price level", type: "string" },
  { field: "phone", headerName: "Phone", type: "string" },
  { field: "website", headerName: "Website", type: "string" },
  { field: "placeId", headerName: "Place ID", type: "string" },
];

const extractTextValues = (value: unknown): string[] => {
  if (value == null) return [];
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
      try {
        return extractTextValues(JSON.parse(trimmed) as unknown);
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  if (typeof value === "number" || typeof value === "boolean") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(extractTextValues);
  if (typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(extractTextValues);
  return [];
};

const getPrimaryUrl = (value: unknown): string | undefined =>
  extractTextValues(value).find((text) => /^https?:\/\//i.test(text) || /^[\w.-]+\.[a-z]{2,}/i.test(text));

const formatLocation = (row: GridValidRowModel): string => {
  const fullAddress = String(row.address ?? "").trim();
  if (fullAddress) return fullAddress;
  return [row.street, row.city, row.state, row.postalCode, row.countryCode]
    .filter((part) => part != null && String(part).trim())
    .map(String)
    .join(", ");
};

const getClientCardData = (row: GridValidRowModel): ClientCardData => {
  const name = String(row.title ?? "Unknown business").trim() || "Unknown business";
  const socialLinks: NonNullable<ClientCardData["socialLinks"]> = {
    linkedin: getPrimaryUrl(row.linkedin ?? row.linkedIns),
    instagram: getPrimaryUrl(row.instagram ?? row.instagrams),
    facebook: getPrimaryUrl(row.facebook ?? row.facebooks),
    x: getPrimaryUrl(row.x ?? row.twitters),
    youtube: getPrimaryUrl(row.youtube ?? row.youtubes),
  };

  return {
    id: String(row.id ?? row.prospectId ?? name),
    name,
    description: String(row.description ?? "").trim() || undefined,
    ownerDescription: String(row.ownerDescription ?? "").trim() || undefined,
    industry: String(row.categoryName ?? "").trim() || undefined,
    location: formatLocation(row) || undefined,
    website: String(row.website ?? "").trim() || undefined,
    logoUrl: String(row.imageUrl ?? "").trim() || undefined,
    logoAlt: name,
    socialLinks,
    // Apify does not return company headcount or revenue, so these stay unset.
  };
};

const prospectActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 0.9,
  minWidth: 230,
  sortable: false,
  filterable: false,
};

export const PROSPECT_FINDER_GRID_DEFAULT_COLUMNS: GridColDef[] = [
  { field: "business", headerName: "Business", flex: 1.5, minWidth: 440, sortable: false },
  { field: "providerDetails", headerName: "Google Maps details", flex: 1.15, minWidth: 400, sortable: false },
  { field: "resources", headerName: "Resources", flex: 0.95, minWidth: 280, sortable: false, filterable: false },
  { field: "apiResponse", headerName: "Actor response", flex: 0.45, minWidth: 150, sortable: false, filterable: false },
  prospectActionColumn,
];

const prospectResponseLabels: MetadataViewerCellLabels = {
  emptyValue: "No actor response",
  viewMetadata: "View full Apify actor response",
  jsonButton: "JSON",
  dialogTitle: "Apify actor response",
  dialogClose: "Close",
  fieldTreeTitle: "Raw Google Maps actor data",
  jsonTree: DEFAULT_TABLE_AS_JSON_LABELS,
};

const ProspectFinderGridBase = createEntityGrid("prospect-finder", PROSPECT_FINDER_GRID_DEFAULT_COLUMNS, {});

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
  /** Refetches server rows when a host-side search or integration appends prospects. */
  refreshKey?: string | number;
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
      refreshKey,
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
      refreshKey,
    });

    const resolvedColumns = useMemo(() => {
      const visibleColumns = columnsConfig?.visibleColumns;
      const additionalColumns = columnsConfig?.additionalColumns;
      const baseCols = !columns && visibleColumns?.length
        ? visibleColumns
            .map((field) => PROSPECT_FINDER_GRID_DEFAULT_COLUMNS.find((col) => col.field === field))
            .filter((col): col is GridColDef => Boolean(col))
        : (columns ?? PROSPECT_FINDER_GRID_DEFAULT_COLUMNS);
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
        business: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          return (
            <ClientCard
              data={getClientCardData(row)}
              layout="horizontal"
              compact
              websiteAsIcon
              className={styles.prospectFinderBusinessCard}
              testId={`${dataTestId}-company-details-${String(row.id ?? row.prospectId ?? "")}`}
              style={{ width: "100%", minWidth: 0 }}
            />
          );
        },
        providerDetails: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          return (
            <GoogleMapsDetails
              embedded
              data={{
                searchQuery: String(row.searchQuery ?? ""),
                placeId: row.placeId as string | number | undefined,
                cid: row.cid as string | number | undefined,
                rating: row.totalScore == null ? undefined : Number(row.totalScore),
                reviewCount: row.reviewsCount == null ? undefined : Number(row.reviewsCount),
                googleMapsUrl: String(row.googleMapsUrl ?? row.url ?? ""),
              }}
              testId={`${dataTestId}-google-maps-details-${String(row.id ?? row.prospectId ?? "")}`}
            />
          );
        },
        resources: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const emails = extractTextValues(row.emails);
          const primaryEmail = String(row.email ?? "").trim();
          if (primaryEmail && !emails.includes(primaryEmail)) emails.unshift(primaryEmail);
          const phones = extractTextValues(row.phones);
          const primaryPhone = String(row.phone ?? "").trim();
          if (primaryPhone && !phones.includes(primaryPhone)) phones.unshift(primaryPhone);
          const contacts = [
            ...emails.map((value) => ({ kind: "email" as const, value })),
            ...phones.map((value) => ({ kind: "phone" as const, value })),
          ];
          if (contacts.length === 0) return <span style={{ color: "#718176", fontSize: 13 }}>No contact details</span>;
          return (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignContent: "center", padding: "10px 2px" }}>
              {contacts.map((contact) => (
                <GridChip
                  key={`${contact.kind}-${contact.value}`}
                  label={contact.value}
                  leadingIcon={contact.kind === "email" ? <EmailOutlinedIcon fontSize="small" /> : <PhoneIphoneOutlinedIcon fontSize="small" />}
                  color={contact.kind === "email" ? "#176b93" : "#28734b"}
                  variant="soft"
                  size="small"
                  title={contact.kind === "email" ? `Email ${contact.value}` : `Call ${contact.value}`}
                  className={styles.prospectResourceChip}
                  style={{ maxWidth: "100%" }}
                />
              ))}
            </div>
          );
        },
        apiResponse: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <MetadataViewerCell
            labels={prospectResponseLabels}
            rawMetadata={typeof row.metadata === "string" ? row.metadata : row.metadata == null ? null : JSON.stringify(row.metadata)}
            testId={`${dataTestId}-actor-response-${String(row.id ?? row.prospectId ?? "")}`}
          />
        ),
        actions: buildProspectActionsCell({ onView, onEdit, onShare }, props.onAction),
        // Host grids such as ReachedOutLeadsGrid can replace the default cell
        // renderers while still reusing this grid's server behavior and layout.
        ...props.cellComponents,
      }),
      [dataTestId, onEdit, onShare, onView, props.cellComponents, props.onAction],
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
