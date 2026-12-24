import { createElement } from "react";
import { ULTIMATE_COMPANY_PERMISSIONS } from "../../../data/ultimateCompanyPermissions";
import { fetchOrders, fetchUserGroups, fetchUsers, mockUserLogService } from "../../../mockservices";
import {
  toast,
  type GridAuditCellProps,
  type GridUserDetailsCellProps,
  type LoginOpsCardProps,
  type ForgotPasswordCardProps,
  type ConfirmUserCardProps,
  type PermissionCardProps,
  type PermissionCategoryCardProps,
  type StorefrontAddressBookCardProps,
  type UserGroupCardProps,
  type ViewUserDetailsProps,
  type ViewUserGroupDetailsProps,
} from "@simplishelf/opscards";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import {
  sampleGridAudit,
  sampleGridUser,
  sampleGridUserAddressLabels,
  sampleLoginCard,
  sampleStorefrontAddresses,
  sampleStorefrontAddressBookLabels,
  sampleUserGroup,
} from "./legacy-data";
import {
  samplePermissionCategories,
  samplePermissions,
  sampleViewUserData,
  sampleViewUserGroupData,
} from "./userviews-data";

const viewUserGroupRows = fetchUserGroups({ start: 0, end: 10 });
const viewUserCatalogRows = fetchUsers({ start: 0, end: 500 });
const viewUserEnabledCodes = new Set([
  "ViewUser",
  "InsertUser",
  "UpdateUser",
  "ViewGroups",
  "ViewAddress",
  "InsertAddress",
  "ViewLeads",
  "InsertLeads",
]);

const viewUserOrderRows = fetchOrders({ start: 0, end: 15 });
const viewUserLogRows = mockUserLogService.getAllRowsSnapshot().slice(0, 15);
const viewUserSavedPaymentMethods = (
  viewUserCatalogRows.find((u) => Array.isArray(u.savedPaymentMethods) && u.savedPaymentMethods.length > 0)
    ?.savedPaymentMethods as ViewUserDetailsProps["savedPaymentMethods"]
)?.slice(0, 4) ?? [];

export const viewUserDetailsProps: ViewUserDetailsProps = {
  data: {
    ...sampleViewUserData,
    permissions: ULTIMATE_COMPANY_PERMISSIONS.map((perm) => ({
      id: perm.permissionId,
      code: perm.permissionCode,
      name: perm.permissionName,
      category: perm.category,
      description: perm.description,
      enabled: viewUserEnabledCodes.has(perm.permissionCode),
    })),
  },
  userGroupRows: viewUserGroupRows,
  userCatalog: viewUserCatalogRows,
  savedPaymentMethods: viewUserSavedPaymentMethods,
  orderRows: viewUserOrderRows,
  userLogRows: viewUserLogRows,
  testId: "view-user-details-example",
};

export const viewUserGroupDetailsProps: ViewUserGroupDetailsProps = {
  data: sampleViewUserGroupData,
  userRows: viewUserCatalogRows.slice(0, 12),
  userGroupCatalog: fetchUserGroups({ start: 0, end: 500 }),
  testId: "view-user-group-details-example",
};

export const loginOpsCardProps: LoginOpsCardProps = {
  logo: createElement("img", { src: sampleLoginCard.logoSrc, alt: "SimpliShelf" }),
  tagline: sampleLoginCard.tagline,
  title: sampleLoginCard.title,
  subtitle: sampleLoginCard.subtitle,
  defaultEmail: sampleLoginCard.email,
  emailInputTestId: "login-ops-card-email-input",
  passwordInputTestId: "login-ops-card-password-input",
  rememberMeTestId: "login-ops-card-remember-me",
  forgotPasswordTestId: "login-ops-card-forgot-password",
  submitTestId: "login-ops-card-submit",
  testId: "login-ops-card-example",
  onForgotPassword: () => {
    toast.info("Password reset requested");
  },
  onSubmit: (event) => {
    event.preventDefault();
    toast.success("Signed in");
  },
};

