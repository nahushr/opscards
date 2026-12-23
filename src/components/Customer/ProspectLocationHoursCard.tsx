import type { CSSProperties, ReactNode } from "react";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import LocalGasStationOutlinedIcon from "@mui/icons-material/LocalGasStationOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import LayersOutlinedIcon from "@mui/icons-material/LayersOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import QrCodeOutlinedIcon from "@mui/icons-material/QrCodeOutlined";
import { GridChip } from "../Grid/GridChip";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/customer.module.scss";

export interface ProspectLocationHoursData {
  address?: unknown;
  neighborhood?: unknown;
  street?: unknown;
  city?: unknown;
  state?: unknown;
  postalCode?: unknown;
  country?: unknown;
  countryCode?: unknown;
  locatedIn?: unknown;
  floor?: unknown;
  plusCode?: unknown;
  location?: unknown;
  openingHours?: unknown;
  wasOpenAtScrapeTime?: unknown;
  popularTimesLiveText?: unknown;
  popularTimesLivePercent?: unknown;
  popularTimesHistogram?: unknown;
  gasPrices?: unknown;
  additionalInfo?: unknown;
}

export interface ProspectLocationHoursLabels {
  title: string;
  address: string;
  neighborhood: string;
  street: string;
  region: string;
  locatedIn: string;
  floor: string;
  plusCode: string;
  coordinates: string;
  openingHours: string;
  openAtScrape: string;
  closedAtScrape: string;
  livePopularity: string;
  popularityHistory: string;
  gasPrices: string;
  additionalInfo: string;
  unavailable: string;
  countryCode: string;
}

export interface ProspectLocationHoursIcons {
  location: ReactNode;
  schedule: ReactNode;
  coordinates: ReactNode;
  country: ReactNode;
}

export interface ProspectLocationHoursCardProps {
  data: ProspectLocationHoursData;
  labels?: Partial<ProspectLocationHoursLabels>;
  icons?: Partial<ProspectLocationHoursIcons>;
  layout?: "grid" | "modal" | "showcase";
  testId?: string;
}

export const DEFAULT_PROSPECT_LOCATION_HOURS_LABELS: ProspectLocationHoursLabels = {
  title: "Location & hours",
  address: "Full address",
  neighborhood: "Neighborhood",
  street: "Street",
  region: "Region",
  locatedIn: "Located in",
  floor: "Floor",
  plusCode: "Plus Code",
  coordinates: "Coordinates",
  openingHours: "Opening hours",
  openAtScrape: "Open at scrape time",
  closedAtScrape: "Closed at scrape time",
  livePopularity: "Live popularity",
  popularityHistory: "Popular times",
  gasPrices: "Fuel prices",
  additionalInfo: "Services & attributes",
  unavailable: "Not provided",
  countryCode: "Country",
};

export const DEFAULT_PROSPECT_LOCATION_HOURS_ICONS: ProspectLocationHoursIcons = {
  location: <LocationOnOutlinedIcon />,
  schedule: <ScheduleOutlinedIcon />,
  coordinates: <PublicOutlinedIcon />,
  country: <PublicOutlinedIcon />,
};

const readText = (value: unknown): string =>
  value == null ? "" : typeof value === "string" ? value.trim() : String(value).trim();

const getCountryFlag = (countryCode?: string): string => {
  const norm = (countryCode ?? "").trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(norm)) return "";
  return [...norm].map((ch) => String.fromCodePoint(127397 + ch.charCodeAt(0))).join("");
};

const formatCoordinates = (value: unknown): string => {
  if (value == null || value === "") return "";
  if (typeof value === "object" && !Array.isArray(value)) {
    const rec = value as Record<string, unknown>;
    const lat = typeof rec.lat === "number" ? rec.lat : Number(rec.lat ?? rec.latitude);
    const lng = typeof rec.lng === "number" ? rec.lng : Number(rec.lng ?? rec.longitude);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
    }
  }
  return formatStructuredValue(value);
};

