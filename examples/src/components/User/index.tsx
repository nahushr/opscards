import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildUsersDashboard } from "../executiveDashboardsDataPart2";
import { makeMcpGuide } from "../mcpGuides";
import { storefrontAddressBookCardApiDoc } from "./apiDoc/storefrontaddressbookcard-api";
import { storefrontAddressBookCardProps } from "./data";
import StorefrontAddressBookCardExample from "./components/StorefrontAddressBookCardExample";
import storefrontAddressBookCardCode from "./components/StorefrontAddressBookCardExample.tsx?raw";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  mockPermissionService,
  mockUserGroupService,
  mockUserLogService,
  mockUserService,
} from "../../mockservices";
import {
  addEditUserApiDoc,
  addEditUserGroupApiDoc,
  gridAuditCellApiDoc,
  loginOpsCardApiDoc,
  forgotPasswordCardApiDoc,
  confirmUserCardApiDoc,
  permissionCategoryCardApiDoc,
  permissionsGridApiDoc,
  userGroupGridApiDoc,
  userLogsGridApiDoc,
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
  permissionCategoryCardProps,
  viewUserDetailsProps,
  viewUserGroupDetailsProps,
  loginOpsCardProps,
  forgotPasswordCardProps,
  confirmUserCardProps,
} from "./data";

import UsersGridExample from "./components/UsersGridExample";
import GridActivityCellExample from "./components/GridActivityCellExample";
import GridSessionTelemetryCellExample from "./components/GridSessionTelemetryCellExample";
import UserGroupGridExample from "./components/UserGroupGridExample";
import PermissionsGridExample from "./components/PermissionsGridExample";
import UserLogsGridExample from "./components/UserLogsGridExample";
import ViewUserDetailsExample from "./components/ViewUserDetailsExample";
import ViewUserGroupDetailsExample from "./components/ViewUserGroupDetailsExample";
import AddEditUserExample from "./components/AddEditUserExample";
import AddEditUserGroupExample from "./components/AddEditUserGroupExample";
import PermissionCategoryCardExample from "./components/PermissionCategoryCardExample";
import GridUserAndRoleCellExample from "./components/GridUserAndRoleCellExample";
import GridAuditCellExample from "./components/GridAuditCellExample";
import LoginOpsCardExample from "./components/LoginOpsCardExample";
import ForgotPasswordCardExample from "./components/ForgotPasswordCardExample";
import ConfirmUserCardExample from "./components/ConfirmUserCardExample";

import usersGridCode from "./components/UsersGridExample.tsx?raw";
import gridActivityCellCode from "./components/GridActivityCellExample.tsx?raw";
import gridSessionTelemetryCellCode from "./components/GridSessionTelemetryCellExample.tsx?raw";
import userGroupGridCode from "./components/UserGroupGridExample.tsx?raw";
import permissionsGridCode from "./components/PermissionsGridExample.tsx?raw";
import userLogsGridCode from "./components/UserLogsGridExample.tsx?raw";
import viewUserDetailsCode from "./components/ViewUserDetailsExample.tsx?raw";
import viewUserGroupDetailsCode from "./components/ViewUserGroupDetailsExample.tsx?raw";
import addEditUserCode from "./components/AddEditUserExample.tsx?raw";
import addEditUserGroupCode from "./components/AddEditUserGroupExample.tsx?raw";
import permissionCategoryCardCode from "./components/PermissionCategoryCardExample.tsx?raw";
import gridUserAndRoleCellCode from "./components/GridUserAndRoleCellExample.tsx?raw";
import gridAuditCellCode from "./components/GridAuditCellExample.tsx?raw";
import { contactDetailsCardComponent } from "../Miscellaneous/contactDetailsCard";
import loginOpsCardCode from "./components/LoginOpsCardExample.tsx?raw";
import forgotPasswordCardCode from "./components/ForgotPasswordCardExample.tsx?raw";
import confirmUserCardCode from "./components/ConfirmUserCardExample.tsx?raw";

