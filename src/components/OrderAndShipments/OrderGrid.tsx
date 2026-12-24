import { forwardRef, useCallback, useMemo, useState } from "react";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { OpsGridColumnsConfig } from "../../models";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import GppBadOutlinedIcon from "@mui/icons-material/GppBadOutlined";
import { InsuranceClaimsModal } from "../Dialog/InsuranceClaimsModal";
import { InsurancePhotosModal } from "../Dialog/InsurancePhotosModal";
import type { InsuranceClaim, InsuranceService } from "../../integrations/insuranceService";
import { insuranceShipments, orderInsuranceFee } from "./utils/insurance";
import { toast } from "../Toast";
import {
  GridOrderStatusCell,
  deriveOrderAndReturnStatus,
} from "../Grid/GridOrderStatusCell";
import {
  StartReturnModal,
  type ReturnableOrderItem,
  type StartReturnSubmitPayload,
} from "../Dialog/StartReturnModal";

import { StyledDataGrid } from "../Tables/StyledDataGrid";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { GridOrderCell } from "../Grid/GridOrderCell";
import { GridShippingAddressCell } from "../Grid/GridShippingAddressCell";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import PurchaseOrderResourcesCell from "../Tables/components/cells/PurchaseOrderResourcesCell";
import type { SuperDataGridFilterField, SuperDataGridPurchaseOrderResourceTab } from "../Tables/types";
import {
  PurchaseOrderResourcesDialog,
  type PurchaseOrderResourceDialogTab,
  type PurchaseOrderResourcesDialogOptions,
} from "./PurchaseOrderResourcesDialog";

export const ORDER_GRID_COLUMNS = {
  ORDER: "order",
  SHIPPING_ADDRESS: "shippingAddress",
  ORDER_STATUS: "orderStatusSummary",
  PURCHASE_ORDER_RESOURCES: "purchaseOrderResources",
  ACTIONS: "actions",
} as const;

export type OrderGridColumn = typeof ORDER_GRID_COLUMNS[keyof typeof ORDER_GRID_COLUMNS];
export type OrderGridColumnsConfig = OpsGridColumnsConfig<OrderGridColumn>;
export type OrderGridServerRequest = GridServerRequestPayload;

