import { forwardRef, useMemo, useState } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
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
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridResourceChipsCell } from "../Grid/GridResourceChipsCell";
import { GridUserDetailsCell } from "../Grid/GridUserDetailsCell";
import { GridChip } from "../Grid/GridChip";
import { OpsModalWithTabs, type OpsModalWithTabsLabels, type OpsModalWithTabsTab } from "../Dialog/OpsModalWithTabs";
import {
  DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
  type StorefrontAddressBookCardLabels,
} from "./StorefrontAddressBookCard";
import { OpsText } from "../Primitives/typography";
import { toast } from "../Toast";
import styles from "../../styles/grid.module.scss";

export const LEADS_GRID_COLUMNS = {
  COMPANY_DETAILS: "companyDetails",
  LEAD_DETAILS: "leadDetails",
  ASSIGNED_AND_CREATED: "assignedAndCreated",
  RESOURCES: "resources",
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

const formatRevenue = (value: unknown): string | null => {
  if (value == null || value === "") return null;
  const num = Number(value);
  if (Number.isFinite(num)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(num);
  }
  return String(value);
};

const stageTone = (stage: string): "green" | "amber" | "rose" | "neutral" => {
  const s = stage.toLowerCase();
  if (s.includes("qualified") || s.includes("won") || s.includes("converted")) return "green";
  if (s.includes("lost") || s.includes("disqual") || s.includes("cancel")) return "rose";
  if (s.includes("new") || s.includes("contact") || s.includes("proposal") || s.includes("negoti")) return "amber";
  return "neutral";
};

const getRowAddresses = (row: GridValidRowModel): StorefrontAddressBookCardData[] => {
  if (Array.isArray(row.addresses)) return row.addresses as StorefrontAddressBookCardData[];
  if (row.address && typeof row.address === "object") return [row.address as StorefrontAddressBookCardData];
  return [];
};

const leadActionColumn: GridColDef = {
  field: "actions",
  headerName: "Actions",
  flex: 1.0,
  minWidth: 260,
  sortable: false,
  filterable: false,
};

const defaultLeadColumns: GridColDef[] = [
  { field: "companyDetails", headerName: "Company Details", flex: 1.5, minWidth: 300 },
  { field: "leadDetails", headerName: "Lead Details", flex: 1.55, minWidth: 310 },
  { field: "assignedAndCreated", headerName: "Assigned & Created", flex: 1.65, minWidth: 380, sortable: false },
  { field: "resources", headerName: "Resources", flex: 0.9, minWidth: 195, sortable: false, filterable: false },
  leadActionColumn,
];

const LeadsGridBase = createEntityGrid("leads", defaultLeadColumns, {});

export interface LeadsGridActionHandlers {
  onView?: (leadId: string | number, row?: GridValidRowModel) => void;
  onEdit?: (leadId: string | number, row?: GridValidRowModel) => void;
  onToggleActive?: (leadId: string | number, row?: GridValidRowModel) => void;
  onShare?: (leadId: string | number, row?: GridValidRowModel) => void;
}

function buildLeadActionsCell(
  handlers: LeadsGridActionHandlers,
  onAction?: EntityGridProps["onAction"],
) {
  return function LeadActionsCell({ row }: SuperDataGridCellProps<GridValidRowModel>): JSX.Element {
    const leadId = row.leadId ?? row.id;
    const isDeleted = Boolean(row.isDeleted);
    const label = String(row.company ?? `#${leadId}`);
    const dispatchAction = (
      action: SuperDataGridActionType,
      handler: LeadsGridActionHandlers[keyof LeadsGridActionHandlers],
      fallback: () => void,
    ) => {
      if (handler) handler(leadId, row);
      else if (onAction) onAction({ action, field: "actions", row });
      else fallback();
    };
    const actions: GridActionDefinition[] = [
      {
        key: "view",
        label: "View",
        icon: <VisibilityOutlinedIcon fontSize="small" />,
        dataTestId: `lead-action-view-${leadId}`,
        onClick: () => dispatchAction("view", handlers.onView, () => toast.info(`Viewing lead ${label}`)),
      },
      {
        key: "edit",
        label: "Edit",
        icon: <EditOutlinedIcon fontSize="small" />,
        dataTestId: `lead-action-edit-${leadId}`,
        onClick: () => dispatchAction("edit", handlers.onEdit, () => toast.info(`Editing lead ${label}`)),
      },
      {
        key: isDeleted ? "activate" : "deactivate",
        label: isDeleted ? "Activate" : "Deactivate",
        icon: isDeleted ? <CheckCircleOutlineOutlinedIcon fontSize="small" /> : <CancelOutlinedIcon fontSize="small" />,
        color: isDeleted ? "success" : "error",
        dataTestId: `lead-action-${isDeleted ? "activate" : "deactivate"}-${leadId}`,
        onClick: () =>
          dispatchAction("delete", handlers.onToggleActive, () =>
            toast.info(`${isDeleted ? "Activated" : "Deactivated"} lead ${label}`),
          ),
      },
      {
        key: "share",
        label: "Share",
        icon: <ShareOutlinedIcon fontSize="small" />,
        dataTestId: `lead-action-share-${leadId}`,
        onClick: () => dispatchAction("share", handlers.onShare, () => toast.info(`Copied link for ${label}`)),
      },
    ];
    return <GridActionsCell actions={actions} />;
  };
}

export interface LeadsGridProps extends EntityGridProps, LeadsGridActionHandlers {
  /** Subset or extend the canonical LeadsGrid columns. */
  columnsConfig?: LeadsGridColumnsConfig;
  /** Optional address chip color override (overridden by `row.resourceColors.addresses`). */
  addressChipColor?: string;
  /** Optional labels for the Address Book tab inside the Resources modal. */
  addressBookLabels?: Partial<StorefrontAddressBookCardLabels>;
  onEditAddress?: (row: GridValidRowModel, address: StorefrontAddressBookCardData) => void;
  onSetDefaultAddress?: (row: GridValidRowModel, address: StorefrontAddressBookCardData) => void;
  onRemoveAddress?: (row: GridValidRowModel, address: StorefrontAddressBookCardData) => void;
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
      addressChipColor = "#2563eb",
      addressBookLabels,
      onEditAddress,
      onSetDefaultAddress,
      onRemoveAddress,
      checkboxSelection = false,
      gridKey,
      minHeight = 760,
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
    const [activeAddressLead, setActiveAddressLead] = useState<GridValidRowModel | null>(null);
    const [addressesByLeadId, setAddressesByLeadId] = useState<Record<string, StorefrontAddressBookCardData[]>>({});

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

    const resolvedCellComponents = useMemo(
      () => ({
        ...props.cellComponents,
        companyDetails: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const details = (row.companyDetails && typeof row.companyDetails === "object" ? row.companyDetails : {}) as Record<string, unknown>;
          const company = String(details.company ?? row.company ?? "—");
          const website = String(details.website ?? row.website ?? "").trim();
          const companySize = details.companySize ?? row.companySize;
          const annualRevenue = formatRevenue(details.annualRevenue ?? row.annualRevenue);
          const fax = String(details.fax ?? row.fax ?? "").trim();
          const stage = String(row.stage ?? "").trim();
          const source = String(row.source ?? "").trim();
          const href = website ? (website.startsWith("http") ? website : `https://${website}`) : "";

          return (
            <div style={{ display: "grid", gap: 6, padding: "8px 0", width: "100%", minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <BusinessOutlinedIcon sx={{ fontSize: 17, color: "#0f766e", flexShrink: 0 }} aria-hidden="true" />
                <OpsText kind="inherit" component="span" sx={{ fontWeight: 700, fontSize: "0.94rem", color: "#173e2c" }}>
                  {company}
                </OpsText>
              </div>
              {href && (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#0f766e", fontSize: 12.5, textDecoration: "none", fontWeight: 500 }}
                >
                  <LanguageOutlinedIcon sx={{ fontSize: 14 }} aria-hidden="true" />
                  <span>{website.replace(/^https?:\/\//i, "")}</span>
                </a>
              )}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 12px", fontSize: 12, color: "#4f645b" }}>
                {companySize != null && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <GroupsOutlinedIcon sx={{ fontSize: 14, color: "#0f766e" }} aria-hidden="true" />
                    {Number(companySize).toLocaleString()} employees
                  </span>
                )}
                {annualRevenue && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontWeight: 600, color: "#173e2c" }}>
                    <PaidOutlinedIcon sx={{ fontSize: 14, color: "#0f766e" }} aria-hidden="true" />
                    {annualRevenue}
                  </span>
                )}
                {fax && (
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <PrintOutlinedIcon sx={{ fontSize: 14, color: "#0f766e" }} aria-hidden="true" />
                    {fax}
                  </span>
                )}
              </div>
              {(stage || source) && (
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {stage && <GridChip label={stage} tone={stageTone(stage)} variant="soft" size="small" />}
                  {source && <GridChip label={source} tone="neutral" variant="outlined" size="small" />}
                </div>
              )}
            </div>
          );
        },
        leadDetails: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const contact = (row.contact && typeof row.contact === "object" ? row.contact : {}) as Record<string, unknown>;
          const title = String(row.title ?? (row.companyDetails as Record<string, unknown> | undefined)?.title ?? "").trim();
          const labelsList = Array.isArray(row.labels) ? row.labels : [];
          return (
            <div style={{ display: "grid", gap: 6, padding: "8px 0", width: "100%", minWidth: 0 }}>
              <GridUserDetailsCell
                value={{
                  ...contact,
                  name: contact.name ?? [contact.firstName ?? row.firstName, contact.lastName ?? row.lastName].filter(Boolean).join(" "),
                  email: contact.email ?? row.email,
                  phone: contact.phone ?? row.phone,
                  countryCode: contact.countryCode ?? row.countryCode ?? "US",
                }}
                row={row}
                showAvatar
                showAddress={false}
                showPhone
                testId={`${dataTestId}-lead-contact-${String(row.id ?? row.leadId ?? "")}`}
              />
              {(title || labelsList.length > 0) && (
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6, paddingLeft: 48 }}>
                  {title && <GridChip label={title} color="#0f766e" variant="soft" size="small" />}
                  {labelsList.slice(0, 3).map((item, idx) => {
                    const text = typeof item === "string" ? item : String((item as Record<string, unknown>).label ?? "");
                    const color = typeof item === "object" && item && typeof (item as Record<string, unknown>).color === "string"
                      ? String((item as Record<string, unknown>).color)
                      : undefined;
                    return (
                      <GridChip
                        key={`${text}-${idx}`}
                        label={text}
                        color={color ?? "#64748b"}
                        variant="outlined"
                        size="small"
                      />
                    );
                  })}
                </div>
              )}
            </div>
          );
        },
        assignedAndCreated: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GridAssignedCreatedByCell
            value={{
              assignedTo: row.assignedTo ?? null,
              createdBy: row.createdByUser ?? row.createdBy ?? {
                name: "Sofia Bennett",
                email: "sofia.bennett@simplishelf.com",
                createdAt: row.createdAt,
              },
            }}
            showAvatar
          />
        ),
        resources: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const rowKey = String(row.leadId ?? row.id ?? "");
          const addresses = addressesByLeadId[rowKey] ?? getRowAddresses(row);
          const rowColors = (row.resourceColors && typeof row.resourceColors === "object"
            ? row.resourceColors
            : {}) as Record<string, string>;
          return (
            <GridResourceChipsCell
              chipsPerRow={1}
              testId={`${dataTestId}-resources-${rowKey}`}
              resources={[
                {
                  key: "addresses",
                  label: "Addresses",
                  ariaLabel: `View ${addresses.length} addresses`,
                  icon: <PlaceOutlinedIcon />,
                  color: rowColors.addresses ?? addressChipColor,
                  count: addresses.length,
                  onClick: () => setActiveAddressLead(row),
                },
              ]}
            />
          );
        },
        actions: buildLeadActionsCell({ onView, onEdit, onToggleActive, onShare }, props.onAction),
      }),
      [
        addressChipColor,
        addressesByLeadId,
        dataTestId,
        onEdit,
        onShare,
        onToggleActive,
        onView,
        props.cellComponents,
        props.onAction,
      ],
    );

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddLead,
      addLabel: addLeadLabel,
      addTestIdSuffix: "add-lead",
      onImport: onImportLeads,
      importLabel: importLeadsLabel,
      importTestIdSuffix: "import-leads",
    });

    const activeKey = activeAddressLead ? String(activeAddressLead.leadId ?? activeAddressLead.id ?? "") : "";
    const activeAddresses = activeAddressLead
      ? (addressesByLeadId[activeKey] ?? getRowAddresses(activeAddressLead))
      : [];
    const activeLeadName = activeAddressLead
      ? String(activeAddressLead.company ?? activeAddressLead.contact?.email ?? "Lead")
      : "Lead";
    const resolvedAddressLabels: StorefrontAddressBookCardLabels = {
      ...DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
      ...addressBookLabels,
    };

    const modalTabs: OpsModalWithTabsTab[] = [
      {
        id: "addresses",
        label: (
          <span className="product-details-gallery__variant-label">
            <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
              <PlaceOutlinedIcon fontSize="small" />
            </span>
            <span className="product-details-gallery__variant-text">
              <span className="product-details-gallery__variant-size">Addresses</span>
            </span>
            <span className="ops-modal__tab-count">{activeAddresses.length}</span>
          </span>
        ),
        content: (
          <div style={{ padding: 24, display: "grid", gap: 16 }}>
            {activeAddresses.length > 0 ? (
              <StorefrontAddressBookCard
                addresses={activeAddresses}
                labels={resolvedAddressLabels}
                onEdit={(address) => {
                  if (!activeAddressLead) return;
                  if (onEditAddress) onEditAddress(activeAddressLead, address);
                  else toast.info(`Editing address ${address.streetAddress ?? `#${address.addressId}`}`);
                }}
                onMakeDefault={(address) => {
                  if (!activeAddressLead) return;
                  setAddressesByLeadId((prev) => {
                    const current = prev[activeKey] ?? getRowAddresses(activeAddressLead);
                    return {
                      ...prev,
                      [activeKey]: current.map((item) => ({
                        ...item,
                        isPrimary: item.addressId === address.addressId,
                      })),
                    };
                  });
                  if (onSetDefaultAddress) onSetDefaultAddress(activeAddressLead, address);
                  else toast.success("Default address updated.");
                }}
                onRemove={(address) => {
                  if (!activeAddressLead) return;
                  setAddressesByLeadId((prev) => {
                    const current = prev[activeKey] ?? getRowAddresses(activeAddressLead);
                    return {
                      ...prev,
                      [activeKey]: current.filter((item) => item.addressId !== address.addressId),
                    };
                  });
                  if (onRemoveAddress) onRemoveAddress(activeAddressLead, address);
                  else toast.info("Address removed.");
                }}
              />
            ) : (
              <p style={{ margin: 0, color: "#5f746b" }}>No saved addresses found for this lead.</p>
            )}
          </div>
        ),
      },
    ];

    const modalLabels: OpsModalWithTabsLabels = {
      ...imageGalleryLabels,
      modalTabsAriaLabel: "Lead resources",
      closeModalLabel: "Close",
    };

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <LeadsGridBase
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedColumns}
          cellComponents={resolvedCellComponents}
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
          getRowHeight={props.getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={props.getEstimatedRowHeight ?? (() => 155)}
          dataTestId={dataTestId}
        />
        {activeAddressLead && (
          <OpsModalWithTabs
            open={Boolean(activeAddressLead)}
            onClose={() => setActiveAddressLead(null)}
            labels={modalLabels}
            title={`Lead resources · ${activeLeadName}`}
            closeButtonLabel="Close"
            tabs={modalTabs}
            activeTabId="addresses"
            onTabChange={() => undefined}
            maxWidth={false}
            fullWidth
            surfaceClassName={`${styles.purchaseOrderResourcesModalSurface} pickup-location-inventory-modal-surface`}
            dataTestId={`${dataTestId}-resources-modal`}
            className={`pickup-location-inventory-modal-content ${styles.purchaseOrderResourcesModalContent}`}
          />
        )}
      </div>
    );
  },
);

LeadsGrid.displayName = "LeadsGrid";
