import type { SuperDataGridMetricListOptions } from "../../types";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";
import MetricListCell from "./MetricListCell";
import TitleDescriptionCell from "./TitleDescriptionCell";

interface PromotionCellProps {
  row: Readonly<Record<string, unknown>>;
}

const getPromotionPricingOptions = (labels: ReturnType<typeof useSuperDataGridLabels>["cells"]["promotion"]): SuperDataGridMetricListOptions => ({
  columns: 2,
  fields: [
    {
      field: "discountValue",
      label: labels.discount,
      format: "currencyOrPercent",
      currencyField: "currency",
      percentField: "isPercent",
      tone: "teal",
    },
    {
      field: "usageLimit",
      label: labels.usageLimit,
      format: "number",
      unit: labels.useSingular,
      unitPlural: labels.usePlural,
      tone: "info",
    },
  ],
});

const getPromotionLifecycleOptions = (labels: ReturnType<typeof useSuperDataGridLabels>["cells"]["promotion"]): SuperDataGridMetricListOptions => ({
  columns: 2,
  fields: [
    {
      field: "startDate",
      label: labels.starts,
      format: "date",
      tone: "info",
    },
    {
      field: "expiryDate",
      label: labels.expires,
      format: "date",
      emptyText: labels.noExpiry,
      tone: "slate",
    },
    {
      field: "lifecycleStatus",
      label: labels.status,
      format: "dateRangeStatus",
      fullWidth: true,
      startDateField: "startDate",
      endDateField: "expiryDate",
      inactiveField: "isDeleted",
      activeLabel: labels.activeStatus,
      scheduledLabel: labels.scheduledStatus,
      expiredLabel: labels.expiredStatus,
      inactiveLabel: labels.inactiveStatus,
      activeTone: "success",
      scheduledTone: "info",
      expiredTone: "error",
      inactiveTone: "slate",
    },
  ],
});

/** Renders a promotion code and description using the grid's shared details style. */
export function PromotionDetailsCell({ row }: Readonly<PromotionCellProps>) {
  return (
    <TitleDescriptionCell
      value={row.promoCode}
      row={row}
      options={{ descriptionField: "description" }}
    />
  );
}

/** Formats a promotion's discount and usage limit. */
export function PromotionPricingRedemptionCell({ row }: Readonly<PromotionCellProps>) {
  const labels = useSuperDataGridLabels().cells.promotion;
  return <MetricListCell value={row} options={getPromotionPricingOptions(labels)} />;
}

/** Shows promotion start, expiry, and derived lifecycle state. */
export function PromotionLifecycleCell({ row }: Readonly<PromotionCellProps>) {
  const labels = useSuperDataGridLabels().cells.promotion;
  return <MetricListCell value={row} options={getPromotionLifecycleOptions(labels)} />;
}
