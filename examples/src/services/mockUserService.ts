import type {
  StorefrontAddressBookCardData,
  StorefrontSavedPaymentMethodCardData,
} from "@simplishelf/opscards";
import serverUsersData from "../data/serverUsers500.json";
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

const PHONE_SAMPLES: Array<{ countryCode: string; phone: string; country: string; city: string; state: string; postal: string }> = [
  { countryCode: "US", phone: "+1 (512) 555-0184", country: "United States", city: "Austin", state: "TX", postal: "78701" },
  { countryCode: "CA", phone: "+1 (416) 555-0192", country: "Canada", city: "Toronto", state: "ON", postal: "M5V 2T6" },
  { countryCode: "GB", phone: "+44 20 7946 0958", country: "United Kingdom", city: "London", state: "England", postal: "SW1A 1AA" },
  { countryCode: "US", phone: "+1 (206) 555-0147", country: "United States", city: "Seattle", state: "WA", postal: "98101" },
  { countryCode: "IN", phone: "+91 98201 55412", country: "India", city: "Mumbai", state: "MH", postal: "400001" },
];

const CARD_BRANDS = ["visa", "mastercard", "amex", "discover"] as const;

export const ROLE_COLOR_MAP: Record<string, string> = {
  "Catalog Manager": "#0f766e",
  "Inventory Analyst": "#2563eb",
  "Fulfillment Lead": "#d97706",
  "Operations Director": "#7c3aed",
  "Merchandising Specialist": "#db2777",
  "Warehouse Supervisor": "#0891b2",
};

const FALLBACK_ROLE_COLORS = ["#0f766e", "#2563eb", "#d97706", "#7c3aed", "#db2777", "#0891b2", "#15803d", "#b45309"];

const DEFAULT_USER_RESOURCE_COLORS = {
  userGroups: "#0f766e",
  addresses: "#2563eb",
  payments: "#7c3aed",
  permissions: "#15803d",
};

const rawUsers = serverUsersData as ServerUserRecord[];
const groupNameById = new Map<number, string>(
  (serverUserGroupsData as Array<{ userGroupId: number; name: string }>).map((g) => [g.userGroupId, g.name]),
);

const resolveUserPermissions = (role: string, index: number): UltimateCompanyPermissionRecord[] => {
  const lower = role.toLowerCase();
  if (lower.includes("admin") || lower.includes("owner")) {
    return ULTIMATE_COMPANY_PERMISSIONS;
  }
  if (lower.includes("manager") || lower.includes("lead") || lower.includes("director")) {
    return ULTIMATE_COMPANY_PERMISSIONS.filter(
      (p) => !p.permissionCode.startsWith("Delete") && p.permissionCode !== "ViewLogs",
    );
  }
  const count = 16 + (index % 24);
  return ULTIMATE_COMPANY_PERMISSIONS.slice(0, count);
};

const ADDRESS_TYPES = ["HOME", "WORK", "SHIPPING", "BILLING", "OFFICE", "WAREHOUSE"] as const;
const STREET_NAMES = ["Congress Ave", "Market St", "Commerce Pkwy", "Oak Blvd", "Sunset Way", "Harbor Dr", "Pine St", "Elm Ave", "Main St", "Broadway"];

const buildUserAddresses = (
  user: ServerUserRecord,
  sample: typeof PHONE_SAMPLES[number],
  index: number,
): StorefrontAddressBookCardData[] => {
  const count = 20 + (index % 6); // 20–25 addresses per user
  return Array.from({ length: count }, (_, i) => {
    const loc = PHONE_SAMPLES[(index + i) % PHONE_SAMPLES.length];
    return {
      addressId: user.userId * 100 + i + 1,
      addressType: ADDRESS_TYPES[i % ADDRESS_TYPES.length],
      isPrimary: i === 0,
      streetAddress: `${100 + ((index * 17 + i * 31) % 880)} ${STREET_NAMES[(index + i) % STREET_NAMES.length]}`,
      streetAddress2: i % 2 === 0 ? `Apt ${100 + ((index + i * 7) % 400)}` : `Suite ${200 + ((index + i * 5) % 300)}`,
      city: i === 0 ? sample.city : loc.city,
      state: i === 0 ? sample.state : loc.state,
      postalCode: i === 0 ? sample.postal : loc.postal,
      country: i === 0 ? sample.country : loc.country,
      countryCode: i === 0 ? sample.countryCode : loc.countryCode,
      nameOnAddress: user.name,
      emailOnAddress: user.email,
      phoneOnAddress: loc.phone,
    };
  });
};

