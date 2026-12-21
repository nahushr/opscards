import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PriceChangeOutlinedIcon from "@mui/icons-material/PriceChangeOutlined";
import RedeemOutlinedIcon from "@mui/icons-material/RedeemOutlined";
import EventAvailableOutlinedIcon from "@mui/icons-material/EventAvailableOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import TimelineOutlinedIcon from "@mui/icons-material/TimelineOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import type { DateTimeValue } from "@simplishelf/polyform";
import type { GridValidRowModel } from "@mui/x-data-grid";
import type { OpsViewFieldsProps } from "../../models";
import { resolveOpsIcon, type OpsIconValue } from "../../utils/iconResolver";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { OpsViewSchemaRenderer, OpsViewFieldType, type OpsViewCardConfig } from "../Content/OpsViewSchemaRenderer";
import type { AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";
import { UsersGrid } from "../User/UsersGrid";
import { OrderGrid } from "../OrderAndShipments/OrderGrid";
import { PurchaseOrderGrid } from "../OrderAndShipments/PurchaseOrderGrid";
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

export interface ViewPromotionData {
  promoId?: number | string;
  name?: string;
  promoCode: string;
  description?: string;
  discountValue: number;
  isPercent?: boolean;
  currency?: string;
  usageLimit?: number;
  redemptionCount?: number;
  refundGeneratedVoucher?: boolean;
  startDate: string | Date | DateTimeValue;
  expiryDate?: string | Date | DateTimeValue | null;
  status?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  scope?: PromotionAudienceScope;
  usedByUsers?: readonly GridValidRowModel[];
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
  termsTitle?: string;
  termsSubtitle?: string;
  scheduleTitle?: string;
  scheduleSubtitle?: string;
  /** @deprecated Audience scope is no longer rendered in this two-card view. */
  scopeTitle?: string;
  /** @deprecated Audience scope is no longer rendered in this two-card view. */
  scopeSubtitle?: string;
  notesTitle?: string;
  /** @deprecated Internal notes are rendered as a value in the offer card. */
  notesSubtitle?: string;
  audit?: AuditTrailCardLabels;
  empty: string;
}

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
  usageLimit?: OpsIconValue;
  redemptionCount?: OpsIconValue;
  perCustomerLimit?: OpsIconValue;
  status?: OpsIconValue;
  audit?: OpsIconValue;
}

export const DEFAULT_VIEW_PROMOTION_LABELS: ViewPromotionLabels = {
  termsTitle: "Offer terms & discount structure",
  termsSubtitle: "Percentage or monetary reductions and redemption caps.",
  scheduleTitle: "Campaign lifecycle & redemption schedule",
  scheduleSubtitle: "Activation window, expiration dates, and redemption velocity.",
  notesTitle: "Internal notes",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  empty: "—",
};

