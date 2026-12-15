import { forwardRef, useCallback, useMemo, useState } from "react";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { OpsGridColumnsConfig } from "../../models";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";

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
      flex: 1.2,
      minWidth: 220,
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

        return <GridActionsCell actions={actions} layout="grid" />;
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
      toolbarFeatures = ["filter", "columns", "density", "reset", "views"],
      showToolbar = true,
      showActionsColumn = true,
      dataTestId = "opscards-orders-grid",
      getRowHeight,
      getEstimatedRowHeight,
      resourceDialog,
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
          onResourceClick: handleResourceClick,
          canView,
          canEdit,
          canCancel,
          canShare,
        }),
      [onView, onEdit, onCancel, onShare, handleResourceClick, canView, canEdit, canCancel, canShare],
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
          rows={serverGrid.rows}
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
            row={resourceSelection.row}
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
      </div>
    );
  },
);

OrderGrid.displayName = "OrderGrid";
