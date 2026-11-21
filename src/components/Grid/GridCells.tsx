import React from "react";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import { OpsText } from "../Primitives/typography";
import { formatOpsCurrency, formatOpsDateTime, formatOpsNumber, formatOpsPhoneDisplay } from "../../utils/formatters";
import type { GridChipTone } from "./GridChip";
import styles from "../../styles/grid.module.scss";

export type GridDataCellType = "currency" | "date" | "datetime" | "email" | "phone";

export interface GridDataCellOptions {
  currency?: string;
  currencyField?: string;
  locale?: string;
  timeZone?: string;
  amountInMinorUnits?: boolean;
  minorUnits?: number;
  formatOptions?: Intl.DateTimeFormatOptions;
  showIcon?: boolean;
  showFlag?: boolean;
  countryCode?: string;
  format?: "international" | "national" | "original";
  clickable?: boolean;
  wrap?: boolean;
  customFormatter?: (value: string) => string;
  iconClassName?: string;
  textClassName?: string;
  title?: string;
  ariaLabel?: string;
}

export interface GridDataCellProps {
  /** Selects currency, date, date-time, email, or phone formatting. */
  type: GridDataCellType;
  value: unknown;
  row?: unknown;
  options?: GridDataCellOptions;
  emptyText?: string;
  clickable?: boolean;
  wrap?: boolean;
  showIcon?: boolean;
  showFlag?: boolean;
  countryCode?: string;
  format?: "international" | "national" | "original";
  customFormatter?: (value: string) => string;
  iconClassName?: string;
  textClassName?: string;
  title?: string;
  ariaLabel?: string;
  className?: string;
  testId?: string;
}

export interface GridMetric {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  iconColor?: string;
  tone?: GridChipTone;
}

export interface GridMetricListProps {
  metrics: readonly GridMetric[];
  className?: string;
  testId?: string;
}

const toneColor: Record<GridChipTone, string> = {
  primary: "#0e7490", info: "#1d4ed8", success: "#047857", warning: "#92400e",
  error: "#be123c", purple: "#6d28d9", neutral: "#475569", teal: "#0f766e",
  cyan: "#0e7490", indigo: "#1d4ed8", orange: "#92400e", slate: "#475569",
  blue: "#1d4ed8", green: "#047857", amber: "#92400e", rose: "#be123c",
};

const recordOf = (value: unknown): Record<string, unknown> | undefined =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined;

const readText = (record: Record<string, unknown> | undefined, fields: readonly string[]): string => {
  for (const field of fields) {
    const value = record?.[field];
    if (typeof value === "string" || typeof value === "number") {
      const text = String(value).trim();
      if (text) return text;
    }
  }
  return "";
};

const amountFrom = (value: unknown): number | undefined => {
  if (value == null || (typeof value === "string" && !value.trim())) return undefined;
  const raw = recordOf(value);
  const candidate = raw?.amount ?? raw?.value ?? raw?.price ?? value;
  if (candidate == null || (typeof candidate === "string" && !candidate.trim())) return undefined;
  const number = typeof candidate === "string" ? Number(candidate.replace(/,/g, "")) : Number(candidate);
  return Number.isFinite(number) ? number : undefined;
};

const countryFlag = (countryCode?: string): string => {
  const normalized = countryCode?.trim().toUpperCase() ?? "";
  return /^[A-Z]{2}$/.test(normalized)
    ? [...normalized].map((letter) => String.fromCodePoint((letter.codePointAt(0) ?? 0) + 127397)).join("")
    : "";
};

