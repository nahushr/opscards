import { createElement } from "react";
import { ULTIMATE_COMPANY_PERMISSIONS } from "../../../data/ultimateCompanyPermissions";
import {
  toast,
  type GridAuditCellProps,
  type GridShippingAddressCellProps,
  type GridUserDetailsCellProps,
  type LoginOpsCardProps,
  type PermissionCardProps,
  type PermissionCategoryCardProps,
  type StorefrontAddressBookCardProps,
  type UserGroupCardProps,
  type UserProfileCardProps,
  type UserProfileCardCustomField,
  type ViewUserDetailsProps,
  type ViewUserGroupDetailsProps,
} from "@simplishelf/opscards";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import PhoneOutlined from "@mui/icons-material/PhoneOutlined";
import {
  sampleGridAudit,
  sampleGridShippingAddress,
  sampleGridShippingAddressLabels,
  sampleGridUser,
  sampleGridUserAddressLabels,
  sampleLoginCard,
  sampleStorefrontAddresses,
  sampleStorefrontAddressBookLabels,
  sampleUser,
  sampleUserGroup,
  sampleUserProfileCardLabels,
  sampleUserProfileCardSubtitle,
  sampleUserProfileCardTitle,
} from "./legacy-data";
import {
  profileCustomFieldRecords,
  profileFieldLayout,
  samplePermissionCategories,
  samplePermissions,
  sampleViewUserData,
  sampleViewUserGroupData,
} from "./userviews-data";

export const viewUserDetailsProps: ViewUserDetailsProps = {
  data: sampleViewUserData,
  testId: "view-user-details-example",
};

export const viewUserGroupDetailsProps: ViewUserGroupDetailsProps = {
  data: sampleViewUserGroupData,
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

export const userProfileCardProps: UserProfileCardProps = {
  title: sampleUserProfileCardTitle,
  subtitle: sampleUserProfileCardSubtitle,
  firstName: sampleUser.firstName,
  lastName: sampleUser.lastName,
  role: sampleUser.role,
  email: sampleUser.email,
  phone: sampleUser.phone,
  dateOfBirth: sampleUser.dateOfBirth,
  columns: 4,
  fieldLayout: profileFieldLayout,
  labels: sampleUserProfileCardLabels,
  customFields: [
    { ...profileCustomFieldRecords[0], icon: createElement(BadgeOutlined, { fontSize: "small" }) },
    { ...profileCustomFieldRecords[1], icon: createElement(PhoneOutlined, { fontSize: "small" }) },
  ] satisfies UserProfileCardCustomField[],
  addresses: sampleUser.addresses,
  testId: "user-profile-card-example",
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
  categories: samplePermissionCategories,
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
  ...sampleGridAudit,
  card: true,
  testId: "grid-audit-cell-example",
};

export const gridShippingAddressCellProps: GridShippingAddressCellProps = {
  data: sampleGridShippingAddress,
  labels: sampleGridShippingAddressLabels,
  card: true,
  testId: "grid-shipping-address-cell-example",
};
