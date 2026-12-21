import serverUserGroupsData from "../data/serverUserGroups100.json";
import { createMockEntityGridService, type DbColumnMappingTable } from "./mockGridQueryHelper";

export interface ServerUserGroupRecord {
  userGroupId: number;
  name: string;
  description: string;
  role: string;
  permissions: string[];
  memberUserIds: number[];
  status: string;
  createdByUserId: number;
  createdAt: string;
  isDeleted?: boolean;
}

export interface NormalizedUserGroupRow extends ServerUserGroupRecord {
  id: number;
  groupDetails: string;
  members: number;
  actions: string[];
}

const rawGroups = serverUserGroupsData as ServerUserGroupRecord[];

const userGroupsDatabase: NormalizedUserGroupRow[] = rawGroups.map((group, index) => ({
  ...group,
  id: group.userGroupId,
  groupDetails: group.name,
  members: Array.isArray(group.memberUserIds) ? group.memberUserIds.length : 0,
  isDeleted: group.isDeleted ?? index % 20 === 19,
  actions: ["view", "edit", "share", "delete"],
}));

export const USER_GROUP_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  id: { dbColumn: "user_groups.id", recordPaths: ["id", "userGroupId"], type: "number" },
  groupDetails: { dbColumn: "user_groups.name", recordPaths: ["name", "groupDetails", "description"] },
  name: { dbColumn: "user_groups.name", recordPaths: ["name", "groupDetails"] },
  description: { dbColumn: "user_groups.description", recordPaths: ["description"] },
  members: { dbColumn: "user_groups.member_count", recordPaths: ["members"], type: "number" },
  permissions: { dbColumn: "user_groups.permissions", recordPaths: ["permissions"] },
  status: { dbColumn: "user_groups.status", recordPaths: ["status"] },
  createdAt: { dbColumn: "user_groups.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockUserGroupService = createMockEntityGridService({
  entityName: "userGroups",
  gridType: "userGroups",
  initialRows: userGroupsDatabase,
  columnDbMap: USER_GROUP_COLUMN_TO_DB_MAP,
});

export function fetchUserGroups(start = 0, end = 10): NormalizedUserGroupRow[] {
  return userGroupsDatabase.slice(Math.max(0, start), Math.min(userGroupsDatabase.length, end));
}
