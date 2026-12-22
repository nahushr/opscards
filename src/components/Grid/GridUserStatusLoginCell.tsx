import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import CheckCircleOutlineOutlinedIcon from "@mui/icons-material/CheckCircleOutlineOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import HourglassEmptyOutlinedIcon from "@mui/icons-material/HourglassEmptyOutlined";
import { GridChip } from "./GridChip";
import { OpsText } from "../Primitives/typography";

export interface GridUserStatusLoginCellProps {
  status?: string | null;
  lastLogin?: string | Date | number | null;
  isDeleted?: boolean;
  emptyText?: string;
  testId?: string;
}

const formatLastLogin = (value: string | Date | number | null | undefined, emptyText: string): string => {
  if (value == null || value === "") return emptyText;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return date.toLocaleString("en-US");
  }
};

const resolveStatusMeta = (
  rawStatus: string,
  isDeleted: boolean,
): { label: string; tone: "green" | "amber" | "rose" | "neutral"; icon: JSX.Element } => {
  if (isDeleted) {
    return { label: "Deactivated", tone: "rose", icon: <CancelOutlinedIcon fontSize="small" /> };
  }
  const normalized = rawStatus.toLowerCase();
  if (normalized.includes("active") && !normalized.includes("inactive")) {
    return { label: rawStatus || "Active", tone: "green", icon: <CheckCircleOutlineOutlinedIcon fontSize="small" /> };
  }
  if (normalized.includes("suspend") || normalized.includes("inactive") || normalized.includes("blocked") || normalized.includes("disabled")) {
    return { label: rawStatus || "Inactive", tone: "rose", icon: <CancelOutlinedIcon fontSize="small" /> };
  }
  if (normalized.includes("pend") || normalized.includes("invit")) {
    return { label: rawStatus || "Pending", tone: "amber", icon: <HourglassEmptyOutlinedIcon fontSize="small" /> };
  }
  return { label: rawStatus || "Unknown", tone: "neutral", icon: <CheckCircleOutlineOutlinedIcon fontSize="small" /> };
};

/** Combined Account Status & Last Login cell. */
export function GridUserStatusLoginCell({
  status,
  lastLogin,
  isDeleted = false,
  emptyText = "Never logged in",
  testId = "grid-user-status-login-cell",
}: Readonly<GridUserStatusLoginCellProps>): JSX.Element {
  const meta = resolveStatusMeta(String(status ?? "").trim(), isDeleted);
  const formattedLogin = formatLastLogin(lastLogin, emptyText);

  return (
    <div
      data-testid={testId}
      data-test-id={testId}
      style={{
        display: "grid",
        gap: 6,
        alignContent: "center",
        width: "100%",
        minWidth: 0,
        padding: "4px 0",
      }}
    >
      <div>
        <GridChip
          label={meta.label}
          tone={meta.tone}
          variant="soft"
          size="small"
          leadingIcon={meta.icon}
          testId={`${testId}-status`}
        />
      </div>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#5f746b", fontSize: 12 }}>
        <AccessTimeOutlinedIcon sx={{ fontSize: 14, color: "#0f766e", flexShrink: 0 }} aria-hidden="true" />
        <OpsText kind="inherit" component="span" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          <strong style={{ fontWeight: 600, color: "#3d554c" }}>Last login:</strong> {formattedLogin}
        </OpsText>
      </div>
    </div>
  );
}

export default GridUserStatusLoginCell;