export const forgotPasswordCardProps: ForgotPasswordCardProps = {
  data: { email: "alex.morgan@northstar.example" },
  icons: {
    brand: createElement("img", {
      src: sampleLoginCard.logoSrc,
      alt: "SimpliShelf",
      style: { maxHeight: 38, width: "auto", objectFit: "contain" },
    }),
  },
  onSubmit: ({ email }) => toast.success(`Reset instructions sent to ${email}`),
  onBackToSignIn: () => toast.info("Back to sign in"),
  testId: "forgot-password-card-example",
};

export const confirmUserCardProps: ConfirmUserCardProps = {
  data: {
    status: "success",
    email: "alex.morgan@northstar.example",
    message: "Email confirmed successfully. Your account is ready to use.",
  },
  onAction: () => toast.info("Go to sign in"),
  testId: "confirm-user-card-example",
};

export const userGroupCardProps: UserGroupCardProps = {
  ...sampleUserGroup,
  icon: createElement(GroupsOutlined, { fontSize: "small" }),
  testId: "user-group-card-example",
};

export const permissionCardProps: PermissionCardProps = {
  permissions: ULTIMATE_COMPANY_PERMISSIONS.slice(0, 8).map((perm) => ({
    id: String(perm.permissionId),
    code: perm.permissionCode,
    name: perm.permissionName,
    description: perm.description,
    enabled: !perm.isDeleted,
  })),
  testId: "permission-card-example",
};

export const permissionCategoryCardProps: PermissionCategoryCardProps = {
  categories: Array.from(
    ULTIMATE_COMPANY_PERMISSIONS.slice(0, 36).reduce((map, perm, index) => {
      const entry = {
        id: String(perm.permissionId),
        code: perm.permissionCode,
        name: perm.permissionName,
        description: perm.description,
        enabled: index % 3 !== 2,
      };
      const existing = map.get(perm.category);
      if (existing) existing.push(entry);
      else map.set(perm.category, [entry]);
      return map;
    }, new Map<string, Array<{ id: string; code: string; name: string; description: string; enabled: boolean }>>()),
  ).map(([category, permissions]) => ({
    id: category.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    category,
    permissions,
  })),
  testId: "permission-category-card-example",
};

export const storefrontAddressBookCardProps: StorefrontAddressBookCardProps = {
  addresses: sampleStorefrontAddresses,
  labels: sampleStorefrontAddressBookLabels,
  typeIcon: "⌂",
  testId: "storefront-address-book-card-example",
  onOpenContact: (href) => toast.info(`Contact link: ${href}`),
  onEdit: (address) => toast.info(`Edit address #${String(address.addressId)}`),
  onMakeDefault: (address) => toast.info(`Default address updated to ${address.addressType ?? "address"}`),
  onRemove: (address) => toast.info(`Address #${String(address.addressId)} removed`),
};

export const gridUserDetailsCellProps: GridUserDetailsCellProps = {
  user: sampleGridUser,
  addressLabels: sampleGridUserAddressLabels,
  card: true,
  testId: "grid-user-details-cell-example",
};

export const gridAuditCellProps: GridAuditCellProps = {
  items: [
    {
      actor: {
        name: sampleGridAudit.actor.name,
        email: sampleGridAudit.actor.email,
        phone: "+15125550184",
        countryCode: "US",
        avatarUrl: sampleGridAudit.actor.avatarUrl,
      },
      timestamp: sampleGridAudit.timestamp,
    },
    {
      actor: {
        name: "Marcus Vance",
        email: "marcus.vance@simplishelf.com",
        phone: "+14165550192",
        countryCode: "CA",
      },
      timestamp: "2026-11-22T15:45:00Z",
    },
    {
      actor: {
        name: "Elena Rostova",
        email: "elena.rostova@simplishelf.com",
        phone: "+442079460958",
        countryCode: "GB",
      },
      timestamp: "2026-11-24T09:15:00Z",
    },
  ],
  card: true,
  testId: "grid-audit-cell-example",
};
