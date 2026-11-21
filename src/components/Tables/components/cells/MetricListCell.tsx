import React from "react";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import StraightenOutlinedIcon from "@mui/icons-material/StraightenOutlined";
import ScaleOutlinedIcon from "@mui/icons-material/ScaleOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import EventBusyOutlinedIcon from "@mui/icons-material/EventBusyOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import type {
  SuperDataGridColor,
  SuperDataGridMetricField,
  SuperDataGridMetricListOptions,
  SuperDataGridLabels,
} from "../../types";
import {
  asRecord,
  getCurrencyAmount,
  getCurrencyCode,
  parseDateValue,
} from "../../utils/predefinedCellData";
import { toDisplayValue } from "../../utils/gridData";
import styles from "../../styles/predefined-cells.module.css";
import { useSuperDataGridLabels } from "../../context/SuperDataGridContext";

interface MetricListCellProps {
  value: unknown;
  options?: SuperDataGridMetricListOptions;
}

type MetricListLabels = SuperDataGridLabels["cells"]["metricList"];

const TONE_CLASSES: Record<SuperDataGridColor, string> = {
  primary: styles.metricToneCyan,
  info: styles.metricToneBlue,
  success: styles.metricToneGreen,
  warning: styles.metricToneAmber,
  error: styles.metricToneRose,
  purple: styles.metricTonePurple,
  neutral: styles.metricToneSlate,
  teal: styles.metricToneTeal,
  cyan: styles.metricToneCyan,
  indigo: styles.metricToneBlue,
  orange: styles.metricToneAmber,
  slate: styles.metricToneSlate,
};

const FEATURE_ICONS: Record<string, React.ReactNode> = {
  sku: <Inventory2OutlinedIcon />,
  certificate: <VerifiedOutlinedIcon />,
  hscode: <QrCode2OutlinedIcon />,
  dimensions: <StraightenOutlinedIcon />,
  weight: <ScaleOutlinedIcon />,
  colorvalue: <PaletteOutlinedIcon />,
  country: <PublicOutlinedIcon />,
  modelupc: <SellOutlinedIcon />,
  available: <CalendarMonthOutlinedIcon />,
  expiry: <EventBusyOutlinedIcon />,
  publishdate: <CalendarMonthOutlinedIcon />,
  sendasemail: <EmailOutlinedIcon />,
};

function readField(record: Record<string, unknown>, field: string): unknown {
  return record[field];
}

function formatCurrency(
  amount: unknown,
  currency: string,
  emptyValue: string,
  locale?: string,
): string {
  const numericAmount = getCurrencyAmount(amount);
  if (numericAmount == null) return emptyValue;
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(numericAmount);
  } catch {
    return `${currency} ${numericAmount.toLocaleString(locale)}`;
  }
}

function formatDate(value: unknown, emptyValue: string, locale?: string): string {
  const date = parseDateValue(value);
  if (date == null) return emptyValue;
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatNumber(value: unknown, emptyValue: string, locale?: string): string {
  const number = Number(value);
  return Number.isFinite(number)
    ? new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(number)
    : emptyValue;
}

function normalizeCountryName(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/gi, "")
    .toLowerCase();
}

const COUNTRY_CODE_BY_NAME = (() => {
  const names = typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : undefined;
  const countries = new Map<string, string>();

  if (names) {
    for (let first = 65; first <= 90; first += 1) {
      for (let second = 65; second <= 90; second += 1) {
        const code = String.fromCharCode(first, second);
        const name = names.of(code);
        if (name && name.toUpperCase() !== code && name !== "Unknown Region") {
          countries.set(normalizeCountryName(name), code);
        }
      }
    }
  }

  Object.entries({
    "united states of america": "US",
    usa: "US",
    "u s a": "US",
    uk: "GB",
    "great britain": "GB",
    "ivory coast": "CI",
    "south korea": "KR",
    "north korea": "KP",
    russia: "RU",
    vietnam: "VN",
    "taiwan": "TW",
  }).forEach(([name, code]) => countries.set(normalizeCountryName(name), code));

  return countries;
})();

