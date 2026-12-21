import { useState, type CSSProperties } from "react";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import CheckIcon from "@mui/icons-material/Check";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import type { OpsBaseComponentProps } from "../../models";
import { MetadataViewerCell, type MetadataViewerCellLabels } from "../Tables/components/cells/MetadataViewerCell";
import { DEFAULT_TABLE_AS_JSON_LABELS } from "../Grid/TableAsJson";
import { toast } from "../Toast";

export interface ShipmentCourierCardData {
  courierName?: string;
  courierService?: string;
  providerImage?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  expectedDeliveryDate?: string;
  deliveredDate?: string;
  status?: string;
  trackingStatus?: string;
  statusBadgeLabel?: string;
  /** 0..5 step index for the 6-node progress bar. Auto-derived from status when omitted. */
  progressStep?: number;
  metadata?: unknown;
}

export interface ShipmentCourierCardProps extends OpsBaseComponentProps {
  data: ShipmentCourierCardData;
  card?: boolean;
  /** Disables box-shadow elevation when card is true. */
  flat?: boolean;
  className?: string;
  style?: CSSProperties;
}

const courierJsonLabels: MetadataViewerCellLabels = {
  emptyValue: "No courier metadata",
  viewMetadata: "View courier metadata JSON",
  jsonButton: "JSON",
  dialogTitle: "Courier metadata",
  dialogClose: "Close",
  fieldTreeTitle: "Courier details",
  jsonTree: DEFAULT_TABLE_AS_JSON_LABELS,
};

