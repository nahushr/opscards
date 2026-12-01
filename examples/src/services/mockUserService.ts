import { GridLogicOperator } from "@mui/x-data-grid";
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
}

export interface MockRangeQuery {
  start?: number;
  end?: number;
  userId?: number;
}

const usersDatabase: ServerUserRecord[] = serverUsersData as ServerUserRecord[];

export const USER_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  name: { dbColumn: "users.name", recordPaths: ["name", "firstName", "lastName"] },
  email: { dbColumn: "users.email", recordPaths: ["email"] },
  role: { dbColumn: "users.role", recordPaths: ["role"] },
  department: { dbColumn: "users.department", recordPaths: ["department"] },
  status: { dbColumn: "users.status", recordPaths: ["status"] },
  createdAt: { dbColumn: "users.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockUserService = createMockEntityGridService({
  entityName: "users",
  initialRows: usersDatabase,
  columnDbMap: USER_COLUMN_TO_DB_MAP,
  initialViews: [
    {
      id: "active-users",
      name: "Active Users",
      filterModel: {
        items: [{ id: "active-user-status", field: "status", operator: "equals", value: "Active" }],
        logicOperator: GridLogicOperator.And,
      },
    },
  ],
});

/** Single fetch endpoint for serverUsers500.json (supports range [start, end) or userId lookup). */
export function fetchUsers(query: MockRangeQuery = {}): ServerUserRecord[] {
  if (query.userId != null) {
    const found = usersDatabase.find((user) => user.userId === query.userId);
    return found ? [found] : [];
  }
  const start = Math.max(0, query.start ?? 0);
  const end = Math.min(usersDatabase.length, query.end ?? start + 10);
  return usersDatabase.slice(start, end);
}
