import permissionCatalogData from "./ultimateCompanyPermissions.json";

export interface UltimateCompanyPermissionRecord {
  id: number;
  permissionId: number;
  permissionName: string;
  permissionCode: string;
  category: string;
  description: string;
  isDeleted: boolean;
  actions: string[];
}

/** Permission catalog is fixture data; this module only provides the shared TypeScript contract. */
export const ULTIMATE_COMPANY_PERMISSIONS = permissionCatalogData as UltimateCompanyPermissionRecord[];