export const userComponents: ComponentDoc[] = [
  {
    id: "user-identity-executive-dashboard",
    name: "UserIdentityExecutiveDashboard",
    category: "User",
    description: "Executive identity dashboard showing active and inactive users and groups, role and department coverage, audit-event levels and actions, and available group-member links.",
    tags: ["Dashboard", "Executive", "Users", "Identity", "Roles"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven account-status, user-group, audit activity, role, and department snapshot computed from user, group, and log records." }],
    dataPreview: buildUsersDashboard(),
    code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildUsersDashboard } from "../executiveDashboardsDataPart2";\n\nexport default function UserIdentityExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildUsersDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildUsersDashboard()} />,
  },
  {
    ...loginOpsCardApiDoc,
    category: "User",
    dataPreview: { ...loginOpsCardProps },
    code: loginOpsCardCode,
    render: () => <LoginOpsCardExample />,
  },
  {
    ...forgotPasswordCardApiDoc,
    category: "User",
    dataPreview: { ...forgotPasswordCardProps },
    code: forgotPasswordCardCode,
    render: () => <ForgotPasswordCardExample />,
  },
  {
    ...confirmUserCardApiDoc,
    category: "User",
    dataPreview: { ...confirmUserCardProps },
    code: confirmUserCardCode,
    render: () => <ConfirmUserCardExample />,
  },
  {
    ...gridAuditCellApiDoc,
    category: "User",
    dataPreview: { ...gridAuditCellProps },
    code: gridAuditCellCode,
    render: () => <GridAuditCellExample />,
  },
  {
    ...permissionCategoryCardApiDoc,
    category: "User",
    dataPreview: { ...permissionCategoryCardProps },
    code: permissionCategoryCardCode,
    render: () => <PermissionCategoryCardExample />,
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
    id: "grid-activity-cell",
    name: "GridActivityCell",
    category: "User",
    description: "Reusable audit activity cell displaying the event action, severity level chip, and description. Reused inside UserLogsGrid.",
    tags: ["User", "Audit", "Activity", "Logs", "Grid Cells"],
    props: [
      { name: "action", type: "string", required: false, description: "Event action identifier (e.g. USER_AUTHENTICATION)." },
      { name: "description", type: "string", required: false, description: "Human-readable description of the event." },
      { name: "level", type: "string", required: false, description: "Log severity level (INFO, WARN, ERROR, SUCCESS)." },
      { name: "levelColor", type: "string", required: false, description: "Optional explicit color override for the level chip." },
    ],
    dataPreview: { sampleLog: mockUserLogService.getAllRowsSnapshot()[0] },
    code: gridActivityCellCode,
    render: () => <GridActivityCellExample />,
  },
  {
    id: "grid-session-telemetry-cell",
    name: "GridSessionTelemetryCell",
    category: "User",
    description: "Reusable session & network telemetry cell displaying IP address, session ID (with one-click copy), and summarized user agent with full tooltip. Reused inside UserLogsGrid.",
    tags: ["User", "Session", "Network", "IP", "Telemetry", "Grid Cells"],
    props: [
      { name: "ipAddress", type: "string", required: false, description: "Client IP address with one-click copy." },
      { name: "sessionId", type: "string", required: false, description: "Active session identifier with one-click copy." },
      { name: "userAgent", type: "string", required: false, description: "Raw user-agent string summarized by browser/OS with full tooltip." },
    ],
    dataPreview: { sampleLog: mockUserLogService.getAllRowsSnapshot()[0] },
    code: gridSessionTelemetryCellCode,
    render: () => <GridSessionTelemetryCellExample />,
  },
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
    ...storefrontAddressBookCardApiDoc,
    category: "User",
    dataPreview: { ...storefrontAddressBookCardProps },
    code: storefrontAddressBookCardCode,
    render: () => <StorefrontAddressBookCardExample />,
  },
  {
    ...contactDetailsCardComponent,
    category: "User",
  },
];

export const userCategory: FeatureGroup = {
  id: "User",
  name: "User & Identity",
  icon: "users",
  badge: `${userComponents.length} Cards`,
  description: "User administration grids, identity details, security roles, permission matrices, storefront address books, and authentication forms.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "users",
    "opscards-users",
    "User & Identity manages user directories, groups, RBAC permission matrices, audit logs, and executive workforce analytics. Connect AI to User & Identity only (--scope users) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: userComponents,
};
