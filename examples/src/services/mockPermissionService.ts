import { ULTIMATE_COMPANY_PERMISSIONS } from "../data/ultimateCompanyPermissions";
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

const LONG_DESCRIPTION_SUFFIX =
  " This policy is audited on every administrative change, logged to the immutable activity trail, and enforced across all storefront, API, and back-office endpoints assigned to the user's active security groups. Revoking this permission immediately invalidates cached session capabilities on the next request.";

const permissionsDatabase: ServerPermissionRecord[] = ULTIMATE_COMPANY_PERMISSIONS.map((perm, index) => ({
  ...perm,
  description: index % 3 === 0 ? `${perm.description}${LONG_DESCRIPTION_SUFFIX}` : perm.description,
}));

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
