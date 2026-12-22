import { useMemo, type CSSProperties } from "react";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import TimelineOutlinedIcon from "@mui/icons-material/TimelineOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import type { DateTimeValue } from "@simplishelf/polyform";
import type { GridValidRowModel } from "@mui/x-data-grid";
import type { OpsViewFieldsProps } from "../../models";
import type { OpsIconValue } from "../../utils/iconResolver";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { GridChip } from "../Grid/GridChip";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import type { SuperDataGridCellProps } from "../Tables/types";
import { OpsText } from "../Primitives/typography";
import { UsersGrid } from "../User/UsersGrid";
import { UserGroupGrid } from "../User/UserGroupGrid";
import { OrderGrid } from "../OrderAndShipments/OrderGrid";
import { PurchaseOrderGrid } from "../OrderAndShipments/PurchaseOrderGrid";
import { getPromotionGridHeight, PROMOTION_GRID_TOOLBAR_FEATURES } from "./utils/promotionGridToolbar";
import type { PromoRuleDetails } from "./AddEditPromotion";
import styles from "../../styles/viewProductDetails.module.scss";

export interface PromotionAudienceScope {
  channels?: readonly string[];
  customerGroups?: readonly string[];
  targetUserGroups?: readonly string[];
  targetUsers?: readonly string[];
  applicableCategories?: readonly string[];
  excludedCategories?: readonly string[];
  minimumPurchaseAmount?: number;
  maximumDiscountCap?: number;
  perCustomerLimit?: number;
}

export interface PromotionRedeemedUserData extends GridValidRowModel {
  /** Number of times this user has redeemed the promotion. */
  promoUseCount?: number;
}

