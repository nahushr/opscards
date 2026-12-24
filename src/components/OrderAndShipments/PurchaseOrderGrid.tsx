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
import { GridOrderStatusCell } from "../Grid/GridOrderStatusCell";
import {
  StartReturnModal,
  type ReturnableOrderItem,
  type StartReturnSubmitPayload,
} from "../Dialog/StartReturnModal";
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
import {
  ApprovePurchaseOrderCard,
  RejectPurchaseOrderCard,
} from "./PurchaseOrderDecisionCards";
import {
  PurchaseOrderApprovalModal,
  type PurchaseOrderApprovalModalProps,
  type PurchaseOrderPaymentReceipt,
} from "../Dialog/PurchaseOrderApprovalModal";
import { PaymentCompletedModal } from "../Payments/PaymentCompletedModal";
import { OpsModal, OpsModalContent } from "../Dialog/OpsModal";
import { toast } from "../Toast";
import { InsurancePhotosModal } from "../Dialog/InsurancePhotosModal";
import { InsuranceClaimsModal } from "../Dialog/InsuranceClaimsModal";
import type { InsuranceClaim, InsuranceQuote, InsuranceService } from "../../integrations/insuranceService";
import { figuralParcelRequest, insuranceShipments, orderInsuranceFee, paymentSummaryLines } from "./utils/insurance";

export type { PurchaseOrderApproveEvent };

export const PURCHASE_ORDER_GRID_COLUMNS = {
  PURCHASE_ORDER_DETAILS: "purchaseOrderDetails",
  ADDRESS: "address",
  ASSIGNMENT_AND_AUDIT: "assignmentAndAudit",
  ORDER_STATUS: "orderStatusSummary",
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
  onApprovePurchaseOrder?: (data: PurchaseOrderApproveEvent) => void | Promise<void>;
  onCompletePayment?: (data: PurchaseOrderApproveEvent) => void;
  onRejectPurchaseOrder?: (purchaseOrderId: number) => void;
  onStartReturn?: (row: GridValidRowModel) => void;
  onInsurancePhotos?: (row: GridValidRowModel) => void;
  onStartClaim?: (row: GridValidRowModel) => void;
  onView?: (purchaseOrderId: number) => void;
  onEdit?: (purchaseOrderId: number) => void;
  onResourceClick?: (row: GridValidRowModel, tab: SuperDataGridPurchaseOrderResourceTab) => void;
  canUploadAttachments?: boolean;
  canView?: boolean;
  canUpdate?: boolean;
  canToggle?: boolean;
}

export interface PurchaseOrderGridProps extends EntityGridProps, Omit<PurchaseOrderGridColumnHandlers, "onCompletePayment"> {
  onCompletePayment?: (
    data: PurchaseOrderApproveEvent & import("../Dialog/PurchaseOrderApprovalModal").PurchaseOrderApprovalSubmitData,
  ) => void | PurchaseOrderPaymentReceipt | Promise<void | PurchaseOrderPaymentReceipt>;
  /** Subset or extend the canonical PurchaseOrderGrid columns. */
  columnsConfig?: PurchaseOrderGridColumnsConfig;
  /** Purchase orders hide the built-in export control by default; include "export" to restore it. */
  toolbarFeatures?: EntityGridProps["toolbarFeatures"];
  /** Optional authenticated insurance integration. */
  insuranceService?: InsuranceService;
  onInsuranceParcelRegistered?: (data: { purchaseOrderId: number; shipmentId: number; providerParcelId: string }) => void | Promise<void>;
  expressCheckout?: PurchaseOrderApprovalModalProps["expressCheckout"];
  onExpressPayment?: PurchaseOrderApprovalModalProps["onExpressPayment"];
  /** Opens the built-in six-tab resource modal. Defaults labels if omitted. */
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
  /** Optional callback fired when a return is submitted from the Start Return modal. */
  onStartReturnSubmit?: (payload: StartReturnSubmitPayload) => void | Promise<void>;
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
    onCompletePayment,
    onRejectPurchaseOrder,
    onStartReturn,
    onInsurancePhotos,
    onStartClaim,
    onView,
    onEdit,
    onResourceClick,
    canUploadAttachments = false,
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
      field: "orderStatusSummary",
      headerName: "Order Status",
      flex: 1.05,
      minWidth: 230,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => (
        <GridOrderStatusCell
          row={params.row}
          testId={`po-order-status-cell-${String(params.row.purchaseOrderId ?? params.row.id)}`}
        />
      ),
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
              attachmentsAvailable: (attachmentCount > 0 || canUploadAttachments) && !isDeleted,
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
      width: 370,
      minWidth: 350,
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
          onCompletePayment={onCompletePayment}
          onRejectPurchaseOrder={onRejectPurchaseOrder}
          onStartReturn={onStartReturn}
          onInsurancePhotos={onInsurancePhotos}
          onStartClaim={onStartClaim}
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
      toolbarFeatures = ["filter", "columns", "density", "export", "reset", "views"],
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
      insuranceService,
      onInsuranceParcelRegistered,
      onExpressPayment,
      confirmRejection = true,
      rejectionReasonOptions,
      showRejectionNotes = true,
      onStartReturnSubmit,
      onInsurancePhotos,
      onStartClaim,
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

