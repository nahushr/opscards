import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  mockPermissionService,
  mockUserGroupService,
  mockUserLogService,
  mockUserService,
} from "../../services";
import {
  addEditUserApiDoc,
  addEditUserGroupApiDoc,
  gridAuditCellApiDoc,
  gridShippingAddressCellApiDoc,
  gridUserDetailsCellApiDoc,
  loginOpsCardApiDoc,
  permissionCardApiDoc,
  permissionCategoryCardApiDoc,
  permissionsGridApiDoc,
  storefrontAddressBookCardApiDoc,
  userGroupCardApiDoc,
  userGroupGridApiDoc,
  userLogsGridApiDoc,
  userProfileCardApiDoc,
  usersGridApiDoc,
  viewUserDetailsApiDoc,
  viewUserGroupDetailsApiDoc,
} from "./apiDoc";
import {
  PERMISSIONS_GRID_API_ENDPOINTS,
  USER_GROUP_GRID_API_ENDPOINTS,
  USER_LOGS_GRID_API_ENDPOINTS,
  USERS_GRID_API_ENDPOINTS,
  permissionsGridProps,
  userGroupGridProps,
  userLogsGridProps,
  usersGridProps,
  addEditUserProps,
  addEditUserGroupProps,
  gridAuditCellProps,
  gridShippingAddressCellProps,
  gridUserDetailsCellProps,
  loginOpsCardProps,
  permissionCardProps,
  permissionCategoryCardProps,
  storefrontAddressBookCardProps,
  userGroupCardProps,
  userProfileCardProps,
  viewUserDetailsProps,
  viewUserGroupDetailsProps,
} from "./data";

import UsersGridExample from "./components/UsersGridExample";
import UserGroupGridExample from "./components/UserGroupGridExample";
import PermissionsGridExample from "./components/PermissionsGridExample";
import UserLogsGridExample from "./components/UserLogsGridExample";
import ViewUserDetailsExample from "./components/ViewUserDetailsExample";
import ViewUserGroupDetailsExample from "./components/ViewUserGroupDetailsExample";
import AddEditUserExample from "./components/AddEditUserExample";
import AddEditUserGroupExample from "./components/AddEditUserGroupExample";
import LoginOpsCardExample from "./components/LoginOpsCardExample";
import UserProfileCardExample from "./components/UserProfileCardExample";
import UserGroupCardExample from "./components/UserGroupCardExample";
import PermissionCardExample from "./components/PermissionCardExample";
import PermissionDetailsCellExample from "./components/PermissionDetailsCellExample";
import PermissionCategoryCardExample from "./components/PermissionCategoryCardExample";
import StorefrontAddressBookCardExample from "./components/StorefrontAddressBookCardExample";
import GridUserDetailsCellExample from "./components/GridUserDetailsCellExample";
import GridUserAndRoleCellExample from "./components/GridUserAndRoleCellExample";
import GridAuditCellExample from "./components/GridAuditCellExample";
import GridShippingAddressCellExample from "./components/GridShippingAddressCellExample";

import usersGridCode from "./components/UsersGridExample.tsx?raw";
import userGroupGridCode from "./components/UserGroupGridExample.tsx?raw";
import permissionsGridCode from "./components/PermissionsGridExample.tsx?raw";
import userLogsGridCode from "./components/UserLogsGridExample.tsx?raw";
import viewUserDetailsCode from "./components/ViewUserDetailsExample.tsx?raw";
import viewUserGroupDetailsCode from "./components/ViewUserGroupDetailsExample.tsx?raw";
import addEditUserCode from "./components/AddEditUserExample.tsx?raw";
import addEditUserGroupCode from "./components/AddEditUserGroupExample.tsx?raw";
import loginOpsCardCode from "./components/LoginOpsCardExample.tsx?raw";
import userProfileCardCode from "./components/UserProfileCardExample.tsx?raw";
import userGroupCardCode from "./components/UserGroupCardExample.tsx?raw";
import permissionCardCode from "./components/PermissionCardExample.tsx?raw";
import permissionDetailsCellCode from "./components/PermissionDetailsCellExample.tsx?raw";
import permissionCategoryCardCode from "./components/PermissionCategoryCardExample.tsx?raw";
import storefrontAddressBookCardCode from "./components/StorefrontAddressBookCardExample.tsx?raw";
import gridUserDetailsCellCode from "./components/GridUserDetailsCellExample.tsx?raw";
import gridUserAndRoleCellCode from "./components/GridUserAndRoleCellExample.tsx?raw";
import gridAuditCellCode from "./components/GridAuditCellExample.tsx?raw";
import gridShippingAddressCellCode from "./components/GridShippingAddressCellExample.tsx?raw";

