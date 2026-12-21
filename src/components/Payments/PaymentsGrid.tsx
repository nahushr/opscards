import { forwardRef, useMemo, useState } from "react";
import type { OpsGridColumnsConfig } from "../../models";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import { OpsModal } from "../Dialog/OpsModal";
import { ViewPaymentDetails, type ViewPaymentData } from "./ViewPaymentDetails";

import { StyledDataGrid } from "../Tables/StyledDataGrid";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import {
  buildGridHeaderActions,
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { GridPaymentDetailsCell } from "../Grid/GridPaymentDetailsCell";
import { GridPaymentCustomerSourceCell } from "../Grid/GridPaymentCustomerSourceCell";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import type { SuperDataGridFilterField } from "../Tables/types";
import styles from "../../styles/payments.module.scss";

export const PAYMENTS_GRID_COLUMNS = {
  PAYMENT_DETAILS: "paymentDetails",
  CUSTOMER_SOURCE: "customerSource",
  CREATED_BY: "createdBy",
  ACTIONS: "actions",
} as const;

export type PaymentsGridColumn = typeof PAYMENTS_GRID_COLUMNS[keyof typeof PAYMENTS_GRID_COLUMNS];
export type PaymentsGridColumnsConfig = OpsGridColumnsConfig<PaymentsGridColumn>;
export type PaymentsGridServerRequest = GridServerRequestPayload;

/** Canonical payment filter fields supporting flat and nested filterQuery trees. */
export const DEFAULT_PAYMENT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "paymentId", headerName: "Payment ID", type: "number" },
  { field: "paymentType", headerName: "Transaction Type", type: "string" },
  { field: "isRefund", headerName: "Is Refund", type: "boolean" },
  { field: "paymentStatus", headerName: "Payment Status", type: "string" },
  { field: "settlementStatus", headerName: "Settlement Status", type: "string" },
  { field: "refundStatus", headerName: "Refund Status", type: "string" },
  { field: "paymentGateway", headerName: "Gateway", type: "string" },
  { field: "paymentMethod", headerName: "Method", type: "string" },
  { field: "cardNetwork", headerName: "Card Network", type: "string" },
  { field: "amountPaid", headerName: "Amount Paid", type: "number" },
  { field: "amountRefunded", headerName: "Amount Refunded", type: "number" },
  { field: "refundCount", headerName: "Refund Count", type: "number" },
  { field: "invoiceId", headerName: "Invoice ID", type: "string" },
  { field: "customerName", headerName: "Customer Name", type: "string" },
  { field: "customerEmail", headerName: "Customer Email", type: "string" },
  { field: "paymentDate", headerName: "Payment Date", type: "dateTime" },
];

export interface PaymentsGridColumnHandlers {
  onView?: (paymentId: string | number, row?: GridValidRowModel) => void;
  onRefund?: (paymentId: string | number) => void;
  onShare?: (paymentId: string | number) => void;
  canView?: boolean;
  canRefund?: boolean;
  canShare?: boolean;
}

export interface PaymentsGridProps extends EntityGridProps, PaymentsGridColumnHandlers {
  /** Subset or extend the canonical PaymentsGrid columns. */
  columnsConfig?: PaymentsGridColumnsConfig;
  embedded?: boolean;
  embeddedFrame?: boolean;
  workspacePadding?: "default" | "none";
  /** Built-in header CTA for recording a payment. */
  onAddPayment?: () => void;
  addPaymentLabel?: string;
  /** Built-in header CTA for exporting ledger / settlements. */
  onExportSettlements?: () => void;
  exportSettlementsLabel?: string;
  /** Emits `{ viewId, filterModel, paginationModel, sortModel, includeDeleted }` when server query state changes. */
  onServerRequest?: (request: PaymentsGridServerRequest) => void;
}

/**
 * Standardized 4 enterprise columns for Payment operations:
 * 1. Payment Details & Financials (Payment vs Refund indicator, amounts, gateway, instrument, timeline, JSON modal trigger)
 * 2. Customer & Billing Source (Inbound source, invoice ID, customer avatar/contact, billing address)
 * 3. Created By (Audit creator with avatar, email, timestamp)
 * 4. Actions (View, Share)
 */
