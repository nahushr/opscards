import serverUserGroupsData from "../data/serverUserGroups500.json";
import serverUsersData from "../data/serverUsers500.json";
import { getUserIdsForGroup } from "./userGroupMembershipMap";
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
  createdByUser: {
    firstName: string;
    lastName: string;
    email: string;
    createdAt: string;
  };
  actions: string[];
}

const rawGroups = serverUserGroupsData as ServerUserGroupRecord[];
const usersById = new Map(
  (serverUsersData as Array<{ userId: number; firstName: string; lastName: string; email: string }>).map((user) => [user.userId, user]),
);

const userGroupsDatabase: NormalizedUserGroupRow[] = rawGroups.map((group) => {
  const mappedUserIds = getUserIdsForGroup(group.userGroupId);
  const createdBy = usersById.get(group.createdByUserId);
  return {
    ...group,
    id: group.userGroupId,
    groupDetails: group.name,
    memberUserIds: mappedUserIds,
    members: mappedUserIds.length,
    createdByUser: {
      firstName: createdBy?.firstName ?? "",
      lastName: createdBy?.lastName ?? "",
      email: createdBy?.email ?? "",
      createdAt: group.createdAt,
    },
    actions: ["view", "edit", "share", "delete"],
  };
});

export const USER_GROUP_COLUMN_TO_DB_MAP: DbColumnMappingTable = {
  id: { dbColumn: "user_groups.id", recordPaths: ["id", "userGroupId"], type: "number" },
  groupDetails: { dbColumn: "user_groups.name", recordPaths: ["name", "groupDetails", "description"] },
  name: { dbColumn: "user_groups.name", recordPaths: ["name", "groupDetails"] },
  description: { dbColumn: "user_groups.description", recordPaths: ["description"] },
  members: { dbColumn: "user_groups.member_count", recordPaths: ["members"], type: "number" },
  permissions: { dbColumn: "user_groups.permissions", recordPaths: ["permissions"] },
  status: { dbColumn: "user_groups.status", recordPaths: ["status"] },
  createdBy: { dbColumn: "users.email", recordPaths: ["createdByUser.email", "createdAt"] },
  createdAt: { dbColumn: "user_groups.created_at", recordPaths: ["createdAt"], type: "date" },
};

export const mockUserGroupService = createMockEntityGridService({
  entityName: "userGroups",
  gridType: "userGroups",
  initialRows: userGroupsDatabase,
  columnDbMap: USER_GROUP_COLUMN_TO_DB_MAP,
});

export function fetchUserGroups(start = 0, end = 500): NormalizedUserGroupRow[] {
  return userGroupsDatabase.slice(Math.max(0, start), Math.min(userGroupsDatabase.length, end));
}