export interface ViewPromotionData {
  promoId?: number | string;
  name?: string;
  promoCode: string;
  description?: string;
  discountValue: number;
  isPercent?: boolean;
  currency?: string;
  refundGeneratedVoucher?: boolean;
  startDate: string | Date | DateTimeValue;
  expiryDate?: string | Date | DateTimeValue | null;
  status?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  scope?: PromotionAudienceScope;
  eligibleUserGroups?: readonly GridValidRowModel[];
  eligibleUsers?: readonly GridValidRowModel[];
  userGroupPromoRules?: Record<string, PromoRuleDetails>;
  userPromoRules?: Record<string, PromoRuleDetails>;
  usedByUsers?: readonly PromotionRedeemedUserData[];
  usedInOrders?: readonly GridValidRowModel[];
  usedInPurchaseOrders?: readonly GridValidRowModel[];
  notes?: string;
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewPromotionLabels {
  title?: string;
  subtitle?: string;
  description?: string;
  promotionName?: string;
  promotionCode?: string;
  discountType?: string;
  discountValue?: string;
  currency?: string;
  termsTitle?: string;
  termsSubtitle?: string;
  scheduleTitle?: string;
  scheduleSubtitle?: string;
  scopeTitle?: string;
  scopeSubtitle?: string;
  notesTitle?: string;
  notesSubtitle?: string;
  startDate?: string;
  expiryDate?: string;
  status?: string;
  activation?: string;
  evergreen?: string;
  active?: string;
  inactive?: string;
  promoUsage?: string;
  timesUsed?: string;
  usesRemaining?: string;
  audit?: AuditTrailCardLabels;
  empty: string;
}

export type ViewPromotionDetailsFieldKey =
  | "startDate"
  | "expiryDate"
  | "status"
  | "activation";

/** Optional per-field tile, label, and displayed-value styling for schedule details. */
export interface ViewPromotionDetailsFieldStyle {
  card?: CSSProperties;
  label?: CSSProperties;
  value?: CSSProperties;
}

export type ViewPromotionDetailsFieldStyles = Partial<
  Record<ViewPromotionDetailsFieldKey, ViewPromotionDetailsFieldStyle>
>;

export interface ViewPromotionDetailsIcons {
  offerTerms?: OpsIconValue;
  campaignSchedule?: OpsIconValue;
  promoCode?: OpsIconValue;
  discountValue?: OpsIconValue;
  currency?: OpsIconValue;
  minimumPurchaseAmount?: OpsIconValue;
  maximumDiscountCap?: OpsIconValue;
  voucherClassification?: OpsIconValue;
  notes?: OpsIconValue;
  startDate?: OpsIconValue;
  expiryDate?: OpsIconValue;
  perCustomerLimit?: OpsIconValue;
  status?: OpsIconValue;
  audit?: OpsIconValue;
}

export const DEFAULT_VIEW_PROMOTION_LABELS: ViewPromotionLabels = {
  termsTitle: "Offer terms & discount structure",
  termsSubtitle: "Define the campaign, code, discount, and currency.",
  promotionName: "Promotion name",
  promotionCode: "Promotion code",
  discountType: "Discount type",
  discountValue: "Discount value",
  currency: "Currency",
  description: "Description",
  scheduleTitle: "Schedule & status",
  scheduleSubtitle: "Set campaign availability and lifecycle state.",
  notesTitle: "Internal notes",
  notesSubtitle: "Campaign guidance and approvals for your team.",
  startDate: "Start date & time",
  expiryDate: "Expiry date & time",
  status: "Status",
  activation: "Activation",
  evergreen: "No expiration date (Evergreen)",
  active: "Promotion is active",
  inactive: "Inactive",
  promoUsage: "Promo usage",
  timesUsed: "times used",
  usesRemaining: "uses remaining",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  empty: "—",
};

export interface ViewPromotionDetailsProps extends OpsViewFieldsProps {
  data: ViewPromotionData;
  labels?: Partial<ViewPromotionLabels>;
  icons?: ViewPromotionDetailsIcons;
  fieldStyles?: ViewPromotionDetailsFieldStyles;
  eligibleUserGroups?: readonly GridValidRowModel[];
  eligibleUsers?: readonly GridValidRowModel[];
  userGroupPromoRules?: Record<string, PromoRuleDetails>;
  userPromoRules?: Record<string, PromoRuleDetails>;
  usedByUsers?: readonly PromotionRedeemedUserData[];
  usedInOrders?: readonly GridValidRowModel[];
  usedInPurchaseOrders?: readonly GridValidRowModel[];
  /** Optional catalogs for resource chips inside embedded UsersGrid instances. */
  userGroupCatalog?: readonly GridValidRowModel[];
  orderCatalog?: readonly GridValidRowModel[];
  permissionCatalog?: readonly GridValidRowModel[];
}

const DEFAULT_AUDIT_LABELS: AuditTrailCardLabels = {
  title: "Record activity",
  createdBy: "Created by",
  modifiedBy: "Modified by",
  emptyValue: "—",
  locale: "en-US",
  timeZone: "UTC",
};

const formatCurrencyAmount = (amount?: number, currency = "USD"): string => {
  if (amount === undefined || amount === null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
};

const formatDateLabel = (value: string | Date | DateTimeValue | null | undefined, emptyLabel: string): string => {
  if (value == null || value === "") return emptyLabel;

  let date: Date | null;
  let timezone: string | undefined;
  if (value instanceof Date) {
    date = value;
  } else if (typeof value === "string") {
    date = new Date(value);
  } else {
    date = value.dateTime;
    timezone = value.timezone;
  }

  if (!date) return emptyLabel;
  if (Number.isNaN(date.getTime())) return String(value);

  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...(timezone ? { timeZone: timezone } : {}),
  };

  try {
    const formatted = new Intl.DateTimeFormat("en-US", options).format(date);
    return timezone ? `${formatted} · ${timezone}` : formatted;
  } catch {
    return date.toLocaleString("en-US", options);
  }
};

const masterCardStyle = {
  borderRadius: 16,
  border: "1px solid #d5e2dd",
  background: "#fff",
  padding: 24,
  display: "grid",
  gap: 16,
  width: "100%",
  minWidth: 0,
} as const;

const cardHeaderStyle = {
  display: "flex",
  alignItems: "center",
  gap: 14,
  paddingBottom: 14,
  borderBottom: "1px solid #e5ece9",
} as const;

const cardIconStyle = {
  display: "grid",
  placeItems: "center",
  width: 44,
  height: 44,
  borderRadius: 12,
  background: "#e7f5ef",
  color: "#0f766e",
  flexShrink: 0,
} as const;

const fieldsGridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
  gap: "18px 24px",
  margin: 0,
} as const;

