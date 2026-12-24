import { forwardRef, useCallback, useMemo, useState } from "react";
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from "@mui/x-data-grid";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import AssignmentReturnOutlinedIcon from "@mui/icons-material/AssignmentReturnOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import type { OpsGridColumnsConfig } from "../../models";
import { StyledDataGrid } from "../Tables/StyledDataGrid";
import type { EntityGridProps } from "../Tables/grids/entityGrids";
import {
  useServerGridController,
  type GridServerRequestPayload,
} from "../Tables/grids/useServerGridController";
import { DEFAULT_IMAGE_GALLERY_LABELS, DEFAULT_SUPER_DATA_GRID_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridFilterField } from "../Tables/types";
import { GridAssignedCreatedByCell } from "../Grid/GridAssignedCreatedByCell";
import { OpsPressable } from "../Primitives/inputs";
import { GridActionsCell, type GridActionDefinition } from "../Grid/GridActionsCell";
import { OpsModal } from "../Dialog/OpsModal";
import { InsurancePhotosModal } from "../Dialog/InsurancePhotosModal";
import { InsuranceClaimsModal } from "../Dialog/InsuranceClaimsModal";
import {
  StartReturnModal,
  type ReturnableOrderItem,
  type StartReturnSubmitPayload,
} from "../Dialog/StartReturnModal";
import { FulfillmentShipmentCard } from "./FulfillmentShipmentCard";
import { OrderInsuranceSection } from "./OrderInsuranceSection";
import {
  PurchaseOrderResourcesDialog,
  type PurchaseOrderResourceDialogTab,
} from "./PurchaseOrderResourcesDialog";
import { ShipmentDetailsAndDestinations } from "./ShipmentDetailsAndDestinations";
import { ShipmentCourierCard } from "./ShipmentCourierCard";
import { insuranceShipments } from "./utils/insurance";
import type { InsuranceClaim, InsuranceService } from "../../integrations/insuranceService";
import type { FulfillmentCourier, FulfillmentShipment } from "./utils/FulfillmentTypes";
import { toast } from "../Toast";
import styles from "../../styles/orders.module.scss";
import purchaseOrderResourceStyles from "../Tables/styles/predefined-cells.module.css";

export const SHIPMENTS_GRID_COLUMNS = {
  SHIPMENT_OVERVIEW: "shipmentOverview",
  /** @deprecated Shipment details now share one column with destinations and shipment totals. */
  SHIPMENT_DETAILS: "shipmentDetails",
  COURIER_DETAILS: "courierDetails",
  /** @deprecated Shipment details now share one column with destinations and shipment totals. */
  ROUTE_ADDRESSES: "routeAddresses",
  /** @deprecated Shipment details now share one column with destinations and shipment totals. */
  PACKAGES_INSURANCE: "packagesAndInsurance",
  CREATED_BY: "createdBy",
  RESOURCES: "resources",
  ACTIONS: "actions",
} as const;

export type ShipmentsGridColumn = typeof SHIPMENTS_GRID_COLUMNS[keyof typeof SHIPMENTS_GRID_COLUMNS];
export type ShipmentsGridColumnsConfig = OpsGridColumnsConfig<ShipmentsGridColumn>;
export type ShipmentsGridServerRequest = GridServerRequestPayload;

export const DEFAULT_SHIPMENT_FILTER_FIELDS: readonly SuperDataGridFilterField[] = [
  { field: "shipmentId", headerName: "Shipment ID", type: "number" },
  { field: "status", headerName: "Status", type: "string" },
  { field: "sourceNumber", headerName: "Order / PO #", type: "string" },
  { field: "selectedCourierName", headerName: "Carrier", type: "string" },
  { field: "selectedCourierService", headerName: "Carrier Service", type: "string" },
  { field: "shippoTrackingNumber", headerName: "Tracking Number", type: "string" },
  { field: "expectedDeliveryDate", headerName: "Expected Delivery", type: "date" },
  { field: "totalCost", headerName: "Total Cost", type: "number" },
  { field: "insurancePurchased", headerName: "Insured", type: "boolean" },
  { field: "claimOpened", headerName: "Claim Opened", type: "boolean" },
  { field: "isReturn", headerName: "Return Shipment", type: "boolean" },
  { field: "createdAt", headerName: "Created At", type: "dateTime" },
];

