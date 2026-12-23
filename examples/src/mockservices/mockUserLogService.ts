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
  createdByUser?: {
    firstName: string;
    lastName: string;
    email: string;
    avatarUrl?: string;
    createdAt: string;
  };
  isDeleted?: boolean;
  actions: string[];
}

const LOG_USERS = [
  { firstName: "Sofia", lastName: "Bennett", email: "sofia.bennett@simplishelf.com", avatarUrl: "https://i.pravatar.cc/160?img=1" },
  { firstName: "Marcus", lastName: "Vance", email: "marcus.vance@simplishelf.com", avatarUrl: "https://i.pravatar.cc/160?img=2" },
  { firstName: "Jordan", lastName: "Rivera", email: "jordan.rivera@simplishelf.com", avatarUrl: "https://i.pravatar.cc/160?img=3" },
  { firstName: "Elena", lastName: "Rostova", email: "elena.rostova@simplishelf.com", avatarUrl: "https://i.pravatar.cc/160?img=4" },
];

const userLogsDatabase: ServerUserLogRecord[] = (serverUserLogsData as ServerUserLogRecord[]).map((log, index) => {
  const actor = LOG_USERS[index % LOG_USERS.length];
  return {
    ...log,
    createdByUser: log.createdByUser ?? {
      ...actor,
      createdAt: log.createdAt,
    },
  };
});

export const USER_LOG_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  logId: { dbColumn: "user_logs.id", recordPaths: ["logId", "id"], type: "number" },
  logDetails: { dbColumn: "user_logs.description", recordPaths: ["description", "logDetails", "action"] },
  action: { dbColumn: "user_logs.action", recordPaths: ["action"] },
  description: { dbColumn: "user_logs.description", recordPaths: ["description", "logDetails"] },
  logLevel: { dbColumn: "user_logs.log_level", recordPaths: ["logLevel"] },
  ipAddress: { dbColumn: "user_logs.ip_address", recordPaths: ["ipAddress"] },
  userAgent: { dbColumn: "user_logs.user_agent", recordPaths: ["userAgent"] },
  sessionId: { dbColumn: "user_logs.session_id", recordPaths: ["sessionId"] },
  user: { dbColumn: "users.email", recordPaths: ["createdByUser.email", "createdAt"] },
  createdAt: { dbColumn: "user_logs.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockUserLogService = createMockEntityGridService({
  entityName: "userLogs",
  gridType: "userLogs",
  initialRows: userLogsDatabase,
  columnDbMap: USER_LOG_COLUMN_TO_DB_MAP,
});