function getCountryFlag(value: string): string | undefined {
  const normalized = value.trim().toUpperCase();
  const code = COUNTRY_CODE_BY_NAME.get(normalizeCountryName(value)) ??
    (/^[A-Z]{2}$/.test(normalized) ? normalized : undefined);
  if (!code) return undefined;

  return Array.from(code).map((letter) =>
    String.fromCodePoint(127397 + letter.charCodeAt(0)),
  ).join("");
}

function getMetricValue(
  record: Record<string, unknown>,
  field: SuperDataGridMetricField,
  labels: MetricListLabels,
  defaultCurrencyCode: string,
  emptyValue: string,
  locale?: string,
): { value: string; tone?: SuperDataGridColor } {
  if (field.format === "dateRangeStatus") {
    const startDate = parseDateValue(
      field.startDateField ? record[field.startDateField] : undefined,
    );
    const endDate = parseDateValue(
      field.endDateField ? record[field.endDateField] : undefined,
    );
    const today = new Date();
    const todayUtc = Date.UTC(
      today.getUTCFullYear(),
      today.getUTCMonth(),
      today.getUTCDate(),
    );
    const startUtc = startDate == null
      ? null
      : Date.UTC(startDate.getUTCFullYear(), startDate.getUTCMonth(), startDate.getUTCDate());
    const endUtc = endDate == null
      ? null
      : Date.UTC(endDate.getUTCFullYear(), endDate.getUTCMonth(), endDate.getUTCDate());

    if (field.inactiveField && record[field.inactiveField] === true) {
      return {
        value: field.inactiveLabel ?? labels.inactiveStatus,
        tone: field.inactiveTone ?? field.tone,
      };
    }
    if (startUtc != null && startUtc > todayUtc) {
      return {
        value: field.scheduledLabel ?? labels.scheduledStatus,
        tone: field.scheduledTone ?? field.tone,
      };
    }
    if (endUtc != null && endUtc < todayUtc) {
      return {
        value: field.expiredLabel ?? labels.expiredStatus,
        tone: field.expiredTone ?? field.tone,
      };
    }
    return {
      value: field.activeLabel ?? labels.activeStatus,
      tone: field.activeTone ?? field.tone,
    };
  }

  const rawValue = readField(record, field.field);
  if (rawValue == null || rawValue === "") {
    return { value: field.emptyText ?? emptyValue, tone: field.tone };
  }

  switch (field.format ?? "text") {
    case "number": {
      const number = Number(rawValue);
      const formatted = formatNumber(rawValue, emptyValue, locale);
      const unit = number === 1
        ? field.unit
        : field.unitPlural ?? field.unit;
      return {
        value: formatted === emptyValue ? emptyValue : unit ? `${formatted} ${unit}` : formatted,
        tone: field.tone,
      };
    }
    case "currency":
      return {
        value: formatCurrency(
          rawValue,
          getCurrencyCode(rawValue, defaultCurrencyCode, { currencyField: field.currencyField }, record),
          emptyValue,
          locale,
        ),
        tone: field.tone,
      };
    case "percent": {
      const formatted = formatNumber(rawValue, emptyValue, locale);
      return { value: formatted === emptyValue ? emptyValue : `${formatted}%`, tone: field.tone };
    }
    case "currencyOrPercent": {
      if (field.percentField && record[field.percentField] === true) {
        const formatted = formatNumber(rawValue, emptyValue, locale);
        return { value: formatted === emptyValue ? emptyValue : `${formatted}%`, tone: field.tone };
      }
      return {
        value: formatCurrency(
          rawValue,
          getCurrencyCode(rawValue, defaultCurrencyCode, { currencyField: field.currencyField }, record),
          emptyValue,
          locale,
        ),
        tone: field.tone,
      };
    }
    case "date":
      return { value: formatDate(rawValue, emptyValue, locale), tone: field.tone };
    case "color":
    case "country":
      return { value: toDisplayValue(rawValue) || emptyValue, tone: field.tone };
    case "boolean": {
      const enabled = rawValue === true;
      return {
        value: enabled
          ? field.trueLabel ?? labels.booleanTrue
          : field.falseLabel ?? labels.booleanFalse,
        tone: enabled
          ? field.trueTone ?? field.tone
          : field.falseTone ?? field.tone,
      };
    }
    case "text":
    default:
      return { value: toDisplayValue(rawValue) || emptyValue, tone: field.tone };
  }
}

