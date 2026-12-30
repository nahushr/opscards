import { getLocationDetails, LocationDetails } from "../FulfillmentCenters/LocationDetails";
import React, { useCallback, useEffect, useId, useMemo, useState } from "react";
import {
  DataGrid,
  GridLogicOperator,
  type GridColDef,
  type GridColumnVisibilityModel,
  type GridDensity,
  type GridFilterModel,
  type GridPaginationModel,
  type GridRenderCellParams,
  type GridRowClassNameParams,
  type GridRowId,
  type GridRowParams,
  type GridRowSelectionModel,
  type GridSlotsComponent,
  type GridSortModel,
  type GridValidRowModel,
  useGridApiRef,
} from "@mui/x-data-grid";
import SuperDataGridFilterPanel from "./components/SuperDataGridFilterPanel";
import SuperDataGridPagination, {
  PAGE_SIZE_OPTIONS,
} from "./components/SuperDataGridPagination";
import SuperDataGridLoadingOverlay from "./components/SuperDataGridLoadingOverlay";
import SuperDataGridNoRowsOverlay from "./components/SuperDataGridNoRowsOverlay";
import SuperDataGridToolbar from "./components/SuperDataGridToolbar";
import SuperDataGridSelectionScopeDialog from "./components/SuperDataGridSelectionScopeDialog";
import ActionsCell from "./components/cells/ActionsCell";
import ActivityCell from "./components/cells/ActivityCell";
import BadgeListCell from "./components/cells/BadgeListCell";
import PickupStockCell from "./components/cells/PickupStockCell";
import CountChipCell from "./components/cells/CountChipCell";
import InventoryCountsCell from "./components/cells/InventoryCountsCell";
import AudienceCell from "./components/cells/AudienceCell";
import TitleDescriptionCell from "./components/cells/TitleDescriptionCell";
import AuditCell from "./components/cells/AuditCell";
import CurrencyCell from "./components/cells/CurrencyCell";
import DateCell from "./components/cells/DateCell";
import DateTimeCell from "./components/cells/DateTimeCell";
import EmailCell from "./components/cells/EmailCell";
import ImagePreviewCell from "./components/cells/ImagePreviewCell";
import ImageDetailsCell from "./components/cells/ImageDetailsCell";
import JsonPreviewCell from "./components/cells/JsonPreviewCell";
import LongTextCell from "./components/cells/LongTextCell";
import MetricListCell from "./components/cells/MetricListCell";
import {
  PromotionDetailsCell,
  PromotionLifecycleCell,
  PromotionPricingRedemptionCell,
} from "./components/cells/PromotionCells";
import PackageDetailsCell from "./components/cells/PackageDetailsCell";
import ProductDetailsCell from "./components/cells/ProductDetailsCell";
import PackageOverviewCell from "./components/cells/PackageOverviewCell";
import PackageMetricsCell from "./components/cells/PackageMetricsCell";
import PackagePickupLocationsCell from "./components/cells/PackagePickupLocationsCell";
import PackageImageGalleryCell from "./components/cells/PackageImageGalleryCell";
import PackageWeightCell from "./components/cells/PackageWeightCell";
import PackagePriceCell from "./components/cells/PackagePriceCell";
import EditableNumberCell from "./components/cells/EditableNumberCell";
import PriceBreakdownCell from "./components/cells/PriceBreakdownCell";
import UserDetailsCell from "./components/cells/UserDetailsCell";
import PhoneCell from "./components/cells/PhoneCell";
import StatusBadgeCell from "./components/cells/StatusBadgeCell";
import PurchaseOrderDetailsCell from "./components/cells/PurchaseOrderDetailsCell";
import {
  GridAssignedCreatedByCell as OpsGridAssignedCreatedByCell,
  GridCompanyDetailsCell as OpsGridCompanyDetailsCell,
  GridResourceChipsCell as OpsGridResourceChipsCell,
  GridShippingAddressCell as OpsGridShippingAddressCell,
  type GridResourceChipData,
} from "./internal";
import { SuperDataGridContext } from "./context/SuperDataGridContext";
import {
  getColumnHeaderHeight,
  inferColumnType,
  isGridRowId,
  toDisplayValue,
  toHeaderName,
} from "./utils/gridData";
import {
  createFilterFields,
  getFilterFieldValue,
} from "./utils/filterFields";
import { getCommonCellSearchText } from "./utils/commonCellData";
import { getCurrencyAmount, parseDateValue } from "./utils/predefinedCellData";
import { createUniqueId } from "./utils/uniqueId";
import type {
  SuperDataGridBulkDeleteRequest,
  SuperDataGridColumnOptions,
  SuperDataGridColumnType,
  SuperDataGridFilterField,
  SuperDataGridFilterModel,
  SuperDataGridProps,
  SuperDataGridRow,
  SuperDataGridRowsApi,
  SuperDataGridView,
  SuperDataGridLabels,
} from "./types";
import {
  SavedViewsNavigation,
  type PolyFormFilterField,
  type PolyFormFilterModel,
} from "@simplishelf/polyform/tables";
import styles from "./styles/grid.module.css";
import { muiControlUtilities } from "./styles/tailwindClasses";
import type { ProductImageGalleryLabels } from "../Products/ProductImageGallery";
import {
  AppAutocomplete,
  AppButton,
  AppCheckbox,
  AppIconButton,
  AppInputBase,
  AppMenuItem,
  AppSelect,
  AppSwitch,
  AppTextField,
  AppToggleButton,
  OpsPressable,
} from "../Primitives/inputs";
import { AppPagination } from "../Primitives/navigation";

const shouldSizeColumnsToContent = (): boolean =>
  typeof window === "undefined" ||
  window.innerWidth < 1280 ||
  window.innerWidth >= 1536;
const EMPTY_AUTO_SIZED_WIDTHS: Readonly<Record<string, number>> = Object.freeze({});
const EMPTY_AUTO_SIZED_MIN_WIDTHS: Readonly<Record<string, number>> = Object.freeze({});
const DEFAULT_ACTION_COLUMN_FIELDS = ["actions", "userActions"] as const;
// Advanced filters are owned by SuperDataGrid's filter panel and may contain
// multiple conditions. MUI X Community only supports a single column filter
// item, so keep its internal model empty to avoid warnings and dropped rules.
const EMPTY_MUI_FILTER_MODEL: GridFilterModel = { items: [] };

// MUI X exposes a simplified autocomplete slot API and builds the text field
// around it internally. Keep that adapter here while rendering both controls
// through the PolyForm aliases used by the rest of OpsCards.
const PolyFormGridAutocomplete: GridSlotsComponent["baseAutocomplete"] = (
  props,
) => {
  const {
    id,
    multiple,
    freeSolo,
    options,
    getOptionLabel,
    isOptionEqualToValue,
    value,
    onChange,
    onInputChange,
    label,
    placeholder,
    slotProps,
    material,
    ...other
  } = props;

  return React.createElement(AppAutocomplete as React.ComponentType<any>, {
    ...other,
    ...material,
    id,
    multiple,
    freeSolo,
    options,
    getOptionLabel,
    isOptionEqualToValue,
    value,
    onChange,
    onInputChange,
    renderInput: (params: Record<string, unknown>) =>
      React.createElement(AppTextField as React.ComponentType<any>, {
        ...params,
        label,
        placeholder,
        ...slotProps?.textField,
      }),
  });
};

export type {
  SuperDataGridActionRequest,
  SuperDataGridActionType,
  SuperDataGridAllDataFetcher,
  SuperDataGridAllDataRequest,
  SuperDataGridAllRowsRequest,
  SuperDataGridBulkDeleteRequest,
  SuperDataGridCellComponent,
  SuperDataGridCellProps,
  SuperDataGridColumnType,
  SuperDataGridColumnConfiguration,
  SuperDataGridColumnMenuOption,
  SuperDataGridActivityOptions,
  SuperDataGridAuditPerson,
  SuperDataGridColor,
  SuperDataGridBadgeOptions,
  SuperDataGridBadgeListOptions,
  SuperDataGridPickupStockLocation,
  SuperDataGridPickupStockOptions,
  SuperDataGridPickupStockValue,
  SuperDataGridCountChipOptions,
  SuperDataGridInventoryCountsOptions,
  SuperDataGridInventoryCountsValue,
  SuperDataGridAudienceOptions,
  SuperDataGridAudienceValue,
  SuperDataGridTitleDescriptionOptions,
  SuperDataGridPeopleDetailsOptions,
  SuperDataGridPeopleAuditPairValue,
  SuperDataGridCompanyDetailsOptions,
  SuperDataGridPackageDetailsOptions,
  SuperDataGridProductDetailsOptions,
  SuperDataGridPurchaseOrderDetailsValue,
  SuperDataGridPurchaseOrderResourcesValue,
  SuperDataGridPurchaseOrderResourceTab,
  SuperDataGridEditableNumberOptions,
  SuperDataGridColumnOptions,
  SuperDataGridCurrencyOptions,
  SuperDataGridDateOptions,
  SuperDataGridEmailOptions,
  SuperDataGridImageOptions,
  SuperDataGridImageDetailsValue,
  SuperDataGridImageVariant,
  SuperDataGridJsonOptions,
  SuperDataGridLongTextOptions,
  SuperDataGridMetricField,
  SuperDataGridMetricFormat,
  SuperDataGridMetricListOptions,
  SuperDataGridPhoneOptions,
  SuperDataGridPriceBreakdown,
  SuperDataGridPriceBreakdownOptions,
  SuperDataGridPriceBreakdownLine,
  SuperDataGridProductImage,
  SuperDataGridExportFormat,
  SuperDataGridExportRequest,
  SuperDataGridExportScope,
  SuperDataGridFilterField,
  SuperDataGridFilterDataType,
  SuperDataGridFilterCombinator,
  SuperDataGridFilterGroup,
  SuperDataGridFilterModel,
  SuperDataGridFilterRule,
  SuperDataGridProps,
  SuperDataGridRow,
  SuperDataGridRowClassNameParams,
  SuperDataGridRowsApi,
  SuperDataGridSaveViewPayload,
  SuperDataGridView,
  SuperDataGridViewEndpoints,
  SuperDataGridDataRequest,
  SuperDataGridDataResponse,
  SuperDataGridEndpoints,
} from "./types";
export type { GridActionAppearance, GridActionButtonProps } from "./components/GridActionButton";
export type { GridActionBarProps } from "./components/GridActionBar";
export type {
  GridActionDefinition,
  GridActionsCellClasses,
  GridActionsCellProps,
} from "./components/GridActionsCell";
export type {
  SuperDataGridHostActionsClasses,
  SuperDataGridHostActionsProps,
} from "./components/SuperDataGridHostActions";
export {
  SUPER_DATA_GRID_ACTIONS,
  SUPER_DATA_GRID_BADGE_COLORS,
} from "./types";
export { SUPER_DATA_GRID_AVATAR_COLORS } from "./utils/avatar";
export { SUPER_DATA_GRID_PRODUCT_IMAGE_FIELDS } from "./utils/predefinedCellData";

function resolveRowId<Row extends SuperDataGridRow>(
  row: Row,
  index: number,
  getRowId?: (row: Row) => GridRowId,
): GridRowId {
  if (getRowId) return getRowId(row);
  const record = row as Record<string, unknown>;
  if (isGridRowId(record.id)) return record.id;
  if (isGridRowId(record._id)) return record._id;
  return `super-data-grid-row-${index}`;
}

function getDensityClass(density: GridDensity): string {
  if (density === "compact") return styles.compact;
  if (density === "comfortable") return styles.comfortable;
  return "";
}

const getDefaultRowClassName = ({
  indexRelativeToCurrentPage,
}: GridRowClassNameParams): string =>
  indexRelativeToCurrentPage % 2 === 0 ? "even" : "odd";

function getGridColumnType<Row extends SuperDataGridRow>(
  field: string,
  columnType: SuperDataGridColumnType | undefined,
  data: readonly Row[],
): GridColDef["type"] {
  if (
    columnType === "currency" ||
    columnType === "priceBreakdown" ||
    columnType === "packagePrice" ||
    columnType === "packageWeight" ||
    columnType === "editableNumber"
  ) return "number";
  if (columnType === "date") return "date";
  if (columnType === "dateTime") return "dateTime";
  if (columnType) return "string";
  return inferColumnType(field, data);
}

function usesMonospacedFont(
  field: string,
  columnType: SuperDataGridColumnType | undefined,
): boolean {
  return columnType === "date" || columnType === "dateTime" ||
    /(?:id|code|timestamp|date|time|at)$/i.test(field);
}

interface DefaultColumnSizing {
  flex: number;
  minWidth: number;
}

