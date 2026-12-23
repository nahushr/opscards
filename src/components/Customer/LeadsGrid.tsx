import { forwardRef, useMemo, useState } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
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
import { CompanyLeadsCard } from "./CompanyLeadsCard";
import { ClientCard } from "./ClientCard";
import type { ClientCardData } from "../../types";
import { OpsModalWithTabs, type OpsModalWithTabsLabels, type OpsModalWithTabsTab } from "../Dialog/OpsModalWithTabs";
import {
  DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS,
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
  type StorefrontAddressBookCardLabels,
} from "./StorefrontAddressBookCard";
import type { ViewLeadContact } from "./ViewLeadDetails";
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

const getRowAddresses = (row: GridValidRowModel): StorefrontAddressBookCardData[] => {
  if (Array.isArray(row.addresses)) return row.addresses as StorefrontAddressBookCardData[];
  if (row.address && typeof row.address === "object") return [row.address as StorefrontAddressBookCardData];
  return [];
};

const getRowAdditionalLeads = (row: GridValidRowModel): ViewLeadContact[] =>
  Array.isArray(row.additionalLeads) ? row.additionalLeads as ViewLeadContact[] : [];

const formatCompanyAddress = (address: unknown): string => {
  if (typeof address === "string") return address.trim();
  if (!address || typeof address !== "object") return "";
  const value = address as Record<string, unknown>;
  return [value.streetAddress ?? value.addressLine1, value.addressLine2, value.city, value.state, value.postalCode, value.country]
    .filter((part) => part != null && String(part).trim() !== "")
    .map(String)
    .join(", ");
};

