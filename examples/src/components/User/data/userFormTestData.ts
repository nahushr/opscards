import { type AddEditUserGroupProps, type AddEditUserProps, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const userFormTestData = {
  userId: "USR-2048",
  firstName: "Jordan",
  lastName: "Rivera",
  fullName: "Jordan Rivera",
  email: "jordan.rivera@northstar.example",
  phone: "+15125550141",
  role: "Operations Lead",
  accountStatus: "Active",
  dateOfBirth: "1990-04-12",
  lastLogin: "2026-11-23T14:30",
  address: { nickname: "Home", streetAddress: "410 Market Street", city: "Austin", state: "TX", postalCode: "78701", country: "US" },
  groupNames: ["Operations Leads"],
  permissionCodes: ["ORDER_READ", "ORDER_APPROVE"],
  securityBadges: ["MFA Active", "Internal Staff"],
  notes: "Regional operations lead for the central fulfillment network.",
};

export const userGroupFormTestData = {
  name: "Central Operations Leads",
  description: "Coordinates fulfillment, purchase order review, and regional inventory operations.",
  status: "Active",
  memberCount: 2,
  memberNames: ["Jordan Rivera", "Elena Rostova"],
  permissionCodes: ["ORDER_READ", "ORDER_ALLOCATE", "PURCHASE_ORDER_APPROVE"],
  notes: "Review access membership quarterly.",
};

export const addEditUserProps: AddEditUserProps = {
  testData: userFormTestData,
  testId: "add-edit-user-example",
  onSubmit: (values) => {
    logToShowcaseConsole(`[AddEditUser] submit: ${JSON.stringify(values)}`);
    toast.success(`Saved user ${values.firstName} ${values.lastName}`);
  },
};

export const addEditUserGroupProps: AddEditUserGroupProps = {
  testData: userGroupFormTestData,
  testId: "add-edit-user-group-example",
  onSubmit: (values) => {
    logToShowcaseConsole(`[AddEditUserGroup] submit: ${JSON.stringify(values)}`);
    toast.success(`Saved group "${values.name}"`);
  },
};