const scheduleFieldCardStyle: CSSProperties = {
  padding: "12px 14px",
  border: "1px solid #d5e7dc",
  borderRadius: 12,
  background: "#f4faf6",
};

const fieldLabelStyle = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  fontSize: 12,
  fontWeight: 650,
  color: "#5f746b",
  marginBottom: 4,
} as const;

const fieldValueStyle = {
  margin: 0,
  fontSize: 14.5,
  fontWeight: 600,
  color: "#173e2c",
  lineHeight: 1.45,
} as const;

function ReadOnlyPromoRulesCell({
  rule,
  currency,
}: Readonly<{ rule?: PromoRuleDetails; currency: string }>): JSX.Element {
  if (!rule) {
    return <span style={{ color: "#64748b", fontSize: 13 }}>Default rules</span>;
  }
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 14, padding: "6px 0", alignItems: "center" }}>
      <div style={{ display: "grid", gap: 1 }}>
        <span style={{ fontSize: 10.5, fontWeight: 650, color: "#5f746b", textTransform: "uppercase" }}>Min purchase</span>
        <strong style={{ fontSize: 13, color: "#173e2c" }}>{formatCurrencyAmount(rule.minPurchase, currency)}</strong>
      </div>
      <div style={{ display: "grid", gap: 1 }}>
        <span style={{ fontSize: 10.5, fontWeight: 650, color: "#5f746b", textTransform: "uppercase" }}>Max cap</span>
        <strong style={{ fontSize: 13, color: "#173e2c" }}>{formatCurrencyAmount(rule.maxDiscountCap, currency)}</strong>
      </div>
      <div style={{ display: "grid", gap: 1 }}>
        <span style={{ fontSize: 10.5, fontWeight: 650, color: "#5f746b", textTransform: "uppercase" }}>Per customer</span>
        <strong style={{ fontSize: 13, color: "#173e2c" }}>{rule.perCustomerLimit} {rule.perCustomerLimit === 1 ? "use" : "uses"}</strong>
      </div>
    </div>
  );
}

function PromotionUsageCell({
  usedCount,
  perCustomerLimit,
  labels,
}: Readonly<{
  usedCount?: number;
  perCustomerLimit?: number;
  labels: Pick<ViewPromotionLabels, "empty" | "timesUsed" | "usesRemaining">;
}>): JSX.Element {
  const hasUsageCount = typeof usedCount === "number" && Number.isFinite(usedCount);
  const normalizedUsedCount = hasUsageCount ? Math.max(0, usedCount) : undefined;
  const hasLimit = typeof perCustomerLimit === "number" && Number.isFinite(perCustomerLimit) && perCustomerLimit > 0;
  const remainingUses = normalizedUsedCount !== undefined && hasLimit
    ? Math.max(0, perCustomerLimit - normalizedUsedCount)
    : undefined;
  const timesUsedLabel = labels.timesUsed ?? "times used";
  const usesRemainingLabel = labels.usesRemaining ?? "uses remaining";

  return (
    <div style={{ display: "grid", gap: 4, lineHeight: 1.25 }}>
      <span style={{ color: "#173e2c", fontSize: 12.5, fontWeight: 650 }}>
        {normalizedUsedCount === undefined ? labels.empty : `${normalizedUsedCount.toLocaleString()} ${timesUsedLabel}`}
      </span>
      <span style={{ color: "#5f746b", fontSize: 11.5 }}>
        {normalizedUsedCount === undefined
          ? `${usesRemainingLabel} ${labels.empty}`
          : hasLimit
            ? `${remainingUses?.toLocaleString()} ${usesRemainingLabel}`
            : `Unlimited ${usesRemainingLabel}`}
      </span>
    </div>
  );
}