const formatCompanyRevenue = (value: unknown): number | string | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(value);
  }
  return typeof value === "string" || typeof value === "number" ? value : undefined;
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
  { field: "companyDetails", headerName: "Company Details", flex: 2.8, minWidth: 860 },
  { field: "assignedAndCreated", headerName: "Assigned & Created", flex: 2.1, minWidth: 620, sortable: false },
  { field: "resources", headerName: "Resources", flex: 1.0, minWidth: 210, sortable: false, filterable: false },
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
      minHeight = 900,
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
    const [activeResourceLead, setActiveResourceLead] = useState<GridValidRowModel | null>(null);
    const [activeResourceTabId, setActiveResourceTabId] = useState("addresses");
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
          const companyCardData: ClientCardData = {
            id: String(details.id ?? row.companyId ?? company),
            name: company,
            locale: typeof details.locale === "string" ? details.locale : "en-US",
            clientCode: typeof details.clientCode === "string" ? details.clientCode : undefined,
            description: typeof details.description === "string" ? details.description : undefined,
            employees: (details.employees ?? details.companySize ?? row.companySize) as number | string | undefined,
            annualRevenue: formatCompanyRevenue(details.annualRevenue ?? row.annualRevenue),
            fax: typeof details.fax === "string" ? details.fax : undefined,
            faxCountryCode: typeof details.faxCountryCode === "string" ? details.faxCountryCode : undefined,
            website: typeof details.website === "string" ? details.website : undefined,
            phone: typeof details.phone === "string" ? details.phone : undefined,
            phoneCountryCode: typeof details.phoneCountryCode === "string" ? details.phoneCountryCode : undefined,
            email: typeof details.email === "string" ? details.email : undefined,
            industry: typeof details.industry === "string" ? details.industry : typeof row.industry === "string" ? row.industry : undefined,
            location: typeof details.location === "string"
              ? details.location
              : formatCompanyAddress(details.address ?? row.address) || undefined,
            logoUrl: typeof details.logoUrl === "string" ? details.logoUrl : typeof row.logoUrl === "string" ? row.logoUrl : undefined,
            logoAlt: typeof details.logoAlt === "string" ? details.logoAlt : undefined,
            socialLinks: details.socialLinks && typeof details.socialLinks === "object"
              ? details.socialLinks as ClientCardData["socialLinks"]
              : undefined,
            status: typeof details.status === "string" ? details.status : undefined,
            plan: typeof details.plan === "string" ? details.plan : undefined,
            accentColor: typeof details.accentColor === "string" ? details.accentColor : undefined,
            metrics: Array.isArray(details.metrics) ? details.metrics as ClientCardData["metrics"] : undefined,
          };
          return <ClientCard compact layout="horizontal" className="leads-grid-company-card" data={companyCardData} testId={`${dataTestId}-company-details-${String(row.id ?? row.leadId ?? "")}`} />;
        },
        leadDetails: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const contact = (row.contact && typeof row.contact === "object" ? row.contact : {}) as Record<string, unknown>;
          const additionalLeads = getRowAdditionalLeads(row);
          const title = String(row.title ?? (row.companyDetails as Record<string, unknown> | undefined)?.title ?? "").trim();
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
              {(title || additionalLeads.length > 0) && (
                <div className={styles.leadDetailsTitleRow}>
                  {title && <GridChip label={title} color="#0f766e" variant="soft" size="small" />}
                  {additionalLeads.length > 0 && (
                  <GridResourceChipsCell
                    chipsPerRow={1}
                    className={styles.leadDetailsMoreLeads}
                    testId={`${dataTestId}-company-leads-${String(row.id ?? row.leadId ?? "")}`}
                    resources={[{
                      key: "additional-leads",
                      label: `${additionalLeads.length} more leads`,
                      ariaLabel: `View ${additionalLeads.length} additional leads at ${String(row.company ?? "this company")}`,
                      icon: <GroupsOutlinedIcon />,
                      color: "#0f766e",
                      onClick: () => {
                        setActiveResourceLead(row);
                        setActiveResourceTabId("company-leads");
                      },
                    }]}
                  />
                  )}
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
            showAssignedPhone
          />
        ),
        resources: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
          const rowKey = String(row.leadId ?? row.id ?? "");
          const addresses = addressesByLeadId[rowKey] ?? getRowAddresses(row);
          const leadCount = 1 + getRowAdditionalLeads(row).length;
          const rowColors = (row.resourceColors && typeof row.resourceColors === "object"
            ? row.resourceColors
            : {}) as Record<string, string>;
          return (
            <GridResourceChipsCell
              chipsPerRow={1}
              testId={`${dataTestId}-resources-${rowKey}`}
              resources={[
                {
                  key: "leads",
                  label: "Leads",
                  ariaLabel: `View ${leadCount} leads`,
                  icon: <GroupsOutlinedIcon />,
                  color: rowColors.leads ?? "#0f766e",
                  count: leadCount,
                  onClick: () => {
                    setActiveResourceLead(row);
                    setActiveResourceTabId("company-leads");
                  },
                },
                {
                  key: "addresses",
                  label: "Addresses",
                  ariaLabel: `View ${addresses.length} addresses`,
                  icon: <PlaceOutlinedIcon />,
                  color: rowColors.addresses ?? addressChipColor,
                  count: addresses.length,
                  onClick: () => {
                    setActiveResourceLead(row);
                    setActiveResourceTabId("addresses");
                  },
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

    const activeKey = activeResourceLead ? String(activeResourceLead.leadId ?? activeResourceLead.id ?? "") : "";
    const activeAddresses = activeResourceLead
      ? (addressesByLeadId[activeKey] ?? getRowAddresses(activeResourceLead))
      : [];
    const activeAdditionalLeads = activeResourceLead ? getRowAdditionalLeads(activeResourceLead) : [];
    const activePrimaryContact = activeResourceLead
      ? ((activeResourceLead.contact && typeof activeResourceLead.contact === "object" ? activeResourceLead.contact : {}) as Record<string, unknown>)
      : {};
    const activeCompanyLeads = activeResourceLead
      ? [
          {
            ...activePrimaryContact,
            firstName: activePrimaryContact.firstName ?? activeResourceLead.firstName,
            lastName: activePrimaryContact.lastName ?? activeResourceLead.lastName,
            email: activePrimaryContact.email ?? activeResourceLead.email,
            phone: activePrimaryContact.phone ?? activeResourceLead.phone,
            countryCode: activePrimaryContact.countryCode ?? activeResourceLead.countryCode ?? "US",
            avatarUrl: activePrimaryContact.avatarUrl ?? activeResourceLead.avatarUrl,
            title: activePrimaryContact.title ?? activeResourceLead.title,
            stage: activePrimaryContact.stage ?? activeResourceLead.stage,
            source: activePrimaryContact.source ?? activeResourceLead.source,
            seniority: activePrimaryContact.seniority ?? activeResourceLead.seniority,
            department: activePrimaryContact.department ?? activeResourceLead.department,
            linkedin: activePrimaryContact.linkedin ?? activeResourceLead.linkedin,
            labels: activePrimaryContact.labels ?? activeResourceLead.labels,
            assignedTo: activePrimaryContact.assignedTo ?? activeResourceLead.assignedTo ?? activeResourceLead.assignedAgent,
            addresses: activePrimaryContact.addresses ?? activeResourceLead.leadAddresses ?? (activeAddresses.length > 0 ? activeAddresses.slice(0, 1) : []),
          } as ViewLeadContact,
          ...activeAdditionalLeads,
        ]
      : [];
    const activeLeadName = activeResourceLead
      ? String(activeResourceLead.company ?? activeResourceLead.contact?.email ?? "Lead")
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
                  if (!activeResourceLead) return;
                  if (onEditAddress) onEditAddress(activeResourceLead, address);
                  else toast.info(`Editing address ${address.streetAddress ?? `#${address.addressId}`}`);
                }}
                onMakeDefault={(address) => {
                  if (!activeResourceLead) return;
                  setAddressesByLeadId((prev) => {
                    const current = prev[activeKey] ?? getRowAddresses(activeResourceLead);
                    return {
                      ...prev,
                      [activeKey]: current.map((item) => ({
                        ...item,
                        isPrimary: item.addressId === address.addressId,
                      })),
                    };
                  });
                  if (onSetDefaultAddress) onSetDefaultAddress(activeResourceLead, address);
                  else toast.success("Default address updated.");
                }}
                onRemove={(address) => {
                  if (!activeResourceLead) return;
                  setAddressesByLeadId((prev) => {
                    const current = prev[activeKey] ?? getRowAddresses(activeResourceLead);
                    return {
                      ...prev,
                      [activeKey]: current.filter((item) => item.addressId !== address.addressId),
                    };
                  });
                  if (onRemoveAddress) onRemoveAddress(activeResourceLead, address);
                  else toast.info("Address removed.");
                }}
              />
            ) : (
              <p style={{ margin: 0, color: "#5f746b" }}>No saved addresses found for this lead.</p>
            )}
          </div>
        ),
      },
      {
        id: "company-leads",
        label: (
          <span className="product-details-gallery__variant-label">
            <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">
              <GroupsOutlinedIcon fontSize="small" />
            </span>
            <span className="product-details-gallery__variant-text">
              <span className="product-details-gallery__variant-size">Leads</span>
            </span>
            <span className="ops-modal__tab-count">{activeCompanyLeads.length}</span>
          </span>
        ),
        content: (
          <CompanyLeadsCard
            key={activeKey || "leads"}
            leads={activeCompanyLeads}
            addressBookLabels={resolvedAddressLabels}
            testId={`${dataTestId}-leads-resource-list`}
          />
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
        {activeResourceLead && (
          <OpsModalWithTabs
            open={Boolean(activeResourceLead)}
            onClose={() => setActiveResourceLead(null)}
            labels={modalLabels}
            title={`Company details · ${activeLeadName}`}
            closeButtonLabel="Close"
            tabs={modalTabs}
            activeTabId={activeResourceTabId}
            onTabChange={(tabId) => setActiveResourceTabId(String(tabId))}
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
