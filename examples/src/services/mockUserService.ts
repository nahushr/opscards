import serverUsersData from "../data/serverUsers500.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

export interface ServerUserRecord {
  userId: number;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  avatarUrl: string;
  role: string;
  department: string;
  status: string;
  createdAt: string;
  isDeleted?: boolean;
}

export interface NormalizedUserGridRow extends ServerUserRecord {
  id: number;
  userDetails: {
    id: number;
    name: string;
    email: string;
    avatarUrl: string;
  };
  userGroups: string[];
  accountStatus: string;
  lastLogin: string;
  actions: string[];
}

export interface MockRangeQuery {
  start?: number;
  end?: number;
  userId?: number;
}

const rawUsers = serverUsersData as ServerUserRecord[];

const usersDatabase: NormalizedUserGridRow[] = rawUsers.map((user, index) => {
  const createdMs = Date.parse(user.createdAt) || Date.UTC(2026, 0, 1);
  const lastLoginMs = createdMs + ((index % 30) + 1) * 86400000 + (index % 12) * 3600000;
  return {
    ...user,
    id: user.userId,
    isDeleted: user.isDeleted ?? index % 25 === 24,
    userDetails: {
      id: user.userId,
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
    },
    userGroups: Array.from(
      new Set([
        user.department,
        user.role.toLowerCase().includes("admin") ? "Security Admins" : "Regional Ops",
      ]),
    ),
    accountStatus: user.status,
    lastLogin: new Date(lastLoginMs).toISOString(),
    actions: ["view", "edit", "share", "delete"],
  };
});

export const USER_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  userId: { dbColumn: "users.id", recordPaths: ["userId", "id"], type: "number" },
  userDetails: { dbColumn: "users.name", recordPaths: ["userDetails.name", "userDetails.email", "name"] },
  name: { dbColumn: "users.name", recordPaths: ["userDetails.name", "name", "firstName", "lastName"] },
  email: { dbColumn: "users.email", recordPaths: ["userDetails.email", "email"] },
  role: { dbColumn: "users.role", recordPaths: ["role"] },
  department: { dbColumn: "users.department", recordPaths: ["department"] },
  userGroups: { dbColumn: "users.user_groups", recordPaths: ["userGroups"] },
  accountStatus: { dbColumn: "users.account_status", recordPaths: ["accountStatus", "status"] },
  status: { dbColumn: "users.status", recordPaths: ["accountStatus", "status"] },
  lastLogin: { dbColumn: "users.last_login", recordPaths: ["lastLogin"], type: "date" },
  createdAt: { dbColumn: "users.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockUserService = createMockEntityGridService({
  entityName: "users",
  gridType: "users",
  initialRows: usersDatabase,
  columnDbMap: USER_COLUMN_TO_DB_MAP,
});

/** Single fetch endpoint for serverUsers500.json (supports range [start, end) or userId lookup). */
export function fetchUsers(query: MockRangeQuery = {}): NormalizedUserGridRow[] {
  if (query.userId != null) {
    const found = usersDatabase.find((user) => user.userId === query.userId);
    return found ? [found] : [];
  }
  const start = Math.max(0, query.start ?? 0);
  const end = Math.min(usersDatabase.length, query.end ?? start + 10);
  return usersDatabase.slice(start, end);
}