export interface ShipmentsGridColumnHandlers {
  onView?: (row: GridValidRowModel) => void;
  onViewPhotos?: (row: GridValidRowModel) => void;
  onOpenClaims?: (row: GridValidRowModel) => void;
  onStartReturn?: (row: GridValidRowModel) => void;
  onCancelShipment?: (row: GridValidRowModel) => void | Promise<void>;
  onShare?: (row: GridValidRowModel) => void;
  onViewResources?: (row: GridValidRowModel) => void;
}

export interface ShipmentsGridProps extends EntityGridProps, ShipmentsGridColumnHandlers {
  columnsConfig?: ShipmentsGridColumnsConfig;
  embedded?: boolean;
  embeddedFrame?: boolean;
  workspacePadding?: "default" | "none";
  insuranceService?: InsuranceService;
  onCreateReturn?: (shipment: GridValidRowModel, payload: StartReturnSubmitPayload) => void | Promise<unknown>;
  onRefreshTracking?: (shipment: GridValidRowModel) => void | Promise<void>;
  onServerRequest?: (request: ShipmentsGridServerRequest) => void;
}

function recordOf(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;
}

function firstText(...values: unknown[]): string {
  const value = values.find((item) => (typeof item === "string" || typeof item === "number") && String(item).trim());
  return value == null ? "" : String(value).trim();
}

function parseRecord(value: unknown): Record<string, unknown> | undefined {
  const direct = recordOf(value);
  if (direct) return direct;
  if (typeof value !== "string" || !value.trim()) return undefined;
  try {
    return recordOf(JSON.parse(value));
  } catch {
    return undefined;
  }
}

function shipmentPackages(row: GridValidRowModel): readonly Record<string, unknown>[] {
  const value = Array.isArray(row.packagesUsed) ? row.packagesUsed : row.packages;
  return Array.isArray(value)
    ? value.map(recordOf).filter((item): item is Record<string, unknown> => Boolean(item))
    : [];
}

function getShipmentPackageCount(row: GridValidRowModel): number {
  const packages = shipmentPackages(row);
  if (packages.length > 0) {
    return packages.reduce((total, item) => {
      const quantity = Number(item.quantityUsed ?? item.boxCount ?? item.quantity ?? 1);
      return total + (Number.isFinite(quantity) ? Math.max(0, Math.floor(quantity)) : 0);
    }, 0);
  }
  const fallback = Number(row.totalPackages ?? row.packageCount ?? 0);
  return Number.isFinite(fallback) ? Math.max(0, Math.floor(fallback)) : 0;
}

function toFulfillmentShipment(row: GridValidRowModel): FulfillmentShipment {
  const explicitCourier = parseRecord(row.selectedCourier) ?? parseRecord(row.courier) ?? {};
  const courierName = firstText(explicitCourier.courierName, row.selectedCourierName, row.courierName, row.shippoCarrier);
  const courierService = firstText(explicitCourier.courierType, row.selectedCourierService, row.courierService);
  const availableCouriers = Array.isArray(row.availableCouriers)
    ? row.availableCouriers
    : courierName
      ? [{
          courierCompanyId: Number(explicitCourier.courierCompanyId ?? row.selectedCourierCompanyId ?? 0),
          courierName,
          courierType: courierService || "Standard service",
          providerRateId: firstText(explicitCourier.providerRateId) || undefined,
          providerImage: firstText(explicitCourier.providerImage, row.providerImage, row.courierImage) || undefined,
          rate: Number(explicitCourier.rate ?? row.selectedCourierRate ?? row.shippingCost ?? 0) || 0,
          estimatedDeliveryDays: firstText(explicitCourier.estimatedDeliveryDays, row.estimatedDeliveryDays),
          edd: firstText(explicitCourier.edd, row.expectedDeliveryDate, row.estimatedDeliveryDate) || undefined,
          courierOption: parseRecord(explicitCourier.courierOption),
        } satisfies FulfillmentCourier]
      : [];

  return {
    ...row,
    shipmentId: row.shipmentId ?? row.id,
    trackingNumber: firstText(row.trackingNumber, row.shippoTrackingNumber) || undefined,
    trackingUrl: firstText(row.trackingUrl, row.shippoTrackingUrl) || undefined,
    totalWeightKgs: Number(row.totalWeightKgs ?? row.weightKgs ?? 0) || 0,
    totalQuantity: Number(row.totalQuantity ?? row.totalUnits ?? 0) || 0,
    products: Array.isArray(row.products) ? row.products : [],
    packagesUsed: shipmentPackages(row) as FulfillmentShipment["packagesUsed"],
    packagingCost: Number(row.packagingCost ?? 0) || 0,
    availableCouriers: availableCouriers as FulfillmentCourier[],
  } as unknown as FulfillmentShipment;
}