export function getPaymentsGridColumns(handlers: PaymentsGridColumnHandlers = {}): GridColDef[] {
  const {
    onView,
    onRefund: _onRefund,
    onShare,
    canView = true,
    canRefund: _canRefund = true,
    canShare = true,
  } = handlers;

  return [
    {
      field: "paymentDetails",
      headerName: "Payment Details",
      flex: 1.85,
      minWidth: 420,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        return <GridPaymentDetailsCell row={params.row} value={params.value} />;
      },
    },
    {
      field: "customerSource",
      headerName: "Customer & Billing Source",
      flex: 1.65,
      minWidth: 380,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => {
        return <GridPaymentCustomerSourceCell row={params.row} value={params.value} />;
      },
    },
    {
      field: "createdBy",
      headerName: "Created By",
      flex: 1.35,
      minWidth: 300,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const createdUser = row.createdByUser ?? (row.createdUser ? {
          firstName: typeof row.createdUser === "string" ? row.createdUser.split("@")[0].split(".")[0] : "",
          lastName: typeof row.createdUser === "string" ? row.createdUser.split("@")[0].split(".")[1] || "" : "",
          email: typeof row.createdUser === "string" ? row.createdUser : undefined,
          createdAt: row.createdAt,
        } : null);

        const createdBy = createdUser && typeof createdUser === "object"
          ? { ...createdUser, createdAt: createdUser.createdAt ?? row.createdAt }
          : createdUser
            ? { name: createdUser, createdAt: row.createdAt }
            : {
                name: row.customerName || "System Staff",
                email: row.customerEmail || "ops@simplishelf.com",
                createdAt: row.createdAt,
              };

        const data = {
          createdBy,
        };

        return (
          <GridAssignedCreatedByCell
            value={data}
            showAvatar={true}
          />
        );
      },
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 0.85,
      minWidth: 175,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const paymentId = row.paymentId ?? row.id;

        const actions: GridActionDefinition[] = [];

        if (canView) {
          actions.push({
            key: "view",
            label: "View",
            icon: <VisibilityOutlinedIcon fontSize="small" />,
            dataTestId: `payment-action-view-${paymentId}`,
            onClick: () => onView?.(paymentId, row),
          });
        }

        if (canShare) {
          actions.push({
            key: "share",
            label: "Share",
            icon: <ShareOutlinedIcon fontSize="small" />,
            dataTestId: `payment-action-share-${paymentId}`,
            onClick: () => onShare?.(paymentId),
          });
        }

        return <GridActionsCell actions={actions} layout="inline" />;
      },
    },
  ];
}

/**
 * Enterprise PaymentsGrid matching SimpliShelf-Admin & UltimateCompany standards:
 * - Combined Payment Details column with clear Payment vs Refund visual indicators
 * - Combined Customer, Inbound Source & Billing Address column
 * - Standardized Created By audit cell with avatars
 * - Contextual row actions (View, Refund, Share)
 */
export const PaymentsGrid = forwardRef<HTMLDivElement, PaymentsGridProps>(
  function PaymentsGrid(
    {
      rows = [],
      columns,
      columnsConfig,
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      columnTypes,
      columnOptions,
      filterFieldsMode = "merge",
      filterFields = [...DEFAULT_PAYMENT_FILTER_FIELDS],
      labels = DEFAULT_SUPER_DATA_GRID_LABELS,
      imageGalleryLabels = DEFAULT_IMAGE_GALLERY_LABELS,
      defaultViewsOpen = true,
      showToolbar = true,
      showActionsColumn = true,
      dataTestId = "opscards-payments-grid",
      getRowHeight,
      getEstimatedRowHeight,
      onView,
      onRefund,
      onShare,
      onAddPayment,
      addPaymentLabel = "Add Payment",
      onExportSettlements,
      exportSettlementsLabel = "Export Ledger",
      onServerRequest,
      canView = true,
      canRefund = true,
      canShare = true,
      style,
      ...props
    },
    ref,
  ) {
    const [viewTarget, setViewTarget] = useState<ViewPaymentData | null>(null);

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

    const defaultCols = useMemo(
      () =>
        getPaymentsGridColumns({
          onView: (paymentId, row) => {
            if (onView) {
              onView(paymentId, row);
            } else if (row) {
              setViewTarget(row as ViewPaymentData);
            }
          },
          onRefund,
          onShare,
          canView,
          canRefund,
          canShare,
        }),
      [onView, onRefund, onShare, canView, canRefund, canShare],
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
      onAdd: onAddPayment,
      addLabel: addPaymentLabel,
      addTestIdSuffix: "add-payment",
      onImport: onExportSettlements,
      importLabel: exportSettlementsLabel,
      importTestIdSuffix: "export-ledger",
    });

    return (
      <div className={styles.paymentsGrid} style={{ width: "100%", minWidth: 0, ...style }}>
        <StyledDataGrid
          {...props}
          ref={ref}
          rows={serverGrid.rows}
          columns={resolvedCols}
          checkboxSelection={checkboxSelection}
          gridKey={gridKey ?? "opscards-tables-payments"}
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
          showToolbar={showToolbar}
          showActionsColumn={showActionsColumn}
          getRowHeight={getRowHeight ?? (() => "auto")}
          getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 195)}
          dataTestId={dataTestId}
        />
        {viewTarget && (
          <OpsModal
            open
            onClose={() => setViewTarget(null)}
            closeButtonLabel="Close"
            title={`${viewTarget.isRefund ? "Refund" : "Payment"} #${viewTarget.paymentId ?? ""}`}
            subtitle={viewTarget.description || `${viewTarget.paymentGateway ?? ""} · ${viewTarget.paymentStatus ?? ""}`}
            maxWidth="lg"
          >
            <div style={{ padding: "8px 4px" }}>
              <ViewPaymentDetails data={viewTarget} disabledBgCard />
            </div>
          </OpsModal>
        )}
      </div>
    );
  },
);

PaymentsGrid.displayName = "PaymentsGrid";

export { PaymentsGrid as PaymentGrid };