export const userComponents: ComponentDoc[] = [
  {
    ...usersGridApiDoc,
    category: "User",
    dataPreview: {
      ...usersGridProps,
      endpoints: USERS_GRID_API_ENDPOINTS,
      activeViews: mockUserService.getInitialViews(),
      sampleUserRow: mockUserService.getAllRowsSnapshot()[0],
    },
    code: usersGridCode,
    render: () => <UsersGridExample />,
  },
  {
    ...userGroupGridApiDoc,
    category: "User",
    dataPreview: {
      ...userGroupGridProps,
      endpoints: USER_GROUP_GRID_API_ENDPOINTS,
      activeViews: mockUserGroupService.getInitialViews(),
      sampleUserGroupRow: mockUserGroupService.getAllRowsSnapshot()[0],
    },
    code: userGroupGridCode,
    render: () => <UserGroupGridExample />,
  },
  {
    ...permissionsGridApiDoc,
    category: "User",
    dataPreview: {
      ...permissionsGridProps,
      endpoints: PERMISSIONS_GRID_API_ENDPOINTS,
      activeViews: mockPermissionService.getInitialViews(),
      samplePermissionRow: mockPermissionService.getAllRowsSnapshot()[0],
    },
    code: permissionsGridCode,
    render: () => <PermissionsGridExample />,
  },
  {
    ...userLogsGridApiDoc,
    category: "User",
    dataPreview: {
      ...userLogsGridProps,
      endpoints: USER_LOGS_GRID_API_ENDPOINTS,
      activeViews: mockUserLogService.getInitialViews(),
      sampleUserLogRow: mockUserLogService.getAllRowsSnapshot()[0],
    },
    code: userLogsGridCode,
    render: () => <UserLogsGridExample />,
  },
  {
    ...viewUserDetailsApiDoc,
    category: "User",
    dataPreview: { ...viewUserDetailsProps },
    code: viewUserDetailsCode,
    render: () => <ViewUserDetailsExample />,
  },
  {
    ...viewUserGroupDetailsApiDoc,
    category: "User",
    dataPreview: { ...viewUserGroupDetailsProps },
    code: viewUserGroupDetailsCode,
    render: () => <ViewUserGroupDetailsExample />,
  },
  {
    ...addEditUserApiDoc,
    category: "User",
    dataPreview: { ...addEditUserProps },
    code: addEditUserCode,
    render: () => <AddEditUserExample />,
  },
  {
    ...addEditUserGroupApiDoc,
    category: "User",
    dataPreview: { ...addEditUserGroupProps },
    code: addEditUserGroupCode,
    render: () => <AddEditUserGroupExample />,
  },
  {
    ...loginOpsCardApiDoc,
    category: "User",
    dataPreview: { ...loginOpsCardProps },
    code: loginOpsCardCode,
    render: () => <LoginOpsCardExample />,
  },
  {
    ...userProfileCardApiDoc,
    category: "User",
    dataPreview: { ...userProfileCardProps },
    code: userProfileCardCode,
    render: () => <UserProfileCardExample />,
  },
  {
    ...userGroupCardApiDoc,
    category: "User",
    dataPreview: { ...userGroupCardProps },
    code: userGroupCardCode,
    render: () => <UserGroupCardExample />,
  },
  {
    ...permissionCardApiDoc,
    category: "User",
    dataPreview: { ...permissionCardProps },
    code: permissionCardCode,
    render: () => <PermissionCardExample />,
  },
  {
    id: "permission-details-cell",
    name: "PermissionDetailsCell",
    category: "User",
    description: "Self-contained permission details cell combining name, code pill, category chip, and truncated description with a local 'See more' modal.",
    tags: ["Permission", "Security", "Category", "Modal", "Grid Cells"],
    props: [
      { name: "name", type: "string", required: true, description: "Human-readable permission name." },
      { name: "code", type: "string", required: false, description: "Machine-readable permission code." },
      { name: "category", type: "string", required: false, description: "Permission category chip label." },
      { name: "description", type: "string", required: false, description: "Full description text (truncates with 'See more' modal above limit)." },
      { name: "descriptionPreviewLimit", type: "number", required: false, default: "140", description: "Character threshold before truncating description." },
    ],
    dataPreview: { samplePermission: mockPermissionService.getAllRowsSnapshot()[0] },
    code: permissionDetailsCellCode,
    render: () => <PermissionDetailsCellExample />,
  },
  {
    ...permissionCategoryCardApiDoc,
    category: "User",
    dataPreview: { ...permissionCategoryCardProps },
    code: permissionCategoryCardCode,
    render: () => <PermissionCategoryCardExample />,
  },
  {
    ...storefrontAddressBookCardApiDoc,
    category: "User",
    dataPreview: { ...storefrontAddressBookCardProps },
    code: storefrontAddressBookCardCode,
    render: () => <StorefrontAddressBookCardExample />,
  },
  {
    ...gridUserDetailsCellApiDoc,
    category: "User",
    dataPreview: { ...gridUserDetailsCellProps },
    code: gridUserDetailsCellCode,
    render: () => <GridUserDetailsCellExample />,
  },
  {
    id: "grid-user-and-role-cell",
    name: "GridUserAndRoleCell",
    category: "User",
    description: "First column cell of UsersGrid combining avatar identity, email, phone with country flag, DOB, and a unique data-driven role chip.",
    tags: ["User", "Role", "Avatar", "DOB", "Phone", "Grid Cells"],
    props: [
      { name: "value", type: "unknown", required: false, description: "User details object passed to GridUserDetailsCell." },
      { name: "row", type: "Record<string, unknown>", required: false, description: "Full grid row containing role, roleColor, phone, countryCode, and dateOfBirth." },
      { name: "roleColor", type: "string", required: false, description: "Explicit color for the role chip (falls back to row.roleColor)." },
      { name: "showAvatar", type: "boolean", required: false, description: "Show avatar image or initials fallback." },
    ],
    dataPreview: { sampleUser: mockUserService.getAllRowsSnapshot()[0] },
    code: gridUserAndRoleCellCode,
    render: () => <GridUserAndRoleCellExample />,
  },
  {
    ...gridAuditCellApiDoc,
    category: "User",
    dataPreview: { ...gridAuditCellProps },
    code: gridAuditCellCode,
    render: () => <GridAuditCellExample />,
  },
  {
    ...gridShippingAddressCellApiDoc,
    category: "User",
    dataPreview: { ...gridShippingAddressCellProps },
    code: gridShippingAddressCellCode,
    render: () => <GridShippingAddressCellExample />,
  },
];

export const userCategory: FeatureGroup = {
  id: "User",
  name: "User & Identity",
  icon: "users",
  badge: `${userComponents.length} Cards`,
  description: "User administration grids, identity details, security roles, permission matrices, storefront address books, and authentication forms.",
  components: userComponents,
};