// Semantic cell types have useful out-of-the-box proportions. Consumers can
// still override either value through `columnConfiguration`.
const DEFAULT_COLUMN_SIZING: Partial<Record<SuperDataGridColumnType, DefaultColumnSizing>> = {
  user: { flex: 2.2, minWidth: 360 },
  peopleDetails: { flex: 2.2, minWidth: 360 },
  locationDetails: { flex: 2.2, minWidth: 420 },
  audience: { flex: 1, minWidth: 210 },
  badgeList: { flex: 1.3, minWidth: 190 },
  pickupStock: { flex: 0.95, minWidth: 190 },
  metricList: { flex: 1.5, minWidth: 250 },
  titleDescription: { flex: 2.1, minWidth: 290 },
  activity: { flex: 2.2, minWidth: 360 },
  imageDetails: { flex: 2.6, minWidth: 370 },
  promotionDetails: { flex: 1.7, minWidth: 250 },
  promotionPricingRedemption: { flex: 1.5, minWidth: 250 },
  promotionLifecycle: { flex: 1.5, minWidth: 250 },
  packageDetails: { flex: 1.8, minWidth: 270 },
  productDetails: { flex: 2.6, minWidth: 370 },
  packageOverview: { flex: 2.4, minWidth: 370 },
  packageMetrics: { flex: 1.45, minWidth: 460 },
  packageLocations: { flex: 1.7, minWidth: 440 },
  packagePrice: { flex: 0.8, minWidth: 145 },
  packageWeight: { flex: 0.65, minWidth: 125 },
  packageImageGallery: { flex: 0.9, minWidth: 150 },
  companyDetails: { flex: 1.7, minWidth: 270 },
  peopleAuditPair: { flex: 2.6, minWidth: 600 },
  purchaseOrderDetails: { flex: 2, minWidth: 460 },
  purchaseOrderResources: { flex: 1.8, minWidth: 680 },
};

// Created/audit cells stack an actor and timestamp, so keep enough room for
// both across entity grids regardless of the cell renderer used.
const CREATED_AUDIT_COLUMN_SIZING: DefaultColumnSizing = {
  flex: 1.25,
  minWidth: 360,
};

const CREATED_AUDIT_FIELDS = new Set([
  "createdAt",
  "createdBy",
  "createdByUser",
  "createdByUserInfo",
]);

function isCreatedAuditField(field: string): boolean {
  return CREATED_AUDIT_FIELDS.has(field);
}

function getDefaultColumnSizing(
  field: string,
  columnType: SuperDataGridColumnType | undefined,
): DefaultColumnSizing | undefined {
  if (isCreatedAuditField(field)) return CREATED_AUDIT_COLUMN_SIZING;
  if (columnType) return DEFAULT_COLUMN_SIZING[columnType];
  return field === "actions" ? { flex: 1.2, minWidth: 240 } : undefined;
}

function getGridValueGetter(
  field: string,
  columnType: SuperDataGridColumnType | undefined,
  options: SuperDataGridColumnOptions | undefined,
  labels: SuperDataGridLabels["cells"],
): GridColDef["valueGetter"] {
  if (!columnType) return undefined;
  return (_value, row) => {
    const rawValue = (row as Record<string, unknown>)[field];
    if (options?.valueGetter && (
      columnType === "longText" ||
      columnType === "badge" ||
      columnType === "badgeList" ||
      columnType === "pickupStock" ||
      columnType === "metricList" ||
      columnType === "countChip" ||
      columnType === "inventoryCounts" ||
      columnType === "audience" ||
      columnType === "titleDescription" ||
      columnType === "activity" ||
      columnType === "imageDetails" ||
      columnType === "user" ||
      columnType === "peopleDetails" ||
      columnType === "locationDetails" ||
      columnType === "peopleAuditPair" ||
      columnType === "address" ||
      columnType === "companyDetails" ||
      columnType === "packageDetails" ||
      columnType === "productDetails" ||
      columnType === "purchaseOrderDetails" ||
      columnType === "purchaseOrderResources" ||
      columnType === "packageOverview" ||
      columnType === "packageMetrics" ||
      columnType === "packageLocations" ||
      columnType === "currency" ||
      columnType === "editableNumber"
    )) {
      return getCommonCellSearchText(
        columnType,
        options.valueGetter(rawValue, row as Record<string, unknown>),
        row,
        field,
        labels,
      );
    }
    if (columnType === "currency") {
      return getCurrencyAmount(rawValue, options?.currency);
    }
    if (columnType === "priceBreakdown") {
      const record = rawValue && typeof rawValue === "object"
        ? rawValue as Record<string, unknown>
        : null;
      return getCurrencyAmount(
        record?.grandTotal ?? record?.total,
        options?.priceBreakdown,
      );
    }
    if (columnType === "date" || columnType === "dateTime") {
      return parseDateValue(rawValue);
    }
    if (columnType === "activity") {
      const record = row as Record<string, unknown>;
      const activityOptions = options?.activity;
      return [
        record[activityOptions?.actionField ?? "action"],
        record[activityOptions?.descriptionField ?? "description"],
        record[activityOptions?.levelField ?? "logLevel"],
      ]
        .map(toDisplayValue)
        .filter(Boolean)
        .join(" | ");
    }
    return getCommonCellSearchText(columnType, rawValue, row, field, labels);
  };
}

function renderGridCell<Row extends SuperDataGridRow>(
  field: string,
  columnType: SuperDataGridColumnType | undefined,
  options: SuperDataGridColumnOptions | undefined,
  components: SuperDataGridProps<Row>["cellComponents"],
  onAction: SuperDataGridProps<Row>["onAction"],
  imageGalleryLabels: ProductImageGalleryLabels,
  labels: SuperDataGridLabels,
  value: unknown,
  row: Row,
  gridCellParams: GridRenderCellParams,
): React.ReactNode {
  const rawValue = (row as Record<string, unknown>)[field];
  const resolvedValue = options?.valueGetter
    ? options.valueGetter(rawValue, row as Record<string, unknown>)
    : value;
  const CellComponent = components?.[field];
  if (CellComponent) {
    return <CellComponent field={field} value={rawValue} row={row} gridCellParams={gridCellParams} />;
  }

  switch (columnType) {
    case "activity":
      return <ActivityCell row={row as Record<string, unknown>} options={options?.activity} />;
    case "locationDetails":
      return (
        <LocationDetails
          location={getLocationDetails(options?.valueGetter ? resolvedValue : rawValue, row)}
          labels={options?.locationDetails?.labels}
          showFacilityTag={options?.locationDetails?.showFacilityTag}
          showCard={options?.locationDetails?.showCard ?? false}
        />
      );
    case "user":
    case "peopleDetails":
      return (
        <UserDetailsCell
          value={options?.valueGetter ? resolvedValue : rawValue}
          row={row}
          showAvatar={options?.user?.showAvatar ?? options?.peopleDetails?.showAvatar ?? true}
          options={options?.user ?? options?.peopleDetails}
        />
      );
    case "peopleAuditPair":
      return (
        <OpsGridAssignedCreatedByCell
          value={options?.valueGetter ? resolvedValue : rawValue}
          assignedTitle={options?.peopleAuditPair?.assignedTitle}
          createdTitle={options?.peopleAuditPair?.createdTitle}
          showEmptyFields={options?.peopleAuditPair?.showEmptyFields}
          showAvatar={options?.peopleAuditPair?.showAvatar ?? true}
        />
      );
    case "address":
      return (
        <OpsGridShippingAddressCell
          value={options?.valueGetter ? resolvedValue : rawValue}
          showContactInfo={options?.address?.showContactInfo}
          showEmptyContactFields={options?.address?.showEmptyContactFields}
          emptyText={options?.address?.emptyText}
          labels={options?.address?.labels}
        />
      );
    case "audit":
      return <AuditCell value={rawValue} row={row} field={field} showAvatar={options?.audit?.showAvatar} />;
    case "badge":
      return <StatusBadgeCell value={resolvedValue} options={options?.badge} />;
    case "currency":
      return <CurrencyCell value={resolvedValue} row={row} options={options?.currency} />;
    case "date":
      return <DateCell value={rawValue} options={options?.date} emptyText={labels.cells.emptyValue} />;
    case "dateTime":
      return <DateTimeCell value={rawValue} options={options?.dateTime} emptyText={labels.cells.emptyValue} />;
    case "email":
      return <EmailCell value={rawValue} options={options?.email} />;
    case "phone":
      return <PhoneCell value={rawValue} options={options?.phone} />;
    case "longText":
      return <LongTextCell value={resolvedValue} options={options?.longText} />;
    case "badgeList":
      // The grid value getter reduces badge lists to searchable text. Keep the
      // original objects for rendering so per-item metadata (such as colors)
      // remains available to the reusable badge-list cell.
      return <BadgeListCell value={options?.valueGetter ? resolvedValue : rawValue} row={row as Record<string, unknown>} options={options?.badgeList} />;
    case "pickupStock":
      return <PickupStockCell value={options?.valueGetter ? resolvedValue : rawValue} options={options?.pickupStock} />;
    case "metricList":
      // Metric lists read several properties from one object cell. The grid's
      // value getter produces a flattened search string, which is not suitable
      // for rendering the structured metrics.
      return <MetricListCell value={options?.valueGetter ? resolvedValue : rawValue} options={options?.metricList} />;
    case "countChip":
      return <CountChipCell value={resolvedValue} row={row as Record<string, unknown>} options={options?.countChip} />;
    case "inventoryCounts":
      return <InventoryCountsCell value={options?.valueGetter ? resolvedValue : rawValue} row={row} options={options?.inventoryCounts} />;
    case "audience":
      return <AudienceCell value={resolvedValue} row={row} options={options?.audience} />;
    case "titleDescription":
      return <TitleDescriptionCell value={resolvedValue} row={row as Record<string, unknown>} options={options?.titleDescription} />;
    case "promotionDetails":
      return <PromotionDetailsCell row={row as Record<string, unknown>} />;
    case "promotionPricingRedemption":
      return <PromotionPricingRedemptionCell row={row as Record<string, unknown>} />;
    case "promotionLifecycle":
      return <PromotionLifecycleCell row={row as Record<string, unknown>} />;
    case "packageDetails":
      return <PackageDetailsCell row={row as Record<string, unknown>} imageGalleryLabels={imageGalleryLabels} options={options?.packageDetails} />;
    case "productDetails":
      return <ProductDetailsCell value={options?.valueGetter ? resolvedValue : rawValue} row={row} imageGalleryLabels={imageGalleryLabels} options={options?.productDetails} />;
    case "purchaseOrderDetails":
      return (
        <PurchaseOrderDetailsCell
          value={options?.valueGetter ? resolvedValue : rawValue}
          row={row}
        />
      );
    case "purchaseOrderResources": {
      const sourceValue = options?.valueGetter ? resolvedValue : rawValue;
      const valueRecord = sourceValue && typeof sourceValue === "object"
        ? sourceValue as Record<string, unknown>
        : {};
      const resourceOptions = options?.purchaseOrderResources;
      const overrides = resourceOptions?.items ?? {};
      const resourceLabels = labels.cells.purchaseOrderResources;
      const attachmentCount = typeof valueRecord.attachmentCount === "number" ? valueRecord.attachmentCount : 0;
      const count = (key: keyof typeof overrides, value: unknown): number | undefined =>
        overrides[key]?.showCount === false || typeof value !== "number"
          ? undefined
          : value;
      const countAria = (label: string, amount: number | undefined, singular: string, plural: string): string =>
        amount === undefined
          ? label
          : resourceLabels.countAriaTemplate
              .replace("{label}", label)
              .replace("{count}", `${amount} ${amount === 1 ? singular : plural}`);
      const resources: GridResourceChipData[] = [
        {
          key: "products",
          kind: "products",
          label: overrides.products?.label ?? resourceLabels.product,
          ariaLabel: countAria(overrides.products?.label ?? resourceLabels.product, count("products", valueRecord.productCount), resourceLabels.itemSingular, resourceLabels.itemPlural),
          title: overrides.products?.title ?? resourceLabels.productTitle,
          color: overrides.products?.color,
          icon: overrides.products?.icon,
          variant: overrides.products?.variant,
          count: count("products", valueRecord.productCount),
          disabled: valueRecord.isDeleted === true,
          onClick: () => (valueRecord.onOpen as ((tab: string) => void) | undefined)?.("products"),
        },
        {
          key: "shipments",
          kind: "shipments",
          label: overrides.shipments?.label ?? (typeof valueRecord.shipmentLabel === "string" && valueRecord.shipmentLabel ? valueRecord.shipmentLabel : resourceLabels.shipments),
          ariaLabel: countAria(overrides.shipments?.label ?? (typeof valueRecord.shipmentLabel === "string" && valueRecord.shipmentLabel ? valueRecord.shipmentLabel : resourceLabels.shipments), count("shipments", valueRecord.shipmentCount), resourceLabels.shipmentSingular, resourceLabels.shipmentPlural),
          title: overrides.shipments?.title ?? resourceLabels.shipmentTitle,
          color: overrides.shipments?.color,
          icon: overrides.shipments?.icon,
          variant: overrides.shipments?.variant,
          count: count("shipments", valueRecord.shipmentCount),
          disabled: valueRecord.isDeleted === true,
          onClick: () => (valueRecord.onOpen as ((tab: string) => void) | undefined)?.("shipments"),
        },
        {
          key: "financials",
          kind: "financials",
          label: overrides.financials?.label ?? resourceLabels.financials,
          ariaLabel: overrides.financials?.label ?? resourceLabels.financials,
          title: overrides.financials?.title ?? resourceLabels.financialsTitle,
          color: overrides.financials?.color,
          icon: overrides.financials?.icon,
          variant: overrides.financials?.variant,
          disabled: valueRecord.hasFinancials !== true || valueRecord.isDeleted === true,
          onClick: () => (valueRecord.onOpen as ((tab: string) => void) | undefined)?.("financials"),
        },
        {
          key: "payments",
          kind: "payments",
          label: overrides.payments?.label ?? resourceLabels.payments,
          ariaLabel: countAria(overrides.payments?.label ?? resourceLabels.payments, count("payments", valueRecord.paymentCount), resourceLabels.paymentSingular, resourceLabels.paymentPlural),
          title: overrides.payments?.title ?? resourceLabels.paymentTitle,
          color: overrides.payments?.color,
          icon: overrides.payments?.icon,
          variant: overrides.payments?.variant,
          count: count("payments", valueRecord.paymentCount),
          disabled: valueRecord.isDeleted === true,
          onClick: () => (valueRecord.onOpen as ((tab: string) => void) | undefined)?.("payments"),
        },
        {
          key: "attachments",
          kind: "attachments",
          label: overrides.attachments?.label ?? resourceLabels.attachments,
          ariaLabel: resourceLabels.downloadAttachmentsTemplate.replace("{count}", `${attachmentCount} ${attachmentCount === 1 ? resourceLabels.fileSingular : resourceLabels.filePlural}`),
          title: overrides.attachments?.title ?? (valueRecord.isDeleted === true ? resourceLabels.deletedAttachmentsTitle : attachmentCount > 0 ? resourceLabels.attachmentsTitle : resourceLabels.emptyAttachmentsTitle),
          color: overrides.attachments?.color,
          icon: overrides.attachments?.icon,
          variant: overrides.attachments?.variant,
          count: count("attachments", valueRecord.attachmentCount),
          disabled: valueRecord.attachmentsAvailable !== true ||
            (typeof valueRecord.onOpen !== "function" && typeof valueRecord.onDownloadAttachments !== "function"),
          onClick: () => {
            if (typeof valueRecord.onOpen === "function") {
              (valueRecord.onOpen as (tab: string) => void)("attachments");
            } else {
              (valueRecord.onDownloadAttachments as (() => void) | undefined)?.();
            }
          },
        },
      ];
      return (
        <OpsGridResourceChipsCell
          resources={resources}
          chipsPerRow={resourceOptions?.chipsPerRow}
        />
      );
    }
    case "packageOverview":
      return <PackageOverviewCell row={row} imageGalleryLabels={imageGalleryLabels} options={options?.packageDetails} />;
    case "packageMetrics":
      return <PackageMetricsCell row={row} labels={options?.packageDetails?.labels} />;
    case "packageLocations":
      return <PackagePickupLocationsCell value={rawValue} options={options?.packageLocations} />;
    case "packagePrice":
      return <PackagePriceCell row={row} field={field} />;
    case "packageWeight":
      return <PackageWeightCell row={row} field={field} />;
    case "packageImageGallery":
      return <PackageImageGalleryCell row={row} imageGalleryLabels={imageGalleryLabels} />;
    case "editableNumber":
      return <EditableNumberCell value={resolvedValue} row={row as Record<string, unknown>} options={options?.editableNumber} />;
    case "companyDetails":
      return (
        <OpsGridCompanyDetailsCell
          value={options?.valueGetter ? resolvedValue : rawValue}
          employeeLabel={options?.companyDetails?.employeeLabel}
          revenueLabel={options?.companyDetails?.revenueLabel}
          currency={options?.companyDetails?.revenueCurrencyCode}
          locale={options?.companyDetails?.locale}
          companyColor={options?.companyDetails?.companyColor}
          metricsColor={options?.companyDetails?.metricsColor}
          showLogo={options?.companyDetails?.showLogo}
        />
      );
    case "json":
      return <JsonPreviewCell value={rawValue} field={field} options={options?.json} />;
    case "image":
      return <ImagePreviewCell value={rawValue} field={field} row={row} options={options?.image} labels={imageGalleryLabels} />;
    case "imageDetails":
      // Image details are structured objects; keep the flattened value getter
      // for filtering, while rendering the original object in the cell.
      return <ImageDetailsCell value={options?.valueGetter ? resolvedValue : rawValue} field={field} options={options?.imageDetails} labels={imageGalleryLabels} />;
    case "priceBreakdown":
      return <PriceBreakdownCell value={rawValue} row={row} options={options?.priceBreakdown} />;
    case "actions":
      return <ActionsCell value={rawValue} onAction={(action) => onAction?.({ action, field, row })} />;
    default:
      return (
        <span className={styles.cellText}>
          <span className={styles.cellTextValue}>{toDisplayValue(value)}</span>
        </span>
      );
  }
}