function formatDisplayDate(value?: string): string {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function resolveProgressStep(status?: string, trackingStatus?: string, explicit?: number): number {
  if (typeof explicit === "number" && Number.isFinite(explicit)) {
    return Math.max(0, Math.min(5, Math.round(explicit)));
  }
  const combined = `${status ?? ""} ${trackingStatus ?? ""}`.toLowerCase();
  if (/delivered/.test(combined)) return 5;
  if (/out for delivery/.test(combined)) return 4;
  if (/transit|returning/.test(combined)) return 3;
  if (/awaiting|pickup/.test(combined)) return 2;
  if (/packed|fulfill/.test(combined)) return 1;
  return 0;
}

function resolveStatusBadge(status?: string, trackingStatus?: string, explicitLabel?: string): {
  label: string;
  bg: string;
  color: string;
  showCheck: boolean;
} {
  const combined = `${status ?? ""} ${trackingStatus ?? ""}`.toLowerCase();
  if (/delivered/.test(combined)) {
    return { label: explicitLabel || "Delivered today", bg: "#16a34a", color: "#fff", showCheck: true };
  }
  if (/cancel|refund|fail/.test(combined)) {
    return { label: explicitLabel || status || "Cancelled", bg: "#dc2626", color: "#fff", showCheck: false };
  }
  if (/returning|return/.test(combined)) {
    return { label: explicitLabel || "Returning to FC", bg: "#d97706", color: "#fff", showCheck: false };
  }
  if (/transit/.test(combined)) {
    return { label: explicitLabel || "In transit", bg: "#087d70", color: "#fff", showCheck: false };
  }
  if (/awaiting|pickup/.test(combined)) {
    return { label: explicitLabel || "Awaiting pickup", bg: "#0f766e", color: "#fff", showCheck: false };
  }
  return { label: explicitLabel || status || "Placed", bg: "#475569", color: "#fff", showCheck: false };
}

/** Clean courier summary card with carrier logo, tracking copy box, delivery badge, and 6-step progress tracker. */
export function ShipmentCourierCard({
  data,
  card = true,
  flat = false,
  className,
  style,
  testId = "shipment-courier-card",
}: Readonly<ShipmentCourierCardProps>): JSX.Element {
  const [copied, setCopied] = useState(false);
  const step = resolveProgressStep(data.status, data.trackingStatus, data.progressStep);
  const badge = resolveStatusBadge(data.status, data.trackingStatus, data.statusBadgeLabel);
  const dateText = formatDisplayDate(data.deliveredDate || data.expectedDeliveryDate);
  const metadataJson =
    data.metadata != null
      ? typeof data.metadata === "string"
        ? data.metadata
        : JSON.stringify(data.metadata)
      : null;

  const handleCopy = async (event: React.MouseEvent) => {
    event.stopPropagation();
    if (!data.trackingNumber) return;
    try {
      await navigator.clipboard?.writeText(data.trackingNumber);
      setCopied(true);
      toast.success(`Copied tracking number ${data.trackingNumber}`);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.info(data.trackingNumber);
    }
  };

  return (
    <div
      className={className}
      data-testid={testId}
      style={{
        display: "grid",
        gap: 14,
        width: "100%",
        minWidth: 0,
        ...(card
          ? {
              padding: "18px 20px",
              borderRadius: 16,
              border: "1px solid #e4ece6",
              background: "#fff",
              boxShadow: flat ? "none" : "0 2px 8px rgb(16 24 40 / 5%)",
            }
          : { padding: "10px 4px" }),
        ...style,
      }}
    >
      {/* Top row: Carrier icon, name + subtitle, and JSON button */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: 1 }}>
          {data.providerImage ? (
            <img
              src={data.providerImage}
              alt={data.courierName || "Carrier"}
              style={{
                width: 44,
                height: 44,
                borderRadius: 11,
                objectFit: "contain",
                border: "1px solid #e8dfd3",
                background: "#f5efe6",
                padding: 6,
                flexShrink: 0,
              }}
            />
          ) : (
            <span
              style={{
                display: "grid",
                placeItems: "center",
                width: 44,
                height: 44,
                borderRadius: 11,
                background: "#eaf7f1",
                border: "1px solid #cce6da",
                color: "#087d70",
                flexShrink: 0,
              }}
              aria-hidden="true"
            >
              <LocalShippingOutlinedIcon style={{ fontSize: 22 }} />
            </span>
          )}
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: "1.02rem", color: "#192b31", lineHeight: 1.2, whiteSpace: "nowrap" }}>
              {data.courierName || "Carrier unassigned"}
            </div>
            <div style={{ fontSize: "0.84rem", color: "#5f746b", marginTop: 2, whiteSpace: "nowrap" }}>
              {data.courierService || "Standard service"}
            </div>
          </div>
        </div>

        {metadataJson && (
          <div style={{ flexShrink: 0, marginLeft: "auto" }}>
            <MetadataViewerCell
              labels={{ ...courierJsonLabels, dialogTitle: `${data.courierName || "Courier"} metadata` }}
              rawMetadata={metadataJson}
              compact={false}
              testId={`${testId}-metadata`}
            />
          </div>
        )}
      </div>

      {/* Tracking number box */}
      <div
        style={{
          display: "grid",
          gap: 4,
          padding: "10px 14px",
          borderRadius: 10,
          border: "1px solid #e8dfd3",
          background: "#f7f3ec",
        }}
      >
        <span
          style={{
            fontSize: "0.68rem",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: "#6a7e71",
          }}
        >
          Tracking number
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {data.trackingNumber ? (
            <>
              {data.trackingUrl ? (
                <a
                  href={data.trackingUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  style={{
                    color: "#087d70",
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                    fontSize: "0.88rem",
                    fontWeight: 700,
                    overflowWrap: "anywhere",
                    wordBreak: "break-word",
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                  }}
                >
                  {data.trackingNumber}
                </a>
              ) : (
                <strong
                  style={{
                    color: "#087d70",
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
                    fontSize: "0.88rem",
                    fontWeight: 700,
                    overflowWrap: "anywhere",
                    wordBreak: "break-word",
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                  }}
                >
                  {data.trackingNumber}
                </strong>
              )}
              <button
                type="button"
                aria-label="Copy tracking number"
                title={copied ? "Copied!" : "Copy tracking number"}
                onClick={(e) => void handleCopy(e)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 3,
                  border: "none",
                  background: "transparent",
                  color: copied ? "#087d70" : "#475569",
                  cursor: "pointer",
                }}
              >
                {copied ? <CheckIcon style={{ fontSize: 15 }} /> : <ContentCopyOutlinedIcon style={{ fontSize: 15 }} />}
              </button>
            </>
          ) : (
            <span style={{ color: "#6a7e71", fontSize: "0.84rem" }}>Not provided</span>
          )}
        </div>
      </div>

      {/* Delivery date & status pill */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: "0.84rem", color: "#5f746b" }}>
          <CalendarTodayOutlinedIcon style={{ fontSize: 16, color: "#71827e" }} />
          <span>Delivery date:</span>
          <strong style={{ color: "#192b31" }}>{dateText}</strong>
        </div>

        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            padding: "4px 12px",
            borderRadius: 999,
            background: badge.bg,
            color: badge.color,
            fontSize: "0.78rem",
            fontWeight: 700,
          }}
        >
          {badge.showCheck && <CheckIcon style={{ fontSize: 14 }} />}
          {badge.label}
        </span>
      </div>

      {/* 6-step horizontal progress stepper */}
      <div
        aria-label={`Shipment progress step ${step + 1} of 6`}
        style={{
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "4px 2px 2px",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 6,
            right: 6,
            top: "50%",
            height: 2,
            background: "#e2e8f0",
            transform: "translateY(-50%)",
            zIndex: 0,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 6,
            width: `${(step / 5) * 100}%`,
            maxWidth: "calc(100% - 12px)",
            top: "50%",
            height: 2,
            background: "#16a34a",
            transform: "translateY(-50%)",
            zIndex: 0,
            transition: "width 200ms ease",
          }}
        />
        {Array.from({ length: 6 }, (_, idx) => {
          const isDone = idx <= step;
          const isFinalDelivered = idx === 5 && step === 5;
          return isFinalDelivered ? (
            <span
              key={idx}
              style={{
                position: "relative",
                zIndex: 1,
                display: "grid",
                placeItems: "center",
                width: 20,
                height: 20,
                borderRadius: "50%",
                background: "#16a34a",
                color: "#fff",
              }}
            >
              <CheckIcon style={{ fontSize: 13 }} />
            </span>
          ) : (
            <span
              key={idx}
              style={{
                position: "relative",
                zIndex: 1,
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: isDone ? "#16a34a" : "#e2e8f0",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default ShipmentCourierCard;