function ShipmentCourierDetailsCell({ row }: { row: GridValidRowModel }): JSX.Element {
  const courierOptions = Array.isArray(row.availableCouriers)
    ? row.availableCouriers.map(recordOf).filter((item): item is Record<string, unknown> => Boolean(item))
    : [];
  const explicitCourier = parseRecord(row.selectedCourier) ?? parseRecord(row.courier);
  const selectedCompanyId = firstText(row.selectedCourierCompanyId, explicitCourier?.courierCompanyId);
  const selectedFromOptions = selectedCompanyId
    ? courierOptions.find((courier) => firstText(courier.courierCompanyId) === selectedCompanyId)
    : undefined;
  const selectedCourier = selectedFromOptions ?? explicitCourier ?? courierOptions[0] ?? {};
  const courierName = firstText(
    selectedCourier.courierName,
    selectedCourier.name,
    row.selectedCourierName,
    row.courierName,
    row.shippoCarrier,
  );
  const courierService = firstText(
    selectedCourier.courierType,
    selectedCourier.serviceType,
    row.selectedCourierService,
    row.courierService,
  );
  const trackingNumber = firstText(row.shippoTrackingNumber, row.trackingNumber, row.trackingCode);
  const trackingUrl = firstText(row.shippoTrackingUrl, row.trackingUrl);
  const deliveryDate = firstText(
    row.expectedDeliveryDate,
    row.estimatedDeliveryDate,
    selectedCourier.edd,
    selectedCourier.expectedDeliveryDate,
  );
  const providerImage = firstText(
    selectedCourier.providerImage,
    selectedCourier.logoUrl,
    row.providerImage,
    row.courierImage,
    row.carrierImage,
  );
  const nestedMetadata = {
    ...(parseRecord(row.selectedCourierMetadata) ?? {}),
    ...(parseRecord(selectedCourier.courierOption) ?? {}),
  };
  const courierFields = { ...selectedCourier };
  const metadata = Object.fromEntries(
    Object.entries({
      ...nestedMetadata,
      ...courierFields,
      carrier: courierName || undefined,
      service: courierService || undefined,
      trackingNumber: trackingNumber || undefined,
      trackingUrl: trackingUrl || undefined,
      trackingStatus: firstText(row.shippoTrackingStatus, row.trackingStatus) || undefined,
      expectedDeliveryDate: deliveryDate || undefined,
      providerImage: providerImage || undefined,
    }).filter(([, value]) => value !== undefined && value !== null && value !== ""),
  );

  return (
    <ShipmentCourierCard
      card
      flat
      testId={`shipment-${row.shipmentId ?? row.id}-courier`}
      data={{
        courierName,
        courierService,
        providerImage,
        trackingNumber,
        trackingUrl,
        expectedDeliveryDate: deliveryDate,
        deliveredDate: firstText(row.deliveredDate),
        status: firstText(row.status),
        trackingStatus: firstText(row.shippoTrackingStatus, row.trackingStatus),
        metadata: Object.keys(metadata).length > 0 ? metadata : undefined,
      }}
    />
  );
}