function createGridColumn<Row extends SuperDataGridRow>(
  field: string,
  data: readonly Row[],
  autoSizedWidths: Readonly<Record<string, number>>,
  autoSizedMinWidths: Readonly<Record<string, number>>,
  flexSizingReady: boolean,
  sizeColumnsToContent: boolean,
  columnConfiguration: SuperDataGridProps<Row>["columnConfiguration"],
  columnTypes: SuperDataGridProps<Row>["columnTypes"],
  columnOptions: SuperDataGridProps<Row>["columnOptions"],
  cellComponents: SuperDataGridProps<Row>["cellComponents"],
  onAction: SuperDataGridProps<Row>["onAction"],
  imageGalleryLabels: ProductImageGalleryLabels,
  labels: SuperDataGridLabels,
  dataTestId?: string,
): GridColDef {
  const columnType = columnTypes?.[field];
  const options = columnOptions?.[field];
  const configuration = columnConfiguration?.[field];
  const configuredColSpan = configuration?.colSpan;
  const defaultSizing = getDefaultColumnSizing(field, columnType);
  const monospaceCell = usesMonospacedFont(field, columnType);
  const canFlex = configuration?.width == null;
  const flex = canFlex && flexSizingReady
    ? configuration?.flex ?? defaultSizing?.flex ?? 1
    : undefined;
  const measuredWidth = autoSizedWidths[field];
  const measuredMinWidth = autoSizedMinWidths[field];
  const configuredCellClassName = configuration?.cellClassName;
  // Audit columns get a roomy default, but an explicit consumer width is a
  // deliberate layout choice and must be allowed to override that default.
  const minimumWidth = configuration?.minWidth ?? defaultSizing?.minWidth;
  const cellBaseClassName = monospaceCell ? styles.monospaceCell : "";
  const cellClassName: GridColDef["cellClassName"] =
    [cellBaseClassName, configuredCellClassName ?? ""].filter(Boolean).join(" ") || undefined;
  const gridTestId = dataTestId ?? "grid";
  return {
    field,
    headerName: configuration?.headerName ?? toHeaderName(field),
    renderHeader: () => (
      <span data-testid={`${gridTestId}-header-${field}`}>
        {configuration?.headerName ?? toHeaderName(field)}
      </span>
    ),
    description: configuration?.description ?? labels.cells.columnSortHint,
    sortable: configuration?.sortable ?? true,
    type: getGridColumnType(field, columnType, data),
    valueGetter: getGridValueGetter(field, columnType, options, labels.cells),
    align: configuration?.align ?? "left",
    headerAlign: configuration?.headerAlign ?? "left",
    // Measure unconstrained columns against the current page first, then use
    // flex ratios to share the available grid width without clipping content.
    flex,
    width: configuration?.width ?? (
      flexSizingReady && flex == null ? measuredWidth : undefined
    ),
    minWidth: flex == null
      ? minimumWidth
      : configuration?.minWidth != null
        ? configuration.minWidth
        : sizeColumnsToContent
        ? Math.max(minimumWidth ?? 0, measuredMinWidth ?? 0)
        : minimumWidth ?? 50,
    maxWidth: configuration?.maxWidth,
    hideable: configuration?.hideable,
    cellClassName,
    headerClassName: configuration?.headerClassName,
    colSpan:
      typeof configuredColSpan === "function"
        ? (value, row, column, apiRef) =>
            configuredColSpan(value, row, column, apiRef)
        : configuredColSpan,
    renderCell: (params) => (
      <div
        data-testid={`${gridTestId}-cell-${String(params.id)}-${field}`}
        data-field={field}
        style={{ width: "100%", minWidth: 0 }}
      >
        {renderGridCell(
          field,
          columnType,
          options,
          cellComponents,
          onAction,
          imageGalleryLabels,
          labels,
          params.value,
          params.row as Row,
          params,
        )}
      </div>
    ),
  };
}

type GridWorkspaceStyle = React.CSSProperties & {
  "--super-data-grid-min-height"?: string;
  "--super-data-grid-height"?: string;
};

function getGridWorkspaceStyle(
  minHeight: number | string | undefined,
  height: number | string | undefined,
): GridWorkspaceStyle | undefined {
  if (minHeight == null && height == null) return undefined;

  return {
    ...(minHeight == null
      ? {}
      : {
          "--super-data-grid-min-height":
            typeof minHeight === "number" ? `${minHeight}px` : minHeight,
        }),
    ...(height == null
      ? {}
      : {
          "--super-data-grid-height":
            typeof height === "number" ? `${height}px` : height,
        }),
  };
}

