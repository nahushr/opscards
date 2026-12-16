import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import PercentOutlinedIcon from "@mui/icons-material/PercentOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import ConfirmationNumberOutlinedIcon from "@mui/icons-material/ConfirmationNumberOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/viewProductDetails.module.scss";

export interface PromotionAudienceScope {
  channels?: readonly string[];
  customerGroups?: readonly string[];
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
  startDate: string | Date;
  expiryDate?: string | Date | null;
  status?: string;
  isActive?: boolean;
  isDeleted?: boolean;
  scope?: PromotionAudienceScope;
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
  scopeTitle?: string;
  scopeSubtitle?: string;
  notesTitle?: string;
  notesSubtitle?: string;
  audit?: AuditTrailCardLabels;
  empty: string;
}

export const DEFAULT_VIEW_PROMOTION_LABELS: ViewPromotionLabels = {
  termsTitle: "Offer terms & discount structure",
  termsSubtitle: "Percentage or monetary reductions and redemption caps.",
  scheduleTitle: "Campaign lifecycle & redemption schedule",
  scheduleSubtitle: "Activation window, expiration dates, and redemption velocity.",
  scopeTitle: "Eligibility & audience scope",
  scopeSubtitle: "Authorized sales channels, customer tiers, and category rules.",
  notesTitle: "Administrative guidelines & campaign notes",
  notesSubtitle: "Budget approvals, cost centers, and campaign guidelines.",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  empty: "—",
};

export interface ViewPromotionDetailsProps extends OpsViewFieldsProps {
  data: ViewPromotionData;
  labels?: Partial<ViewPromotionLabels>;
}

const formatCurrencyAmount = (amount?: number, currency = "USD"): string => {
  if (amount === undefined || amount === null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount);
};