const CARD_NICKNAMES = ["Primary card", "Backup card", "Business card", "Travel card", "Team expense", "Procurement card", "Corporate card", "Storefront card"];

const buildUserPaymentMethods = (
  user: ServerUserRecord,
  sample: typeof PHONE_SAMPLES[number],
  index: number,
): StorefrontSavedPaymentMethodCardData[] => {
  const count = 20 + ((index * 3) % 6); // 20–25 saved payment methods per user
  return Array.from({ length: count }, (_, i) => {
    const brand = CARD_BRANDS[(index + i) % CARD_BRANDS.length];
    const loc = PHONE_SAMPLES[(index + i) % PHONE_SAMPLES.length];
    const last4 = String(1000 + ((user.userId * 137 + i * 521) % 9000));
    return {
      savedPaymentMethodId: user.userId * 100 + i + 1,
      id: user.userId * 100 + i + 1,
      cardBrand: brand,
      last4,
      expiryMonth: ((index + i) % 12) + 1,
      expiryYear: 2027 + ((index + i) % 6),
      isDefault: i === 0,
      cardholderName: user.name,
      nickname: `${CARD_NICKNAMES[i % CARD_NICKNAMES.length]} #${i + 1}`,
      billingAddress: {
        name: user.name,
        email: user.email,
        line1: `${100 + ((index * 17 + i * 29) % 880)} ${STREET_NAMES[(index + i) % STREET_NAMES.length]}`,
        city: i === 0 ? sample.city : loc.city,
        region: i === 0 ? sample.state : loc.state,
        postalCode: i === 0 ? sample.postal : loc.postal,
        country: i === 0 ? sample.country : loc.country,
        countryCode: i === 0 ? sample.countryCode : loc.countryCode,
        phone: loc.phone,
      },
    };
  });
};

const usersDatabase: NormalizedUserGridRow[] = rawUsers.map((user, index) => {
  const createdMs = Date.parse(user.createdAt) || Date.UTC(2026, 0, 1);
  const lastLoginMs = createdMs + ((index % 30) + 1) * 86400000 + (index % 12) * 3600000;
  const sample = PHONE_SAMPLES[index % PHONE_SAMPLES.length];
  const dobYear = 1976 + (index % 25);
  const dobMonth = String((index % 12) + 1).padStart(2, "0");
  const dobDay = String((index % 28) + 1).padStart(2, "0");
  const dateOfBirth = `${dobYear}-${dobMonth}-${dobDay}`;
  // Provide distinct profile photos for ~2/3 of users; leave remaining blank for initials avatar fallback.
  const avatarUrl = index % 3 !== 2 ? `https://i.pravatar.cc/160?img=${(index % 70) + 1}` : "";
  const roleColor = ROLE_COLOR_MAP[user.role] ?? FALLBACK_ROLE_COLORS[index % FALLBACK_ROLE_COLORS.length];

  return {
    ...user,
    avatarUrl,
    id: user.userId,
    phone: sample.phone,
    countryCode: sample.countryCode,
    dateOfBirth,
    roleColor,
    resourceColors: DEFAULT_USER_RESOURCE_COLORS,
    isDeleted: user.isDeleted ?? index % 25 === 24,
    userDetails: {
      id: user.userId,
      name: user.name,
      email: user.email,
      phone: sample.phone,
      countryCode: sample.countryCode,
      avatarUrl: avatarUrl || undefined,
      role: user.role,
      roleColor,
      dateOfBirth,
    },
    userGroups: getGroupIdsForUser(user.userId)
      .map((gid) => groupNameById.get(gid))
      .filter((name): name is string => Boolean(name)),
    addresses: buildUserAddresses(user, sample, index),
    savedPaymentMethods: buildUserPaymentMethods(user, sample, index),
    permissions: resolveUserPermissions(user.role, index),
    accountStatus: user.status,
    lastLogin: new Date(lastLoginMs).toISOString(),
    createdByUser: {
      firstName: index % 2 === 0 ? "Sofia" : "Marcus",
      lastName: index % 2 === 0 ? "Bennett" : "Vance",
      email: index % 2 === 0 ? "sofia.bennett@simplishelf.com" : "marcus.vance@simplishelf.com",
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
