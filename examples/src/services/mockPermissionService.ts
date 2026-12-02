import serverPermissionsData from "../data/serverPermissions.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

export interface ServerPermissionRecord {
  id: number;
  permissionId: number;
  permissionName: string;
  permissionCode: string;
  category: string;
  description: string;
  isDeleted?: boolean;
  actions: string[];
}

const permissionsDatabase: ServerPermissionRecord[] = serverPermissionsData as ServerPermissionRecord[];

export const PERMISSION_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  permissionId: { dbColumn: "permissions.id", recordPaths: ["permissionId", "id"], type: "number" },
  permissionName: { dbColumn: "permissions.name", recordPaths: ["permissionName"] },
  permissionCode: { dbColumn: "permissions.code", recordPaths: ["permissionCode"] },
  category: { dbColumn: "permissions.category", recordPaths: ["category"] },
  description: { dbColumn: "permissions.description", recordPaths: ["description"] },
};

export const mockPermissionService = createMockEntityGridService({
  entityName: "permissions",
  gridType: "permissions",
  initialRows: permissionsDatabase,
  columnDbMap: PERMISSION_COLUMN_TO_DB_MAP,
});