const formatStructuredValue = (value: unknown): string => {
  if (value == null || value === "") return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(formatStructuredValue).filter(Boolean).join(" · ");
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => {
        const detail = formatStructuredValue(nested);
        return detail ? `${key}: ${detail}` : "";
      })
      .filter(Boolean)
      .join(" · ");
  }
  return String(value);
};

const humanizeKey = (key: string): string =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (ch) => ch.toUpperCase());

interface AttributeGroup {
  category: string;
  items: Array<{ label: string; enabled?: boolean; text?: string }>;
}

function groupAdditionalInfo(value: unknown): AttributeGroup[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const groups: AttributeGroup[] = [];

  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      const items: AttributeGroup["items"] = [];
      for (const [subKey, subVal] of Object.entries(nested as Record<string, unknown>)) {
        if (typeof subVal === "boolean") {
          items.push({ label: subKey, enabled: subVal });
        } else {
          const text = formatStructuredValue(subVal);
          if (text) items.push({ label: subKey, text });
        }
      }
      if (items.length > 0) {
        groups.push({ category: humanizeKey(key), items });
      }
    } else if (Array.isArray(nested)) {
      const items = nested
        .map((entry) => formatStructuredValue(entry))
        .filter(Boolean)
        .map((text) => ({ label: text, enabled: true }));
      if (items.length > 0) groups.push({ category: humanizeKey(key), items });
    } else if (typeof nested === "boolean") {
      groups.push({ category: "Attributes", items: [{ label: humanizeKey(key), enabled: nested }] });
    } else {
      const text = formatStructuredValue(nested);
      if (text) groups.push({ category: "Attributes", items: [{ label: humanizeKey(key), text }] });
    }
  }
  return groups;
}