export default function MetricListCell({ value, options }: Readonly<MetricListCellProps>) {
  const { cells } = useSuperDataGridLabels();
  const emptyValue = cells.emptyValue;
  const record = asRecord(value);
  const fields = options?.fields ?? [];
  if (record == null || fields.length === 0) {
    return <span className={styles.emptyValue}>{emptyValue}</span>;
  }

  const columnCount = Math.min(options?.columns ?? 2, fields.length);
  const columnClass =
    columnCount === 1
      ? styles.metricListOneColumn
      : columnCount === 4
        ? styles.metricListFourColumns
        : columnCount === 3
          ? styles.metricListThreeColumns
          : styles.metricListTwoColumns;

  const appearance = options?.appearance ?? "default";
  const isFeatureCards = appearance === "featureCards";
  const isSpecificationSheet = appearance === "specificationSheet";
  const appearanceClass = {
    default: "",
    plain: styles.metricListPlain,
    featureCards: styles.metricListFeatureCards,
    specificationSheet: styles.metricListSpecificationSheet,
    pricingSummary: styles.metricListPricingSummary,
    dateTimeline: styles.metricListDateTimeline,
    messageDelivery: styles.metricListMessageDelivery,
  }[appearance];

  return (
    <div className={`${styles.metricList} ${columnClass} ${appearanceClass}`}>
      {fields.map((field) => {
        const metric = getMetricValue(record, field, cells.metricList, cells.defaultCurrencyCode, emptyValue, options?.locale);
        const toneClass = metric.tone && (
          appearance === "default" || isFeatureCards || appearance === "messageDelivery"
        )
          ? TONE_CLASSES[metric.tone]
          : "";
        const widthClass = field.fullWidth ? styles.metricItemWide : "";
        const metricIcon = field.icon ?? FEATURE_ICONS[field.field.toLowerCase()];
        const itemAppearanceClass = {
          default: "",
          plain: styles.metricItemPlain,
          featureCards: styles.metricItemFeatureCard,
          specificationSheet: styles.metricItemSpecification,
          pricingSummary: styles.metricItemPricing,
          dateTimeline: styles.metricItemDateTimeline,
          messageDelivery: styles.metricItemMessageDelivery,
        }[appearance];
        const labelAppearanceClass = {
          default: "",
          plain: styles.metricLabelPlain,
          featureCards: styles.metricLabelFeatureCard,
          specificationSheet: styles.metricLabelSpecification,
          pricingSummary: styles.metricLabelPricing,
          dateTimeline: styles.metricLabelDateTimeline,
          messageDelivery: styles.metricLabelMessageDelivery,
        }[appearance];
        const showIcon =
          (isFeatureCards || isSpecificationSheet || appearance === "dateTimeline" || appearance === "messageDelivery") &&
          metricIcon != null;
        const colorValue = field.format === "color" ? String(record[field.field] ?? "") : "";
        const hasColorSwatch = /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(colorValue);
        const countryFlag = field.format === "country" && metric.value !== emptyValue
          ? getCountryFlag(metric.value)
          : undefined;
        return (
          <div
            className={`${styles.metricItem} ${itemAppearanceClass} ${widthClass} ${toneClass}`}
            data-metric-field={field.field}
            key={field.field}
          >
            <span className={`${styles.metricLabel} ${labelAppearanceClass}`}>
              {showIcon && (
                <span className={styles.metricFeatureIcon} aria-hidden="true">{metricIcon}</span>
              )}
              {field.label}
            </span>
            <span
              className={`${styles.metricValue} ${hasColorSwatch || countryFlag ? styles.metricValueWithAdornment : ""}`}
              title={metric.value}
            >
              {hasColorSwatch && (
                <span
                  className={styles.metricColorSwatch}
                  style={{ backgroundColor: colorValue }}
                  role="img"
                  aria-label={cells.metricList.colorValueAriaTemplate.replace("{color}", colorValue)}
                />
              )}
              {countryFlag && <span className={styles.metricCountryFlag} aria-hidden="true">{countryFlag}</span>}
              {metric.value}
            </span>
          </div>
        );
      })}
    </div>
  );
}