function ShipmentResourcesCell({
  row,
  onOpen,
}: Readonly<{ row: GridValidRowModel; onOpen?: (row: GridValidRowModel) => void }>): JSX.Element {
  const packageCount = getShipmentPackageCount(row);
  const shipmentId = row.shipmentId ?? row.id ?? "unknown";
  return (
    <div className={`${purchaseOrderResourceStyles.purchaseOrderResources} ${styles.shipmentsResourcesCell}`} aria-label="Shipment resources">
      <div className={purchaseOrderResourceStyles.purchaseOrderResourceRow}>
        <OpsPressable
          type="button"
          className={`${purchaseOrderResourceStyles.purchaseOrderResourcePill} ${purchaseOrderResourceStyles.poResourceShipments}`}
          aria-label={`View ${packageCount} package${packageCount === 1 ? "" : "s"} for shipment ${String(shipmentId)}`}
          title="View shipment packages and contents"
          data-test-id={`shipment-resources-${shipmentId}`}
          onClick={(event) => {
            event.stopPropagation();
            onOpen?.(row);
          }}
        >
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceIcon} aria-hidden="true">
            <Inventory2OutlinedIcon />
          </span>
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceLabel}>Packages</span>
          <span className={purchaseOrderResourceStyles.purchaseOrderResourceCount}>{packageCount.toLocaleString()}</span>
        </OpsPressable>
      </div>
    </div>
  );
}

export function getShipmentsGridColumns(handlers: ShipmentsGridColumnHandlers = {}): GridColDef[] {
  const { onView, onViewPhotos, onOpenClaims, onStartReturn, onCancelShipment, onShare, onViewResources } = handlers;

  return [
    {
      field: "shipmentOverview",
      headerName: "Shipment Details & Destinations",
      flex: 3.35,
      minWidth: 760,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <ShipmentDetailsAndDestinations
          data={params.row}
          card={false}
          testId={`shipment-${params.row.shipmentId ?? params.row.id ?? "unknown"}-overview`}
        />
      ),
    },
    {
      field: "courierDetails",
      headerName: "Courier",
      flex: 2.3,
      minWidth: 520,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => <ShipmentCourierDetailsCell row={params.row} />,
    },
    {
      field: "createdBy",
      headerName: "Created By",
      flex: 1.5,
      minWidth: 350,
      renderCell: (params: GridRenderCellParams) => (
        <GridAssignedCreatedByCell
          value={{ createdBy: params.row.createdByUser ?? { name: "Sofia Bennett", createdAt: params.row.createdAt } }}
          showAvatar
        />
      ),
    },
    {
      field: SHIPMENTS_GRID_COLUMNS.RESOURCES,
      headerName: "Resources",
      flex: 0.72,
      minWidth: 180,
      maxWidth: 220,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => <ShipmentResourcesCell row={params.row} onOpen={onViewResources} />,
    },
    {
      field: "actions",
      headerName: "Actions",
      flex: 1.35,
      minWidth: 330,
      sortable: false,
      filterable: false,
      renderCell: (params: GridRenderCellParams) => {
        const row = params.row;
        const id = row.shipmentId ?? row.id;
        const status = String(row.status ?? "").toLowerCase();
        const isCancelled = status.includes("cancel");
        const canReturn = !row.isReturn && !isCancelled;
        const canCancel = !isCancelled && !status.includes("delivered") && !row.isReturn;
        const canAccessInsurance = Boolean(row.insurancePurchased && row.providerParcelId);
        const primaryActions: GridActionDefinition[] = [
          {
            key: "view",
            label: "View",
            icon: <VisibilityOutlinedIcon fontSize="small" />,
            dataTestId: `shipment-action-view-${id}`,
            onClick: () => onView?.(row),
          },
          {
            key: "share",
            label: "Share",
            icon: <ShareOutlinedIcon fontSize="small" />,
            dataTestId: `shipment-action-share-${id}`,
            onClick: () => onShare?.(row),
          },
        ];
        const shipmentActions: GridActionDefinition[] = [
          ...(canCancel
            ? [{
                key: "deactivate",
                label: "Deactivate",
                icon: <CancelOutlinedIcon fontSize="small" />,
                color: "error" as const,
                dataTestId: `shipment-action-deactivate-${id}`,
                onClick: () => void onCancelShipment?.(row),
              }]
            : []),
          ...(canReturn
            ? [{
                key: "return",
                label: "Start Return",
                icon: <AssignmentReturnOutlinedIcon fontSize="small" />,
                color: "warning" as const,
                dataTestId: `shipment-action-return-${id}`,
                onClick: () => onStartReturn?.(row),
              }]
            : []),
        ];
        const insuranceActions: GridActionDefinition[] = canAccessInsurance
          ? [
              {
                key: "insurancePhotos",
                label: "Insurance Photos",
                icon: <CameraAltOutlinedIcon fontSize="small" />,
                dataTestId: `shipment-action-insurance-photos-${id}`,
                onClick: () => onViewPhotos?.(row),
              },
              {
                key: "insuranceClaims",
                label: "Insurance Claims",
                icon: <ReportProblemOutlinedIcon fontSize="small" />,
                dataTestId: `shipment-action-insurance-claims-${id}`,
                onClick: () => onOpenClaims?.(row),
              },
            ]
          : [];

        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 2, width: "100%" }}>
            <GridActionsCell actions={primaryActions} layout="inline" />
            {shipmentActions.length > 0 && <GridActionsCell actions={shipmentActions} layout="inline" />}
            {insuranceActions.length > 0 && <GridActionsCell actions={insuranceActions} layout="inline" />}
          </div>
        );
      },
    },
  ];
}

