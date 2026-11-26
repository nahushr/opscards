import { forwardRef, useMemo } from "react";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";

import { StyledDataGrid } from "../Tables/StyledDataGrid";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import { GridPaymentDetailsCell } from "../Grid/GridPaymentDetailsCell";
import { GridPaymentCustomerSourceCell } from "../Grid/GridPaymentCustomerSourceCell";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";

export interface PaymentsGridColumnHandlers {
  onView?: (paymentId: string | number) => void;
  onRefund?: (paymentId: string | number) => void;
  onShare?: (paymentId: string | number) => void;
  canView?: boolean;
  canRefund?: boolean;
  canShare?: boolean;
}

export interface PaymentsGridProps extends EntityGridProps, PaymentsGridColumnHandlers {
  embedded?: boolean;
  embeddedFrame?: boolean;
  workspacePadding?: "default" | "none";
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

        const data = {
          createdBy: createdUser || {
            name: row.customerName || "System Staff",
            email: row.customerEmail || "ops@simplishelf.com",
            createdAt: row.createdAt,
          },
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
            onClick: () => onView?.(paymentId),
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
      checkboxSelection = false,
      gridKey,
      minHeight = 470,
      height,
      columnTypes,
      columnOptions,
      filterFieldsMode = "merge",
      showToolbar = true,
      showActionsColumn = true,
      dataTestId,
      getRowHeight,
      getEstimatedRowHeight,
      onView,
      onRefund,
      onShare,
      canView = true,
      canRefund = true,
      canShare = true,
      ...props
    },
    ref,
  ) {
    const defaultCols = useMemo(
      () =>
        getPaymentsGridColumns({
          onView,
          onRefund,
          onShare,
          canView,
          canRefund,
          canShare,
        }),
      [onView, onRefund, onShare, canView, canRefund, canShare],
    );

    return (
      <StyledDataGrid
        {...props}
        ref={ref}
        rows={rows}
        columns={columns ?? defaultCols}
        checkboxSelection={checkboxSelection}
        gridKey={gridKey ?? "opscards-tables-payments"}
        minHeight={minHeight}
        height={height}
        columnTypes={columnTypes}
        columnOptions={columnOptions}
        filterFieldsMode={filterFieldsMode}
        showToolbar={showToolbar}
        showActionsColumn={showActionsColumn}
        getRowHeight={getRowHeight ?? (() => "auto")}
        getEstimatedRowHeight={getEstimatedRowHeight ?? (() => 195)}
        dataTestId={dataTestId ?? "opscards-payments-grid"}
      />
    );
  },
);

PaymentsGrid.displayName = "PaymentsGrid";

export { PaymentsGrid as PaymentGrid };