/** Structured, visually polished location & operating-hours card. */
export function ProspectLocationHoursCard({
  data,
  labels: suppliedLabels,
  icons: suppliedIcons,
  layout = "grid",
  testId,
}: ProspectLocationHoursCardProps): JSX.Element {
  const labels = { ...DEFAULT_PROSPECT_LOCATION_HOURS_LABELS, ...suppliedLabels };
  const icons = { ...DEFAULT_PROSPECT_LOCATION_HOURS_ICONS, ...suppliedIcons };
  const isCompact = layout === "grid";

  const address = readText(data.address);
  const countryCode = readText(data.countryCode);
  const countryFlag = getCountryFlag(countryCode);
  const region = [data.city, data.state, data.postalCode]
    .map(readText)
    .filter(Boolean)
    .join(", ");
  const countryDisplay = [countryFlag, readText(data.country) || countryCode].filter(Boolean).join(" ");
  const coordinates = formatCoordinates(data.location);

  const locationDetails: Array<{ label: string; value: string; icon: ReactNode; mono?: boolean }> = [
    { label: labels.neighborhood, value: readText(data.neighborhood), icon: <PlaceOutlinedIcon sx={{ fontSize: 14 }} /> },
    { label: labels.street, value: readText(data.street), icon: <LocationOnOutlinedIcon sx={{ fontSize: 14 }} /> },
    { label: labels.region, value: region, icon: <PlaceOutlinedIcon sx={{ fontSize: 14 }} /> },
    { label: labels.countryCode, value: countryDisplay, icon: icons.country },
    { label: labels.locatedIn, value: readText(data.locatedIn), icon: <BusinessOutlinedIcon sx={{ fontSize: 14 }} /> },
    { label: labels.floor, value: readText(data.floor), icon: <LayersOutlinedIcon sx={{ fontSize: 14 }} /> },
    { label: labels.plusCode, value: readText(data.plusCode), icon: <QrCodeOutlinedIcon sx={{ fontSize: 14 }} />, mono: true },
    { label: labels.coordinates, value: coordinates, icon: icons.coordinates, mono: true },
  ].filter((item) => Boolean(item.value));

  const openingHours = Array.isArray(data.openingHours) ? data.openingHours : [];
  const livePopularity = [
    readText(data.popularTimesLiveText),
    data.popularTimesLivePercent == null ? "" : `${readText(data.popularTimesLivePercent)}%`,
  ].filter(Boolean).join(" · ");

  const histogramEntries =
    data.popularTimesHistogram && typeof data.popularTimesHistogram === "object" && !Array.isArray(data.popularTimesHistogram)
      ? Object.entries(data.popularTimesHistogram as Record<string, unknown>)
          .map(([key, val]) => ({ label: humanizeKey(key), value: formatStructuredValue(val) }))
          .filter((entry) => entry.value)
      : [];
  const gasPricesText = formatStructuredValue(data.gasPrices);
  const attributeGroups = groupAdditionalInfo(data.additionalInfo);

  const cardStyle: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: isCompact ? 12 : 18,
    padding: isCompact ? 14 : 22,
    background: "#fff",
    border: isCompact ? "1px solid #e2ece5" : "1px solid #dce9df",
    borderRadius: isCompact ? 10 : 14,
    boxShadow: isCompact ? "none" : "0 2px 10px rgb(28 56 38 / 5%)",
    minWidth: 0,
    width: "100%",
    boxSizing: "border-box",
  };

  return (
    <section
      className={styles.prospectLocationCardRoot}
      style={cardStyle}
      data-testid={testId}
      aria-label={labels.title}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          gap: 12,
          flexWrap: "wrap",
          paddingBottom: isCompact ? 10 : 14,
          borderBottom: "1px solid #e6eee8",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: "1 1 220px" }}>
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: isCompact ? 32 : 40,
              height: isCompact ? 32 : 40,
              borderRadius: 10,
              background: "#e7f5ef",
              color: "#087d70",
              flexShrink: 0,
            }}
          >
            {icons.location}
          </span>
          <div style={{ minWidth: 0 }}>
            <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: isCompact ? 14 : 17, fontWeight: 700, color: "#173e2c", lineHeight: 1.25 }}>
              {labels.title}
            </OpsText>
            <OpsText kind="secondary" component="p" sx={{ margin: "2px 0 0", fontSize: isCompact ? 12 : 13, color: "#5f746b", lineHeight: 1.4 }} title={address || labels.unavailable}>
              {address || labels.unavailable}
            </OpsText>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {typeof data.wasOpenAtScrapeTime === "boolean" && (
            <GridChip
              size="small"
              label={data.wasOpenAtScrapeTime ? labels.openAtScrape : labels.closedAtScrape}
              tone={data.wasOpenAtScrapeTime ? "green" : "rose"}
              variant="soft"
            />
          )}
          {livePopularity && (
            <GridChip
              size="small"
              leadingIcon={<TrendingUpOutlinedIcon sx={{ fontSize: 14 }} />}
              label={`${labels.livePopularity}: ${livePopularity}`}
              tone="amber"
              variant="soft"
            />
          )}
        </div>
      </header>

      {/* Location Details Grid */}
      {locationDetails.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isCompact ? "repeat(auto-fill, minmax(150px, 1fr))" : "repeat(auto-fill, minmax(210px, 1fr))",
            gap: isCompact ? 8 : 10,
          }}
        >
          {locationDetails.map((item) => (
            <div
              key={item.label}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                padding: isCompact ? "8px 10px" : "10px 12px",
                borderRadius: 10,
                background: "#f7fbf8",
                border: "1px solid #e3ede6",
                minWidth: 0,
              }}
            >
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  textTransform: "uppercase",
                  color: "#647b6c",
                }}
              >
                <span style={{ display: "inline-flex", color: "#087d70", fontSize: 14 }}>{item.icon}</span>
                {item.label}
              </span>
              <span
                title={item.value}
                style={{
                  fontSize: isCompact ? 12 : 13,
                  fontWeight: 600,
                  color: "#173e2c",
                  fontFamily: item.mono ? "var(--ops-font-mono, monospace)" : undefined,
                  overflowWrap: "anywhere",
                  lineHeight: 1.35,
                }}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Opening Hours */}
      {openingHours.length > 0 && (
        <section aria-label={labels.openingHours} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#173e2c", fontSize: 13, fontWeight: 700 }}>
            <span style={{ display: "inline-flex", color: "#087d70", fontSize: 17 }}>{icons.schedule}</span>
            <span>{labels.openingHours}</span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isCompact ? "1fr" : "repeat(auto-fill, minmax(240px, 1fr))",
              gap: 6,
            }}
          >
            {openingHours.map((entry, index) => {
              const item = entry && typeof entry === "object" ? entry as Record<string, unknown> : {};
              const entryText = readText(entry);
              const day = readText(item.day) || readText(item.name) || (entryText ? entryText.split(":")[0].trim() : `Day ${index + 1}`);
              const hours = entryText.includes(":")
                ? entryText.slice(entryText.indexOf(":") + 1).trim()
                : formatStructuredValue(item.hours ?? item.openingHours ?? item);
              const isClosed = /closed/i.test(hours);
              return (
                <div
                  key={`${day}-${index}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "7px 12px",
                    borderRadius: 8,
                    background: isClosed ? "#fafafa" : "#fff",
                    border: "1px solid #e4ece6",
                    fontSize: 12.5,
                  }}
                >
                  <span style={{ fontWeight: 650, color: isClosed ? "#64748b" : "#173e2c" }}>{day}</span>
                  <span style={{ fontWeight: 600, color: isClosed ? "#94a3b8" : "#087d70", whiteSpace: "nowrap" }}>
                    {hours || "—"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Popular times & Fuel prices */}
      {(histogramEntries.length > 0 || gasPricesText) && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10 }}>
          {histogramEntries.length > 0 && (
            <div style={{ padding: "12px 14px", borderRadius: 10, background: "#f7fbf8", border: "1px solid #e3ede6", display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#173e2c", fontSize: 12.5, fontWeight: 700 }}>
                <TrendingUpOutlinedIcon sx={{ fontSize: 16, color: "#087d70" }} />
                <span>{labels.popularityHistory}</span>
              </div>
              {histogramEntries.map((entry) => (
                <div key={entry.label} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12.5 }}>
                  <span style={{ color: "#647b6c", fontWeight: 600 }}>{entry.label}</span>
                  <span style={{ color: "#173e2c", fontWeight: 600, textAlign: "right" }}>{entry.value}</span>
                </div>
              ))}
            </div>
          )}
          {gasPricesText && (
            <div style={{ padding: "12px 14px", borderRadius: 10, background: "#f7fbf8", border: "1px solid #e3ede6", display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#173e2c", fontSize: 12.5, fontWeight: 700 }}>
                <LocalGasStationOutlinedIcon sx={{ fontSize: 16, color: "#087d70" }} />
                <span>{labels.gasPrices}</span>
              </div>
              <span style={{ color: "#173e2c", fontSize: 12.5, fontWeight: 600 }}>{gasPricesText}</span>
            </div>
          )}
        </div>
      )}

      {/* Services & Attributes grouped cleanly by category */}
      {attributeGroups.length > 0 && (
        <section aria-label={labels.additionalInfo} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#173e2c", fontSize: 13, fontWeight: 700 }}>
            <PublicOutlinedIcon sx={{ fontSize: 17, color: "#087d70" }} />
            <span>{labels.additionalInfo}</span>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isCompact ? "1fr" : "repeat(auto-fill, minmax(220px, 1fr))",
              gap: 10,
            }}
          >
            {attributeGroups.map((group) => (
              <div
                key={group.category}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "#fff",
                  border: "1px solid #e4ece6",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "#527160" }}>
                  {group.category}
                </span>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {group.items.map((attr, idx) => (
                    <span
                      key={`${attr.label}-${idx}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        padding: "3px 8px",
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 600,
                        background: attr.enabled === false ? "#fef2f2" : "#eaf5ef",
                        color: attr.enabled === false ? "#b91c1c" : "#175943",
                        border: attr.enabled === false ? "1px solid #fecaca" : "1px solid #cbe4d6",
                      }}
                    >
                      {attr.enabled === false ? (
                        <CloseRoundedIcon sx={{ fontSize: 13 }} />
                      ) : attr.enabled === true ? (
                        <CheckRoundedIcon sx={{ fontSize: 13 }} />
                      ) : null}
                      <span>{attr.text ? `${attr.label}: ${attr.text}` : attr.label}</span>
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </section>
  );
}

export default ProspectLocationHoursCard;
