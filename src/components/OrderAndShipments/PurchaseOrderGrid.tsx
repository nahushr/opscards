import { forwardRef, useCallback, useMemo, useState } from "react";
import type { OpsGridColumnsConfig } from "../../models";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import { StyledDataGrid } from "../Tables/StyledDataGrid";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { GridPurchaseOrderCell, type GridPurchaseOrderCellData } from "../Grid/GridPurchaseOrderCell";
import { GridShippingAddressCell } from "../Grid/GridShippingAddressCell";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import PurchaseOrderResourcesCell from "../Tables/components/cells/PurchaseOrderResourcesCell";
import {
  PurchaseOrderActionsCell,
  type PurchaseOrderApproveEvent,
} from "../Tables/components/cells/PurchaseOrderActionsCell";
import type { SuperDataGridFilterField, SuperDataGridPurchaseOrderResourceTab } from "../Tables/types";
import {
  PurchaseOrderResourcesDialog,
  type PurchaseOrderResourceDialogTab,
  type PurchaseOrderResourcesDialogOptions,
} from "./PurchaseOrderResourcesDialog";
import { ConfirmationDialog } from "../Dialog/ConfirmationDialog";
import { PurchaseOrderApprovalModal, type PurchaseOrderApprovalModalProps } from "./PurchaseOrderApprovalModal";
import { toast } from "../Toast";

export type { PurchaseOrderApproveEvent };

export const PURCHASE_ORDER_GRID_COLUMNS = {
  PURCHASE_ORDER_DETAILS: "purchaseOrderDetails",
  ADDRESS: "address",
  ASSIGNMENT_AND_AUDIT: "assignmentAndAudit",
  PURCHASE_ORDER_RESOURCES: "purchaseOrderResources",
  ACTIONS: "actions",
} as const;

export type PurchaseOrderGridColumn = typeof PURCHASE_ORDER_GRID_COLUMNS[keyof typeof PURCHASE_ORDER_GRID_COLUMNS];
export type PurchaseOrderGridColumnsConfig = OpsGridColumnsConfig<PurchaseOrderGridColumn>;
export type PurchaseOrderGridServerRequest = GridServerRequestPayload;

