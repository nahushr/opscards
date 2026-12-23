import { type AddEditUserGroupProps, type AddEditUserPermissionItem, type AddEditUserProps, toast } from "@simplishelf/opscards";
import { ULTIMATE_COMPANY_PERMISSIONS } from "../../../data/ultimateCompanyPermissions";
import { fetchUserGroups, fetchUsers } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const addEditUserGroupRows = fetchUserGroups({ start: 0, end: 500 });
const addEditUserCatalogRows = fetchUsers({ start: 0, end: 500 });

const addEditUserPermissionCatalog: AddEditUserPermissionItem[] = ULTIMATE_COMPANY_PERMISSIONS.map((perm) => ({
  id: perm.permissionId,
  code: perm.permissionCode,
  name: perm.permissionName,
  category: perm.category,
  description: perm.description,
}));

const sampleAvatarUrl =
  (addEditUserCatalogRows.find((u) => typeof u.avatarUrl === "string" && u.avatarUrl.trim())?.avatarUrl as string | undefined) ??
  "https://i.pravatar.cc/200?img=12";

const crossPageGroupIds = [1, 4, 12, 17, 23, 35, 48]
  .map((index) => addEditUserGroupRows[index])
  .filter(Boolean)
  .map((row) => (row.id ?? row.userGroupId) as string | number);

export const userFormTestData = {
  userId: "USR-2048",
  firstName: "Jordan",
  lastName: "Rivera",
  fullName: "Jordan Rivera",
  email: "jordan.rivera@northstar.example",
  phone: "+15125550141",
  role: "Operations Lead",
  dateOfBirth: "1990-04-12",
  avatarUrl: sampleAvatarUrl,
  address: { nickname: "Home", streetAddress: "410 Market Street", city: "Austin", state: "TX", postalCode: "78701", country: "US" },
  addresses: [
    { nickname: "Home", streetAddress: "410 Market Street", city: "Austin", state: "TX", postalCode: "78701", country: "US" },
    { nickname: "Regional Office", streetAddress: "1200 Congress Ave", city: "Austin", state: "TX", postalCode: "78701", country: "US" },
    { nickname: "Warehouse Hub", streetAddress: "8800 Industrial Pkwy", city: "Round Rock", state: "TX", postalCode: "78681", country: "US" },
  ],
  userGroupIds: crossPageGroupIds,
  permissionCodes: [
    "ViewUser",
    "InsertUser",
    "UpdateUser",
    "ViewGroups",
    "ViewAddress",
    "InsertAddress",
    "ViewLeads",
    "InsertLeads",
  ],
  securityBadges: ["MFA Active", "Internal Staff"],
  notes: "Regional operations lead for the central fulfillment network.",
};

export const userGroupFormTestData = {
  name: "Central Operations Leads",
  description: "Coordinates fulfillment, purchase order review, and regional inventory operations.",
  notes: "Review access membership quarterly.",
};

export const addEditUserProps: AddEditUserProps = {
  userGroupRows: addEditUserGroupRows,
  userCatalog: addEditUserCatalogRows,
  permissionCatalog: addEditUserPermissionCatalog,
  testData: userFormTestData,
  testId: "add-edit-user-example",
  onSubmit: (values) => {
    logToShowcaseConsole(
      `[AddEditUser] submit: userGroupIds=${JSON.stringify(values.userGroupIds)} permissions=${values.permissionCodes.length} addresses=${values.addresses.length} payload=${JSON.stringify(values)}`,
    );
    toast.success(
      `Saved ${values.firstName} ${values.lastName} (${values.userGroupIds.length} groups, ${values.permissionCodes.length} permissions)`,
    );
  },
};

export const addEditUserGroupProps: AddEditUserGroupProps = {
  userRows: addEditUserCatalogRows,
  userGroupCatalog: addEditUserGroupRows,
  testData: userGroupFormTestData,
  testId: "add-edit-user-group-example",
  onSubmit: (values) => {
    console.log("[AddEditUserGroup] userIds:", values.userIds);
    logToShowcaseConsole(
      `[AddEditUserGroup] submit: userIds=${JSON.stringify(values.userIds)} count=${values.userIds.length}`,
    );
    toast.success(`Saved group "${values.name}" (${values.userIds.length} users)`);
  },
};