function useAutoSizeColumns(
  apiRef: ReturnType<typeof useGridApiRef>,
  columnFieldsKey: string,
  loading: boolean,
  dataKey: string,
  columnDefinitionsKey: string,
  onWidthsMeasured: (
    widths: Record<string, number>,
    minWidths: Record<string, number>,
  ) => void,
): { isAutoSizing: boolean; measuredKey: string | null } {
  const lastAutoSizeKey = React.useRef<string | null>(null);
  const [isAutoSizing, setIsAutoSizing] = useState(false);
  const [measuredKey, setMeasuredKey] = useState<string | null>(null);

  useEffect(() => {
    if (loading || columnFieldsKey.length === 0) {
      setIsAutoSizing(false);
      return undefined;
    }

    const autoSizeKey = `${columnFieldsKey}\u0001${dataKey}\u0001${columnDefinitionsKey}`;
    if (lastAutoSizeKey.current === autoSizeKey) return undefined;

    let cancelled = false;
    let firstFrame = 0;
    let secondFrame = 0;
    setIsAutoSizing(true);

    // MUI measures mounted cells. Temporarily disable row virtualization so
    // every row from this server page participates in the width calculation.
    // Two frames allow the grid to mount those rows before measuring them.
    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const api = apiRef.current;
        if (api == null) {
          setIsAutoSizing(false);
          return;
        }

        void api.autosizeColumns({
          columns: columnFieldsKey.split("\u0000"),
          includeHeaders: true,
          includeOutliers: true,
          disableColumnVirtualization: true,
        }).then(
          () => {
            const measurements = resizeColumnsToRenderedContent(
              api,
              columnFieldsKey.split("\u0000"),
            );
            onWidthsMeasured(measurements.widths, measurements.minWidths);
            if (!cancelled) {
              lastAutoSizeKey.current = autoSizeKey;
              setMeasuredKey(autoSizeKey);
            }
          },
          () => {
            if (cancelled) return;
            const measurements = resizeColumnsToRenderedContent(
              api,
              columnFieldsKey.split("\u0000"),
            );
            onWidthsMeasured(measurements.widths, measurements.minWidths);
            lastAutoSizeKey.current = autoSizeKey;
            setMeasuredKey(autoSizeKey);
          },
        ).finally(() => {
          if (!cancelled) setIsAutoSizing(false);
        });
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [apiRef, columnDefinitionsKey, columnFieldsKey, dataKey, lastAutoSizeKey, loading, onWidthsMeasured]);

  return { isAutoSizing, measuredKey };
}

/**
 * MUI measures the cell box during autosizing. Custom cell renderers can
 * overflow that box while still reporting its default width, so also inspect
 * each currently rendered cell's scroll width. At this point row
 * virtualization is disabled and `data` contains only the current page.
 */
interface AutoSizedColumnMeasurements {
  widths: Record<string, number>;
  minWidths: Record<string, number>;
}

/**
 * Measure a rendered cell's intrinsic minimum while allowing its text to wrap.
 * The regular auto-size measurement intentionally measures max-content; using
 * that value as a flex minimum makes the whole grid wider than its viewport.
 */
function measureMinContentWidth(
  source: HTMLElement,
  root: HTMLElement,
  isHeader = false,
): number {
  const probe = source.cloneNode(true) as HTMLElement;
  probe.setAttribute("aria-hidden", "true");
  probe.setAttribute("inert", "");
  const probeStyles: Record<string, string> = {
    position: "fixed",
    left: "-100000px",
    top: "0",
    width: "min-content",
    "min-width": "0",
    "max-width": "none",
    height: "auto",
    overflow: "visible",
    visibility: "hidden",
    "pointer-events": "none",
    contain: "none",
    transform: "none",
    flex: "none",
  };
  Object.entries(probeStyles).forEach(([property, value]) => {
    probe.style.setProperty(property, value, "important");
  });

  // During MUI's max-content measurement it temporarily prevents wrapping.
  // Override that only on the inert clone so min-content reflects the real
  // layout after the grid applies the available viewport width.
  probe.querySelectorAll<HTMLElement>("*").forEach((element) => {
    const directText = Array.from(element.childNodes)
      .filter((node) => node.nodeType === Node.TEXT_NODE)
      .map((node) => node.textContent ?? "")
      .join(" ")
      .trim();
    const hasLongUnbrokenText = directText
      .split(/\s+/)
      .some((word) => word.length > 24);

    element.style.setProperty("white-space", "normal", "important");
    element.style.setProperty(
      "overflow-wrap",
      !isHeader && hasLongUnbrokenText ? "anywhere" : "normal",
      "important",
    );
    element.style.setProperty("word-break", "normal", "important");
  });
  probe.querySelectorAll<HTMLElement>(
    "button, [role='button'], .MuiButtonBase-root, .MuiChip-root",
  ).forEach((control) => {
    control.style.setProperty("width", "max-content", "important");
    control.style.setProperty("min-width", "max-content", "important");
    control.style.setProperty("max-width", "none", "important");
    control.style.setProperty("white-space", "nowrap", "important");
    control.querySelectorAll<HTMLElement>("*").forEach((child) => {
      child.style.setProperty("white-space", "nowrap", "important");
    });
  });

  // Inline action cells can wrap their controls to fit, but their preferred
  // width is the complete action row. Measure that row without wrapping so a
  // flex column does not collapse the actions into a vertical stack when the
  // grid distributes the available viewport width.
  probe.querySelectorAll<HTMLElement>(
    '[data-superdatagrid-actions-layout="inline"]',
  ).forEach((actions) => {
    actions.style.setProperty("flex-wrap", "nowrap", "important");
    actions.style.setProperty("width", "max-content", "important");
    actions.style.setProperty("min-width", "max-content", "important");
    actions.style.setProperty("flex", "none", "important");
    actions.querySelectorAll<HTMLElement>(":scope > *").forEach((action) => {
      action.style.setProperty("width", "max-content", "important");
      action.style.setProperty("min-width", "max-content", "important");
      action.style.setProperty("flex", "0 0 auto", "important");
    });
  });

  root.appendChild(probe);
  const width = Math.max(
    probe.getBoundingClientRect().width,
    probe.scrollWidth,
  );
  probe.remove();
  return Math.ceil(width);
}

function resizeColumnsToRenderedContent(
  api: NonNullable<ReturnType<typeof useGridApiRef>["current"]>,
  fields: readonly string[],
): AutoSizedColumnMeasurements {
  const root = api.rootElementRef.current;
  if (root == null) return { widths: {}, minWidths: {} };

  const cells = Array.from(
    root.querySelectorAll<HTMLElement>(`.MuiDataGrid-cell[data-field]`),
  );
  const widths: Record<string, number> = {};
  const minWidths: Record<string, number> = {};

  for (const field of fields) {
    const column = api.getColumn(field);
    if (column == null) continue;

    const columnCells = cells.filter((cell) => cell.dataset.field === field).slice(0, 12);
    const cellWidth = columnCells.reduce(
      (widest, cell) => Math.max(widest, cell.scrollWidth),
      0,
    );
    const header = api.getColumnHeaderElement(field);
    if (header == null && cellWidth === 0) continue;

    const contentWidth = Math.max(cellWidth, header?.scrollWidth ?? 0);
    const minWidth = column.minWidth ?? 0;
    const maxWidth = column.maxWidth ?? Number.POSITIVE_INFINITY;
    const currentWidth = column.computedWidth;
    const measuredWidth = Math.min(
      maxWidth,
      Math.max(minWidth, currentWidth, contentWidth),
    );

    widths[field] = measuredWidth;
    const intrinsicMinimum = columnCells.reduce(
      (widest, cell) => Math.max(widest, measureMinContentWidth(cell, root)),
      header == null ? 0 : measureMinContentWidth(header, root, true),
    );
    minWidths[field] = Math.min(
      maxWidth,
      Math.max(column.minWidth ?? 0, intrinsicMinimum),
    );
  }

  return { widths, minWidths };
}

function getAutoSizeValueSignature(value: unknown, depth = 0): string {
  if (value == null) return String(value);
  if (value instanceof Date) return `date:${value.getTime()}`;
  if (typeof value === "string") return `string:${JSON.stringify(value)}`;
  if (typeof value === "number" || typeof value === "boolean") {
    return `${typeof value}:${String(value)}`;
  }
  if (depth >= 4 && typeof value === "object") {
    return `object-keys:${Object.keys(value).sort().join(",")}`;
  }
  if (Array.isArray(value)) {
    return `array:${JSON.stringify(value.map((item) =>
      getAutoSizeValueSignature(item, depth + 1),
    ))}`;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([key, item]) => [key, getAutoSizeValueSignature(item, depth + 1)]);
    return `object:${JSON.stringify(entries)}`;
  }
  return `${typeof value}:${String(value)}`;
}

