import serverUserGroupMembershipsData from "../data/serverUserGroupMemberships.json";
import serverUsersData from "../data/serverUsers500.json";
import serverUserGroupsData from "../data/serverUserGroups500.json";

interface UserGroupMembershipRecord {
  userId: number;
  userGroupId: number;
}

const userIds = new Set((serverUsersData as Array<{ userId: number }>).map(({ userId }) => userId));
const groupIds = new Set((serverUserGroupsData as Array<{ userGroupId: number }>).map(({ userGroupId }) => userGroupId));
const userToGroupIds = new Map<number, number[]>();
const groupToUserIds = new Map<number, number[]>();

for (const userGroupId of groupIds) groupToUserIds.set(userGroupId, []);

for (const membership of serverUserGroupMembershipsData as UserGroupMembershipRecord[]) {
  if (!userIds.has(membership.userId) || !groupIds.has(membership.userGroupId)) continue;
  const groupMemberships = userToGroupIds.get(membership.userId) ?? [];
  groupMemberships.push(membership.userGroupId);
  userToGroupIds.set(membership.userId, groupMemberships);

  const userMemberships = groupToUserIds.get(membership.userGroupId) ?? [];
  userMemberships.push(membership.userId);
  groupToUserIds.set(membership.userGroupId, userMemberships);
}

/** Look up the explicit userId ↔ userGroupId foreign-key rows from the JSON fixture. */
export const getGroupIdsForUser = (userId: number): number[] => [
  ...(userToGroupIds.get(userId) ?? []),
];

/** Look up the explicit userId ↔ userGroupId foreign-key rows from the JSON fixture. */
export const getUserIdsForGroup = (groupId: number): number[] => [
  ...(groupToUserIds.get(groupId) ?? []),
];