export const ShipmentsGrid = forwardRef<HTMLDivElement, ShipmentsGridProps>(function ShipmentsGrid(props, ref) {
  const {
    columnsConfig,
    minHeight = 1000,
    embedded = false,
    embeddedFrame = false,
    workspacePadding,
    insuranceService,
    onCreateReturn,
    onCancelShipment,
    onView,
    onViewResources,
    onViewPhotos,
    onOpenClaims,
    onStartReturn,
    onShare,
    onServerRequest,
    ...gridProps
  } = props;

  const [viewTarget, setViewTarget] = useState<GridValidRowModel | null>(null);
  const [resourcesTarget, setResourcesTarget] = useState<GridValidRowModel | null>(null);
  const [resourceTab, setResourceTab] = useState<PurchaseOrderResourceDialogTab>("shipments");
  const [photosTarget, setPhotosTarget] = useState<GridValidRowModel | null>(null);
  const [claimsTarget, setClaimsTarget] = useState<GridValidRowModel | null>(null);
  const [returnTarget, setReturnTarget] = useState<GridValidRowModel | null>(null);
  const [claimOverrides, setClaimOverrides] = useState<Map<number, InsuranceClaim>>(() => new Map());
  const [refreshTick, setRefreshTick] = useState(0);

  const server = useServerGridController({
    endpoints: gridProps.endpoints,
    filterModel: gridProps.filterModel,
    paginationModel: gridProps.paginationModel,
    sortModel: gridProps.sortModel,
    selectedViewId: gridProps.selectedViewId,
    includeDeleted: gridProps.includeDeleted,
    defaultPageSize: gridProps.gridPreferenceDefaultPageSize ?? 10,
    onServerRequest,
    onPaginationModelChange: gridProps.onPaginationModelChange,
    onFilterModelChange: gridProps.onFilterModelChange,
    onSortModelChange: gridProps.onSortModelChange,
    onSelectedViewChange: gridProps.onSelectedViewChange,
    onIncludeDeletedChange: gridProps.onIncludeDeletedChange,
  });

  const handleCancel = useCallback(
    async (row: GridValidRowModel) => {
      if (onCancelShipment) {
        await onCancelShipment(row);
        setRefreshTick((t) => t + 1);
      }
    },
    [onCancelShipment],
  );

  const columns = useMemo(() => {
    const defaultColumns = getShipmentsGridColumns({
        onView: onView ?? ((row) => setViewTarget(row)),
        onViewResources: onViewResources ?? ((row) => setResourcesTarget(row)),
        onViewPhotos: onViewPhotos ?? ((row) => setPhotosTarget(row)),
        onOpenClaims: onOpenClaims ?? ((row) => setClaimsTarget(row)),
        onStartReturn: onStartReturn ?? ((row) => setReturnTarget(row)),
        onCancelShipment: handleCancel,
        onShare:
          onShare ??
          ((row) => {
            toast.info(`Copied share link for ${row.shipmentNumber ?? `Shipment #${row.shipmentId}`}`);
          }),
    });
    const aliases: Record<string, string> = {
      [SHIPMENTS_GRID_COLUMNS.SHIPMENT_DETAILS]: SHIPMENTS_GRID_COLUMNS.SHIPMENT_OVERVIEW,
      [SHIPMENTS_GRID_COLUMNS.ROUTE_ADDRESSES]: SHIPMENTS_GRID_COLUMNS.SHIPMENT_OVERVIEW,
      [SHIPMENTS_GRID_COLUMNS.PACKAGES_INSURANCE]: SHIPMENTS_GRID_COLUMNS.SHIPMENT_OVERVIEW,
    };
    const requestedFields = columnsConfig?.visibleColumns;
    const seenFields = new Set<string>();
    const baseColumns = requestedFields?.length
      ? requestedFields
          .map((field) => aliases[field] ?? field)
          .filter((field) => {
            if (seenFields.has(field)) return false;
            seenFields.add(field);
            return true;
          })
          .map((field) => defaultColumns.find((column) => column.field === field))
          .filter((column): column is GridColDef => Boolean(column))
      : defaultColumns;
    const additionalColumns = columnsConfig?.additionalColumns;
    const resolvedColumns = additionalColumns?.length
      ? [
          ...baseColumns.filter((column) => column.field !== SHIPMENTS_GRID_COLUMNS.ACTIONS),
          ...additionalColumns,
          ...baseColumns.filter((column) => column.field === SHIPMENTS_GRID_COLUMNS.ACTIONS),
        ]
      : baseColumns;

    return resolvedColumns;
  }, [columnsConfig, onView, onViewResources, onViewPhotos, onOpenClaims, onStartReturn, handleCancel, onShare]);

  const toInsuranceList = (row: GridValidRowModel) =>
    insuranceShipments({ shipments: [row] } as unknown as Record<string, unknown>).map((shipment) => {
      const extra = claimOverrides.get(shipment.shipmentId);
      return extra ? { ...shipment, claims: [...(shipment.claims ?? []), extra] } : shipment;
    });
  const viewShipment = viewTarget ? toFulfillmentShipment(viewTarget) : undefined;
  const resourcesShipment = resourcesTarget ? toFulfillmentShipment(resourcesTarget) : undefined;

  return (
    <div ref={ref} style={{ width: "100%", minWidth: 0 }}>
      <StyledDataGrid
        key={refreshTick}
        {...gridProps}
        embedded={embedded}
        embeddedFrame={embeddedFrame}
        workspacePadding={workspacePadding}
        rows={gridProps.rows ?? server.rows}
        rowCount={gridProps.rowCount ?? server.rowCount}
        loading={gridProps.loading ?? server.loading}
        columns={columns}
        minHeight={minHeight}
        filterFields={gridProps.filterFields ?? DEFAULT_SHIPMENT_FILTER_FIELDS}
        getRowHeight={() => "auto"}
        fetchData={undefined}
        endpoints={server.endpoints}
        dataSource={server.dataSource}
        paginationMode={server.paginationMode}
        filterMode={server.filterMode}
        sortingMode={server.sortingMode}
        paginationModel={server.paginationModel}
        onPaginationModelChange={server.onPaginationModelChange}
        filterModel={server.filterModel}
        onFilterModelChange={server.onFilterModelChange}
        sortModel={server.sortModel}
        onSortModelChange={server.onSortModelChange}
        includeDeleted={server.includeDeleted}
        onIncludeDeletedChange={server.onIncludeDeletedChange}
        onSelectedViewChange={server.onSelectedViewChange}
        showAllView={gridProps.showAllView ?? true}
        defaultViewsOpen={gridProps.defaultViewsOpen ?? true}
      />

      {viewTarget && viewShipment && (
        <OpsModal
          open
          onClose={() => setViewTarget(null)}
          closeButtonLabel="Close"
          title={`${viewTarget.shipmentNumber ?? `Shipment #${viewTarget.shipmentId}`} · ${viewTarget.status ?? ""}`}
          subtitle={`${viewTarget.sourceType ?? "Order"} ${viewTarget.sourceNumber ?? ""} · ${viewTarget.selectedCourierName ?? ""} (${viewTarget.shippoTrackingNumber ?? ""})`}
          maxWidth="lg"
        >
          <div style={{ display: "grid", gap: 20, padding: "12px 4px" }}>
            <FulfillmentShipmentCard
              shipment={viewShipment}
              selectedCourier={viewShipment.availableCouriers[0]}
              onSelectCourier={() => undefined}
              readOnly
              selectedCourierOnly
              defaultExpanded
              defaultExpandedPackages
            />
            {viewTarget.insurancePurchased && (
              <OrderInsuranceSection
                shipments={toInsuranceList(viewTarget)}
                insuranceFee={Number(viewTarget.insuranceFee ?? 6.5)}
                insuranceService={insuranceService}
              />
            )}
          </div>
        </OpsModal>
      )}

      {resourcesTarget && resourcesShipment && (
        <PurchaseOrderResourcesDialog
          open
          row={{
            ...resourcesTarget,
            purchaseOrderNumber: String(resourcesTarget.shipmentNumber ?? `SHP-${resourcesTarget.shipmentId ?? resourcesTarget.id}`),
            shipments: [resourcesShipment],
            orderSummary: {
              packagingFee: resourcesTarget.packagingCost ?? 0,
              totalShipping: resourcesTarget.shippingCost ?? resourcesTarget.selectedCourierRate ?? 0,
              insuranceFee: resourcesTarget.insuranceFee ?? 0,
              grandTotal: resourcesTarget.totalCost ?? resourcesTarget.shippingCost ?? 0,
              currency: resourcesTarget.currency ?? "USD",
            },
          }}
          activeTab={resourceTab}
          onTabChange={setResourceTab}
          onClose={() => setResourcesTarget(null)}
          options={{}}
          gridLabels={DEFAULT_SUPER_DATA_GRID_LABELS}
          imageGalleryLabels={DEFAULT_IMAGE_GALLERY_LABELS}
        />
      )}

      {photosTarget && (
        <InsurancePhotosModal
          open
          orderNumber={String(photosTarget.shipmentNumber ?? `SHP-${photosTarget.shipmentId}`)}
          shipments={toInsuranceList(photosTarget)}
          initialShipmentId={Number(photosTarget.shipmentId)}
          showShipmentSelector={false}
          service={insuranceService}
          onClose={() => setPhotosTarget(null)}
          onStartClaim={() => {
            setClaimsTarget(photosTarget);
            setPhotosTarget(null);
          }}
        />
      )}

      {claimsTarget && (
        <InsuranceClaimsModal
          open
          orderNumber={String(claimsTarget.shipmentNumber ?? `SHP-${claimsTarget.shipmentId}`)}
          shipments={toInsuranceList(claimsTarget)}
          initialShipmentId={Number(claimsTarget.shipmentId)}
          service={insuranceService}
          onClaimOpened={(claim) =>
            setClaimOverrides((prev) => new Map(prev).set(claim.shipmentId, claim))
          }
          onClose={() => setClaimsTarget(null)}
        />
      )}

      {returnTarget && (
        <StartReturnModal
          open
          onClose={() => setReturnTarget(null)}
          orderNumber={String(returnTarget.sourceNumber ?? returnTarget.shipmentNumber ?? `SHP-${returnTarget.shipmentId}`)}
          currency="USD"
          items={(Array.isArray(returnTarget.products) ? returnTarget.products : []).map(
            (p: any, idx: number): ReturnableOrderItem => ({
              key: `${returnTarget.shipmentId}-${p.productId ?? idx}-${p.productVariantId ?? idx}`,
              productId: Number(p.product?.productId ?? p.productId ?? idx + 1),
              productVariantId: p.productVariantId != null ? Number(p.productVariantId) : undefined,
              title: String(p.product?.title ?? "Shipment item"),
              variantLabel: [p.variant?.sizeLabel, p.variant?.sku].filter(Boolean).join(" · "),
              sku: p.variant?.sku,
              imageUrl: p.product?.mainImageUrl,
              orderedQuantity: Number(p.allocatedQuantity ?? p.quantity ?? 1),
              unitPrice: Number(p.variant?.price ?? 45),
            }),
          )}
          onSubmit={async (payload) => {
            await onCreateReturn?.(returnTarget, payload);
            setReturnTarget(null);
            setRefreshTick((t) => t + 1);
          }}
        />
      )}
    </div>
  );
});

export default ShipmentsGrid;