export interface ViewPromotionDetailsProps extends OpsViewFieldsProps {
  data: ViewPromotionData;
  labels?: Partial<ViewPromotionLabels>;
  icons?: ViewPromotionDetailsIcons;
  /** Optional overrides for users who redeemed this promo. */
  usedByUsers?: readonly GridValidRowModel[];
  /** Optional overrides for storefront orders where this promo was applied. */
  usedInOrders?: readonly GridValidRowModel[];
  /** Optional overrides for purchase orders where this promo was applied. */
  usedInPurchaseOrders?: readonly GridValidRowModel[];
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

/** Read-only promotion details displayed in two OpsCards schema-driven cards. */
export function ViewPromotionDetails({
  data,
  labels: suppliedLabels,
  icons,
  usedByUsers: suppliedUsers,
  usedInOrders: suppliedOrders,
  usedInPurchaseOrders: suppliedPurchaseOrders,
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
  const usageLimit = data.usageLimit ?? 0;
  const redemptionCount = data.redemptionCount ?? 0;
  const percentUsed = usageLimit > 0 ? Math.min(100, Math.round((redemptionCount / usageLimit) * 100)) : null;
  const status = data.isDeleted ? "Deactivated" : (data.status ?? (data.isActive ? "Active" : "Active"));
  const scope = data.scope ?? {};
  const targetUserGroups = scope.targetUserGroups?.length ? scope.targetUserGroups : (scope.customerGroups ?? []);
  const targetUsers = scope.targetUsers ?? [];
  const channels = scope.channels ?? [];
  const applicableCategories = scope.applicableCategories ?? [];
  const excludedCategories = scope.excludedCategories ?? [];
  const usedByUsers = suppliedUsers ?? data.usedByUsers ?? [];
  const usedInOrders = suppliedOrders ?? data.usedInOrders ?? [];
  const usedInPurchaseOrders = suppliedPurchaseOrders ?? data.usedInPurchaseOrders ?? [];

  const renderChipGroup = (items: readonly string[], emptyLabel: string, tone: "green" | "neutral" | "amber" = "green") =>
    items.length > 0 ? (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {items.map((item) => (
          <GridChip key={item} label={item} tone={tone} size="small" />
        ))}
      </div>
    ) : (
      <span>{emptyLabel}</span>
    );

  const viewData: Record<string, unknown> = {
    promoCode,
    discountValue,
    currency,
    minimumPurchase: scope.minimumPurchaseAmount !== undefined
      ? formatCurrencyAmount(scope.minimumPurchaseAmount, currency)
      : "No minimum spend required",
    maximumDiscountCap: scope.maximumDiscountCap !== undefined
      ? formatCurrencyAmount(scope.maximumDiscountCap, currency)
      : "No maximum discount cap",
    voucherClassification: data.refundGeneratedVoucher
      ? "Generated from Order Return / Refund"
      : "Standard Marketing Campaign",
    notes: data.notes?.trim() || labels.empty,
    startDate: formatDateLabel(data.startDate, labels.empty),
    expiryDate: formatDateLabel(data.expiryDate, "No expiration date (Evergreen)"),
    usageLimit: usageLimit > 0 ? `${usageLimit.toLocaleString()} redemptions` : "Unlimited redemptions",
    redemptionCount: `${redemptionCount.toLocaleString()} ${usageLimit > 0 ? `/ ${usageLimit.toLocaleString()}` : "used"}${percentUsed !== null ? ` · ${percentUsed}% claimed` : ""}`,
    perCustomerLimit: scope.perCustomerLimit
      ? `${scope.perCustomerLimit} ${scope.perCustomerLimit === 1 ? "redemption" : "redemptions"} per customer account`
      : "1 redemption per customer account",
    status,
    targetUserGroups,
    targetUsers,
    channels,
    applicableCategories,
    excludedCategories,
    audit: data,
  };

  const cards: OpsViewCardConfig[] = [
    {
      id: "promotion-offer-terms",
      title: labels.termsTitle ?? "Offer terms & discount structure",
      subtitle: labels.termsSubtitle,
      icon: icons?.offerTerms ?? <PercentOutlinedIcon aria-hidden="true" />,
      sections: [{
        id: "promotion-offer-fields",
        fields: [
          { name: "promoCode", label: "Promo Code", type: OpsViewFieldType.Text, icon: icons?.promoCode ?? <ConfirmationNumberOutlinedIcon aria-hidden="true" /> },
          { name: "discountValue", label: "Discount Value", type: OpsViewFieldType.Text, icon: icons?.discountValue ?? <PercentOutlinedIcon aria-hidden="true" /> },
          { name: "currency", label: "Base Currency", type: OpsViewFieldType.Text, icon: icons?.currency ?? <PaymentsOutlinedIcon aria-hidden="true" /> },
          { name: "minimumPurchase", label: "Minimum Purchase Requirement", type: OpsViewFieldType.Text, icon: icons?.minimumPurchaseAmount ?? <PaymentsOutlinedIcon aria-hidden="true" /> },
          { name: "maximumDiscountCap", label: "Maximum Discount Cap", type: OpsViewFieldType.Text, icon: icons?.maximumDiscountCap ?? <PriceChangeOutlinedIcon aria-hidden="true" /> },
          { name: "voucherClassification", label: "Voucher Classification", type: OpsViewFieldType.Text, icon: icons?.voucherClassification ?? <RedeemOutlinedIcon aria-hidden="true" /> },
          { name: "notes", label: labels.notesTitle ?? "Internal notes", type: OpsViewFieldType.Text, icon: icons?.notes ?? <NotesOutlinedIcon aria-hidden="true" /> },
        ],
      }],
    },
    {
      id: "promotion-campaign-schedule",
      title: labels.scheduleTitle ?? "Campaign lifecycle & redemption schedule",
      subtitle: labels.scheduleSubtitle,
      icon: icons?.campaignSchedule ?? <CalendarTodayOutlinedIcon aria-hidden="true" />,
      sections: [
        {
          id: "promotion-schedule-fields",
          fields: [
            { name: "startDate", label: "Activation Start Date", type: OpsViewFieldType.Text, icon: icons?.startDate ?? <EventAvailableOutlinedIcon aria-hidden="true" /> },
            { name: "expiryDate", label: "Campaign Expiration Date", type: OpsViewFieldType.Text, icon: icons?.expiryDate ?? <EventBusyOutlinedIcon aria-hidden="true" /> },
            { name: "usageLimit", label: "Maximum Total Redemptions", type: OpsViewFieldType.Text, icon: icons?.usageLimit ?? <GroupsOutlinedIcon aria-hidden="true" /> },
            { name: "redemptionCount", label: "Current Redemptions Claimed", type: OpsViewFieldType.Text, icon: icons?.redemptionCount ?? <ConfirmationNumberOutlinedIcon aria-hidden="true" /> },
            { name: "perCustomerLimit", label: "Per-Account Redemptions", type: OpsViewFieldType.Text, icon: icons?.perCustomerLimit ?? <PeopleAltOutlinedIcon aria-hidden="true" /> },
            { name: "status", label: "Operational Lifecycle State", type: OpsViewFieldType.Text, icon: icons?.status ?? <TimelineOutlinedIcon aria-hidden="true" /> },
          ],
        },
        {
          id: "promotion-record-activity",
          title: auditLabels.title ?? "Record activity",
          icon: resolveOpsIcon(icons?.audit, <HistoryOutlinedIcon aria-hidden="true" />),
          fields: [{ name: "audit", type: OpsViewFieldType.AuditTrail }],
        },
      ],
    },
    {
      id: "promotion-audience-targeting",
      title: labels.scopeTitle ?? "Target audience & eligibility",
      subtitle: labels.scopeSubtitle ?? "Specific user groups, individual user accounts, channels, and category scope.",
      icon: <GroupsOutlinedIcon aria-hidden="true" />,
      sections: [{
        id: "promotion-audience-fields",
        fields: [
          {
            name: "targetUserGroups",
            label: "Target User Groups",
            type: OpsViewFieldType.Custom,
            icon: <GroupsOutlinedIcon aria-hidden="true" />,
            render: () => renderChipGroup(targetUserGroups, "All user groups (unrestricted)", "green"),
          },
          {
            name: "targetUsers",
            label: "Target Specific Users",
            type: OpsViewFieldType.Custom,
            icon: <PeopleAltOutlinedIcon aria-hidden="true" />,
            render: () => renderChipGroup(targetUsers, "All users (unrestricted)", "green"),
          },
          {
            name: "channels",
            label: "Sales Channels",
            type: OpsViewFieldType.Custom,
            icon: <StorefrontOutlinedIcon aria-hidden="true" />,
            render: () => renderChipGroup(channels, "All channels", "neutral"),
          },
          {
            name: "applicableCategories",
            label: "Applicable Categories",
            type: OpsViewFieldType.Custom,
            icon: <CategoryOutlinedIcon aria-hidden="true" />,
            render: () => renderChipGroup(applicableCategories, "All categories", "neutral"),
          },
          {
            name: "excludedCategories",
            label: "Excluded Categories",
            type: OpsViewFieldType.Custom,
            icon: <BlockOutlinedIcon aria-hidden="true" />,
            render: () => renderChipGroup(excludedCategories, "None excluded", "amber"),
          },
        ],
      }],
    },
  ];

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      <OpsViewSchemaRenderer
        cards={cards}
        data={viewData}
        auditLabels={auditLabels}
        emptyValue={labels.empty}
        testId={`${testId}-schema`}
      />
      {usedByUsers.length > 0 && (
        <section className={styles.sectionCard} style={{ marginTop: 20 }} data-testid={`${testId}-used-by-users`}>
          <header className={styles.sectionHeader}>
            <span className={styles.sectionIcon} aria-hidden="true">
              <PeopleAltOutlinedIcon />
            </span>
            <div className={styles.sectionHeaderText}>
              <OpsText kind="heading" component="h3" className={styles.sectionTitle}>
                Users who redeemed this promo ({usedByUsers.length})
              </OpsText>
              <OpsText kind="body" component="p" className={styles.sectionSubtitle}>
                Customer and team accounts that have applied {promoCode}.
              </OpsText>
            </div>
          </header>
          <UsersGrid
            rows={[...usedByUsers]}
            gridKey={`${testId}-users-grid`}
            dataTestId={`${testId}-users-grid`}
            checkboxSelection={false}
            hideViews
            defaultViewsOpen={false}
            hideIncludeDeleted
            showActionsColumn={false}
            pageSizeOptions={[5, 10, 20]}
            gridPreferenceDefaultPageSize={5}
            minHeight={420}
            embeddedFrame={false}
          />
        </section>
      )}
      {usedInOrders.length > 0 && (
        <section className={styles.sectionCard} style={{ marginTop: 20 }} data-testid={`${testId}-used-in-orders`}>
          <header className={styles.sectionHeader}>
            <span className={styles.sectionIcon} aria-hidden="true">
              <ShoppingBagOutlinedIcon />
            </span>
            <div className={styles.sectionHeaderText}>
              <OpsText kind="heading" component="h3" className={styles.sectionTitle}>
                Orders using this promo ({usedInOrders.length})
              </OpsText>
              <OpsText kind="body" component="p" className={styles.sectionSubtitle}>
                Storefront orders where {promoCode} was applied at checkout.
              </OpsText>
            </div>
          </header>
          <OrderGrid
            rows={[...usedInOrders]}
            gridKey={`${testId}-orders-grid`}
            dataTestId={`${testId}-orders-grid`}
            checkboxSelection={false}
            hideViews
            defaultViewsOpen={false}
            hideIncludeDeleted
            showActionsColumn={false}
            pageSizeOptions={[5, 10, 20]}
            gridPreferenceDefaultPageSize={5}
            minHeight={420}
            embeddedFrame={false}
          />
        </section>
      )}
      {usedInPurchaseOrders.length > 0 && (
        <section className={styles.sectionCard} style={{ marginTop: 20 }} data-testid={`${testId}-used-in-purchase-orders`}>
          <header className={styles.sectionHeader}>
            <span className={styles.sectionIcon} aria-hidden="true">
              <ReceiptLongOutlinedIcon />
            </span>
            <div className={styles.sectionHeaderText}>
              <OpsText kind="heading" component="h3" className={styles.sectionTitle}>
                Purchase orders using this promo ({usedInPurchaseOrders.length})
              </OpsText>
              <OpsText kind="body" component="p" className={styles.sectionSubtitle}>
                Enterprise purchase orders settled with {promoCode}.
              </OpsText>
            </div>
          </header>
          <PurchaseOrderGrid
            rows={[...usedInPurchaseOrders]}
            gridKey={`${testId}-purchase-orders-grid`}
            dataTestId={`${testId}-purchase-orders-grid`}
            checkboxSelection={false}
            hideViews
            defaultViewsOpen={false}
            hideIncludeDeleted
            showActionsColumn={false}
            pageSizeOptions={[5, 10, 20]}
            gridPreferenceDefaultPageSize={5}
            minHeight={420}
            embeddedFrame={false}
          />
        </section>
      )}
    </article>
  );
}

export default ViewPromotionDetails;