function hashAutoSizeSignature(signature: string): string {
  let hash = 2166136261;
  for (let index = 0; index < signature.length; index += 1) {
    hash ^= signature.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `${signature.length}:${(hash >>> 0).toString(36)}`;
}

function getAutoSizeDataKey<Row extends SuperDataGridRow>(
  data: readonly Row[],
): string {
  return data.map((row, index) => {
    if (row == null || typeof row !== "object") {
      return `${index}:${hashAutoSizeSignature(getAutoSizeValueSignature(row))}`;
    }
    const record = row as Record<string, unknown>;
    if (record.__productGridDetail) {
      return "";
    }
    const rowId = record.id ?? record._id ?? record.userId ?? index;
    const fieldValues = Object.keys(record)
      .sort((left, right) => left.localeCompare(right))
      .map((field) => [field, getAutoSizeValueSignature(record[field])]);
    const stableRowId =
      typeof rowId === "string" || typeof rowId === "number"
        ? `${typeof rowId}:${rowId}`
        : `index:${index}`;
    return `${stableRowId}:${hashAutoSizeSignature(JSON.stringify(fieldValues))}`;
  }).join("\u0000");
}

/**
 * A plug-and-play MUI data grid styled after SimpliShelf's shared grid.
 * Pass column field names and object rows; the component creates column
 * definitions, display labels, and fallback row IDs for you.
 */
export function SuperDataGrid<
  Row extends SuperDataGridRow = GridValidRowModel,
>({
  className,
  gridClassName,
  cellClassName,
  columnHeaderClassName,
  rowClassName,
  columns: suppliedColumns,
  columnConfiguration,
  columnTypes,
  columnOptions,
  imageGalleryLabels,
  labels,
  filterFields: suppliedFilterFields,
  filterFieldsMode = "merge",
  data: suppliedData = [],
  fetchData,
  getViews,
  addEditView,
  deleteView,
  endpoints,
  onRowsApiReady,
  minHeight,
  height,
  workspacePadding = "default",
  embedded = false,
  embeddedFrame = true,
  embeddedBleedLeft = false,
  columnGroupingModel,
  columnHeaderHeight: columnHeaderHeightProp,
  rowHeight,
  uniformRowHeight = false,
  getRowHeight,
  getEstimatedRowHeight,
  getRowClassName,
  animateRowEnter,
  animateRowExit,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  hideFooter = false,
  hideFooterSelectedRowCount = true,
  hideToolbar = false,
  disableFilter = false,
  disableDensity = false,
  disableExport = false,
  disableColumns = false,
  disableViews = false,
  toolbar,
  dataSource,
  actionButtons,
  dataTestId,
  toolbarFeatures,
  onToolbarActionClick,
  additionalColumnVisibilityOptions,
  dataGridSlots,
  cardHeaderActions,
  beforeTable,
  autoSizeColumns,
  toolbarActions,
  toolbarActionsPlacement = "trailing",
  onResetToDefault,
  density: densityProp,
  onDensityChange,
  sortingMode = "client",
  sortModel: sortModelProp,
  onSortModelChange,
  filterMode = "client",
  paginationMode = "client",
  rowCount,
  paginationModel: paginationModelProp,
  onPaginationModelChange,
  onPageChange,
  onPageSizeChange,
  filterModel: filterModelProp,
  onFilterModelChange,
  getAllData,
  onExport,
  columnVisibilityModel: columnVisibilityModelProp,
  onColumnVisibilityModelChange,
  cellComponents,
  onAction,
  views: viewsProp,
  hideViews = false,
  showAllView = true,
  defaultViewsOpen,
  canAddViews = true,
  canEditViews = true,
  canDeleteViews = true,
  onViewsChange,
  onViewAdded,
  onViewUpdated,
  onViewDeleted,
  onViewsOpenChange,
  onAddViewOpenChange,
  onFilterPanelOpenChange,
  selectedViewId: selectedViewIdProp,
  separateViewFilters = false,
  onSelectedViewChange,
  loading = false,
  checkboxSelection: checkboxSelectionProp = false,
  showCheckboxes,
  showActionsColumn = true,
  actionColumnFields = DEFAULT_ACTION_COLUMN_FIELDS,
  hideCheckboxForUnselectableRows = false,
  rowSelectionModel: rowSelectionModelProp,
  disableRowSelectionExcludeModel = false,
  onRowSelectionModelChange,
  isRowSelectable,
  getRowId,
  selectionLabel: selectionLabelProp,
  getAllRows,
  includeDeleted = false,
  onIncludeDeletedChange,
  hideIncludeDeleted = false,
  onBulkDelete,
  bulkDeleteLabel: bulkDeleteLabelProp,
  hideBulkDelete = false,
}: Readonly<SuperDataGridProps<Row>>) {
  const resolvedGetViews = getViews ?? endpoints?.getViews ?? dataSource?.endpoints?.getViews;
  const resolvedAddEditView = addEditView ?? endpoints?.addEditView ?? dataSource?.endpoints?.addEditView;
  const resolvedDeleteView = deleteView ?? endpoints?.deleteView ?? dataSource?.endpoints?.deleteView;
  const resolvedFetchData = fetchData ?? endpoints?.fetchData ?? dataSource?.fetchData ?? dataSource?.endpoints?.fetchData;
  const effectiveDisableFilter = disableFilter || Boolean(toolbar?.disableFilter);
  const effectiveDisableDensity = disableDensity || Boolean(toolbar?.disableDensity);
  const effectiveDisableExport = disableExport || Boolean(toolbar?.disableExport);
  const effectiveDisableColumns = disableColumns || Boolean(toolbar?.disableColumns);
  const effectiveDisableViews = disableViews || Boolean(toolbar?.disableViews);
  const effectiveHideViews = hideViews || effectiveDisableViews;
  const effectiveHideToolbar = hideToolbar || Boolean(toolbar?.hideToolbar);
  const effectiveToolbarFeatures = toolbarFeatures ?? toolbar?.features;
  const effectiveToolbarActions = toolbarActions ?? toolbar?.actions;
  const effectiveToolbarActionsPlacement = toolbar?.actionsPlacement ?? toolbarActionsPlacement;
  const effectiveOnToolbarActionClick = onToolbarActionClick ?? toolbar?.onActionClick;
  const effectivePageSizeOptions = dataSource?.pageSizeOptions ?? pageSizeOptions;
  const effectiveHideFooter = dataSource?.hideFooter ?? hideFooter;
  const effectiveHideFooterSelectedRowCount = dataSource?.hideFooterSelectedRowCount ?? hideFooterSelectedRowCount;
  const allActionButtonsDisabled = actionButtons != null
    && actionButtons.showView === false
    && actionButtons.showEdit === false
    && actionButtons.showDelete === false
    && actionButtons.showDeactivate === false
    && actionButtons.showRestore === false
    && actionButtons.showShare === false;
  const effectiveShowActionsColumn = showActionsColumn && !allActionButtonsDisabled;
  const effectiveFilterMode = resolvedFetchData ? "server" : filterMode;
  const effectivePaginationMode = resolvedFetchData ? "server" : paginationMode;
  const effectiveSortingMode = resolvedFetchData ? "server" : sortingMode;

  const [remoteRows, setRemoteRows] = useState<readonly Row[]>([]);
  const [remoteRowCount, setRemoteRowCount] = useState<number>(0);
  const [remoteLoading, setRemoteLoading] = useState<boolean>(false);
  const data = resolvedFetchData ? remoteRows : suppliedData;
  const resolvedRowCountProp = resolvedFetchData ? remoteRowCount : rowCount;
  const effectiveLoading = loading || remoteLoading;

  const selectionLabel = selectionLabelProp ?? labels.selectionDialog.itemLabel;
  const bulkDeleteLabel = bulkDeleteLabelProp ?? labels.toolbar.bulkDelete;
  // Normalize column arrays by value instead of creating a fresh filtered
  // array on each render. Besides avoiding needless grid recomputation, this
  // keeps the auto-size effect from repeatedly treating the same columns as
  // a new definition when action columns are hidden.
  const suppliedColumnsKey = suppliedColumns.join("\u0000");
  const actionColumnFieldsKey = actionColumnFields.join("\u0000");
  const columns = useMemo(() => {
    const fields = suppliedColumnsKey === "" ? [] : suppliedColumnsKey.split("\u0000");
    if (effectiveShowActionsColumn) return fields;

    const hiddenActionFields = new Set(
      actionColumnFieldsKey === "" ? [] : actionColumnFieldsKey.split("\u0000"),
    );
    return fields.filter((field) => !hiddenActionFields.has(field));
  }, [actionColumnFieldsKey, effectiveShowActionsColumn, suppliedColumnsKey]);
  const checkboxSelection = showCheckboxes ?? checkboxSelectionProp;
  const usesActivityColumn = Object.values(columnTypes ?? {}).includes("activity");
  const shouldMeasureUniformRowHeight = uniformRowHeight || usesActivityColumn;
  const apiRef = useGridApiRef();
  const viewsSidebarId = useId();
  const [autoSizedWidths, setAutoSizedWidths] = useState<Record<string, number>>({});
  const [autoSizedMinWidths, setAutoSizedMinWidths] = useState<Record<string, number>>({});
  const [internalDensity, setInternalDensity] =
    useState<GridDensity>("standard");
  const density = densityProp ?? internalDensity;
  const [internalFilterModel, setInternalFilterModel] = useState<SuperDataGridFilterModel>({
    items: [],
    logicOperator: GridLogicOperator.And,
  });
  const [internalSortModel, setInternalSortModel] = useState<GridSortModel>([]);
  const [internalPaginationModel, setInternalPaginationModel] =
    useState<GridPaginationModel>({ page: 0, pageSize: 10 });
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const knownFilterFieldsRef = React.useRef<SuperDataGridFilterField[]>([]);
  const [addViewOpen, setAddViewOpen] = useState(false);
  const [editingView, setEditingView] = useState<SuperDataGridView | null>(null);
  const [viewsOpen, setViewsOpen] = useState(() => defaultViewsOpen ?? true);
  const [sizeColumnsToContent, setSizeColumnsToContent] = useState(
    () => autoSizeColumns ?? shouldSizeColumnsToContent(),
  );
  const sizeColumnsToContentRef = React.useRef(autoSizeColumns ?? shouldSizeColumnsToContent());
  const [internalViews, setInternalViews] = useState<SuperDataGridView[]>([]);
  const [internalSelectedViewId, setInternalSelectedViewId] = useState<
    string | null
  >(null);
  const [internalColumnVisibilityModel, setInternalColumnVisibilityModel] =
    useState<GridColumnVisibilityModel>({});
  const columnVisibilityModel =
    columnVisibilityModelProp ?? internalColumnVisibilityModel;
  const [internalRowSelectionModel, setInternalRowSelectionModel] =
    useState<GridRowSelectionModel>(() => ({
      type: "include",
      ids: new Set(),
    }));
  const [selectionScopeOpen, setSelectionScopeOpen] = useState(false);
  const [selectingAll, setSelectingAll] = useState(false);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [transientRows, setTransientRows] = useState<{
    sourceData: readonly Row[];
    rows: GridValidRowModel[];
  } | null>(null);
  const dataRef = React.useRef(data);
  dataRef.current = data;
  const selectionScopeOpenRef = React.useRef(false);
  const previousSelectionModelRef = React.useRef<GridRowSelectionModel>({
    type: "include",
    ids: new Set(),
  });
  const selectionControllerRef = React.useRef<AbortController | null>(null);
  const updateAutoSizedWidths = useCallback(
    (
      measuredWidths: Record<string, number>,
      measuredMinWidths: Record<string, number>,
    ) => {
      setAutoSizedWidths((currentWidths) => {
        let changed = false;
        const nextWidths = { ...currentWidths };
        for (const [field, width] of Object.entries(measuredWidths)) {
          if (Math.abs((currentWidths[field] ?? 0) - width) > 1) {
            nextWidths[field] = width;
            changed = true;
          }
        }
        return changed ? nextWidths : currentWidths;
      });
      setAutoSizedMinWidths((currentWidths) => {
        let changed = false;
        const nextWidths = { ...currentWidths };
        for (const [field, width] of Object.entries(measuredMinWidths)) {
          if (Math.abs((currentWidths[field] ?? 0) - width) > 1) {
            nextWidths[field] = width;
            changed = true;
          }
        }
        return changed ? nextWidths : currentWidths;
      });
    },
    [],
  );

  const autoSizeColumnFields = useMemo(
    () => columns.filter((field) =>
      columnConfiguration?.[field]?.width == null,
    ),
    [columnConfiguration, columns],
  );
  const autoSizeColumnFieldsKey = autoSizeColumnFields.join("\u0000");
  const autoSizeDataKey = useMemo(
    () => (sizeColumnsToContent && autoSizeColumnFields.length > 0 ? getAutoSizeDataKey(data) : ""),
    [autoSizeColumnFields.length, data, sizeColumnsToContent],
  );
  const autoSizeColumnDefinitionsKey = useMemo(
    () => createUniqueId("columns"),
    [cellComponents, columnConfiguration, columnOptions, columnTypes, columns],
  );
  const autoSizeKey = `${autoSizeColumnFieldsKey}\u0001${autoSizeDataKey}\u0001${autoSizeColumnDefinitionsKey}`;
  const { isAutoSizing, measuredKey } = useAutoSizeColumns(
    apiRef,
    sizeColumnsToContent ? autoSizeColumnFieldsKey : "",
    loading,
    autoSizeDataKey,
    autoSizeColumnDefinitionsKey,
    updateAutoSizedWidths,
  );
  const flexSizingReady =
    !sizeColumnsToContent ||
    autoSizeColumnFields.length === 0 ||
    measuredKey === autoSizeKey;
  const widthsForCurrentViewport = sizeColumnsToContent
    ? autoSizedWidths
    : EMPTY_AUTO_SIZED_WIDTHS;

  const gridColumns = useMemo<GridColDef[]>(
    () =>
      columns.map((field) => createGridColumn(
        field,
        data,
        widthsForCurrentViewport,
        sizeColumnsToContent ? autoSizedMinWidths : EMPTY_AUTO_SIZED_MIN_WIDTHS,
        flexSizingReady,
        sizeColumnsToContent,
        columnConfiguration,
        columnTypes,
        columnOptions,
        cellComponents,
        onAction,
        imageGalleryLabels,
        labels,
        dataTestId,
      )),
    [autoSizedMinWidths, cellComponents, columnConfiguration, columns, columnOptions, columnTypes, data, dataTestId, flexSizingReady, imageGalleryLabels, labels, onAction, sizeColumnsToContent, widthsForCurrentViewport],
  );

  const filterFields = useMemo(
    () => {
      if (filterFieldsMode === "replace") {
        const supplied = [...(suppliedFilterFields ?? [])].filter(
          (field, index, fields) =>
            fields.findIndex((candidate) => candidate.field === field.field) === index,
        );
        knownFilterFieldsRef.current = supplied;
        return supplied;
      }

      const discovered = createFilterFields(gridColumns, data, columnTypes);
      const validParentFields = new Set(gridColumns.map((column) => column.field));
      const preservedNestedFields = knownFilterFieldsRef.current.filter(
        (field) =>
          field.parentField != null && validParentFields.has(field.parentField),
      );
      const combined = [
        ...(suppliedFilterFields ?? []),
        ...discovered,
        ...preservedNestedFields,
      ].filter(
        (field, index, fields) =>
          fields.findIndex((candidate) => candidate.field === field.field) === index,
      );
      knownFilterFieldsRef.current = combined;
      return combined;
    },
    [columnTypes, data, filterFieldsMode, gridColumns, suppliedFilterFields],
  );

  const filterOnlyColumns = useMemo<GridColDef[]>(
    () => {
      const visibleFields = new Set(gridColumns.map((column) => column.field));
      return filterFields
        .filter((field) =>
          field.filterable !== false &&
          (field.parentField != null || !visibleFields.has(field.field)),
        )
        .map((field) => ({
          field: field.field,
          headerName: field.headerName,
          description: labels.filterBuilder.nestedFieldDescription,
          type:
            field.type === "number" ||
            field.type === "boolean" ||
            field.type === "date" ||
            field.type === "dateTime"
              ? field.type
              : "string",
          width: 1,
          minWidth: 1,
          maxWidth: 1,
          sortable: false,
          filterable: true,
          hideable: false,
          disableColumnMenu: true,
          disableReorder: true,
          valueGetter: (_value, row) => {
            const value = getFilterFieldValue(
              row as Record<string, unknown>,
              field,
              columnTypes,
            );
            if (field.type !== "date" && field.type !== "dateTime") {
              return value;
            }
            const date = value instanceof Date ? value : new Date(String(value));
            return value == null || Number.isNaN(date.getTime()) ? null : date;
          },
        }));
    },
    [columnTypes, filterFields, gridColumns],
  );

  const dataGridColumns = useMemo(
    () => [...gridColumns, ...filterOnlyColumns],
    [filterOnlyColumns, gridColumns],
  );

  const dataGridColumnVisibilityModel = useMemo(
    () => ({
      ...columnVisibilityModel,
      ...Object.fromEntries(filterOnlyColumns.map((column) => [column.field, false])),
    }),
    [columnVisibilityModel, filterOnlyColumns],
  );

  const normalizedRows = useMemo<GridValidRowModel[]>(
    () =>
      data.map((row, index) => {
        const record = { ...(row as Record<string, unknown>) };
        for (const column of gridColumns) {
          if (
            column.type === "date" &&
            typeof record[column.field] === "string"
          ) {
            const parsedDate = new Date(record[column.field] as string);
            if (!Number.isNaN(parsedDate.getTime())) {
              record[column.field] = parsedDate;
            }
          }
        }
        const rowId = resolveRowId(row as Row, index, getRowId);

        return { ...record, id: rowId };
      }),
    [data, getRowId, gridColumns],
  );
  const rows = transientRows?.sourceData === data ? transientRows.rows : normalizedRows;

  useEffect(() => {
    if (transientRows && transientRows.sourceData !== data) {
      setTransientRows(null);
    }
  }, [data, transientRows]);
  const resolveRowClassName = useCallback(
    (params: GridRowClassNameParams<GridValidRowModel>): string => {
      const row = params.row as Row;
      const hostClassName = getRowClassName
        ? getRowClassName({
            row,
            indexRelativeToCurrentPage: params.indexRelativeToCurrentPage,
          })
        : "";
      const shouldAnimateRow = animateRowEnter?.({
        row,
        indexRelativeToCurrentPage: params.indexRelativeToCurrentPage,
      });
      const shouldAnimateRowExit = animateRowExit?.({
        row,
        indexRelativeToCurrentPage: params.indexRelativeToCurrentPage,
      });
      const shouldHideCheckbox =
        hideCheckboxForUnselectableRows &&
        checkboxSelection &&
        isRowSelectable != null &&
        !isRowSelectable({ row });

      const rowData = row as Record<string, unknown>;
      const parentProduct = rowData.parentProduct as Record<string, unknown> | undefined;
      const isDeleted = rowData.isDeleted === true || parentProduct?.isDeleted === true;

      return [
        getDefaultRowClassName(params),
        hostClassName,
        isDeleted ? "deleted" : "",
        shouldAnimateRow ? styles.gridRowEnter : "",
        shouldAnimateRowExit ? styles.gridRowExit : "",
        shouldHideCheckbox ? styles.gridRowSelectionHidden : "",
      ]
        .filter(Boolean)
        .join(" ");
    },
    [
      checkboxSelection,
      animateRowEnter,
      animateRowExit,
      getRowClassName,
      hideCheckboxForUnselectableRows,
      isRowSelectable,
    ],
  );

  const filterModel = filterModelProp ?? internalFilterModel;
  const sortModel = sortModelProp ?? internalSortModel;
  const resolvedPaginationModel =
    paginationModelProp ?? (embedded && effectiveHideFooter
      ? { page: 0, pageSize: Math.max(data.length, 1) }
      : internalPaginationModel);
  const uniformHeightKey = useMemo(
    () =>
      [
        autoSizeKey,
        JSON.stringify(widthsForCurrentViewport),
        JSON.stringify(columnVisibilityModel),
        JSON.stringify(resolvedPaginationModel),
        JSON.stringify(sortModel),
        JSON.stringify(filterModel),
        density,
        shouldMeasureUniformRowHeight,
      ].join("\u0001"),
    [
      autoSizeKey,
      columnVisibilityModel,
      density,
      filterModel,
      resolvedPaginationModel,
      sortModel,
      widthsForCurrentViewport,
      shouldMeasureUniformRowHeight,
    ],
  );
  const [measuredUniformHeight, setMeasuredUniformHeight] = useState<{
    key: string;
    height: number;
  } | null>(null);
  const currentUniformHeight =
    measuredUniformHeight?.key === uniformHeightKey
      ? measuredUniformHeight.height
      : undefined;
  const measureUniformRowHeight = useCallback(() => "auto" as const, []);
  const getMeasuredUniformRowHeight = useCallback(
    () => currentUniformHeight ?? 52,
    [currentUniformHeight],
  );

  useEffect(() => {
    if (
      !shouldMeasureUniformRowHeight ||
      loading ||
      !flexSizingReady ||
      measuredUniformHeight?.key === uniformHeightKey
    ) {
      return undefined;
    }

    let cancelled = false;
    let firstFrame = 0;
    let secondFrame = 0;
    let thirdFrame = 0;
    const measure = (): void => {
      if (cancelled) return;
      const root = apiRef.current?.rootElementRef.current;
      const renderedRows = root?.querySelectorAll<HTMLElement>(
        ".MuiDataGrid-row:not(.MuiDataGrid-row--skeleton)",
      );
      const tallestRow = Array.from(renderedRows ?? []).reduce(
        (maxHeight, row) =>
          Math.max(
            maxHeight,
            row.getBoundingClientRect().height,
            row.scrollHeight,
          ),
        52,
      );

      setMeasuredUniformHeight({
        key: uniformHeightKey,
        height: Math.ceil(tallestRow),
      });
    };

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        thirdFrame = window.requestAnimationFrame(measure);
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
      window.cancelAnimationFrame(thirdFrame);
    };
  }, [
    apiRef,
    flexSizingReady,
    loading,
    measuredUniformHeight,
    uniformHeightKey,
    shouldMeasureUniformRowHeight,
  ]);
  const views = viewsProp ?? internalViews;
  const selectedViewId =
    selectedViewIdProp === undefined
      ? internalSelectedViewId
      : selectedViewIdProp;
  const rowSelectionModel =
    rowSelectionModelProp ?? internalRowSelectionModel;
  const rowSelectionModelRef = React.useRef(rowSelectionModel);
  rowSelectionModelRef.current = rowSelectionModel;
  const totalRowCount = resolvedRowCountProp ?? data.length;
  const selectionCount =
    rowSelectionModel.type === "exclude"
      ? Math.max(totalRowCount - rowSelectionModel.ids.size, 0)
      : rowSelectionModel.ids.size;

  const updateFilterModel = useCallback(
    (model: SuperDataGridFilterModel) => {
      if (filterModelProp === undefined) setInternalFilterModel(model);
      onFilterModelChange?.(model);
    },
    [filterModelProp, onFilterModelChange],
  );
  const updateFilterModelRef = React.useRef(updateFilterModel);
  updateFilterModelRef.current = updateFilterModel;

  const handleSortModelChange = useCallback(
    (model: GridSortModel) => {
      if (sortModelProp === undefined) setInternalSortModel(model);
      onSortModelChange?.(model);
    },
    [onSortModelChange, sortModelProp],
  );

  const handleDensityChange = useCallback(
    (nextDensity: GridDensity) => {
      if (densityProp === undefined) setInternalDensity(nextDensity);
      onDensityChange?.(nextDensity);
    },
    [densityProp, onDensityChange],
  );

  const handleColumnVisibilityModelChange = useCallback(
    (model: GridColumnVisibilityModel) => {
      const publicFields = new Set(columns);
      const publicModel = Object.fromEntries(
        Object.entries(model).filter(([field]) => publicFields.has(field)),
      );
      if (columnVisibilityModelProp === undefined) {
        setInternalColumnVisibilityModel(publicModel);
      }
      onColumnVisibilityModelChange?.(publicModel);
    },
    [columnVisibilityModelProp, columns, onColumnVisibilityModelChange],
  );

  const handleFilterPanelOpenChange = useCallback(
    (open: boolean) => {
      setFilterPanelOpen(open);
      onFilterPanelOpenChange?.(open);
    },
    [onFilterPanelOpenChange],
  );

  const handleAddViewOpenChange = useCallback(
    (open: boolean) => {
      setAddViewOpen(open);
      onAddViewOpenChange?.(open);
    },
    [onAddViewOpenChange],
  );

  const handleViewsOpenChange = useCallback(
    (open: boolean) => {
      setViewsOpen(open);
      onViewsOpenChange?.(open);
    },
    [onViewsOpenChange],
  );

  useEffect(() => {
    const synchronizeViewsBreakpoint = (): void => {
      const shouldSizeToContent = autoSizeColumns ?? shouldSizeColumnsToContent();
      if (shouldSizeToContent !== sizeColumnsToContentRef.current) {
        sizeColumnsToContentRef.current = shouldSizeToContent;
        setSizeColumnsToContent(shouldSizeToContent);
      }
    };

    synchronizeViewsBreakpoint();
    window.addEventListener("resize", synchronizeViewsBreakpoint);
    return () => window.removeEventListener("resize", synchronizeViewsBreakpoint);
  }, [autoSizeColumns, defaultViewsOpen]);

  const handleFilterModelChange = useCallback(
    (model: GridFilterModel) => {
      if (!separateViewFilters) {
        if (selectedViewIdProp === undefined) setInternalSelectedViewId(null);
        onSelectedViewChange?.(null);
      }
      updateFilterModel(model);
    },
    [onSelectedViewChange, selectedViewIdProp, separateViewFilters, updateFilterModel],
  );

  const handlePaginationModelChange = useCallback(
    (model: GridPaginationModel) => {
      if (paginationModelProp === undefined) setInternalPaginationModel(model);
      onPaginationModelChange?.(model);
      if (model.page !== resolvedPaginationModel.page) {
        onPageChange?.(model.page);
      }
      if (model.pageSize !== resolvedPaginationModel.pageSize) {
        onPageSizeChange?.(model.pageSize);
      }
    },
    [
      onPageChange,
      onPageSizeChange,
      onPaginationModelChange,
      paginationModelProp,
      resolvedPaginationModel,
    ],
  );

  const updateSelectionModel = useCallback(
    (model: GridRowSelectionModel) => {
      if (rowSelectionModelProp === undefined) {
        setInternalRowSelectionModel(model);
      }
      onRowSelectionModelChange?.(model);
    },
    [onRowSelectionModelChange, rowSelectionModelProp],
  );

  const getRowIdRef = React.useRef(getRowId);
  getRowIdRef.current = getRowId;
  const updateSelectionModelRef = React.useRef(updateSelectionModel);
  updateSelectionModelRef.current = updateSelectionModel;

  const rowsApi = useMemo<SuperDataGridRowsApi<Row>>(
    () => ({
      getRows: () => {
        const api = apiRef.current;
        if (api == null) return [];
        return api.getAllRowIds().flatMap((id) => {
          const row = api.getRow<Row>(id);
          return row == null ? [] : [row];
        });
      },
      setRows: (nextRows) => {
        // Rows inserted through the imperative API bypass the normal `data`
        // normalization above, so assign the same stable IDs before handing
        // them to the grid. Keep the override associated with the current
        // host data array so a grid render preserves transient detail rows,
        // while a newly loaded page naturally returns to host-provided data.
        const rowsWithIds = nextRows.map((row, index): GridValidRowModel => {
          const rowId = resolveRowId(row, index, getRowIdRef.current);
          // Keep unaffected row models referentially stable during imperative
          // detail-row insertion/removal so the grid can memoize surrounding rows.
          if ("id" in row && row.id === rowId) return row as GridValidRowModel;
          return { ...row, id: rowId };
        });
        setTransientRows({ sourceData: dataRef.current, rows: rowsWithIds });
      },
      setRowSelectionModel: (model) => updateSelectionModelRef.current(model),
    }),
    [apiRef],
  );
  const onRowsApiReadyRef = React.useRef(onRowsApiReady);
  onRowsApiReadyRef.current = onRowsApiReady;
  const registeredRowsApiCallbackRef = React.useRef<
    NonNullable<typeof onRowsApiReady> | null
  >(null);
  useEffect(() => {
    const callback = onRowsApiReadyRef.current;
    if (!callback) return undefined;
    registeredRowsApiCallbackRef.current = callback;
    callback(rowsApi);
    return () => {
      registeredRowsApiCallbackRef.current?.(null);
      registeredRowsApiCallbackRef.current = null;
    };
  }, [Boolean(onRowsApiReady), rowsApi]);

  const handleRowSelectionModelChange = useCallback(
    (model: GridRowSelectionModel) => {
      if (selectionScopeOpenRef.current) return;
      updateSelectionModel(model);
    },
    [updateSelectionModel],
  );

  const handleHeaderSelectionIntent = useCallback(
    (selecting: boolean) => {
      const serverSide =
        filterMode === "server" || paginationMode === "server";
      if (
        !checkboxSelection ||
        !selecting ||
        !serverSide ||
        totalRowCount <= rows.length
      ) {
        return;
      }

      previousSelectionModelRef.current = {
        type: rowSelectionModelRef.current.type,
        ids: new Set(rowSelectionModelRef.current.ids),
      };
      selectionScopeOpenRef.current = true;
      setSelectionError(null);
      setSelectionScopeOpen(true);
    },
    [checkboxSelection, filterMode, paginationMode, rows.length, totalRowCount],
  );

  const restoreSelection = useCallback(() => {
    selectionScopeOpenRef.current = false;
    setSelectionScopeOpen(false);
    setSelectionError(null);
    updateSelectionModel(previousSelectionModelRef.current);
  }, [updateSelectionModel]);

  const selectCurrentPage = useCallback(() => {
    const pageIds = rows
      .filter((row) => isRowSelectable?.({ row: row as Row }) ?? true)
      .map((row) => row.id);
    const previous = previousSelectionModelRef.current;
    let nextModel: GridRowSelectionModel;

    if (previous.type === "exclude") {
      const excludedIds = new Set(previous.ids);
      pageIds.forEach((id) => excludedIds.delete(id));
      nextModel = { type: "exclude", ids: excludedIds };
    } else {
      nextModel = {
        type: "include",
        ids: new Set([...previous.ids, ...pageIds]),
      };
    }

    selectionScopeOpenRef.current = false;
    setSelectionScopeOpen(false);
    updateSelectionModel(nextModel);
  }, [isRowSelectable, rows, updateSelectionModel]);

  const selectAllMatchingRows = useCallback(async () => {
    if (getAllRows == null) {
      const allSelection: GridRowSelectionModel = {
        type: "exclude",
        ids: new Set(),
      };
      selectionScopeOpenRef.current = false;
      setSelectionScopeOpen(false);
      updateSelectionModel(allSelection);
      return;
    }

    selectionControllerRef.current?.abort();
    const controller = new AbortController();
    selectionControllerRef.current = controller;
    setSelectingAll(true);
    setSelectionError(null);

    try {
      const matchingRows = await getAllRows({
        filterModel,
        paginationModel: resolvedPaginationModel,
        includeDeleted,
        signal: controller.signal,
      });
      if (controller.signal.aborted) return;

      const selectableIds = matchingRows.flatMap((row, index) =>
        isRowSelectable?.({ row }) ?? true
          ? [resolveRowId(row, index, getRowId)]
          : [],
      );
      const previous = previousSelectionModelRef.current;
      let nextModel: GridRowSelectionModel;

      if (previous.type === "exclude") {
        const excludedIds = new Set(previous.ids);
        selectableIds.forEach((id) => excludedIds.delete(id));
        nextModel = { type: "exclude", ids: excludedIds };
      } else {
        nextModel = {
          type: "include",
          ids: new Set([...previous.ids, ...selectableIds]),
        };
      }

      selectionScopeOpenRef.current = false;
      setSelectionScopeOpen(false);
      updateSelectionModel(nextModel);
    } catch (error) {
      if (!controller.signal.aborted) {
        setSelectionError(
          error instanceof Error
            ? error.message
            : labels.errors.selectAll,
        );
      }
    } finally {
      if (selectionControllerRef.current === controller) {
        selectionControllerRef.current = null;
      }
      if (!controller.signal.aborted) setSelectingAll(false);
    }
  }, [
    filterModel,
    getAllRows,
    getRowId,
    includeDeleted,
    isRowSelectable,
    resolvedPaginationModel,
    updateSelectionModel,
  ]);

  const clearSelection = useCallback(() => {
    selectionScopeOpenRef.current = false;
    selectionControllerRef.current?.abort();
    setSelectingAll(false);
    setSelectionScopeOpen(false);
    setSelectionError(null);
    const emptySelection: GridRowSelectionModel = {
      type: "include",
      ids: new Set(),
    };
    previousSelectionModelRef.current = emptySelection;
    updateSelectionModel(emptySelection);
  }, [updateSelectionModel]);

  const confirmBulkDelete = useCallback(async () => {
    if (onBulkDelete == null) return;

    const loadedSelectedRows = data.filter((row, index) => {
      if (isRowSelectable?.({ row }) === false) return false;
      const id = resolveRowId(row, index, getRowId);
      return rowSelectionModel.type === "include"
        ? rowSelectionModel.ids.has(id)
        : !rowSelectionModel.ids.has(id);
    });
    const request: SuperDataGridBulkDeleteRequest<Row> = {
      rowSelectionModel: {
        type: rowSelectionModel.type,
        ids: new Set(rowSelectionModel.ids),
      },
      filterModel,
      paginationModel: resolvedPaginationModel,
      includeDeleted,
      selectedCount: selectionCount,
      loadedSelectedRows,
    };

    await onBulkDelete(request);
    clearSelection();
  }, [
    clearSelection,
    data,
    filterModel,
    getRowId,
    includeDeleted,
    isRowSelectable,
    onBulkDelete,
    resolvedPaginationModel,
    rowSelectionModel,
    selectionCount,
  ]);

  useEffect(() => {
    const abortSelection = () => selectionControllerRef.current?.abort();
    window.addEventListener("pagehide", abortSelection);
    return () => {
      window.removeEventListener("pagehide", abortSelection);
      abortSelection();
    };
  }, []);

  const handleViewsChange = useCallback(
    (nextViews: SuperDataGridView[]) => {
      if (viewsProp === undefined) setInternalViews(nextViews);
      onViewsChange?.(nextViews);
    },
    [onViewsChange, viewsProp],
  );

  const selectView = useCallback(
    (view: SuperDataGridView | null) => {
      const nextViewId = view?.id ?? null;
      if (selectedViewIdProp === undefined) {
        setInternalSelectedViewId(nextViewId);
      }
      onSelectedViewChange?.(nextViewId);
      updateFilterModel(
        view?.filterModel ?? {
          items: [],
          logicOperator: GridLogicOperator.And,
        },
      );
    },
    [onSelectedViewChange, selectedViewIdProp, updateFilterModel],
  );

  const handleAddView = useCallback(
    async (name: string, notes: string, viewFilterModel: SuperDataGridFilterModel) => {
      if (!canAddViews) return;
      const clonedFilterModel: SuperDataGridFilterModel = {
        ...viewFilterModel,
        items: viewFilterModel.items.map((item) => ({ ...item })),
      };
      const draftView: SuperDataGridView = {
        id: createUniqueId("view"),
        name,
        ...(notes ? { notes } : {}),
        filterModel: clonedFilterModel,
      };
      const savedView = resolvedAddEditView
        ? await resolvedAddEditView({
            name,
            ...(notes ? { notes } : {}),
            filterModel: clonedFilterModel,
          })
        : draftView;
      handleViewsChange([...views, savedView]);
      onViewAdded?.(savedView);
      selectView(savedView);
      setEditingView(null);
      handleAddViewOpenChange(false);
    },
    [
      handleAddViewOpenChange,
      canAddViews,
      handleViewsChange,
      onViewAdded,
      resolvedAddEditView,
      selectView,
      views,
    ],
  );

  const handleUpdateView = useCallback(
    async (name: string, notes: string, viewFilterModel: SuperDataGridFilterModel) => {
      if (!editingView || !canEditViews) return;
      const clonedFilterModel: SuperDataGridFilterModel = {
        ...viewFilterModel,
        items: viewFilterModel.items.map((item) => ({ ...item })),
      };
      const nextDraft: SuperDataGridView = {
        ...editingView,
        name,
        ...(notes ? { notes } : { notes: undefined }),
        filterModel: clonedFilterModel,
      };
      const updatedView = resolvedAddEditView
        ? await resolvedAddEditView({
            viewId: editingView.id,
            name,
            ...(notes ? { notes } : {}),
            filterModel: clonedFilterModel,
          })
        : nextDraft;
      handleViewsChange(
        views.map((view) => (view.id === updatedView.id ? updatedView : view)),
      );
      onViewUpdated?.(updatedView);
      if (selectedViewId === updatedView.id) selectView(updatedView);
      setEditingView(null);
      handleAddViewOpenChange(false);
    },
    [
      editingView,
      canEditViews,
      handleAddViewOpenChange,
      handleViewsChange,
      onViewUpdated,
      resolvedAddEditView,
      selectView,
      selectedViewId,
      views,
    ],
  );

  const handleSaveView = useCallback(
    async (name: string, notes: string, viewFilterModel: SuperDataGridFilterModel) => {
      if (editingView) {
        await handleUpdateView(name, notes, viewFilterModel);
      } else {
        await handleAddView(name, notes, viewFilterModel);
      }
    },
    [editingView, handleAddView, handleUpdateView],
  );

  const handleDeleteView = useCallback(
    async (view: SuperDataGridView) => {
      if (!canDeleteViews) return;
      if (resolvedDeleteView) {
        await resolvedDeleteView(view.id);
      }
      handleViewsChange(views.filter((item) => item.id !== view.id));
      onViewDeleted?.(view);
      if (selectedViewId === view.id) selectView(null);
    },
    [canDeleteViews, handleViewsChange, onViewDeleted, resolvedDeleteView, selectView, selectedViewId, views],
  );

  const getViewsRef = React.useRef(resolvedGetViews);
  getViewsRef.current = resolvedGetViews;
  const onViewsChangeRef = React.useRef(onViewsChange);
  onViewsChangeRef.current = onViewsChange;
  const fetchDataRef = React.useRef(resolvedFetchData);
  fetchDataRef.current = resolvedFetchData;

  const hasGetViews = Boolean(resolvedGetViews);
  const hasFetchData = Boolean(resolvedFetchData);

  useEffect(() => {
    const fn = getViewsRef.current;
    if (!hasGetViews || !fn) return undefined;
    let active = true;
    void fn().then((fetchedViews) => {
      if (!active) return;
      const nextViews = [...fetchedViews];
      if (viewsProp === undefined) setInternalViews(nextViews);
      onViewsChangeRef.current?.(nextViews);
    });
    return () => { active = false; };
  }, [hasGetViews]);

  useEffect(() => {
    const fn = fetchDataRef.current;
    if (!hasFetchData || !fn) return undefined;
    let active = true;
    setRemoteLoading(true);
    void fn({
      page: resolvedPaginationModel.page,
      pageSize: resolvedPaginationModel.pageSize,
      viewId: selectedViewId ?? null,
      // Strict contract: when viewId is active, ad-hoc filterModel is ignored so backend filters strictly through the view while honoring pagination.
      filterModel: selectedViewId ? null : filterModel,
      sortModel,
      includeDeleted,
    })
      .then((response) => {
        if (!active) return;
        setRemoteRows(response.rows as readonly Row[]);
        setRemoteRowCount(response.rowCount);
        setRemoteLoading(false);
      })
      .catch(() => {
        if (active) setRemoteLoading(false);
      });
    return () => { active = false; };
  }, [
    hasFetchData,
    resolvedPaginationModel.page,
    resolvedPaginationModel.pageSize,
    selectedViewId,
    selectedViewId ? null : filterModel,
    sortModel,
    includeDeleted,
    selectedViewId ? views : null,
  ]);

  const selectedViewForFilter =
    selectedViewIdProp == null
      ? null
      : views.find((view) => view.id === selectedViewIdProp);
  const selectedViewFilterSignature = JSON.stringify({
    found: selectedViewIdProp == null || selectedViewForFilter != null,
    filterModel: selectedViewForFilter?.filterModel ?? null,
  });

  useEffect(() => {
    if (selectedViewIdProp === undefined) return;
    const selectedView =
      selectedViewIdProp == null
        ? null
        : views.find((view) => view.id === selectedViewIdProp);
    if (selectedViewIdProp != null && selectedView == null) return;
    if (separateViewFilters && selectedView == null) return;
    updateFilterModelRef.current(
      selectedView?.filterModel ?? {
        items: [],
        logicOperator: GridLogicOperator.And,
      },
    );
  }, [selectedViewFilterSignature, selectedViewIdProp, separateViewFilters]);

  const showCardHeaderActionsAboveGrid = effectiveHideToolbar && cardHeaderActions != null;
  const resolvedToolbarActions = useMemo(() => {
    if (effectiveHideToolbar || cardHeaderActions == null) return effectiveToolbarActions;
    return <>
      <div className={styles.gridToolbarCardHeaderActions} data-grid-card-header-actions>
        {cardHeaderActions}
      </div>
      {effectiveToolbarActions}
    </>;
  }, [cardHeaderActions, effectiveHideToolbar, effectiveToolbarActions]);

  const contextValue = useMemo(
    () => ({
      labels,
      columns: gridColumns,
      dataTestId,
      beforeTable,
      toolbarActions: resolvedToolbarActions,
      toolbarActionsPlacement: effectiveToolbarActionsPlacement,
      onResetToDefault,
      rows,
      density,
      onDensityChange: handleDensityChange,
      filterModel,
      filterMode: effectiveFilterMode,
      paginationMode: effectivePaginationMode,
      paginationModel: resolvedPaginationModel,
      pageSizeOptions: effectivePageSizeOptions,
      getAllData,
      onExport,
      views,
      selectedViewId,
      viewsOpen,
      embedded,
      hideViews: effectiveHideViews,
      disableFilter: effectiveDisableFilter,
      disableDensity: effectiveDisableDensity,
      disableExport: effectiveDisableExport,
      disableColumns: effectiveDisableColumns,
      disableViews: effectiveDisableViews,
      actionButtons,
      toolbarFeatures: effectiveToolbarFeatures,
      onToolbarActionClick: effectiveOnToolbarActionClick,
      additionalColumnVisibilityOptions,
      checkboxSelection,
      includeDeleted,
      selectionLabel,
      showIncludeDeleted:
        onIncludeDeletedChange != null && !hideIncludeDeleted,
      onIncludeDeletedChange,
      selectionCount,
      bulkDeleteLabel,
      canBulkDelete:
        checkboxSelection && onBulkDelete != null && !hideBulkDelete,
      onBulkDelete: confirmBulkDelete,
      onHeaderSelectionIntent: handleHeaderSelectionIntent,
      onClearSelection: clearSelection,
      columnVisibilityModel,
      onColumnVisibilityModelChange: handleColumnVisibilityModelChange,
      onFilterClick: () => handleFilterPanelOpenChange(true),
      onToggleViews: () => handleViewsOpenChange(!viewsOpen),
    }),
    [
      beforeTable,
      resolvedToolbarActions,
      toolbarActionsPlacement,
      onResetToDefault,
      columnVisibilityModel,
      handleColumnVisibilityModelChange,
      handleDensityChange,
      handleFilterPanelOpenChange,
      handleViewsOpenChange,
      density,
      effectiveFilterMode,
      filterModel,
      getAllData,
      onExport,
      handleHeaderSelectionIntent,
      clearSelection,
      confirmBulkDelete,
      gridColumns,
      effectivePaginationMode,
      resolvedPaginationModel,
      pageSizeOptions,
      rows,
      selectedViewId,
      hideViews,
      toolbarFeatures,
      onToolbarActionClick,
      additionalColumnVisibilityOptions,
      checkboxSelection,
      selectionCount,
      bulkDeleteLabel,
      includeDeleted,
      selectionLabel,
      onIncludeDeletedChange,
      hideIncludeDeleted,
      onBulkDelete,
      hideBulkDelete,
      views,
      viewsOpen,
      embedded,
      labels,
    ],
  );

  const handleGridRowSelectable = useCallback(
    ({ row }: GridRowParams) =>
      isRowSelectable?.({ row: row as Row }) ?? true,
    [isRowSelectable],
  );
  const gridSlots = useMemo(
    () => ({
      baseAutocomplete: PolyFormGridAutocomplete,
      baseCheckbox: AppCheckbox,
      baseMenuItem: AppMenuItem,
      baseTextField: AppTextField,
      baseSwitch: AppSwitch,
      baseButton: AppButton,
      baseIconButton: AppIconButton,
      baseToggleButton: AppToggleButton,
      basePagination: AppPagination,
      baseInput: AppInputBase,
      baseTextarea: AppInputBase,
      baseSelect: AppSelect,
      toolbar: effectiveHideToolbar ? undefined : SuperDataGridToolbar,
      pagination: SuperDataGridPagination,
      loadingOverlay: dataGridSlots?.loadingOverlay ?? SuperDataGridLoadingOverlay,
      noRowsOverlay: dataGridSlots?.noRowsOverlay ?? SuperDataGridNoRowsOverlay,
    }) as unknown as Partial<GridSlotsComponent>,
    [
      dataGridSlots?.loadingOverlay,
      dataGridSlots?.noRowsOverlay,
      effectiveHideToolbar,
    ],
  );

  const densityClass = getDensityClass(density);
  const workspaceStyle = getGridWorkspaceStyle(minHeight, height);
  const fixedHeightEmbedded = embedded && height != null;

  return (
    <div
      data-testid={dataTestId}
      className={`super-data-grid ${styles.gridWorkspace} ${
        embedded ? styles.gridWorkspaceEmbedded : ""
      } ${fixedHeightEmbedded ? styles.gridWorkspaceEmbeddedFixedHeight : ""} ${
        embedded && !effectiveHideViews ? styles.gridWorkspaceEmbeddedWithViews : ""
      } ${
        embedded && embeddedBleedLeft ? styles.gridWorkspaceEmbeddedBleedLeft : ""
      } ${
        workspacePadding === "none" ? styles.gridWorkspaceNoVerticalPadding : ""
      } ${densityClass} ${muiControlUtilities} tw:font-sans tw:relative ${
        embedded ? "" : "tw:flex tw:w-full tw:items-stretch tw:gap-3.5"
      } tw:[&_.MuiPaginationItem-root]:rounded-lg tw:[&_.MuiPaginationItem-root]:font-semibold tw:[&_.MuiPaginationItem-root.Mui-selected]:border-[#087d70] tw:[&_.MuiPaginationItem-root.Mui-selected]:bg-[#087d70] tw:[&_.MuiPaginationItem-root.Mui-selected]:text-white tw:hover:[&_.MuiPaginationItem-root.Mui-selected]:bg-[#066a60] ${className ?? ""} ${
        !effectiveHideViews && !viewsOpen ? styles.gridWorkspaceViewsClosed : ""
      }`}
      style={workspaceStyle}
    >
      {!effectiveHideViews && viewsOpen && (
        <OpsPressable
          type="button"
          className={styles.viewsBackdrop}
          aria-label={labels.savedViews.closePanel}
          data-testid="super-data-grid-views-backdrop"
          onClick={() => handleViewsOpenChange(false)}
        />
      )}
      {!effectiveHideViews && (
        <div
          className={`${styles.viewsSidebarRegion} ${
            viewsOpen ? "" : styles.viewsSidebarRegionClosed
          } tw:z-10 tw:overflow-hidden`}
        >
          <div
            className={styles.viewsSidebarViewport}
            aria-hidden={!viewsOpen}
          >
            <div
              id={viewsSidebarId}
              className={`${styles.viewsSidebarSlot} ${
                viewsOpen ? "" : styles.viewsSidebarSlotClosed
              } tw:flex tw:h-full tw:w-full tw:min-w-0 tw:origin-left tw:transition-all tw:duration-300 tw:ease-out`}
            >
              <SavedViewsNavigation
                views={views.map((view) => ({
                  ...view,
                  filterModel: view.filterModel as unknown as PolyFormFilterModel,
                }))}
                columns={filterFields as PolyFormFilterField[]}
                selectedViewId={selectedViewId}
                onAdd={() => {
                  setEditingView(null);
                  handleAddViewOpenChange(true);
                }}
                onSelect={(view) => selectView(view ? views.find((item) => item.id === view.id) ?? null : null)}
                onEdit={(view) => {
                  if (!canEditViews) return;
                  setEditingView(views.find((item) => item.id === view.id) ?? null);
                  handleAddViewOpenChange(true);
                }}
                onDelete={(view) => {
                  const original = views.find((item) => item.id === view.id);
                  if (original) return handleDeleteView(original);
                }}
                canAdd={canAddViews}
                canEdit={canEditViews}
                canDelete={canDeleteViews}
                labels={{
                  ...labels.savedViews,
                  addTitle: labels.addViewDialog.addTitle,
                  editTitle: labels.addViewDialog.editTitle,
                  subtitle: labels.addViewDialog.subtitle,
                  closeDialog: labels.addViewDialog.closeButtonLabel,
                  cancel: labels.addViewDialog.cancel,
                  save: labels.addViewDialog.save,
                  saveChanges: labels.addViewDialog.saveChanges,
                  nameLabel: labels.addViewDialog.nameLabel,
                  namePlaceholder: labels.addViewDialog.namePlaceholder,
                  notesLabel: labels.addViewDialog.notesLabel,
                  notesPlaceholder: labels.addViewDialog.notesPlaceholder,
                  filterTitle: labels.addViewDialog.filterTitle,
                  addCondition: labels.addViewDialog.addCondition,
                  emptyConditions: labels.addViewDialog.emptyConditions,
                }}
                filterLabels={labels.filterBuilder}
                initialView={editingView ? {
                  ...editingView,
                  filterModel: editingView.filterModel as unknown as PolyFormFilterModel,
                } : null}
                dialogOpen={addViewOpen}
                onDialogOpenChange={handleAddViewOpenChange}
                onSave={(draft) => handleSaveView(
                  draft.name,
                  draft.notes,
                  draft.filterModel as unknown as SuperDataGridFilterModel,
                )}
                showAllView={showAllView}
              />
            </div>
          </div>
        </div>
      )}
      <div
        className={`${styles.gridFrame} ${embedded ? styles.gridFrameEmbedded : ""} ${
          fixedHeightEmbedded ? styles.gridFrameEmbeddedFixedHeight : ""
        } ${
          embedded && !embeddedFrame ? styles.gridFrameEmbeddedUnframed : ""
        } ${
          showCardHeaderActionsAboveGrid ? styles.gridFrameWithCardHeaderActions : ""
        }`}
      >
        {showCardHeaderActionsAboveGrid && (
          <div className={styles.gridCardHeaderActions}>{cardHeaderActions}</div>
        )}
        <SuperDataGridContext.Provider value={contextValue}>
          <DataGrid<GridValidRowModel>
            apiRef={apiRef}
            className={`${styles.gridRoot} ${embedded ? styles.gridRootEmbedded : ""} ${
              fixedHeightEmbedded ? styles.gridRootEmbeddedFixedHeight : ""
            } ${
              embedded && !embeddedFrame ? styles.gridRootEmbeddedUnframed : ""
            } ${
              showCardHeaderActionsAboveGrid ? styles.gridRootWithCardHeaderActions : ""
            } tw:font-sans tw:bg-white tw:text-slate-900 tw:[&_.MuiDataGrid-columnHeaders]:border-b tw:[&_.MuiDataGrid-columnHeaders]:border-[#066a60] tw:[&_.MuiDataGrid-columnHeaders]:bg-[#087d70] tw:[&_.MuiDataGrid-columnHeaders]:text-white tw:[&_.MuiDataGrid-columnHeader]:bg-[#087d70] tw:[&_.MuiDataGrid-columnHeader]:text-white tw:[&_.MuiDataGrid-columnSeparator]:text-[#d3f1e4] tw:[&_.MuiDataGrid-columnHeaderTitle]:text-sm tw:[&_.MuiDataGrid-columnHeaderTitle]:font-bold tw:[&_.MuiDataGrid-columnHeaderTitle]:uppercase tw:[&_.MuiDataGrid-columnHeaderTitle]:tracking-wider tw:[&_.MuiDataGrid-columnHeader_.MuiDataGrid-sortIcon]:text-cyan-200 tw:[&_.MuiDataGrid-columnHeader_.MuiDataGrid-sortIcon]:h-4 tw:[&_.MuiDataGrid-columnHeader_.MuiDataGrid-sortIcon]:w-4 ${gridClassName ?? ""}`}
            classes={{
              ...(cellClassName ? { cell: cellClassName } : {}),
              ...(columnHeaderClassName ? { columnHeader: columnHeaderClassName } : {}),
              ...(rowClassName ? { row: rowClassName } : {}),
            }}
            disableColumnSorting
            disableVirtualization={
              rows.length <= 20 &&
              (isAutoSizing ||
                (shouldMeasureUniformRowHeight && currentUniformHeight === undefined))
            }
            rows={rows}
            columns={dataGridColumns}
            autoHeight={embedded && !fixedHeightEmbedded}
            columnGroupingModel={columnGroupingModel}
            columnHeaderHeight={
              columnHeaderHeightProp ??
              (embedded ? 32 : getColumnHeaderHeight(gridColumns))
            }
            rowHeight={shouldMeasureUniformRowHeight ? undefined : rowHeight}
            density={density}
            sortingMode={effectiveSortingMode}
            sortModel={sortModel}
            onSortModelChange={handleSortModelChange}
            filterMode={effectiveFilterMode}
            paginationMode={effectivePaginationMode}
            paginationModel={resolvedPaginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            rowCount={
              effectivePaginationMode === "server" ? resolvedRowCountProp ?? data.length : undefined
            }
            loading={effectiveLoading}
            getRowHeight={
              shouldMeasureUniformRowHeight
                ? currentUniformHeight === undefined
                  ? measureUniformRowHeight
                  : getMeasuredUniformRowHeight
                : getRowHeight
            }
            getEstimatedRowHeight={
              shouldMeasureUniformRowHeight
                ? getEstimatedRowHeight ?? (() => 76)
                : getEstimatedRowHeight
            }
            hideFooter={effectiveHideFooter}
            hideFooterSelectedRowCount={effectiveHideFooterSelectedRowCount}
            showToolbar={!effectiveHideToolbar}
            onDensityChange={handleDensityChange}
            // Server rows are already filtered by the endpoint. Client grids
            // must pass the active model through so MUI filters the supplied
            // rows locally (including inventory grids inside the modal).
            filterModel={effectiveFilterMode === "server" ? EMPTY_MUI_FILTER_MODEL : filterModel}
            onFilterModelChange={handleFilterModelChange}
            columnVisibilityModel={dataGridColumnVisibilityModel}
            onColumnVisibilityModelChange={handleColumnVisibilityModelChange}
            pageSizeOptions={effectivePageSizeOptions}
            rowSelection={checkboxSelection}
            disableRowSelectionExcludeModel={disableRowSelectionExcludeModel}
            disableRowSelectionOnClick
            checkboxSelection={checkboxSelection}
            rowSelectionModel={
              checkboxSelection ? rowSelectionModel : undefined
            }
            onRowSelectionModelChange={handleRowSelectionModelChange}
            keepNonExistentRowsSelected={checkboxSelection}
            isRowSelectable={
              checkboxSelection && isRowSelectable != null
                ? handleGridRowSelectable
                : undefined
            }
            disableColumnMenu
            disableColumnResize
            slots={gridSlots}
            getRowClassName={resolveRowClassName}
          />
        </SuperDataGridContext.Provider>
      </div>
      <SuperDataGridFilterPanel
        labels={labels.filterPanel}
        builderLabels={labels.filterBuilder}
        open={filterPanelOpen}
        columns={filterFields}
        filterModel={filterModel}
        onClose={() => handleFilterPanelOpenChange(false)}
        onApply={handleFilterModelChange}
      />
      <SuperDataGridSelectionScopeDialog
        labels={labels.selectionDialog}
        open={selectionScopeOpen}
        itemLabel={selectionLabel}
        currentPageCount={rows.length}
        totalCount={totalRowCount}
        canSelectAll={getAllRows != null || isRowSelectable == null}
        selectingAll={selectingAll}
        error={selectionError}
        onClose={restoreSelection}
        onSelectCurrentPage={selectCurrentPage}
        onSelectAll={() => void selectAllMatchingRows()}
      />
    </div>
  );
}

export default SuperDataGrid;