/** Canonical purchase order filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PURCHASE_ORDER_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "purchaseOrderId", headerName: "PO ID", type: "number" },
  { field: "purchaseOrderNumber", headerName: "PO Number", type: "string" },
  { field: "vendorName", headerName: "Vendor Name", type: "string" },
  { field: "vendorNumber", headerName: "Vendor Number", type: "string" },
  { field: "purchaseOrderStatus", headerName: "Status", type: "string" },
  { field: "priority", headerName: "Priority", type: "string" },
  { field: "grandTotal", headerName: "Grand Total", type: "number" },
  { field: "expectedDeliveryDate", headerName: "Expected Delivery", type: "date" },
  { field: "city", headerName: "Delivery City", type: "string", parentField: "orderSummary.address", nestedPath: "city" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

export interface PurchaseOrderGridColumnHandlers {
  onTogglePurchaseOrder?: (purchaseOrderId: number) => void;
  onApprovePurchaseOrder?: (data: PurchaseOrderApproveEvent) => void;
  onRejectPurchaseOrder?: (purchaseOrderId: number) => void;
  onView?: (purchaseOrderId: number) => void;
  onEdit?: (purchaseOrderId: number) => void;
  onResourceClick?: (row: GridValidRowModel, tab: SuperDataGridPurchaseOrderResourceTab) => void;
  canView?: boolean;
  canUpdate?: boolean;
  canToggle?: boolean;
}

export interface PurchaseOrderGridProps extends EntityGridProps, PurchaseOrderGridColumnHandlers {
  /** Subset or extend the canonical PurchaseOrderGrid columns. */
  columnsConfig?: PurchaseOrderGridColumnsConfig;
  /** Purchase orders hide the built-in export control by default; include "export" to restore it. */
  toolbarFeatures?: EntityGridProps["toolbarFeatures"];
  expressCheckout?: PurchaseOrderApprovalModalProps["expressCheckout"];
  onExpressPayment?: PurchaseOrderApprovalModalProps["onExpressPayment"];
  /** Opens the built-in six-tab resource modal. Defaults labels if omitted. */
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
  /** Whether to prompt with the industry-standard confirmation dialog before rejecting (default true) */
  confirmRejection?: boolean;
  /** Rejection reason dropdown choices */
  rejectionReasonOptions?: readonly string[];
  /** Whether to show internal audit notes in the rejection dialog (default true) */
  showRejectionNotes?: boolean;
  /** Built-in header CTA for creating a purchase order. */
  onAddPurchaseOrder?: () => void;
  addPurchaseOrderLabel?: string;
  /** Built-in header CTA for importing purchase orders. */
  onImportPurchaseOrders?: () => void;
  importPurchaseOrdersLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` when server query state changes. */
  onServerRequest?: (request: PurchaseOrderGridServerRequest) => void;
}

const recordOf = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const recordsOf = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value)
    ? value.map(recordOf).filter((item): item is Record<string, unknown> => item !== undefined)
    : [];

const numberOf = (value: unknown): number | undefined => {
  if (typeof value !== "number" && typeof value !== "string") return undefined;
  if (typeof value === "string" && value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};

/**
 * Generates the 5 standardized Purchase Order columns matching SimpliShelf-Admin standards:
 * 1. PO Details (PO#, vendor, status, priority, delivery)
 * 2. Shipping Address (location name, lines, contact details)
 * 3. Assigned To & Created By (lead assignee + creator audit)
 * 4. Resources (interactive pills: products, shipments, financials, payments, and attachments)
 * 5. Actions (approval/rejection status chip, Approve/Reject buttons, view/edit/deactivate, share)
 */
export function getPurchaseOrderGridColumns(
  handlers: PurchaseOrderGridColumnHandlers = {},
): GridColDef[] {
  const {
    onTogglePurchaseOrder,
    onApprovePurchaseOrder,
    onRejectPurchaseOrder,
    onView,
    onEdit,
    onResourceClick,
    canView = true,
    canUpdate = true,
    canToggle = true,
  } = handlers;

  return [
    {
      field: "purchaseOrderDetails",
      headerName: "PO Details",
      flex: 2,
      minWidth: 460,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const savedDetails = recordOf(row.purchaseOrderDetails);
        const orderSummary = recordOf(row.orderSummary);
        const payments = recordsOf(row.payments);
        const grandTotal =
          savedDetails?.grandTotal ?? orderSummary?.grandTotal ?? row.grandTotal;
        const capturedPaid = payments
          .filter((p) => String(p.paymentStatus).toUpperCase() === "CAPTURED")
          .reduce((sum, p) => sum + (Number(p.amountPaid) || 0), 0);
        const pendingAmount =
          savedDetails?.pendingAmount ??
          orderSummary?.pendingAmount ??
          row.pendingAmount ??
          (payments.length > 0
            ? Math.max(0, Math.round(((Number(grandTotal) || 0) - capturedPaid) * 100) / 100)
            : 0);

        const details: GridPurchaseOrderCellData = {
          ...savedDetails,
          purchaseOrderNumber:
            savedDetails?.purchaseOrderNumber ??
            row.purchaseOrderNumber ??
            (row.purchaseOrderId ? `PO-${row.purchaseOrderId}` : undefined),
          vendor:
            savedDetails?.vendor ?? row.vendor ?? row.vendorName ?? row.vendorNumber,
          vendorNumber: savedDetails?.vendorNumber ?? row.vendorNumber,
          status:
            savedDetails?.status ?? row.status ?? row.purchaseOrderStatus,
          priority:
            savedDetails?.priority ?? row.priority ?? orderSummary?.priority,
          expectedDelivery:
            savedDetails?.expectedDelivery ??
            row.expectedDelivery ??
            row.expectedDeliveryDate ??
            orderSummary?.expectedDeliveryDate,
          currency:
            (savedDetails?.currency as string) ??
            (orderSummary?.currency as string) ??
            (row.currency as string) ??
            (payments[0]?.currency as string) ??
            "USD",
          grandTotal: numberOf(grandTotal),
          pendingAmount: numberOf(pendingAmount),
        };
        return <GridPurchaseOrderCell data={details} row={params.row} />;
      },
    },
    {
      field: "address",
      headerName: "Shipping Address",
      flex: 1.6,
      minWidth: 380,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const address = recordOf(row.address ?? recordOf(row.orderSummary)?.address);
        const contact = recordOf(address?.contact) ?? recordOf(address?.user) ?? recordOf(row.shippingContact);
        const addressValue = address
          ? {
              ...address,
              avatarUrl: address.avatarUrl ?? address.userAvatarUrl ?? address.contactAvatarUrl ?? contact?.avatarUrl,
            }
          : row.address ?? recordOf(row.orderSummary)?.address;
        return (
          <GridShippingAddressCell
            value={addressValue}
            showContactInfo={true}
          />
        );
      },
    },
    {
      field: "assignmentAndAudit",
      headerName: "Assigned To & Created By",
      flex: 1.15,
      minWidth: 600,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const pair =
          row.assignmentAndAudit && typeof row.assignmentAndAudit === "object"
            ? row.assignmentAndAudit
            : {
                assignedTo: row.lead
                  ? {
                      firstName: row.lead.firstName,
                      lastName: row.lead.lastName,
                      email: row.lead.email,
                      avatarUrl: row.lead.avatarUrl ?? row.lead.profilePicture,
                    }
                  : null,
                createdBy: row.createdByUser
                  ? {
                      firstName: row.createdByUser.firstName,
                      lastName: row.createdByUser.lastName,
                      email: row.createdByUser.email ?? row.createdByUser.loginName,
                      createdAt: row.createdAt,
                      avatarUrl: row.createdByUser.avatarUrl ?? row.createdByUser.profilePicture,
                    }
                  : null,
              };
        return (
          <GridAssignedCreatedByCell
            value={pair}
            assignedTitle="Assigned to"
            createdTitle="Created by"
            showEmptyFields={true}
            showAvatar={true}
          />
        );
      },
    },
    {
      field: "purchaseOrderResources",
      headerName: "Resources",
      flex: 1.8,
      minWidth: 680,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const shipments = Array.isArray(row.shipments)
          ? row.shipments
          : Array.isArray(row.plannedShipments)
          ? row.plannedShipments
          : [];
        const isDeleted = Boolean(row.isDeleted ?? row.deleted);
        const res =
          row.purchaseOrderResources && typeof row.purchaseOrderResources === "object"
            ? row.purchaseOrderResources
            : {
              productCount: Array.isArray(row.products) ? row.products.length : 0,
                shipmentCount: shipments.length,
                hasFinancials: row.orderSummary != null || Boolean(row.grandTotal),
                paymentCount: Array.isArray(row.payments) ? row.payments.length : 0,
                attachmentCount: Array.isArray(row.attachments) ? row.attachments.length : 0,
                attachmentsAvailable: Array.isArray(row.attachments) && row.attachments.length > 0 && !isDeleted,
                isDeleted,
              };
        const resourceRecord = recordOf(res) ?? {};
        const attachmentCount = Array.isArray(row.attachments)
          ? row.attachments.length
          : numberOf(resourceRecord.attachmentCount) ?? 0;
        return (
          <PurchaseOrderResourcesCell
            value={{
              ...res,
              attachmentCount,
              attachmentsAvailable: attachmentCount > 0 && !isDeleted,
              isDeleted,
              onOpen: (tab: SuperDataGridPurchaseOrderResourceTab) => onResourceClick?.(row, tab),
            }}
          />
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1.5,
      minWidth: 360,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <PurchaseOrderActionsCell
          rowData={params.row}
          canView={canView}
          canUpdate={canUpdate}
          canToggle={canToggle}
          onView={onView ? () => onView(params.row.purchaseOrderId) : undefined}
          onEdit={onEdit ? () => onEdit(params.row.purchaseOrderId) : undefined}
          onTogglePurchaseOrder={onTogglePurchaseOrder}
          onApprovePurchaseOrder={onApprovePurchaseOrder}
          onRejectPurchaseOrder={onRejectPurchaseOrder}
          formatDate={(d) =>
            new Date(d).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          }
        />
      ),
    },
  ];
}

/**
 * Enterprise Purchase Order administration grid matching SimpliShelf-Admin standards
 * with PO details (PO#, vendor, status, priority, delivery), delivery destination address,
 * assigned lead & creator audit pair, and resource counters for products, shipments, financials, payments, and attachments,
 * and row actions.
 */
export const PurchaseOrderGrid = forwardRef<HTMLDivElement, PurchaseOrderGridProps>(
  function PurchaseOrderGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 900,
      height = 1100,
      columnTypes,
      columnOptions,
      filterFieldsMode = "merge",
      filterFields = [...DEFAULT_PURCHASE_ORDER_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      toolbarFeatures = ["filter", "columns", "density", "reset", "views"],
      showToolbar = true,
      showActionsColumn = true,
      dataTestId = "opscards-purchase-orders-grid",
      getRowHeight,
      getEstimatedRowHeight,
      onTogglePurchaseOrder,
      onApprovePurchaseOrder,
      onRejectPurchaseOrder,
      onView,
      onEdit,
      onResourceClick,
      onAddPurchaseOrder,
      addPurchaseOrderLabel = "Create Purchase Order",
      onImportPurchaseOrders,
      importPurchaseOrdersLabel = "Import POs",
      onServerRequest,
      resourceDialog,
      expressCheckout,
      onExpressPayment,
      confirmRejection = true,
      rejectionReasonOptions,
      showRejectionNotes = true,
      canView = true,
      canUpdate = true,
      canToggle = true,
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

    const [rejectTarget, setRejectTarget] = useState<{
      id: number;
      poNumber: string;
      vendor?: string;
      total?: string;
    } | null>(null);
    const [rejectLoading, setRejectLoading] = useState(false);

    const [approvalTarget, setApprovalTarget] = useState<PurchaseOrderApproveEvent | null>(null);
    const [approvalLoading, setApprovalLoading] = useState(false);

    const handleApproveClick = useCallback(
      (data: PurchaseOrderApproveEvent) => {
        setApprovalTarget(data);
      },
      [],
    );

    const handleRejectClick = useCallback(
      (purchaseOrderId: number) => {
        if (confirmRejection === false) {
          onRejectPurchaseOrder?.(purchaseOrderId);
          return;
        }
        const rowList = serverGrid.rows;
        const row = rowList.find(
          (r) => r.id === purchaseOrderId || r.purchaseOrderId === purchaseOrderId,
        );
        const details = recordOf(row?.purchaseOrderDetails);
        const poNumber =
          details?.purchaseOrderNumber ??
          row?.purchaseOrderNumber ??
          (purchaseOrderId ? `PO-${purchaseOrderId}` : "PO");
        const vendor =
          typeof details?.vendor === "string"
            ? details.vendor
            : typeof row?.vendor === "string"
              ? row.vendor
              : undefined;
        const grandTotal =
          details?.grandTotal ??
          row?.grandTotal ??
          details?.total ??
          row?.total;

        setRejectTarget({
          id: purchaseOrderId,
          poNumber: String(poNumber),
          vendor: vendor ? String(vendor) : undefined,
          total: grandTotal !== undefined && grandTotal !== null ? String(grandTotal) : undefined,
        });
      },
      [serverGrid.rows, confirmRejection, onRejectPurchaseOrder],
    );

    const [resourceSelection, setResourceSelection] = useState<{
      row: GridValidRowModel;
      tab: PurchaseOrderResourceDialogTab;
    } | null>(null);
    const handleResourceClick = useCallback((row: GridValidRowModel, tab: SuperDataGridPurchaseOrderResourceTab) => {
      if (resourceDialog) setResourceSelection({ row, tab });
      onResourceClick?.(row, tab);
    }, [onResourceClick, resourceDialog]);
    const defaultCols = useMemo(
      () =>
        getPurchaseOrderGridColumns({
          onTogglePurchaseOrder,
          onApprovePurchaseOrder: handleApproveClick,
          onRejectPurchaseOrder: handleRejectClick,
          onView,
          onEdit,
          onResourceClick: handleResourceClick,
          canView,
          canUpdate,
          canToggle,
        }),
      [
        onTogglePurchaseOrder,
        handleApproveClick,
        handleRejectClick,
        onView,
        onEdit,
        handleResourceClick,
        canView,
        canUpdate,
        canToggle,
      ],
    );

    const visibleColumns = columnsConfig?.visibleColumns;
    const additionalColumns = columnsConfig?.additionalColumns;
    const baseCols = !columns && visibleColumns?.length
      ? visibleColumns
          .map((field) => defaultCols.find((col) => col.field === field))
          .filter((col): col is GridColDef => Boolean(col))
      : (columns ?? defaultCols);
    const resolvedCols = additionalColumns?.length
      ? [
          ...baseCols.filter((c) => c.field !== "actions"),
          ...additionalColumns,
          ...baseCols.filter((c) => c.field === "actions"),
        ]
      : baseCols;

    const defaultHeaderActions = buildGridHeaderActions({
      dataTestId,
      onAdd: onAddPurchaseOrder,
      addLabel: addPurchaseOrderLabel,
      addTestIdSuffix: "add-po",
      onImport: onImportPurchaseOrders,
      importLabel: importPurchaseOrdersLabel,
      importTestIdSuffix: "import-pos",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <StyledDataGrid
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedCols}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-purchase-orders"}
          minHeight={minHeight}
          height={height}
          columnTypes={{
            address: "address",
            assignmentAndAudit: "peopleAuditPair",
            ...columnTypes,
          }}
          columnOptions={{
            address: { address: { showContactInfo: true } },
            assignmentAndAudit: {
              peopleAuditPair: {
                assignedTitle: "Assigned to",
                createdTitle: "Created by",
                showEmptyFields: true,
                showAvatar: true,
              },
            },
            ...columnOptions,
          }}
          filterFieldsMode={filterFieldsMode}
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
          toolbarFeatures={toolbarFeatures}
          showToolbar={showToolbar}
          showActionsColumn={showActionsColumn}
          getRowHeight={getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 180)}
          dataTestId={dataTestId}
        />
        {resourceDialog && resourceSelection && (
          <PurchaseOrderResourcesDialog
            open
            row={resourceSelection.row}
            activeTab={resourceSelection.tab}
            onClose={() => setResourceSelection(null)}
            onTabChange={(tab) => setResourceSelection((current) => current ? { ...current, tab } : current)}
            options={resourceDialog}
            gridLabels={labels}
            imageGalleryLabels={imageGalleryLabels}
          />
        )}
        {rejectTarget && (
          <ConfirmationDialog
            open
            onClose={() => setRejectTarget(null)}
            title={`Reject Purchase Order · ${rejectTarget.poNumber}`}
            tone="danger"
            message={`Are you sure you want to reject purchase order ${rejectTarget.poNumber}${rejectTarget.vendor ? ` from ${rejectTarget.vendor}` : ""}? This action will mark the purchase order as rejected, prevent further fulfillment, and notify the vendor.`}
            itemDetails={[
              { label: "Purchase Order", value: rejectTarget.poNumber },
              ...(rejectTarget.vendor ? [{ label: "Vendor", value: rejectTarget.vendor }] : []),
              ...(rejectTarget.total ? [{ label: "Order Total", value: rejectTarget.total }] : []),
            ]}
            showReason
            reasonOptions={rejectionReasonOptions}
            showNotes={showRejectionNotes}
            confirmLabel="Reject Purchase Order"
            showCancelButton={false}
            loading={rejectLoading}
            onConfirm={async () => {
              setRejectLoading(true);
              try {
                await onRejectPurchaseOrder?.(rejectTarget.id);
                toast.error(`Purchase order ${rejectTarget.poNumber} has been rejected.`);
                setRejectTarget(null);
              } finally {
                setRejectLoading(false);
              }
            }}
            testId="po-reject-confirmation-dialog"
          />
        )}
        {approvalTarget && (
          <PurchaseOrderApprovalModal
            open
            onClose={() => setApprovalTarget(null)}
            purchaseOrderId={approvalTarget.purchaseOrderId}
            vendorNumber={approvalTarget.vendorNumber}
            grandTotal={approvalTarget.grandTotal}
            pendingAmount={approvalTarget.pendingAmount}
            currency={approvalTarget.currency}
            customerName={approvalTarget.customerName}
            customerEmail={approvalTarget.customerEmail}
            customerPhone={approvalTarget.customerPhone}
            expressCheckout={expressCheckout}
            onExpressPayment={onExpressPayment}
            loading={approvalLoading}
            onApproveAndPay={async (paymentData) => {
              setApprovalLoading(true);
              try {
                await onApprovePurchaseOrder?.({
                  ...approvalTarget,
                  ...paymentData,
                } as unknown as PurchaseOrderApproveEvent);
                toast.success(
                  `Purchase order ${paymentData.purchaseOrderNumber} approved and payment of $${paymentData.amount.toFixed(2)} recorded!`,
                );
                setApprovalTarget(null);
              } finally {
                setApprovalLoading(false);
              }
            }}
            testId="po-approve-payment-modal"
          />
        )}
      </div>
    );
  },
);

PurchaseOrderGrid.displayName = "PurchaseOrderGrid";
