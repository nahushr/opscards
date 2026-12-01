import { forwardRef, useCallback, useMemo, useState } from "react";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";

import { StyledDataGrid } from "../Tables/StyledDataGrid";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import { GridOrderCell } from "../Grid/GridOrderCell";
import { GridShippingAddressCell } from "../Grid/GridShippingAddressCell";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import PurchaseOrderResourcesCell from "../Tables/components/cells/PurchaseOrderResourcesCell";
import type { SuperDataGridPurchaseOrderResourceTab } from "../Tables/types";
import {
  PurchaseOrderResourcesDialog,
  type PurchaseOrderResourceDialogTab,
  type PurchaseOrderResourcesDialogOptions,
} from "./PurchaseOrderResourcesDialog";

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
  /** Orders hide the built-in export control by default; include "export" to restore it. */
  toolbarFeatures?: EntityGridProps["toolbarFeatures"];
  /** Opens the built-in five-tab resource modal (products, shipments, financials, payments, attachments). */
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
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
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      columnTypes,
      columnOptions,
      filterFieldsMode = "merge",
      toolbarFeatures = ["filter", "columns", "density", "reset", "views"],
      showToolbar = true,
      showActionsColumn = true,
      dataTestId,
      getRowHeight,
      getEstimatedRowHeight,
      resourceDialog,
      onView,
      onEdit,
      onCancel,
      onShare,
      onResourceClick,
      canView = true,
      canEdit = true,
      canCancel = true,
      canShare = true,
      ...props
    },
    ref,
  ) {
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

    return (
      <>
        <StyledDataGrid
          {...props}
          ref={ref}
          rows={rows}
          columns={columns ?? defaultCols}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-orders"}
          minHeight={minHeight}
          height={height}
          columnTypes={columnTypes}
          columnOptions={columnOptions}
          filterFieldsMode={filterFieldsMode}
          toolbarFeatures={toolbarFeatures}
          showToolbar={showToolbar}
          showActionsColumn={showActionsColumn}
          getRowHeight={getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 180)}
          dataTestId={dataTestId ?? "opscards-orders-grid"}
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
            gridLabels={props.labels ?? DEFAULT_SUPER_DATA_GRID_LABELS}
            imageGalleryLabels={props.imageGalleryLabels ?? DEFAULT_IMAGE_GALLERY_LABELS}
          />
        )}
      </>
    );
  },
);

OrderGrid.displayName = "OrderGrid";