/** A single locale-aware grid renderer. Choose the output with `type`. */
export function GridDataCell({
  type,
  value,
  row,
  options = {},
  emptyText,
  clickable,
  wrap,
  showIcon,
  showFlag,
  countryCode,
  format,
  customFormatter,
  iconClassName,
  textClassName,
  title,
  ariaLabel,
  className,
  testId,
}: Readonly<GridDataCellProps>): JSX.Element {
  const displayIcon = showIcon ?? options.showIcon !== false;
  const renderEmpty = () => emptyText
    ? <OpsText kind="secondary" component="span" className={className} data-test-id={testId}>{emptyText}</OpsText>
    : <span className={className} data-test-id={testId} />;

  if (type === "currency") {
    const amount = amountFrom(value);
    if (amount == null) return renderEmpty();
    const record = recordOf(value);
    const rowRecord = recordOf(row);
    const currencyValue = options.currency ?? record?.currency ?? record?.currencyCode ?? (options.currencyField ? rowRecord?.[options.currencyField] : undefined);
    const currency = typeof currencyValue === "string" ? currencyValue.trim() : "";
    const amountInMinorUnits = options.amountInMinorUnits ?? record?.amountInMinorUnits === true;
    const minorUnits = options.minorUnits ?? (typeof record?.minorUnits === "number" ? record.minorUnits : 2);
    const label = currency
      ? formatOpsCurrency(amount, { currency, locale: options.locale, amountInMinorUnits, minorUnits })
      : formatOpsNumber(amountInMinorUnits ? amount / 10 ** minorUnits : amount, options.locale);
    return (
      <span className={`${styles.gridFormattedValue} ${className ?? ""}`.trim()} data-test-id={testId ?? "grid-data-currency"}>
        {displayIcon && <PaymentsOutlinedIcon aria-hidden="true" className={styles.gridValueIcon} />}
        <OpsText kind="inherit" component="span">{label}</OpsText>
      </span>
    );
  }

  if (type === "date" || type === "datetime") {
    const record = recordOf(value);
    const rawDate = record?.date ?? record?.dateTime ?? record?.timestamp ?? record?.value ?? value;
    const date = rawDate instanceof Date ? rawDate : typeof rawDate === "string" || typeof rawDate === "number" ? new Date(rawDate) : null;
    if (!date || Number.isNaN(date.getTime())) return renderEmpty();
    const formatOptions = options.formatOptions ?? (type === "datetime"
      ? { dateStyle: "medium", timeStyle: "short" } as Intl.DateTimeFormatOptions
      : { dateStyle: "medium" } as Intl.DateTimeFormatOptions);
    const label = formatOpsDateTime(date, options.locale, options.timeZone, formatOptions);
    return (
      <span className={`${styles.gridFormattedValue} ${className ?? ""}`.trim()} data-test-id={testId ?? `grid-data-${type}`}>
        {displayIcon && <CalendarMonthOutlinedIcon aria-hidden="true" className={styles.gridValueIcon} />}
        <OpsText kind="inherit" component="span">{label}</OpsText>
      </span>
    );
  }

  const isEmail = type === "email";
  const record = recordOf(value);
  const primitive = typeof value === "string" ? value.trim() : "";
  const email = readText(record, ["email", "emailAddress", "value"]);
  const phone = readText(record, ["phone", "phoneNumber", "mobile", "value"]);
  const raw = isEmail ? email || primitive : phone || primitive;
  if (!raw) return renderEmpty();

  const displayLabel = readText(record, ["label", "displayName"]);
  const resolvedCountryCode = countryCode ?? options.countryCode ?? readText(record, ["countryCode"]);
  const phoneInfo = isEmail ? undefined : formatOpsPhoneDisplay(raw, resolvedCountryCode ?? "");
  const phoneFormat = format ?? options.format ?? "international";
  let displayed = isEmail ? raw : displayLabel || (phoneFormat === "original" ? raw : phoneInfo?.display ?? raw);
  if (!isEmail && phoneFormat === "national") {
    const parts = /^\+(\d{1,3})\s*(.*)$/.exec(phoneInfo?.display ?? "");
    if (parts) displayed = parts[2];
  }
  const phoneFormatter = customFormatter ?? options.customFormatter;
  if (!isEmail && phoneFormatter) displayed = phoneFormatter(raw);

  const flagCode = countryCode ?? options.countryCode ?? phoneInfo?.countryCode ?? readText(record, ["countryCode", "country"]);
  const flag = showFlag ?? options.showFlag ?? type === "phone";
  const shouldWrap = wrap ?? options.wrap ?? false;
  const canClick = clickable ?? options.clickable ?? true;
  const href = isEmail ? `mailto:${raw}` : `tel:${raw.replace(/[^+\d]/g, "")}`;
  const resolvedTitle = title ?? options.title;
  const resolvedAriaLabel = ariaLabel ?? options.ariaLabel;
  const content = (
    <>
      {displayIcon && (isEmail
        ? <EmailOutlinedIcon aria-hidden="true" className={`${styles.gridValueIcon} ${iconClassName ?? options.iconClassName ?? ""}`} />
        : <PhoneOutlinedIcon aria-hidden="true" className={`${styles.gridValueIcon} ${iconClassName ?? options.iconClassName ?? ""}`} />)}
      {flag && !isEmail && countryFlag(flagCode) && <OpsText kind="inherit" component="span" aria-hidden="true">{countryFlag(flagCode)}</OpsText>}
      <OpsText kind="inherit" component="span" className={`${shouldWrap ? styles.gridContactWrap : styles.gridContactNoWrap} ${textClassName ?? options.textClassName ?? ""}`.trim()}>{displayed}</OpsText>
    </>
  );
  const linkClass = `${styles.gridFormattedValue} ${canClick ? styles.gridContactLink : ""} ${className ?? ""}`.trim();
  const dataTestId = testId ?? `grid-data-${type}`;
  return canClick
    ? <a className={linkClass} href={href} onClick={(event) => event.stopPropagation()} title={resolvedTitle} aria-label={resolvedAriaLabel} data-test-id={dataTestId}>{content}</a>
    : <span className={linkClass} data-test-id={dataTestId}>{content}</span>;
}

/** Labeled operational metrics in a compact, responsive data list. */
export function GridMetricList({ metrics, className, testId = "grid-metric-list" }: Readonly<GridMetricListProps>): JSX.Element {
  return (
    <div className={`${styles.gridMetricList} ${className ?? ""}`.trim()} data-test-id={testId}>
      {metrics.map((metric, index) => (
        <div className={styles.gridMetric} key={`${metric.label}-${index}`}>
          {metric.icon && <span className={styles.gridMetricIcon} aria-hidden="true" style={metric.iconColor ? { color: metric.iconColor } : undefined}>{metric.icon}</span>}
          <span className={styles.gridMetricLabel}>{metric.label}</span>
          <OpsText kind="inherit" component="strong" className={styles.gridMetricValue} style={metric.tone ? { color: toneColor[metric.tone] } : undefined}>{metric.value}</OpsText>
        </div>
      ))}
    </div>
  );
}
