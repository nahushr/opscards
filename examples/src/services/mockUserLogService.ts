import serverUserLogsData from "../data/serverUserLogs.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

export interface ServerUserLogRecord {
  id: number;
  logId: number;
  logDetails: string;
  action: string;
  description: string;
  logLevel: string;
  ipAddress: string;
  userAgent: string;
  sessionId: string;
  createdAt: string;
  isDeleted?: boolean;
  actions: string[];
}

const userLogsDatabase: ServerUserLogRecord[] = serverUserLogsData as ServerUserLogRecord[];

export const USER_LOG_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  logId: { dbColumn: "user_logs.id", recordPaths: ["logId", "id"], type: "number" },
  logDetails: { dbColumn: "user_logs.description", recordPaths: ["description", "logDetails", "action"] },
  action: { dbColumn: "user_logs.action", recordPaths: ["action"] },
  description: { dbColumn: "user_logs.description", recordPaths: ["description", "logDetails"] },
  logLevel: { dbColumn: "user_logs.log_level", recordPaths: ["logLevel"] },
  ipAddress: { dbColumn: "user_logs.ip_address", recordPaths: ["ipAddress"] },
  userAgent: { dbColumn: "user_logs.user_agent", recordPaths: ["userAgent"] },
  sessionId: { dbColumn: "user_logs.session_id", recordPaths: ["sessionId"] },
  createdAt: { dbColumn: "user_logs.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockUserLogService = createMockEntityGridService({
  entityName: "userLogs",
  gridType: "userLogs",
  initialRows: userLogsDatabase,
  columnDbMap: USER_LOG_COLUMN_TO_DB_MAP,
});
