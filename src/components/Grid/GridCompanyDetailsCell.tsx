import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import QueryStatsOutlinedIcon from "@mui/icons-material/QueryStatsOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import { GridChip } from "./GridChip";
import { OpsText } from "../Primitives/typography";
import { formatOpsCompactCurrency, formatOpsNumber } from "../../utils/formatters";
import styles from "../../styles/grid.module.scss";

export interface GridCompanyDetailsData {
  company?: string | null;
  companyName?: string | null;
  name?: string | null;
  title?: string | null;
  jobTitle?: string | null;
  role?: string | null;
  companySize?: number | string | null;
  employeeCount?: number | string | null;
  employees?: number | string | null;
  annualRevenue?: number | string | null;
  revenue?: number | string | null;
  logoUrl?: string | null;
  website?: string | null;
  [key: string]: unknown;
}

export interface GridCompanyDetailsCellProps {
  data?: GridCompanyDetailsData | string | null;
  value?: unknown;
  labels?: GridCompanyDetailsCellLabels;
  employeeLabel?: string;
  revenueLabel?: string;
  emptyText?: string;
  currency?: string;
  locale?: string;
  companyColor?: string;
  metricsColor?: string;
  showLogo?: boolean;
  className?: string;
  testId?: string;
}

export interface GridCompanyDetailsCellLabels {
  employeeLabel?: string;
  revenueLabel?: string;
}

const asRecord = (value: unknown): GridCompanyDetailsData | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as GridCompanyDetailsData
    : undefined;

const text = (record: GridCompanyDetailsData | undefined, fields: readonly string[]): string => {
  for (const field of fields) {
    const value = record?.[field];
    if (typeof value === "string" || typeof value === "number") {
      const result = String(value).trim();
      if (result) return result;
    }
  }
  return "";
};

const formatRevenue = (value: string, currency: string | undefined, locale: string | undefined): string => {
  if (!value) return "";
  const numeric = Number(value.replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(numeric)) return value;
  return currency
    ? formatOpsCompactCurrency(numeric, { currency, locale })
    : formatOpsNumber(numeric, locale, { notation: "compact", maximumFractionDigits: 1 });
};

/** Company profile and size data for grid cells. It has no card wrapper. */
export function GridCompanyDetailsCell({
  data,
  value,
  labels,
  employeeLabel,
  revenueLabel,
  emptyText,
  currency,
  locale,
  companyColor = "#0e7490",
  metricsColor = "#475569",
  showLogo = true,
  className,
  testId = "grid-company-details-cell",
}: Readonly<GridCompanyDetailsCellProps>): JSX.Element {
  const resolvedEmployeeLabel = employeeLabel ?? labels?.employeeLabel;
  const resolvedRevenueLabel = revenueLabel ?? labels?.revenueLabel;
  const input = data ?? value;
  const record = asRecord(input);
  const company = record ? text(record, ["company", "companyName", "name"]) : typeof input === "string" ? input.trim() : "";
  const role = text(record, ["title", "jobTitle", "role"]);
  const employeeCount = text(record, ["companySize", "employeeCount", "employees"]);
  const revenue = formatRevenue(text(record, ["annualRevenue", "revenue"]), currency, locale);
  const logoUrl = text(record, ["logoUrl", "logo", "imageUrl"]);

  if (!company && !role && !employeeCount && !revenue) return emptyText
    ? <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{emptyText}</OpsText>
    : <span className={className} data-test-id={testId} />;

  return (
    <div className={`${styles.gridCompanyDetailsCell} ${className ?? ""}`.trim()} data-test-id={testId}>
      {(company || role) && (
        <div className={styles.gridCompanyIdentity}>
          {showLogo && (logoUrl
            ? <img className={styles.gridCompanyLogo} src={logoUrl} alt="" />
            : <span className={styles.gridCompanyIcon}><BusinessOutlinedIcon aria-hidden="true" /></span>)}
          <span className={styles.gridCompanyIdentityText}>
            {company && <OpsText kind="subheader" component="span" className={styles.gridCompanyName} title={company} sx={{ color: companyColor }}>{company}</OpsText>}
            {role && <span className={styles.gridCompanyRole}><WorkOutlineOutlinedIcon aria-hidden="true" /><OpsText kind="secondary" component="span">{role}</OpsText></span>}
          </span>
        </div>
      )}
      {(employeeCount || revenue) && (
        <div className={styles.gridCompanyMetrics}>
          {employeeCount && <GridChip label={[employeeCount, resolvedEmployeeLabel].filter(Boolean).join(" ")} color={metricsColor} leadingIcon={<GroupsOutlinedIcon />} />}
          {revenue && <GridChip label={[resolvedRevenueLabel, revenue].filter(Boolean).join(": ")} color={metricsColor} leadingIcon={<QueryStatsOutlinedIcon />} />}
        </div>
      )}
    </div>
  );
}

export default GridCompanyDetailsCell;
