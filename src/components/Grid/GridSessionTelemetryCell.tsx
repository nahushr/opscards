import { useState } from "react";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import FingerprintOutlinedIcon from "@mui/icons-material/FingerprintOutlined";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import Tooltip from "@mui/material/Tooltip";

export interface GridSessionTelemetryCellProps {
  ipAddress?: string | null;
  sessionId?: string | null;
  userAgent?: string | null;
  testId?: string;
}

const summarizeUserAgent = (ua: string): string => {
  if (!ua) return "—";
  const browser = /Edg\//i.test(ua)
    ? "Edge"
    : /Chrome\//i.test(ua)
      ? "Chrome"
      : /Firefox\//i.test(ua)
        ? "Firefox"
        : /Safari\//i.test(ua)
          ? "Safari"
          : /curl/i.test(ua)
            ? "cURL"
            : "Browser";
  const os = /Mac OS X/i.test(ua)
    ? "macOS"
    : /Windows/i.test(ua)
      ? "Windows"
      : /Android/i.test(ua)
        ? "Android"
        : /iPhone|iPad/i.test(ua)
          ? "iOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "";
  return os ? `${browser} · ${os}` : browser;
};

function TelemetryCopyRow({
  label,
  value,
  icon,
  testId,
}: Readonly<{
  label: string;
  value: string;
  icon: JSX.Element;
  testId: string;
}>): JSX.Element {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    void navigator.clipboard?.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div
      data-testid={testId}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        minWidth: 0,
        height: 22,
        lineHeight: "22px",
      }}
    >
      <span style={{ display: "inline-flex", alignItems: "center", color: "#0f766e", flexShrink: 0 }} aria-hidden="true">
        {icon}
      </span>
      <span
        style={{
          fontSize: 10.5,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
          color: "#64748b",
          flexShrink: 0,
        }}
      >
        {label}
      </span>
      <code
        title={value}
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: "#173e2c",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          minWidth: 0,
        }}
      >
        {value}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        title={`Copy ${label}`}
        aria-label={`Copy ${label}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: 20,
          height: 20,
          padding: 0,
          border: 0,
          borderRadius: 4,
          background: "transparent",
          color: copied ? "#0f766e" : "#64748b",
          cursor: "pointer",
          flexShrink: 0,
        }}
      >
        {copied ? <CheckOutlinedIcon sx={{ fontSize: 13 }} /> : <ContentCopyOutlinedIcon sx={{ fontSize: 13 }} />}
      </button>
    </div>
  );
}

/** Combined IP address, session ID, and user-agent telemetry cell for audit log grids. */
export function GridSessionTelemetryCell({
  ipAddress,
  sessionId,
  userAgent,
  testId = "grid-session-telemetry-cell",
}: Readonly<GridSessionTelemetryCellProps>): JSX.Element {
  const ip = String(ipAddress ?? "").trim();
  const sid = String(sessionId ?? "").trim();
  const ua = String(userAgent ?? "").trim();
  const uaSummary = summarizeUserAgent(ua);

  return (
    <div
      data-testid={testId}
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 4,
        padding: "8px 0",
        width: "100%",
        minWidth: 0,
      }}
    >
      {ip && (
        <TelemetryCopyRow
          label="IP"
          value={ip}
          icon={<PublicOutlinedIcon sx={{ fontSize: 15 }} />}
          testId={`${testId}-ip`}
        />
      )}
      {sid && (
        <TelemetryCopyRow
          label="Session"
          value={sid}
          icon={<FingerprintOutlinedIcon sx={{ fontSize: 15 }} />}
          testId={`${testId}-session`}
        />
      )}
      {ua && (
        <Tooltip title={ua} placement="top-start" arrow>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              height: 22,
              lineHeight: "22px",
              minWidth: 0,
              maxWidth: "100%",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", color: "#0f766e", flexShrink: 0 }} aria-hidden="true">
              <DevicesOutlinedIcon sx={{ fontSize: 15 }} />
            </span>
            <strong style={{ fontSize: 12, fontWeight: 650, color: "#173e2c", flexShrink: 0 }}>
              {uaSummary}
            </strong>
            <span
              style={{
                fontSize: 11.5,
                color: "#64748b",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                minWidth: 0,
              }}
            >
              {ua}
            </span>
          </div>
        </Tooltip>
      )}
    </div>
  );
}

export default GridSessionTelemetryCell;