/** Canonical storefront order filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_ORDER_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "storefrontOrderId", headerName: "Order ID", type: "number" },
  { field: "orderNumber", headerName: "Order Number", type: "string" },
  { field: "orderStatus", headerName: "Order Status", type: "string" },
  { field: "customerName", headerName: "Customer Name", type: "string" },
  { field: "customerEmail", headerName: "Customer Email", type: "string" },
  { field: "grandTotal", headerName: "Grand Total", type: "number" },
  { field: "shippingAddress", headerName: "Shipping Address", type: "string" },
  { field: "city", headerName: "City", type: "string", parentField: "shippingAddress", nestedPath: "city" },
  { field: "state", headerName: "State", type: "string", parentField: "shippingAddress", nestedPath: "state" },
  { field: "createdAt", headerName: "Placed At", type: "dateTime" },
];

export interface OrderGridColumnHandlers {
  onView?: (orderId: string | number) => void;
  onEdit?: (orderId: string | number) => void;
  onCancel?: (orderId: string | number) => void;
  onShare?: (orderId: string | number) => void;
  onStartReturn?: (row: GridValidRowModel) => void;
  onInsurancePhotos?: (row: GridValidRowModel) => void;
  onStartClaim?: (row: GridValidRowModel) => void;
  onResourceClick?: (row: GridValidRowModel, tab: SuperDataGridPurchaseOrderResourceTab) => void;
  canView?: boolean;
  canEdit?: boolean;
  canCancel?: boolean;
  canShare?: boolean;
}

export interface OrderGridProps extends EntityGridProps, OrderGridColumnHandlers {
  /** Subset or extend the canonical OrderGrid columns. */
  columnsConfig?: OrderGridColumnsConfig;
  /** Orders hide the built-in export control by default; include "export" to restore it. */
  toolbarFeatures?: EntityGridProps["toolbarFeatures"];
  /** Opens the built-in five-tab resource modal (products, shipments, financials, payments, attachments). */
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
  insuranceService?: InsuranceService;
  /** Optional callback fired when a return is submitted from the Start Return modal. */
  onStartReturnSubmit?: (payload: StartReturnSubmitPayload) => void | Promise<void>;
  /** Built-in header CTA for creating an order. */
  onAddOrder?: () => void;
  addOrderLabel?: string;
  /** Built-in header CTA for importing orders. */
  onImportOrders?: () => void;
  importOrdersLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` when server query state changes. */
  onServerRequest?: (request: OrderGridServerRequest) => void;
}

/**
 * Generates the standardized 4 Customer / Storefront Order columns matching SimpliShelf-Admin standards:
 * 1. Order (Order #, status badge, items counter, storefront & channel, customer avatar & contact info)
 * 2. Shipping Address (Structured street address, city, state, postal code, recipient contact)
 * 3. Resources (Interactive resource pills: Products, Shipments, Financials, Payments, Attachments)
 * 4. Actions (View, Edit, Cancel Order, Share)
 */
export function getOrderGridColumns(handlers: OrderGridColumnHandlers = {}): GridColDef[] {
  const {
    onView,
    onEdit,
    onCancel,
    onShare,
    onStartReturn,
    onInsurancePhotos,
    onStartClaim,
    onResourceClick,
    canView = true,
    canEdit = true,
    canCancel = true,
    canShare = true,
  } = handlers;

  return [
    {
      field: "order",
      headerName: "Order",
      flex: 1.8,
      minWidth: 420,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        return <GridOrderCell row={params.row} value={params.value} />;
      },
    },
    {
      field: "shippingAddress",
      headerName: "Shipping Address",
      flex: 1.5,
      minWidth: 340,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const addr = row.shippingAddress ?? row.address ?? row.orderSummary?.address;
        return (
          <GridShippingAddressCell
            value={addr}
            showContactInfo={true}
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
          testId={`order-status-cell-${String(params.row.storefrontOrderId ?? params.row.id)}`}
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
                productCount: Array.isArray(row.products)
                  ? row.products.length
                  : Array.isArray(row.orderLines)
                  ? row.orderLines.length
                  : Array.isArray(row.lines)
                  ? row.lines.length
                  : (row.lineCount ?? 2),
                shipmentCount: shipments.length,
                hasFinancials: row.orderSummary != null || Boolean(row.grandTotal) || Boolean(row.financials),
                paymentCount: Array.isArray(row.payments) ? row.payments.length : 1,
                attachmentCount: Array.isArray(row.attachments) ? row.attachments.length : 0,
                attachmentsAvailable: Array.isArray(row.attachments) && row.attachments.length > 0 && !isDeleted,
                isDeleted,
              };
        const resourceRecord = (res && typeof res === "object") ? (res as Record<string, unknown>) : {};
        const attachmentCount = Array.isArray(row.attachments)
          ? row.attachments.length
          : typeof resourceRecord.attachmentCount === "number"
          ? resourceRecord.attachmentCount
          : 0;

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
      width: 360,
      minWidth: 340,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const orderId = row.storefrontOrderId ?? row.orderId ?? row.id;
        const isCancelled = row.orderStatus === "CANCELLED" || row.status === "CANCELLED";

        const actions: GridActionDefinition[] = [];

        if (canView) {
          actions.push({
            key: "view",
            label: "View",
            icon: <VisibilityOutlinedIcon fontSize="small" />,
            dataTestId: `order-action-view-${orderId}`,
            onClick: () => onView?.(orderId),
          });
        }

        if (canEdit && !isCancelled) {
          actions.push({
            key: "edit",
            label: "Edit",
            icon: <EditOutlinedIcon fontSize="small" />,
            dataTestId: `order-action-edit-${orderId}`,
            onClick: () => onEdit?.(orderId),
          });
        }

        if (canCancel && !isCancelled) {
          actions.push({
            key: "cancel",
            label: "Cancel",
            icon: <CancelOutlinedIcon fontSize="small" />,
            color: "error",
            dataTestId: `order-action-cancel-${orderId}`,
            onClick: () => onCancel?.(orderId),
          });
        }

        if (canShare) {
          actions.push({
            key: "share",
            label: "Share",
            icon: <ShareOutlinedIcon fontSize="small" />,
            dataTestId: `order-action-share-${orderId}`,
            onClick: () => onShare?.(orderId),
          });
        }

        const relatedActions: GridActionDefinition[] = [];
        const returnState = deriveOrderAndReturnStatus(row as Record<string, any>);
        if (!row.isDeleted && returnState.canStartReturn && onStartReturn) {
          relatedActions.push({
            key: "startReturn",
            label: "Start Return",
            icon: <AssignmentReturnOutlinedIcon fontSize="small" />,
            color: "warning",
            dataTestId: `order-action-return-${orderId}`,
            onClick: () => onStartReturn(row),
          });
        }

        if (!row.isDeleted && orderInsuranceFee(row) > 0 && onInsurancePhotos) {
          relatedActions.push({ key: "insurancePhotos", label: "Insurance photos", icon: <AddPhotoAlternateOutlinedIcon fontSize="small" />, dataTestId: `order-action-insurance-photos-${orderId}`, onClick: () => onInsurancePhotos(row) });
        }
        if (!row.isDeleted && orderInsuranceFee(row) > 0 && onStartClaim) {
          relatedActions.push({ key: "startClaim", label: "Start Claim", icon: <GppBadOutlinedIcon fontSize="small" />, dataTestId: `order-action-claim-${orderId}`, onClick: () => onStartClaim(row) });
        }
        if (actions.length === 0 && relatedActions.length === 0) return <GridActionsCell actions={[]} layout="inline" />;
        return <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
          {actions.length > 0 && <GridActionsCell actions={actions} layout="inline" />}
          {relatedActions.length > 0 && <GridActionsCell actions={relatedActions} layout="inline" />}
        </div>;
      },
    },
  ];
}

/**
 * Enterprise Storefront / Customer Order grid matching SimpliShelf-Admin standards
 * with GridOrderCell (Order ID, status, storefront & channel, customer details & avatar),
 * Shipping Address, Resources (5 tabs: products, shipments, financials, payments, attachments),
 * and row Actions.
 */
export const OrderGrid = forwardRef<HTMLDivElement, OrderGridProps>(
  function OrderGrid(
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
      filterFields = [...DEFAULT_ORDER_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      toolbarFeatures = ["filter", "columns", "density", "export", "reset", "views"],
      showToolbar = true,
      showActionsColumn = true,
      dataTestId = "opscards-orders-grid",
      getRowHeight,
      getEstimatedRowHeight,
      resourceDialog,
      insuranceService,
      onStartReturnSubmit,
      onInsurancePhotos,
      onStartClaim,
      onView,
      onEdit,
      onCancel,
      onShare,
      onResourceClick,
      onAddOrder,
      addOrderLabel = "Add Order",
      onImportOrders,
      importOrdersLabel = "Import Orders",
      onServerRequest,
      canView = true,
      canEdit = true,
      canCancel = true,
      canShare = true,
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

    const [resourceSelection, setResourceSelection] = useState<{
      row: GridValidRowModel;
      tab: PurchaseOrderResourceDialogTab;
    } | null>(null);
    const [returnTarget, setReturnTarget] = useState<GridValidRowModel | null>(null);
    const [photosTarget, setPhotosTarget] = useState<GridValidRowModel | null>(null);
    const [photoShipmentId, setPhotoShipmentId] = useState<number | undefined>();
    const [claimTarget, setClaimTarget] = useState<GridValidRowModel | null>(null);
    const [claimOverrides, setClaimOverrides] = useState<ReadonlyMap<number, InsuranceClaim>>(() => new Map());
    const [returnOverrides, setReturnOverrides] = useState<
      Map<string | number, { returnShipments: any[]; returnStatus?: string }>
    >(() => new Map());

    const mergedRows = useMemo(
      () =>
        serverGrid.rows.map((row) => {
          const key = row.storefrontOrderId ?? row.id;
          const override = returnOverrides.get(key);
          if (!override) return row;
          return {
            ...row,
            returnShipments: override.returnShipments,
            ...(override.returnStatus ? { returnStatus: override.returnStatus } : {}),
          };
        }),
      [serverGrid.rows, returnOverrides],
    );

    const handleResourceClick = useCallback(
      (row: GridValidRowModel, tab: SuperDataGridPurchaseOrderResourceTab) => {
        onResourceClick?.(row, tab);
        if (resourceDialog) {
          setResourceSelection({ row, tab: tab as PurchaseOrderResourceDialogTab });
        }
      },
      [onResourceClick, resourceDialog],
    );

    const defaultCols = useMemo(
      () =>
        getOrderGridColumns({
          onView,
          onEdit,
          onCancel,
          onShare,
          onStartReturn: (row) => setReturnTarget(row),
          onInsurancePhotos: (row) => { onInsurancePhotos?.(row); setPhotoShipmentId(undefined); setPhotosTarget(row); },
          onStartClaim: (row) => { onStartClaim?.(row); setPhotoShipmentId(undefined); setClaimTarget(row); },
          onResourceClick: handleResourceClick,
          canView,
          canEdit,
          canCancel,
          canShare,
        }),
      [onView, onEdit, onCancel, onShare, handleResourceClick, onInsurancePhotos, onStartClaim, canView, canEdit, canCancel, canShare],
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
      onAdd: onAddOrder,
      addLabel: addOrderLabel,
      addTestIdSuffix: "add-order",
      onImport: onImportOrders,
      importLabel: importOrdersLabel,
      importTestIdSuffix: "import-orders",
    });

    return (
      <div style={{ width: "100%", minWidth: 0, ...style }}>
        <StyledDataGrid
          {...props}
          ref={ref}
          rows={mergedRows}
          columns={resolvedCols}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-orders"}
          minHeight={minHeight}
          height={height}
          columnTypes={columnTypes}
          columnOptions={columnOptions}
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
            row={mergedRows.find((r) => (r.storefrontOrderId ?? r.id) === (resourceSelection.row.storefrontOrderId ?? resourceSelection.row.id)) ?? resourceSelection.row}
            activeTab={resourceSelection.tab}
            onClose={() => setResourceSelection(null)}
            onTabChange={(tab) =>
              setResourceSelection((current) => (current ? { ...current, tab } : current))
            }
            options={resourceDialog}
            gridLabels={labels}
            imageGalleryLabels={imageGalleryLabels}
          />
        )}
        {photosTarget && (
          <InsurancePhotosModal
            open
            orderNumber={String(photosTarget.orderNumber ?? `ORD-${photosTarget.storefrontOrderId ?? photosTarget.id}`)}
            shipments={insuranceShipments(photosTarget)}
            initialShipmentId={photoShipmentId}
            service={insuranceService}
            onClose={() => setPhotosTarget(null)}
            onStartClaim={(shipmentId) => {
              setPhotoShipmentId(shipmentId);
              setClaimTarget(photosTarget);
              setPhotosTarget(null);
            }}
          />
        )}
        {claimTarget && (
          <InsuranceClaimsModal
            open
            orderNumber={String(claimTarget.orderNumber ?? `ORD-${claimTarget.storefrontOrderId ?? claimTarget.id}`)}
            initialShipmentId={photoShipmentId}
            shipments={insuranceShipments(claimTarget).map((shipment) => {
              const claim = claimOverrides.get(shipment.shipmentId);
              return claim ? { ...shipment, claims: [...(shipment.claims ?? []), claim] } : shipment;
            })}
            service={insuranceService}
            onClaimOpened={(claim) =>
              setClaimOverrides((previous) => new Map(previous).set(claim.shipmentId, claim))
            }
            onClose={() => setClaimTarget(null)}
          />
        )}
        {returnTarget && (
          <StartReturnModal
            open
            onClose={() => setReturnTarget(null)}
            orderNumber={String(returnTarget.orderNumber ?? `ORD-${String(returnTarget.storefrontOrderId ?? returnTarget.id)}`)}
            currency={String(returnTarget.currency ?? "USD")}
            items={(() => {
              const shipments = Array.isArray(returnTarget.shipments) ? returnTarget.shipments : [];
              const fromShipments: ReturnableOrderItem[] = shipments.flatMap((s: any, sIdx: number) =>
                (Array.isArray(s.products) ? s.products : []).map((p: any, pIdx: number) => {
                  const variantImages = p.variant?.images
                    ? Object.entries(p.variant.images)
                        .filter(([, url]) => typeof url === "string" && url.length > 0)
                        .map(([label, src]) => ({ src: String(src), alt: label }))
                    : undefined;
                  return {
                    key: `${sIdx}-${p.product?.productId ?? p.productId}-${p.productVariantId ?? pIdx}`,
                    productId: Number(p.product?.productId ?? p.productId ?? pIdx + 1),
                    productVariantId: p.productVariantId != null ? Number(p.productVariantId) : undefined,
                    title: String(p.product?.title ?? p.title ?? "Order item"),
                    brand: p.product?.brand ?? p.brand,
                    variantLabel: [p.variant?.sizeLabel, p.variant?.colorLabel, p.variant?.packagingLabel].filter(Boolean).join(" · "),
                    sizeLabel: p.variant?.sizeLabel,
                    colorLabel: p.variant?.colorLabel,
                    color: p.variant?.color,
                    packagingLabel: p.variant?.packagingLabel,
                    upc: p.variant?.upc ?? p.product?.upc,
                    sku: p.variant?.sku ?? p.sku,
                    imageUrl: p.product?.mainImageUrl ?? p.variant?.images?.main,
                    images: variantImages,
                    orderedQuantity: Number(p.allocatedQuantity ?? p.quantity ?? 1),
                    unitPrice: Number(p.variant?.price ?? p.unitPrice ?? 45),
                  };
                }),
              );
              return fromShipments.length > 0
                ? fromShipments
                : [
                    {
                      key: "default-1",
                      productId: 101,
                      title: "Order Item",
                      variantLabel: "Standard",
                      orderedQuantity: 2,
                      unitPrice: Number(returnTarget.grandTotal ?? 50) / 2,
                    },
                  ];
            })()}
            onSubmit={async (payload) => {
              await onStartReturnSubmit?.(payload);
              const key = returnTarget.storefrontOrderId ?? returnTarget.id;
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
              setReturnOverrides((prev) => new Map(prev).set(key, { returnShipments: nextReturns }));
              toast.success(`Return ${payload.returnShipmentId} created for ${payload.orderNumber}.`);
            }}
            testId="order-start-return-modal"
          />
        )}
      </div>
    );
  },
);

OrderGrid.displayName = "OrderGrid";
