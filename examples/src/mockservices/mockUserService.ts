import type {
  StorefrontAddressBookCardData,
  StorefrontSavedPaymentMethodCardData,
} from "@simplishelf/opscards";
import type { GridValidRowModel } from "@mui/x-data-grid";
import serverUsersData from "../data/serverUsers500.json";
import serverOrdersData from "../data/serverOrders500.json";
import serverUserProfilesData from "../data/serverUserProfiles500.json";
import serverUserAddressesData from "../data/serverUserAddresses.json";
import serverUserSavedPaymentMethodsData from "../data/serverUserSavedPaymentMethods.json";
import serverUserPermissionMembershipsData from "../data/serverUserPermissionMemberships.json";
import serverUserGroupsData from "../data/serverUserGroups500.json";
import { getGroupIdsForUser } from "./userGroupMembershipMap";
import {
  ULTIMATE_COMPANY_PERMISSIONS,
  type UltimateCompanyPermissionRecord,
} from "../data/ultimateCompanyPermissions";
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
  phone: string;
  countryCode: string;
  dateOfBirth: string;
  roleColor: string;
  resourceColors: {
    userGroups: string;
    addresses: string;
    payments: string;
    permissions: string;
  };
  userDetails: {
    id: number;
    name: string;
    email: string;
    phone: string;
    countryCode: string;
    avatarUrl?: string;
    role: string;
    roleColor: string;
    dateOfBirth: string;
  };
  userGroups: string[];
  orders: GridValidRowModel[];
  addresses: StorefrontAddressBookCardData[];
  savedPaymentMethods: StorefrontSavedPaymentMethodCardData[];
  permissions: UltimateCompanyPermissionRecord[];
  createdByUser: {
    firstName: string;
    lastName: string;
    email: string;
    createdAt: string;
  };
  accountStatus: string;
  lastLogin: string;
  actions: string[];
}

export interface MockRangeQuery {
  start?: number;
  end?: number;
  userId?: number;
}

interface UserProfileFixture {
  userId: number;
  phone: string;
  countryCode: string;
  dateOfBirth: string;
  roleColor: string;
  lastLogin: string;
  createdByUserId: number;
  isDeleted: boolean;
}
interface UserAddressFixture extends StorefrontAddressBookCardData { userId: number }
interface UserPaymentMethodFixture extends StorefrontSavedPaymentMethodCardData { userId: number }
interface UserPermissionMembershipFixture { userId: number; permissionId: number }
interface UserOrderFixture extends GridValidRowModel { customerUserId: number | null }

const DEFAULT_USER_RESOURCE_COLORS = {
  userGroups: "#0f766e",
  addresses: "#2563eb",
  payments: "#7c3aed",
  permissions: "#15803d",
};

const rawUsers = serverUsersData as ServerUserRecord[];
const profileByUserId = new Map<number, UserProfileFixture>(
  (serverUserProfilesData as UserProfileFixture[]).map((profile) => [profile.userId, profile]),
);
const groupNameById = new Map<number, string>(
  (serverUserGroupsData as Array<{ userGroupId: number; name: string }>).map((group) => [group.userGroupId, group.name]),
);
const addressesByUserId = new Map<number, StorefrontAddressBookCardData[]>();
for (const { userId, ...address } of serverUserAddressesData as UserAddressFixture[]) {
  const rows = addressesByUserId.get(userId) ?? [];
  rows.push(address);
  addressesByUserId.set(userId, rows);
}
const paymentMethodsByUserId = new Map<number, StorefrontSavedPaymentMethodCardData[]>();
for (const { userId, ...method } of serverUserSavedPaymentMethodsData as UserPaymentMethodFixture[]) {
  const rows = paymentMethodsByUserId.get(userId) ?? [];
  rows.push(method);
  paymentMethodsByUserId.set(userId, rows);
}
const permissionsById = new Map(ULTIMATE_COMPANY_PERMISSIONS.map((permission) => [permission.permissionId, permission]));
const userPermissionIds = new Map<number, number[]>();
for (const { userId, permissionId } of serverUserPermissionMembershipsData as UserPermissionMembershipFixture[]) {
  const permissionIds = userPermissionIds.get(userId) ?? [];
  permissionIds.push(permissionId);
  userPermissionIds.set(userId, permissionIds);
}
const usersById = new Map(rawUsers.map((user) => [user.userId, user]));
const ordersByUserId = new Map<number, GridValidRowModel[]>();
for (const order of serverOrdersData as UserOrderFixture[]) {
  if (order.customerUserId == null) continue;
  const rows = ordersByUserId.get(order.customerUserId) ?? [];
  rows.push(order);
  ordersByUserId.set(order.customerUserId, rows);
}

const usersDatabase: NormalizedUserGridRow[] = rawUsers.map((user) => {
  const profile = profileByUserId.get(user.userId);
  if (!profile) throw new Error(`Missing user profile fixture for userId ${user.userId}`);
  const createdByUser = usersById.get(profile.createdByUserId);
  if (!createdByUser) throw new Error(`Missing createdBy user ${profile.createdByUserId} for userId ${user.userId}`);
  const roleColor = profile.roleColor;
  return {
    ...user,
    avatarUrl: user.avatarUrl ?? "",
    id: user.userId,
    phone: profile.phone,
    countryCode: profile.countryCode,
    dateOfBirth: profile.dateOfBirth,
    roleColor,
    resourceColors: DEFAULT_USER_RESOURCE_COLORS,
    isDeleted: profile.isDeleted,
    userDetails: {
      id: user.userId,
      name: user.name,
      email: user.email,
      phone: profile.phone,
      countryCode: profile.countryCode,
      avatarUrl: user.avatarUrl || undefined,
      role: user.role,
      roleColor,
      dateOfBirth: profile.dateOfBirth,
    },
    userGroups: getGroupIdsForUser(user.userId)
      .map((groupId) => groupNameById.get(groupId))
      .filter((name): name is string => Boolean(name)),
    orders: ordersByUserId.get(user.userId) ?? [],
    addresses: addressesByUserId.get(user.userId) ?? [],
    savedPaymentMethods: paymentMethodsByUserId.get(user.userId) ?? [],
    permissions: (userPermissionIds.get(user.userId) ?? [])
      .map((permissionId) => permissionsById.get(permissionId))
      .filter((permission): permission is UltimateCompanyPermissionRecord => Boolean(permission)),
    accountStatus: user.status,
    lastLogin: profile.lastLogin,
    createdByUser: {
      firstName: createdByUser.firstName,
      lastName: createdByUser.lastName,
      email: createdByUser.email,
      createdAt: user.createdAt,
    },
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
  createdBy: { dbColumn: "users.created_by", recordPaths: ["createdByUser.email", "createdAt"] },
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