    const [paymentTarget, setPaymentTarget] = useState<PurchaseOrderApproveEvent | null>(null);
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [completedPayment, setCompletedPayment] = useState<(PurchaseOrderPaymentReceipt & {
      purchaseOrderNumber: string;
      vendor?: string;
    }) | null>(null);
    const [approveConfirmTarget, setApproveConfirmTarget] = useState<{
      event: PurchaseOrderApproveEvent;
      poNumber: string;
      vendor?: string;
      total?: string;
    } | null>(null);
    const [returnTarget, setReturnTarget] = useState<GridValidRowModel | null>(null);
    const [photosTarget, setPhotosTarget] = useState<GridValidRowModel | null>(null);
    const [photoShipmentId, setPhotoShipmentId] = useState<number | undefined>();
    const [claimTarget, setClaimTarget] = useState<GridValidRowModel | null>(null);
    const [claimOverrides, setClaimOverrides] = useState<ReadonlyMap<number, InsuranceClaim>>(() => new Map());
    const [attachmentOverrides, setAttachmentOverrides] = useState<ReadonlyMap<number, import("../Grid/AttachmentCard").AttachmentItem[]>>(() => new Map());
    const [parcelOverrides, setParcelOverrides] = useState<ReadonlyMap<number, string>>(() => new Map());
    const [insuranceOverrides, setInsuranceOverrides] = useState<ReadonlyMap<number, InsuranceQuote>>(() => new Map());
    const [returnOverrides, setReturnOverrides] = useState<
      Map<number, { returnShipments: any[]; returnStatus?: string }>
    >(() => new Map());
    const [approveConfirmLoading, setApproveConfirmLoading] = useState(false);
    const [approvedOrderIds, setApprovedOrderIds] = useState<ReadonlySet<number>>(() => new Set());
    const [rejectedOrderIds, setRejectedOrderIds] = useState<ReadonlySet<number>>(() => new Set());
    const [pendingOverrides, setPendingOverrides] = useState<ReadonlyMap<number, number>>(() => new Map());

    const handleApproveClick = useCallback(
      (data: PurchaseOrderApproveEvent) => {
        const row = serverGrid.rows.find(
          (r) => r.id === data.purchaseOrderId || r.purchaseOrderId === data.purchaseOrderId,
        );
        const details = recordOf(row?.purchaseOrderDetails);
        const poNumber =
          details?.purchaseOrderNumber ??
          row?.purchaseOrderNumber ??
          `PO-${data.purchaseOrderId}`;
        const vendor =
          typeof details?.vendor === "string"
            ? details.vendor
            : typeof row?.vendor === "string"
              ? row.vendor
              : undefined;
        const total =
          data.grandTotal > 0
            ? new Intl.NumberFormat("en-US", {
                style: "currency",
                currency: data.currency ?? "USD",
              }).format(data.grandTotal)
            : undefined;
        setApproveConfirmTarget({
          event: data,
          poNumber: String(poNumber),
          vendor,
          total,
        });
      },
      [serverGrid.rows],
    );

