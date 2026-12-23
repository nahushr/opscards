import type {
  GridActivityCellProps,
  GridSessionTelemetryCellProps,
  GridUserAndRoleCellProps,
} from "@simplishelf/opscards";
import serverUserLogsData from "../../../data/serverUserLogs.json";
import serverUsersData from "../../../data/serverUsers500.json";

const logs = serverUserLogsData as Array<{
  id: number;
  action: string;
  description: string;
  logLevel: string;
  ipAddress: string;
  sessionId: string;
  userAgent: string;
}>;

const users = serverUsersData as Array<{
  userId: number;
  name: string;
  email: string;
  role: string;
}>;

export const gridActivityCellItems: Array<GridActivityCellProps & { id: string }> = logs
  .slice(0, 4)
  .map((log) => ({
    id: String(log.id),
    action: log.action,
    description: log.description,
    level: log.logLevel,
  }));

export const gridSessionTelemetryCellItems: Array<GridSessionTelemetryCellProps & { id: string }> = logs
  .slice(0, 4)
  .map((log) => ({
    id: String(log.id),
    ipAddress: log.ipAddress,
    sessionId: log.sessionId,
    userAgent: log.userAgent,
  }));

const ROLE_COLORS: Record<string, string> = {
  "Catalog Manager": "#0f766e",
  "Inventory Analyst": "#2563eb",
  "Fulfillment Lead": "#d97706",
  "Operations Director": "#7c3aed",
  "Merchandising Specialist": "#db2777",
  "Warehouse Supervisor": "#0891b2",
};

const PHONES = [
  { phone: "+1 (512) 555-0184", countryCode: "US" },
  { phone: "+1 (416) 555-0192", countryCode: "CA" },
  { phone: "+44 20 7946 0958", countryCode: "GB" },
];

export const gridUserAndRoleCellItems: Array<GridUserAndRoleCellProps & { id: string }> = users
  .slice(0, 3)
  .map((user, index) => {
    const loc = PHONES[index % PHONES.length];
    const roleColor = ROLE_COLORS[user.role] ?? "#0f766e";
    return {
      id: String(user.userId),
      showAvatar: true,
      roleColor,
      value: {
        name: user.name,
        email: user.email,
        phone: loc.phone,
        countryCode: loc.countryCode,
        role: user.role,
        roleColor,
        dateOfBirth: `198${index}-0${index + 2}-14`,
      },
      row: {
        ...user,
        phone: loc.phone,
        countryCode: loc.countryCode,
        roleColor,
        dateOfBirth: `198${index}-0${index + 2}-14`,
      },
    };
  });

