import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import CakeOutlinedIcon from "@mui/icons-material/CakeOutlined";
import { GridChip } from "./GridChip";
import { GridUserDetailsCell } from "./GridUserDetailsCell";
import { OpsText } from "../Primitives/typography";

export interface GridUserAndRoleCellProps {
  value?: unknown;
  row?: Record<string, unknown>;
  /** Explicit color for the role chip (falls back to `row.roleColor`). */
  roleColor?: string;
  showAvatar?: boolean;
  testId?: string;
}

const isPrivilegedRole = (role: string): boolean =>
  /(admin|owner|director|lead|manager)/i.test(role);

const formatDob = (raw: unknown): string | null => {
  if (raw == null || raw === "") return null;
  const date = raw instanceof Date ? raw : new Date(String(raw));
  if (Number.isNaN(date.getTime())) return String(raw);
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  } catch {
    return date.toLocaleDateString("en-US");
  }
};

/** Merged User & Role cell reusing `GridUserDetailsCell` (with phone + flag), DOB, and a single role chip. */
export function GridUserAndRoleCell({
  value,
  row,
  roleColor,
  showAvatar = true,
  testId = "grid-user-and-role-cell",
}: Readonly<GridUserAndRoleCellProps>): JSX.Element {
  const roleValue = String(
    row?.role ??
      (value && typeof value === "object" && "role" in value
        ? (value as Record<string, unknown>).role ?? ""
        : ""),
  ).trim();
  const resolvedRoleColor =
    roleColor ??
    (typeof row?.roleColor === "string" && row.roleColor.trim() ? row.roleColor.trim() : undefined) ??
    (value && typeof value === "object" && "roleColor" in value && typeof (value as Record<string, unknown>).roleColor === "string"
      ? String((value as Record<string, unknown>).roleColor).trim()
      : undefined) ??
    (isPrivilegedRole(roleValue) ? "#0f766e" : "#475569");
  const dob = formatDob(
    row?.dateOfBirth ??
      row?.dob ??
      (value && typeof value === "object" && "dateOfBirth" in value
        ? (value as Record<string, unknown>).dateOfBirth
        : undefined),
  );

  return (
    <div
      data-testid={testId}
      data-test-id={testId}
      style={{
        display: "grid",
        gap: 6,
        width: "100%",
        minWidth: 0,
        padding: "4px 0",
      }}
    >
      <GridUserDetailsCell
        value={value ?? row}
        row={row}
        showAvatar={showAvatar}
        showAddress={false}
        showPhone
        testId={`${testId}-details`}
      />
      {(dob || roleValue) && (
        <div style={{ display: "grid", gap: 6, paddingLeft: showAvatar ? 48 : 0 }}>
          {dob && (
            <div style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#5f746b", fontSize: 12 }}>
              <CakeOutlinedIcon sx={{ fontSize: 14, color: "#0f766e", flexShrink: 0 }} aria-hidden="true" />
              <OpsText kind="inherit" component="span" style={{ whiteSpace: "nowrap" }}>
                <strong style={{ fontWeight: 600, color: "#3d554c" }}>DOB:</strong> {dob}
              </OpsText>
            </div>
          )}
          {roleValue && (
            <div>
              <GridChip
                label={roleValue}
                color={resolvedRoleColor}
                variant="soft"
                size="small"
                leadingIcon={
                  isPrivilegedRole(roleValue)
                    ? <AdminPanelSettingsOutlinedIcon fontSize="small" />
                    : <BadgeOutlinedIcon fontSize="small" />
                }
                testId={`${testId}-role`}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default GridUserAndRoleCell;