const formatDateLabel = (date?: string | Date | null): string => {
  if (!date) return "No expiration date (Evergreen)";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return String(date);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const statusTone = (status?: string, isDeleted?: boolean): GridChipTone => {
  if (isDeleted) return "rose";
  const norm = (status || "").toUpperCase();
  if (norm.includes("ACTIVE") || norm.includes("RUNNING")) return "green";
  if (norm.includes("SCHEDULED") || norm.includes("PENDING")) return "blue";
  if (norm.includes("EXPIRED") || norm.includes("ENDED")) return "amber";
  if (norm.includes("DEACTIVATED") || norm.includes("DISABLED")) return "rose";
  return "neutral";
};

const DEFAULT_AUDIT_LABELS: AuditTrailCardLabels = {
  title: "Audit Trail & Campaign Governance",
  createdBy: "Created by",
  modifiedBy: "Modified by",
  emptyValue: "—",
  locale: "en-US",
  timeZone: "UTC",
};

/**
 * Enterprise View Promotion Details component matching SimpliShelf-Admin standards.
 * Structured with master cards for Offer Terms & Discount Structure, Campaign Lifecycle
 * & Redemption Schedule, Eligibility & Audience Scope, Internal Notes, and Audit Trail.
 */
export function ViewPromotionDetails({
  data,
  labels: suppliedLabels,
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
  const rootClass = className ? `${styles.root} ${className}` : styles.root;

  const promoCode = data.promoCode || (labels.title ?? "PROMOTION");
  const name = data.name || (data.isPercent ? `${data.discountValue}% Off Campaign` : `${formatCurrencyAmount(data.discountValue, data.currency)} Voucher`);
  const subtitle = labels.subtitle ?? (data.name ? `${promoCode} · Promotion ID #${data.promoId ?? "—"}` : `Promotion ID #${data.promoId ?? "—"}`);
  const description = data.description ?? labels.description ?? "Offer terms, discount structure, and campaign redemption parameters.";

  const discountFormatted = data.isPercent
    ? `${data.discountValue}%`
    : formatCurrencyAmount(data.discountValue, data.currency);

  const discountTypeLabel = data.isPercent ? "Percentage Discount" : "Fixed Monetary Value";
  const effectiveStatus = data.isDeleted ? "Deactivated" : (data.status ?? (data.isActive ? "Active" : "Active"));

  const usageLimit = data.usageLimit ?? 0;
  const redemptionCount = data.redemptionCount ?? 0;
  const percentUsed = usageLimit > 0 ? Math.min(100, Math.round((redemptionCount / usageLimit) * 100)) : null;

  const scope = data.scope ?? {};
  const channels = scope.channels && scope.channels.length > 0 ? scope.channels : ["Online Storefront", "Mobile Application", "B2B Wholesale Portal"];
  const customerGroups = scope.customerGroups && scope.customerGroups.length > 0 ? scope.customerGroups : ["All Verified Customers", "Store Managers"];
  const categories = scope.applicableCategories && scope.applicableCategories.length > 0 ? scope.applicableCategories : ["All Product Catalog Items"];

  const auditLabels = { ...DEFAULT_AUDIT_LABELS, ...labels.audit };

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {/* Top Header Card */}
      <header className={styles.header}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", width: "100%" }}>
          <div>
            <OpsText kind="heading" component="h2" style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 700, margin: 0, color: "#087d70" }}>
              <LocalOfferOutlinedIcon style={{ fontSize: 28, color: "#087d70" }} />
              {name}
            </OpsText>
            <div style={{ marginTop: 4 }}>
              <OpsText kind="secondary" component="p" style={{ margin: 0, fontSize: 14 }}>
                {subtitle}
              </OpsText>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <GridChip label={effectiveStatus} tone={statusTone(effectiveStatus, data.isDeleted)} size="small" />
            <GridChip label={discountTypeLabel} tone="teal" size="small" />
            {data.refundGeneratedVoucher && (
              <GridChip label="Return Refund Voucher" tone="purple" size="small" />
            )}
            <GridChip label={`Code: ${promoCode}`} tone="neutral" size="small" />
          </div>
        </div>

        <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid #eef2f6" }}>
          <p style={{ margin: 0, color: "#475569", fontSize: 14, lineHeight: 1.6 }}>
            {description}
          </p>
        </div>
      </header>

      {/* Master Card 1: Offer Terms & Discount Structure */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PercentOutlinedIcon /> {labels.termsTitle ?? "Offer Terms & Discount Structure"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.termsSubtitle ?? "Discount calculations, currency values, and financial redemption parameters"}
          </OpsText>
        </header>

        <div className={styles.richGrid}>
          <div className={styles.richValue}>
            <span className={styles.richLabel}>Promo Code</span>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <code style={{ fontSize: 18, fontWeight: 700, color: "#087d70", letterSpacing: "0.5px" }}>
                {promoCode}
              </code>
              <ConfirmationNumberOutlinedIcon style={{ fontSize: 18, color: "#087d70" }} />
            </div>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Discount Value</span>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 4 }}>
              <span style={{ fontSize: 22, fontWeight: 800, color: "#0f766e" }}>
                {discountFormatted}
              </span>
              <span style={{ fontSize: 13, color: "#64748b" }}>
                ({discountTypeLabel})
              </span>
            </div>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Base Currency</span>
            <span className={styles.richValueText}>{data.currency ?? "USD"}</span>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Minimum Purchase Requirement</span>
            <span className={styles.richValueText}>
              {scope.minimumPurchaseAmount !== undefined
                ? formatCurrencyAmount(scope.minimumPurchaseAmount, data.currency)
                : "No minimum spend required"}
            </span>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Maximum Discount Cap</span>
            <span className={styles.richValueText}>
              {scope.maximumDiscountCap !== undefined
                ? formatCurrencyAmount(scope.maximumDiscountCap, data.currency)
                : "No maximum discount cap"}
            </span>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Voucher Classification</span>
            <div style={{ marginTop: 4 }}>
              {data.refundGeneratedVoucher ? (
                <GridChip label="Generated from Order Return / Refund" tone="purple" size="small" />
              ) : (
                <GridChip label="Standard Marketing Campaign" tone="teal" size="small" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Master Card 2: Campaign Lifecycle & Redemption Schedule */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <CalendarTodayOutlinedIcon /> {labels.scheduleTitle ?? "Campaign Lifecycle & Redemption Schedule"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.scheduleSubtitle ?? "Start and expiry dates, total redemption quota, and usage velocity"}
          </OpsText>
        </header>

        <div className={styles.richGrid}>
          <div className={styles.richValue}>
            <span className={styles.richLabel}>Activation Start Date</span>
            <span className={styles.richValueText}>{formatDateLabel(data.startDate)}</span>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Campaign Expiration Date</span>
            <span className={styles.richValueText}>{formatDateLabel(data.expiryDate)}</span>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Maximum Total Redemptions</span>
            <span className={styles.richValueText}>
              {usageLimit > 0 ? `${usageLimit.toLocaleString()} redemptions` : "Unlimited redemptions"}
            </span>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Current Redemptions Claimed</span>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: "#1e293b" }}>
                {redemptionCount.toLocaleString()} {usageLimit > 0 ? `/ ${usageLimit.toLocaleString()}` : "used"}
              </span>
              {percentUsed !== null && (
                <GridChip label={`${percentUsed}% claimed`} tone={percentUsed > 80 ? "amber" : "teal"} size="small" />
              )}
            </div>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Per-Account Redemptions</span>
            <span className={styles.richValueText}>
              {scope.perCustomerLimit ? `${scope.perCustomerLimit} redemption per customer account` : "1 redemption per customer account"}
            </span>
          </div>

          <div className={styles.richValue}>
            <span className={styles.richLabel}>Operational Lifecycle State</span>
            <div style={{ marginTop: 4 }}>
              <GridChip label={effectiveStatus} tone={statusTone(effectiveStatus, data.isDeleted)} size="small" />
            </div>
          </div>
        </div>
      </section>

      {/* Master Card 3: Eligibility & Audience Scope */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <StorefrontOutlinedIcon /> {labels.scopeTitle ?? "Eligibility & Audience Scope"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.scopeSubtitle ?? "Applicable sales channels, targeted customer segments, and product category boundaries"}
          </OpsText>
        </header>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
          <div style={{ padding: 16, backgroundColor: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
            <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 10 }}>
              Authorized Sales Channels
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {channels.map((channel, i) => (
                <GridChip key={i} label={channel} tone="blue" size="small" />
              ))}
            </div>
          </div>

          <div style={{ padding: 16, backgroundColor: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
            <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 10 }}>
              Eligible Customer Segments
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {customerGroups.map((group, i) => (
                <GridChip key={i} label={group} tone="purple" size="small" />
              ))}
            </div>
          </div>

          <div style={{ padding: 16, backgroundColor: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0" }}>
            <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#475569", marginBottom: 10 }}>
              Eligible Product Catalog Categories
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {categories.map((cat, i) => (
                <GridChip key={i} label={cat} tone="teal" size="small" />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Master Card 4: Administrative Notes & Campaign Governance */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <NotesOutlinedIcon /> {labels.notesTitle ?? "Administrative Guidelines & Campaign Notes"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.notesSubtitle ?? "Marketing budget approvals, accounting cost centers, and partner co-op agreements"}
          </OpsText>
        </header>

        <div className={styles.note}>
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
            {data.notes ? data.notes : <span className={styles.empty}>{labels.empty}</span>}
          </div>
        </div>
      </section>

      {/* Master Card 5: Audit Trail */}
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