/** Read-only promotion details view with aligned AddEdit fields, eligible & usage grids, notes, and audit trail. */
export function ViewPromotionDetails({
  data,
  labels: suppliedLabels,
  fieldStyles,
  eligibleUserGroups: suppliedEligibleGroups,
  eligibleUsers: suppliedEligibleUsers,
  userGroupPromoRules: suppliedGroupRules,
  userPromoRules: suppliedUserRules,
  usedByUsers: suppliedUsers,
  usedInOrders: suppliedOrders,
  usedInPurchaseOrders: suppliedPurchaseOrders,
  userGroupCatalog,
  orderCatalog,
  permissionCatalog,
  detailFields,
  className,
  style,
  testId = "view-promotion-details",
}: Readonly<ViewPromotionDetailsProps>): JSX.Element {
  const labels: ViewPromotionLabels = {
    ...DEFAULT_VIEW_PROMOTION_LABELS,
    ...suppliedLabels,
    audit: { ...DEFAULT_AUDIT_TRAIL_LABELS, ...suppliedLabels?.audit },
  };
  const auditLabels = { ...DEFAULT_AUDIT_LABELS, ...labels.audit };
  const rootClass = className ? `${styles.root} ${className}` : styles.root;
  const promoCode = data.promoCode || labels.title || "PROMOTION";
  const currency = data.currency ?? "USD";
  const discountValue = data.isPercent ? `${data.discountValue}%` : formatCurrencyAmount(data.discountValue, currency);
  const status = data.isDeleted ? "Deactivated" : (data.status ?? (data.isActive ? "Active" : "Draft"));

  const eligibleUserGroups = suppliedEligibleGroups ?? data.eligibleUserGroups ?? [];
  const eligibleUsers = suppliedEligibleUsers ?? data.eligibleUsers ?? [];
  const userGroupPromoRules = suppliedGroupRules ?? data.userGroupPromoRules ?? {};
  const userPromoRules = suppliedUserRules ?? data.userPromoRules ?? {};
  const usedByUsers = suppliedUsers ?? data.usedByUsers ?? [];
  const usedInOrders = suppliedOrders ?? data.usedInOrders ?? [];
  const usedInPurchaseOrders = suppliedPurchaseOrders ?? data.usedInPurchaseOrders ?? [];

  const groupPromoRulesCell = useMemo(
    () => ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
      const key = String(row.userGroupId ?? row.id ?? "");
      return <ReadOnlyPromoRulesCell rule={userGroupPromoRules[key]} currency={currency} />;
    },
    [currency, userGroupPromoRules],
  );

  const userPromoRulesCell = useMemo(
    () => ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
      const key = String(row.userId ?? row.id ?? "");
      return <ReadOnlyPromoRulesCell rule={userPromoRules[key]} currency={currency} />;
    },
    [currency, userPromoRules],
  );

  const redeemedUserPromoUsageCell = useMemo(
    () => ({ row }: SuperDataGridCellProps<GridValidRowModel>) => {
      const key = String(row.userId ?? row.id ?? "");
      return (
        <PromotionUsageCell
          usedCount={typeof row.promoUseCount === "number" ? row.promoUseCount : undefined}
          perCustomerLimit={userPromoRules[key]?.perCustomerLimit ?? data.scope?.perCustomerLimit}
          labels={labels}
        />
      );
    },
    [data.scope?.perCustomerLimit, labels, userPromoRules],
  );

  const statusTone = status.toLowerCase() === "active" ? "green" : status.toLowerCase() === "deactivated" ? "rose" : "amber";

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, display: "grid", gap: 20, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />

      {/* Offer terms & discount structure (borderless field values matching AddEditPromotion) */}
      <section style={masterCardStyle} data-testid={`${testId}-offer-terms`}>
        <header style={cardHeaderStyle}>
          <span style={cardIconStyle} aria-hidden="true">
            <PercentOutlinedIcon />
          </span>
          <div style={{ minWidth: 0 }}>
            <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
              {labels.termsTitle}
            </OpsText>
            {labels.termsSubtitle && (
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                {labels.termsSubtitle}
              </OpsText>
            )}
          </div>
        </header>
        <dl style={fieldsGridStyle}>
          <div>
            <dt style={fieldLabelStyle}><LocalOfferOutlinedIcon sx={{ fontSize: 15, color: "#0f766e" }} /> {labels.promotionName}</dt>
            <dd style={fieldValueStyle}>{data.name || labels.empty}</dd>
          </div>
          <div>
            <dt style={fieldLabelStyle}><ConfirmationNumberOutlinedIcon sx={{ fontSize: 15, color: "#0f766e" }} /> {labels.promotionCode}</dt>
            <dd style={fieldValueStyle}>{promoCode}</dd>
          </div>
          <div style={{ gridColumn: "1 / -1" }}>
            <dt style={fieldLabelStyle}>{labels.description}</dt>
            <dd style={{ ...fieldValueStyle, fontWeight: 450, color: "#334e44" }}>{data.description || labels.empty}</dd>
          </div>
          <div>
            <dt style={fieldLabelStyle}><PercentOutlinedIcon sx={{ fontSize: 15, color: "#0f766e" }} /> {labels.discountType}</dt>
            <dd style={fieldValueStyle}>{data.isPercent ? "Percentage" : "Fixed amount"}</dd>
          </div>
          <div>
            <dt style={fieldLabelStyle}><PercentOutlinedIcon sx={{ fontSize: 15, color: "#0f766e" }} /> {labels.discountValue}</dt>
            <dd style={fieldValueStyle}>{discountValue}</dd>
          </div>
          <div>
            <dt style={fieldLabelStyle}><PaymentsOutlinedIcon sx={{ fontSize: 15, color: "#0f766e" }} /> {labels.currency}</dt>
            <dd style={fieldValueStyle}>{currency}</dd>
          </div>
        </dl>
      </section>

      {/* Campaign lifecycle (borderless field values matching AddEditPromotion) */}
      <section style={masterCardStyle} data-testid={`${testId}-schedule`}>
        <header style={cardHeaderStyle}>
          <span style={cardIconStyle} aria-hidden="true">
            <CalendarTodayOutlinedIcon />
          </span>
          <div style={{ minWidth: 0 }}>
            <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
              {labels.scheduleTitle}
            </OpsText>
            {labels.scheduleSubtitle && (
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                {labels.scheduleSubtitle}
              </OpsText>
            )}
          </div>
        </header>
        <dl style={fieldsGridStyle}>
          <div style={{ ...scheduleFieldCardStyle, ...fieldStyles?.startDate?.card }}>
            <dt style={{ ...fieldLabelStyle, ...fieldStyles?.startDate?.label }}><EventAvailableOutlinedIcon sx={{ fontSize: 15, color: fieldStyles?.startDate?.label?.color ?? "#0f766e" }} /> {labels.startDate}</dt>
            <dd style={{ ...fieldValueStyle, ...fieldStyles?.startDate?.value }}>{formatDateLabel(data.startDate, labels.empty)}</dd>
          </div>
          <div style={{ ...scheduleFieldCardStyle, ...fieldStyles?.expiryDate?.card }}>
            <dt style={{ ...fieldLabelStyle, ...fieldStyles?.expiryDate?.label }}><EventBusyOutlinedIcon sx={{ fontSize: 15, color: fieldStyles?.expiryDate?.label?.color ?? "#0f766e" }} /> {labels.expiryDate}</dt>
            <dd style={{ ...fieldValueStyle, ...fieldStyles?.expiryDate?.value }}>{formatDateLabel(data.expiryDate, labels.evergreen ?? "No expiration date (Evergreen)")}</dd>
          </div>
          <div style={{ ...scheduleFieldCardStyle, ...fieldStyles?.status?.card }}>
            <dt style={{ ...fieldLabelStyle, ...fieldStyles?.status?.label }}><TimelineOutlinedIcon sx={{ fontSize: 15, color: fieldStyles?.status?.label?.color ?? "#0f766e" }} /> {labels.status}</dt>
            <dd style={{ ...fieldValueStyle, ...fieldStyles?.status?.value }}>
              <GridChip label={status} tone={statusTone} variant="soft" size="small" style={fieldStyles?.status?.value} />
            </dd>
          </div>
          <div style={{ ...scheduleFieldCardStyle, ...fieldStyles?.activation?.card }}>
            <dt style={{ ...fieldLabelStyle, ...fieldStyles?.activation?.label }}><CheckCircleOutlineOutlinedIcon sx={{ fontSize: 15, color: fieldStyles?.activation?.label?.color ?? "#0f766e" }} /> {labels.activation}</dt>
            <dd style={{ ...fieldValueStyle, ...fieldStyles?.activation?.value }}>{data.isActive && !data.isDeleted ? labels.active : labels.inactive}</dd>
          </div>
        </dl>
      </section>

      {/* Eligible User Groups card with read-only Promo Rules column */}
      {eligibleUserGroups.length > 0 && (
        <section style={masterCardStyle} data-testid={`${testId}-eligible-user-groups`}>
          <header style={cardHeaderStyle}>
            <span style={cardIconStyle} aria-hidden="true">
              <GroupsOutlinedIcon />
            </span>
            <div style={{ minWidth: 0 }}>
              <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
                Eligible user groups
              </OpsText>
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                User groups targeted for {promoCode} along with their minimum purchase, max discount cap, and per-customer limits.
              </OpsText>
            </div>
          </header>
          <div style={{ width: "100%", minWidth: 0 }}>
            <UserGroupGrid
              rows={[...eligibleUserGroups]}
              columnsConfig={{
                visibleColumns: ["groupDetails", "members", "createdBy"],
                additionalColumns: [
                  { field: "promoRules", headerName: "Promo Rules (Min / Cap / Limit)", flex: 1.5, minWidth: 320, sortable: false, filterable: false },
                ],
              }}
              cellComponents={{ promoRules: groupPromoRulesCell }}
              gridKey={`${testId}-eligible-groups-grid`}
              dataTestId={`${testId}-eligible-groups-grid`}
              checkboxSelection={false}
              toolbarFeatures={PROMOTION_GRID_TOOLBAR_FEATURES}
              disableViews={false}
              defaultViewsOpen={false}
              hideIncludeDeleted
              showActionsColumn={false}
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={0}
              height={getPromotionGridHeight(eligibleUserGroups.length, 112)}
            />
          </div>
        </section>
      )}

      {/* Eligible Users card with read-only Promo Rules column */}
      {eligibleUsers.length > 0 && (
        <section style={masterCardStyle} data-testid={`${testId}-eligible-users`}>
          <header style={cardHeaderStyle}>
            <span style={cardIconStyle} aria-hidden="true">
              <PeopleAltOutlinedIcon />
            </span>
            <div style={{ minWidth: 0 }}>
              <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
                Eligible users
              </OpsText>
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                Individual user accounts targeted for {promoCode} along with their minimum purchase, max discount cap, and per-customer limits.
              </OpsText>
            </div>
          </header>
          <div style={{ width: "100%", minWidth: 0 }}>
            <UsersGrid
              rows={[...eligibleUsers]}
              userGroupCatalog={userGroupCatalog}
              orderCatalog={orderCatalog}
              permissionCatalog={permissionCatalog}
              columnsConfig={{
                visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"],
                additionalColumns: [
                  { field: "promoRules", headerName: "Promo Rules (Min / Cap / Limit)", flex: 1.5, minWidth: 320, sortable: false, filterable: false },
                ],
              }}
              cellComponents={{ promoRules: userPromoRulesCell }}
              gridKey={`${testId}-eligible-users-grid`}
              dataTestId={`${testId}-eligible-users-grid`}
              checkboxSelection={false}
              toolbarFeatures={PROMOTION_GRID_TOOLBAR_FEATURES}
              disableViews={false}
              defaultViewsOpen={false}
              hideIncludeDeleted
              showActionsColumn={false}
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={0}
              height={getPromotionGridHeight(eligibleUsers.length, 128)}
            />
          </div>
        </section>
      )}

      {/* Usage grids (no counts in card titles, 10 rows per page, taller height) */}
      {usedByUsers.length > 0 && (
        <section style={masterCardStyle} data-testid={`${testId}-used-by-users`}>
          <header style={cardHeaderStyle}>
            <span style={cardIconStyle} aria-hidden="true">
              <PeopleAltOutlinedIcon />
            </span>
            <div style={{ minWidth: 0 }}>
              <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
                Users who redeemed this promo
              </OpsText>
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                Customer and team accounts that have applied {promoCode}.
              </OpsText>
            </div>
          </header>
          <div style={{ width: "100%", minWidth: 0 }}>
            <UsersGrid
              rows={[...usedByUsers]}
              userGroupCatalog={userGroupCatalog}
              orderCatalog={orderCatalog}
              permissionCatalog={permissionCatalog}
              columnsConfig={{
                visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"],
                additionalColumns: [
                  { field: "promotionUsage", headerName: labels.promoUsage, flex: 0.9, minWidth: 220, sortable: false, filterable: false },
                ],
              }}
              cellComponents={{ promotionUsage: redeemedUserPromoUsageCell }}
              gridKey={`${testId}-users-grid`}
              dataTestId={`${testId}-users-grid`}
              checkboxSelection={false}
              toolbarFeatures={PROMOTION_GRID_TOOLBAR_FEATURES}
              disableViews={false}
              defaultViewsOpen={false}
              hideIncludeDeleted
              showActionsColumn={false}
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={0}
              height={getPromotionGridHeight(usedByUsers.length, 128)}
            />
          </div>
        </section>
      )}

      {usedInOrders.length > 0 && (
        <section style={masterCardStyle} data-testid={`${testId}-used-in-orders`}>
          <header style={cardHeaderStyle}>
            <span style={cardIconStyle} aria-hidden="true">
              <ShoppingBagOutlinedIcon />
            </span>
            <div style={{ minWidth: 0 }}>
              <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
                Orders using this promo
              </OpsText>
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                Storefront orders where {promoCode} was applied at checkout.
              </OpsText>
            </div>
          </header>
          <div style={{ width: "100%", minWidth: 0 }}>
            <OrderGrid
              rows={[...usedInOrders]}
              gridKey={`${testId}-orders-grid`}
              dataTestId={`${testId}-orders-grid`}
              checkboxSelection={false}
              toolbarFeatures={PROMOTION_GRID_TOOLBAR_FEATURES}
              disableViews={false}
              defaultViewsOpen={false}
              hideIncludeDeleted
              showActionsColumn={false}
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={0}
              height={getPromotionGridHeight(usedInOrders.length, 104)}
            />
          </div>
        </section>
      )}

      {usedInPurchaseOrders.length > 0 && (
        <section style={masterCardStyle} data-testid={`${testId}-used-in-purchase-orders`}>
          <header style={cardHeaderStyle}>
            <span style={cardIconStyle} aria-hidden="true">
              <ReceiptLongOutlinedIcon />
            </span>
            <div style={{ minWidth: 0 }}>
              <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
                Purchase orders using this promo
              </OpsText>
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                Enterprise purchase orders settled with {promoCode}.
              </OpsText>
            </div>
          </header>
          <div style={{ width: "100%", minWidth: 0 }}>
            <PurchaseOrderGrid
              rows={[...usedInPurchaseOrders]}
              gridKey={`${testId}-purchase-orders-grid`}
              dataTestId={`${testId}-purchase-orders-grid`}
              checkboxSelection={false}
              toolbarFeatures={PROMOTION_GRID_TOOLBAR_FEATURES}
              disableViews={false}
              defaultViewsOpen={false}
              hideIncludeDeleted
              showActionsColumn={false}
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20, 50]}
              gridPreferenceDefaultPageSize={10}
              minHeight={0}
              height={getPromotionGridHeight(usedInPurchaseOrders.length, 104)}
            />
          </div>
        </section>
      )}

      {/* Internal notes card matching ViewLeadDetails */}
      <section style={masterCardStyle} data-testid={`${testId}-notes`}>
        <header style={cardHeaderStyle}>
          <span style={cardIconStyle} aria-hidden="true">
            <NotesOutlinedIcon />
          </span>
          <div style={{ minWidth: 0 }}>
            <OpsText kind="heading" component="h3" sx={{ margin: 0, fontSize: "1.05rem", fontWeight: 700, color: "#173e2c" }}>
              {labels.notesTitle}
            </OpsText>
            {labels.notesSubtitle && (
              <OpsText kind="body" component="p" sx={{ margin: "2px 0 0", fontSize: 13, color: "#5f746b" }}>
                {labels.notesSubtitle}
              </OpsText>
            )}
          </div>
        </header>
        <div
          style={{
            padding: 16,
            borderRadius: 10,
            backgroundColor: "#f9fbf9",
            border: "1px solid #e2ebe4",
            color: "#334e3f",
            fontSize: 14,
            lineHeight: 1.6,
            whiteSpace: "pre-wrap",
          }}
        >
          {data.notes?.trim() ? data.notes : <span style={{ color: "#7a9188" }}>{labels.empty}</span>}
        </div>
      </section>

      {/* Record activity / Audit trail card matching ViewLeadDetails */}
      <AuditTrailCard
        labels={auditLabels}
        createdBy={data.createdBy}
        createdAt={data.createdAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
        testId={`${testId}-audit`}
      />
    </article>
  );
}

export default ViewPromotionDetails;