    const handleCompletePaymentClick = useCallback(
      (data: PurchaseOrderApproveEvent) => {
        setPaymentTarget(data);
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
          onCompletePayment: handleCompletePaymentClick,
          onRejectPurchaseOrder: handleRejectClick,
          onStartReturn: (row) => setReturnTarget(row),
          onInsurancePhotos: (row) => { onInsurancePhotos?.(row); setPhotoShipmentId(undefined); setPhotosTarget(row); },
          onStartClaim: (row) => { onStartClaim?.(row); setPhotoShipmentId(undefined); setClaimTarget(row); },
          onView,
          onEdit,
          onResourceClick: handleResourceClick,
          canUploadAttachments: Boolean(resourceDialog?.onUploadAttachments),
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
        onInsurancePhotos,
        onStartClaim,
        resourceDialog?.onUploadAttachments,
        canView,
        canUpdate,
        canToggle,
      ],
    );

    const registerInsuredShipments = async (purchaseOrderId: number, insuranceFee: number): Promise<void> => {
      if (insuranceFee <= 0 || !insuranceService?.registerParcel) return;
      const row = serverGrid.rows.find((candidate) => Number(candidate.purchaseOrderId) === purchaseOrderId);
      if (!row) return;
      const shipments = Array.isArray(row.shipments) ? row.shipments : [];
      for (const shipment of shipments) {
        const shipmentId = Number(shipment.shipmentId);
        if (shipment.providerParcelId || shipment.figuralParcelId || recordOf(shipment.insuranceParcel)?.providerParcelId || parcelOverrides.has(shipmentId)) continue;
        const request = figuralParcelRequest(row, shipment);
        if (!request) {
          toast.warning("Payment completed. Shipment details are needed before registering insurance with Figural.");
          continue;
        }
        try {
          const providerParcelId = await insuranceService.registerParcel(shipmentId, request);
          setParcelOverrides((previous) => new Map(previous).set(shipmentId, providerParcelId));
          try { await onInsuranceParcelRegistered?.({ purchaseOrderId, shipmentId, providerParcelId }); }
          catch { toast.warning("Insurance was registered, but its parcel ID could not be saved by the host."); }
        } catch (error) {
          toast.warning(error instanceof Error ? `Payment completed, but insurance registration failed: ${error.message}` : "Payment completed, but insurance registration failed.");
        }
      }
    };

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
          rows={
            approvedOrderIds.size > 0 || rejectedOrderIds.size > 0 || pendingOverrides.size > 0 || returnOverrides.size > 0 || insuranceOverrides.size > 0 || parcelOverrides.size > 0 || attachmentOverrides.size > 0
              ? serverGrid.rows.map((row) => {
                  const id = Number(row.purchaseOrderId);
                  let next = row;
                  if (rejectedOrderIds.has(id)) {
                    next = { ...next, purchaseOrderStatus: "Rejected", status: "Rejected" };
                  } else if (approvedOrderIds.has(id)) {
                    next = { ...next, purchaseOrderStatus: "Approved", status: "Approved" };
                  }
                  const insurance = insuranceOverrides.get(id);
                  if (insurance) {
                    next = {
                      ...next,
                      grandTotal: insurance.grandTotal,
                      insuranceFee: insurance.insuranceFee,
                      orderSummary: { ...(next.orderSummary as Record<string, unknown> | undefined), grandTotal: insurance.grandTotal, insuranceFee: insurance.insuranceFee },
                      ...(next.purchaseOrderDetails ? { purchaseOrderDetails: { ...next.purchaseOrderDetails, grandTotal: insurance.grandTotal } } : {}),
                    };
                  }
                  if (pendingOverrides.has(id)) {
                    const nextPending = pendingOverrides.get(id)!;
                    next = {
                      ...next,
                      pendingAmount: nextPending,
                      orderSummary: { ...(next.orderSummary as Record<string, unknown> | undefined), pendingAmount: nextPending },
                      ...(next.purchaseOrderDetails ? { purchaseOrderDetails: { ...next.purchaseOrderDetails, pendingAmount: nextPending } } : {}),
                    };
                  }
                  if (parcelOverrides.size && Array.isArray(next.shipments)) {
                    next = { ...next, shipments: next.shipments.map((shipment: Record<string, unknown>) => {
                      const parcelId = parcelOverrides.get(Number(shipment.shipmentId));
                      return parcelId ? { ...shipment, providerParcelId: parcelId } : shipment;
                    }) };
                  }
                  if (attachmentOverrides.has(id)) next = { ...next, attachments: attachmentOverrides.get(id) };
                  if (returnOverrides.has(id)) {
                    const retOverride = returnOverrides.get(id)!;
                    next = {
                      ...next,
                      returnShipments: retOverride.returnShipments,
                      ...(retOverride.returnStatus ? { returnStatus: retOverride.returnStatus } : {}),
                    };
                  }
                  return next;
                })
              : serverGrid.rows
          }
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
            row={(() => {
              const id = Number(resourceSelection.row.purchaseOrderId);
              const ret = returnOverrides.get(id);
              const insurance = insuranceOverrides.get(id);
              return {
                ...resourceSelection.row,
                ...(attachmentOverrides.has(id) ? { attachments: attachmentOverrides.get(id) } : {}),
                ...(ret ? { returnShipments: ret.returnShipments, ...(ret.returnStatus ? { returnStatus: ret.returnStatus } : {}) } : {}),
                ...(insurance || pendingOverrides.has(id) ? { orderSummary: { ...resourceSelection.row.orderSummary, ...(insurance ? { grandTotal: insurance.grandTotal, insuranceFee: insurance.insuranceFee } : {}), ...(pendingOverrides.has(id) ? { pendingAmount: pendingOverrides.get(id) } : {}) } } : {}),
              };
            })()}
            activeTab={resourceSelection.tab}
            onClose={() => setResourceSelection(null)}
            onTabChange={(tab) => setResourceSelection((current) => current ? { ...current, tab } : current)}
            options={resourceDialog}
            onAttachmentsChange={(attachments) => setAttachmentOverrides((previous) => new Map(previous).set(Number(resourceSelection.row.purchaseOrderId), attachments))}
            gridLabels={labels}
            imageGalleryLabels={imageGalleryLabels}
          />
        )}
        {rejectTarget && (
          <OpsModal
            open
            onClose={() => !rejectLoading && setRejectTarget(null)}
            role="alertdialog"
            maxWidth="sm"
            closeButtonLabel="Close rejection dialog"
            dataTestId="po-reject-confirmation-dialog"
          >
            <OpsModalContent>
              <RejectPurchaseOrderCard
                disabledBgCard
                title={`Reject Purchase Order · ${rejectTarget.poNumber}`}
                description={`Are you sure you want to reject purchase order ${rejectTarget.poNumber}${rejectTarget.vendor ? ` from ${rejectTarget.vendor}` : ""}? This action will mark the purchase order as rejected, prevent further fulfillment, and notify the vendor.`}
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
                    setRejectedOrderIds((prev) => {
                      const next = new Set(prev);
                      next.add(rejectTarget.id);
                      return next;
                    });
                    setApprovedOrderIds((prev) => {
                      if (!prev.has(rejectTarget.id)) return prev;
                      const next = new Set(prev);
                      next.delete(rejectTarget.id);
                      return next;
                    });
                    toast.error(`Purchase order ${rejectTarget.poNumber} has been rejected.`);
                    setRejectTarget(null);
                  } finally {
                    setRejectLoading(false);
                  }
                }}
                testId="po-reject-confirmation-card"
              />
            </OpsModalContent>
          </OpsModal>
        )}
        {approveConfirmTarget && (
          <OpsModal
            open
            onClose={() => !approveConfirmLoading && setApproveConfirmTarget(null)}
            role="alertdialog"
            maxWidth="sm"
            closeButtonLabel="Close approval dialog"
            dataTestId="po-approve-confirmation-dialog"
          >
            <OpsModalContent>
              <ApprovePurchaseOrderCard
                disabledBgCard
                title={`Approve Purchase Order · ${approveConfirmTarget.poNumber}`}
                description={`Are you sure you want to approve purchase order ${approveConfirmTarget.poNumber}${approveConfirmTarget.vendor ? ` from ${approveConfirmTarget.vendor}` : ""}? You can record or complete payment after approval.`}
                itemDetails={[
                  { label: "Purchase Order", value: approveConfirmTarget.poNumber },
                  ...(approveConfirmTarget.vendor ? [{ label: "Vendor", value: approveConfirmTarget.vendor }] : []),
                  ...(approveConfirmTarget.total ? [{ label: "Order Total", value: approveConfirmTarget.total }] : []),
                ]}
                showNotes
                confirmLabel="Approve Purchase Order"
                showCancelButton={false}
                loading={approveConfirmLoading}
                onCancel={() => setApproveConfirmTarget(null)}
                onConfirm={async () => {
                  setApproveConfirmLoading(true);
                  try {
                    await onApprovePurchaseOrder?.(approveConfirmTarget.event);
                    setApprovedOrderIds((prev) => {
                      const next = new Set(prev);
                      next.add(approveConfirmTarget.event.purchaseOrderId);
                      return next;
                    });
                    setApproveConfirmTarget(null);
                  } finally {
                    setApproveConfirmLoading(false);
                  }
                }}
                testId="po-approve-confirmation-card"
              />
            </OpsModalContent>
          </OpsModal>
        )}
        {paymentTarget && (
          <PurchaseOrderApprovalModal
            open
            onClose={() => setPaymentTarget(null)}
            purchaseOrderId={paymentTarget.purchaseOrderId}
            vendorNumber={paymentTarget.vendorNumber}
            purchaseOrderNumber={String(serverGrid.rows.find((r) => Number(r.purchaseOrderId) === paymentTarget.purchaseOrderId)?.purchaseOrderNumber ?? `PO-${paymentTarget.purchaseOrderId}`)}
            insuranceFee={insuranceOverrides.get(paymentTarget.purchaseOrderId)?.insuranceFee ?? orderInsuranceFee(serverGrid.rows.find((r) => Number(r.purchaseOrderId) === paymentTarget.purchaseOrderId) ?? {})}
            orderSummaryLines={paymentSummaryLines(serverGrid.rows.find((r) => Number(r.purchaseOrderId) === paymentTarget.purchaseOrderId) ?? {}, paymentTarget.currency ?? "USD")}
            insuranceService={insuranceService}
            onInsuranceChange={(quote) => {
              setInsuranceOverrides((previous) => new Map(previous).set(paymentTarget.purchaseOrderId, quote));
              setPendingOverrides((previous) => new Map(previous).set(paymentTarget.purchaseOrderId, quote.pendingAmount));
              setPaymentTarget((previous) => previous ? { ...previous, grandTotal: quote.grandTotal, pendingAmount: quote.pendingAmount } : previous);
            }}
            grandTotal={paymentTarget.grandTotal}
            pendingAmount={paymentTarget.pendingAmount}
            currency={paymentTarget.currency}
            customerName={paymentTarget.customerName}
            customerEmail={paymentTarget.customerEmail}
            customerPhone={paymentTarget.customerPhone}
            expressCheckout={expressCheckout}
            onExpressPayment={onExpressPayment ? async (provider, payment) => {
              try {
                const receipt = await onExpressPayment?.(provider, payment);
                const row = serverGrid.rows.find(
                  (r) => r.id === paymentTarget.purchaseOrderId || r.purchaseOrderId === paymentTarget.purchaseOrderId,
                );
                const details = recordOf(row?.purchaseOrderDetails);
                const poNumber = String(
                  details?.purchaseOrderNumber ?? row?.purchaseOrderNumber ?? `PO-${paymentTarget.purchaseOrderId}`,
                );
                const vendor =
                  typeof details?.vendor === "string"
                    ? details.vendor
                    : typeof row?.vendor === "string"
                      ? row.vendor
                      : undefined;
                await registerInsuredShipments(paymentTarget.purchaseOrderId, payment.insuranceFee);
                const nextPending = payment.remainingAmount;
                setPendingOverrides((prev) => new Map(prev).set(paymentTarget.purchaseOrderId, nextPending));
                setPaymentTarget(null);
                setCompletedPayment({
                  purchaseOrderNumber: poNumber,
                  vendor,
                  paymentId: receipt?.paymentId ?? `PAY-${payment.purchaseOrderId}`,
                  transactionId: receipt?.transactionId ?? `txn_${provider}_${Date.now().toString(36).toUpperCase()}`,
                  gatewayOrderId: receipt?.gatewayOrderId,
                  provider: receipt?.provider ?? provider.toUpperCase(),
                  methodLabel: receipt?.methodLabel ?? provider.toUpperCase(),
                  amount: receipt?.amount ?? payment.amount,
                  currency: receipt?.currency ?? payment.currency,
                  status: receipt?.status ?? "CAPTURED",
                  processedAt: receipt?.processedAt ?? new Date().toISOString(),
                });
              } catch (err) {
                const msg = err instanceof Error ? err.message : "Payment cancelled or failed.";
                toast.error(msg);
              }
            } : undefined}
            loading={paymentLoading}
            onApproveAndPay={async (paymentData) => {
              setPaymentLoading(true);
              try {
                const receipt = await props.onCompletePayment?.({
                  ...paymentTarget,
                  ...paymentData,
                });
                await registerInsuredShipments(paymentTarget.purchaseOrderId, paymentData.insuranceFee);
                setPendingOverrides((prev) => new Map(prev).set(paymentTarget.purchaseOrderId, paymentData.remainingAmount));
                setPaymentTarget(null);
                setCompletedPayment({
                  purchaseOrderNumber: paymentData.purchaseOrderNumber,
                  paymentId: receipt?.paymentId ?? `PAY-${paymentTarget.purchaseOrderId}-${Date.now().toString(36).slice(-4).toUpperCase()}`,
                  transactionId: receipt?.transactionId ?? (paymentData.referenceId || `txn_card_${Date.now().toString(36).toUpperCase()}`),
                  gatewayOrderId: receipt?.gatewayOrderId,
                  provider: receipt?.provider ?? (paymentData.paymentMode === "online" ? "Card" : "Offline / Bank"),
                  methodLabel: receipt?.methodLabel ?? (paymentData.paymentMode === "online" ? "Credit / Debit Card" : "Cash / Wire / Cheque"),
                  amount: receipt?.amount ?? paymentData.amount,
                  currency: receipt?.currency ?? (paymentTarget.currency ?? "USD"),
                  status: receipt?.status ?? "CAPTURED",
                  processedAt: receipt?.processedAt ?? new Date().toISOString(),
                });
              } catch (err) {
                const msg = err instanceof Error ? err.message : "Payment cancelled or failed.";
                toast.error(msg);
                throw err;
              } finally {
                setPaymentLoading(false);
              }
            }}
            testId="po-complete-payment-modal"
          />
        )}
        {completedPayment && (
          <PaymentCompletedModal
            open
            onClose={() => setCompletedPayment(null)}
            receipt={completedPayment}
            referenceLabel="Purchase Order"
            referenceValue={completedPayment.purchaseOrderNumber}
            testId="po-payment-completed-modal"
          />
        )}
        {photosTarget && (
          <InsurancePhotosModal open orderNumber={String(photosTarget.purchaseOrderNumber ?? `PO-${photosTarget.purchaseOrderId}`)} shipments={insuranceShipments(photosTarget)} initialShipmentId={photoShipmentId} service={insuranceService} onClose={() => setPhotosTarget(null)} onStartClaim={(shipmentId) => { setPhotoShipmentId(shipmentId); setClaimTarget(photosTarget); setPhotosTarget(null); }} />
        )}
        {claimTarget && (
          <InsuranceClaimsModal open orderNumber={String(claimTarget.purchaseOrderNumber ?? `PO-${claimTarget.purchaseOrderId}`)} initialShipmentId={photoShipmentId} shipments={insuranceShipments(claimTarget).map((shipment) => {
            const claim = claimOverrides.get(shipment.shipmentId);
            return claim ? { ...shipment, claims: [...(shipment.claims ?? []), claim] } : shipment;
          })} service={insuranceService} onClaimOpened={(claim) => setClaimOverrides((previous) => new Map(previous).set(claim.shipmentId, claim))} onClose={() => setClaimTarget(null)} />
        )}
        {returnTarget && (
          <StartReturnModal
            open
            onClose={() => setReturnTarget(null)}
            orderNumber={String(returnTarget.purchaseOrderDetails?.purchaseOrderNumber ?? returnTarget.purchaseOrderNumber ?? `PO-${String(returnTarget.purchaseOrderId ?? returnTarget.id)}`)}
            currency={String(returnTarget.orderSummary?.currency ?? returnTarget.currency ?? "USD")}
            items={(() => {
              const shipments = Array.isArray(returnTarget.shipments) ? returnTarget.shipments : [];
              const fromShipments: ReturnableOrderItem[] = shipments.flatMap((s: any, sIdx: number) =>
                (Array.isArray(s.products) ? s.products : []).map((p: any, pIdx: number) => ({
                  key: `${sIdx}-${p.product?.productId ?? p.productId}-${p.productVariantId ?? pIdx}`,
                  productId: Number(p.product?.productId ?? p.productId ?? pIdx + 1),
                  productVariantId: p.productVariantId != null ? Number(p.productVariantId) : undefined,
                  title: String(p.product?.title ?? p.title ?? "PO item"),
                  variantLabel: [p.variant?.sizeLabel, p.variant?.colorLabel, p.variant?.packagingLabel].filter(Boolean).join(" · "),
                  sku: p.variant?.sku ?? p.sku,
                  imageUrl: p.product?.mainImageUrl ?? p.variant?.images?.main,
                  orderedQuantity: Number(p.allocatedQuantity ?? p.quantity ?? 1),
                  unitPrice: Number(p.variant?.price ?? p.unitPrice ?? 45),
                })),
              );
              return fromShipments.length > 0
                ? fromShipments
                : [
                    {
                      key: "po-default-1",
                      productId: 101,
                      title: "Purchase Order Item",
                      variantLabel: "Standard",
                      orderedQuantity: 5,
                      unitPrice: Number(returnTarget.orderSummary?.grandTotal ?? 100) / 5,
                    },
                  ];
            })()}
            onSubmit={async (payload) => {
              await onStartReturnSubmit?.(payload);
              const id = Number(returnTarget.purchaseOrderId);
              const existingReturns = Array.isArray(returnTarget.returnShipments) ? returnTarget.returnShipments : [];
              const nextReturns = [
                ...existingReturns,
                {
                  returnShipmentId: payload.returnShipmentId,
                  status: "Return Initiated",
                  trackingNumber: payload.trackingNumber,
                  reason: payload.reason,
                  refundAt: payload.refundAt,
                  refundMethodLabel: payload.refundMethodLabel,
                  refundAmount: payload.refundAmount,
                  items: payload.items,
                },
              ];
              setReturnOverrides((prev) => new Map(prev).set(id, { returnShipments: nextReturns }));
              toast.success(`Return ${payload.returnShipmentId} created for ${payload.orderNumber}.`);
            }}
            testId="po-start-return-modal"
          />
        )}
      </div>
    );
  },
);

PurchaseOrderGrid.displayName = "PurchaseOrderGrid";
