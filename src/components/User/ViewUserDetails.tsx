import type { GridValidRowModel } from "@mui/x-data-grid";
import Avatar from "@mui/material/Avatar";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PaymentsOutlinedIcon from "@mui/icons-material/PaymentsOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { OpsText } from "../Primitives/typography";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import {
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
} from "../Customer/StorefrontAddressBookCard";
import {
  StorefrontSavedPaymentMethodCard,
  type StorefrontSavedPaymentMethodCardData,
  type StorefrontSavedPaymentMethodCardLabels,
} from "../OrderAndShipments/StorefrontSavedPaymentMethodCard";
import { OrderGrid } from "../OrderAndShipments/OrderGrid";
import {
  PermissionCategoryCard,
  type PermissionCategoryData,
} from "./PermissionCategoryCard";
import { UserGroupGrid } from "./UserGroupGrid";
import { UsersGrid } from "./UsersGrid";
import { UserLogsGrid } from "./UserLogsGrid";
import type { UserProfileCardProps } from "./UserProfileCard";
import type { UserGroupCardLabels } from "./UserGroupCard";
import styles from "../../styles/viewProductDetails.module.scss";

export interface IdentityPermission {
  id?: string | number;
  code?: string;
  name: string;
  category?: string;
  description?: string;
  enabled?: boolean;
}

export interface IdentityMember {
  id?: string | number;
  name: string;
  email?: string;
  role?: string;
  avatarUrl?: string;
}

export interface IdentityGroup {
  id?: string | number;
  name: string;
  description?: string;
  memberCount?: number;
  permissions?: readonly (string | IdentityPermission)[];
}

export interface ViewIdentityLabels {
  title?: string;
  subtitle?: string;
  description?: string;
  information?: string;
  notes?: string;
  notesTitle?: string;
  notesSubtitle?: string;
  permissions?: string;
  permissionsTitle?: string;
  permissionsSubtitle?: string;
  groups?: string;
  groupsTitle?: string;
  groupsSubtitle?: string;
  members?: string;
  membersTitle?: string;
  membersSubtitle?: string;
  name?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  groupDescription?: string;
  addressTitle?: string;
  addressSubtitle?: string;
  userId?: string;
  role?: string;
  status?: string;
  lastLogin?: string;
  audit?: AuditTrailCardLabels;
  empty?: string;
}

export const DEFAULT_VIEW_USER_LABELS: Required<
  Pick<
    ViewIdentityLabels,
    | "title"
    | "subtitle"
    | "information"
    | "contactName"
    | "email"
    | "phone"
    | "userId"
    | "role"
    | "status"
    | "lastLogin"
    | "addressTitle"
    | "addressSubtitle"
    | "groupsTitle"
    | "groupsSubtitle"
    | "permissionsTitle"
    | "permissionsSubtitle"
    | "notesTitle"
    | "notesSubtitle"
    | "empty"
  >
> &
  Pick<ViewIdentityLabels, "audit"> = {
  title: "User account & identity",
  subtitle: "Account credentials, role assignment, and multi-factor access profile",
  information: "Personal & contact information",
  contactName: "Full name",
  email: "Email address",
  phone: "Phone number",
  userId: "User ID",
  role: "Role",
  status: "Status",
  lastLogin: "Last login",
  addressTitle: "Addresses",
  addressSubtitle: "Registered contact, billing, and shipping locations",
  groupsTitle: "Assigned groups",
  groupsSubtitle: "Role-based team memberships and inherited group scopes",
  permissionsTitle: "Permissions matrix",
  permissionsSubtitle: "Effective capability grants across catalog, fulfillment, and administration",
  notesTitle: "Internal notes",
  notesSubtitle: "Internal context for authorized administrators",
  empty: "—",
};

export const DEFAULT_VIEW_USER_GROUP_LABELS: Required<
  Pick<
    ViewIdentityLabels,
    | "title"
    | "subtitle"
    | "name"
    | "groupDescription"
    | "membersTitle"
    | "membersSubtitle"
    | "permissionsTitle"
    | "permissionsSubtitle"
    | "notesTitle"
    | "notesSubtitle"
    | "empty"
  >
> &
  Pick<ViewIdentityLabels, "audit"> = {
  title: "User group details",
  subtitle: "Team name and operational responsibility",
  name: "Group name",
  groupDescription: "Description",
  membersTitle: "Assigned members",
  membersSubtitle: "Active staff accounts belonging to this operational group",
  permissionsTitle: "Group permissions matrix",
  permissionsSubtitle: "Capability scopes granted to all members of this group",
  notesTitle: "Internal notes",
  notesSubtitle: "Internal notes, department ownership, and escalation procedures",
  empty: "—",
};

export interface ViewUserAddress {
  addressId?: string | number;
  nickname?: string;
  addressType?: string;
  nameOnAddress?: string;
  emailOnAddress?: string;
  phoneOnAddress?: string;
  streetAddress?: string;
  streetAddress2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  countryCode?: string;
  isPrimary?: boolean;
}

export interface ViewUserData {
  userId?: number | string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  role?: string;
  accountStatus?: string;
  status?: string;
  dateOfBirth?: string;
  avatarUrl?: string;
  lastLogin?: string | Date;
  address?: ViewUserAddress;
  addresses?: readonly ViewUserAddress[];
  groups?: readonly IdentityGroup[];
  permissions?: readonly IdentityPermission[];
  securityBadges?: readonly string[];
  notes?: string;
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewUserDetailsProps extends OpsViewFieldsProps {
  data?: ViewUserData;
  profile?: UserProfileCardProps;
  labels?: Partial<ViewIdentityLabels>;
  groupLabels?: UserGroupCardLabels;
  permissions?: readonly IdentityPermission[];
  groups?: readonly IdentityGroup[];
  /** Optional rows for the embedded UserGroupGrid inside the Assigned User Groups card. */
  userGroupRows?: readonly GridValidRowModel[];
  /** Optional catalog of UsersGrid rows used inside the UserGroupGrid modal. */
  userCatalog?: readonly GridValidRowModel[];
  /** Optional saved payment methods rendered via StorefrontSavedPaymentMethodCard. */
  savedPaymentMethods?: readonly StorefrontSavedPaymentMethodCardData[];
  /** Optional custom labels for StorefrontSavedPaymentMethodCard. */
  savedPaymentLabels?: StorefrontSavedPaymentMethodCardLabels;
  /** Optional rows for the embedded UserLogsGrid card. */
  userLogRows?: readonly GridValidRowModel[];
  /** Optional rows for the embedded OrderGrid card. */
  orderRows?: readonly GridValidRowModel[];
}

const roleTone = (role?: string): GridChipTone => {
  const norm = (role || "").toUpperCase();
  if (norm.includes("ADMIN")) return "purple";
  if (norm.includes("MANAGER") || norm.includes("LEAD")) return "blue";
  if (norm.includes("SALES") || norm.includes("OPS")) return "teal";
  if (norm.includes("WAREHOUSE") || norm.includes("FULFILLMENT")) return "amber";
  return "neutral";
};

const statusTone = (status?: string): GridChipTone => {
  const norm = (status || "").toUpperCase();
  if (norm.includes("ACTIVE") || norm.includes("VERIFIED")) return "green";
  if (norm.includes("PENDING") || norm.includes("INVITED")) return "amber";
  if (norm.includes("INACTIVE") || norm.includes("LOCKED") || norm.includes("SUSPENDED")) return "rose";
  return "neutral";
};

const DEFAULT_AUDIT_LABELS: AuditTrailCardLabels = {
  title: "Record activity",
  createdBy: "Created by",
  modifiedBy: "Modified by",
  emptyValue: "—",
  locale: "en-US",
  timeZone: "UTC",
};

const formatLastLogin = (value?: string | Date | null): string => {
  if (!value) return "—";
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const month = monthNames[parsed.getMonth()];
  const day = parsed.getDate();
  const year = parsed.getFullYear();
  const hours24 = parsed.getHours();
  const suffix = hours24 >= 12 ? "Pm" : "Am";
  const hours12 = hours24 % 12 || 12;
  const minutes = String(parsed.getMinutes()).padStart(2, "0");
  const seconds = String(parsed.getSeconds()).padStart(2, "0");
  return `${month} ${day}, ${year} ${hours12}:${minutes}:${seconds}${suffix}`;
};

/**
 * Enterprise View User Details component matching AddEditUser fields.
 * Reuses existing OpsCards components: Avatar, ContactDetailsCard, GridChip,
 * StorefrontAddressBookCard, UserGroupGrid, PermissionCategoryCard, and AuditTrailCard.
 */
const DEFAULT_VIEW_SAVED_PAYMENT_LABELS: StorefrontSavedPaymentMethodCardLabels = {
  savedPaymentCard: "Saved payment card",
  defaultBadge: "Default",
  showCardNumber: "Show",
  hideCardNumber: "Hide",
  cardNumberToggleAriaTemplate: "{action} full card number",
  cardholderLabel: "Cardholder",
  cardholderFallback: "Cardholder",
  expiresLabel: "Expires",
  billingAddressLabel: "Billing address",
  billingAddressFallback: "Address on file",
  emailAriaTemplate: "Email {email}",
  callAriaTemplate: "Call {phone}",
  editAction: "Edit",
  editAriaTemplate: "Edit {brand} ending in {last4}",
  editDialogTitle: "Edit saved payment method",
  editDialogDescription: "Update card details and billing address for this saved payment method.",
  cancelEditAction: "Cancel",
  saveEditAction: "Save changes",
  defaultAction: "Default",
  defaultStateAriaTemplate: "Card ending in {last4} is the default payment method",
  makeDefaultAriaTemplate: "Make card ending in {last4} default",
  removeAction: "Remove",
  removingAction: "Removing…",
  removeAriaTemplate: "Remove card ending in {last4}",
  brandNames: {
    VISA: "Visa",
    MASTERCARD: "Mastercard",
    AMEX: "American Express",
    DISCOVER: "Discover",
    DINERS_CLUB: "Diners Club",
    JCB: "JCB",
    UNIONPAY: "UnionPay",
    MAESTRO: "Maestro",
    OTHER: "Card",
  },
};

export function ViewUserDetails({
  data: directData,
  profile,
  labels: providedLabels,
  detailFields,
  permissions: propPermissions,
  groups: propGroups,
  userGroupRows: propUserGroupRows,
  userCatalog,
  savedPaymentMethods = [],
  savedPaymentLabels = DEFAULT_VIEW_SAVED_PAYMENT_LABELS,
  userLogRows = [],
  orderRows = [],
  className,
  style,
  testId = "view-user-details",
}: Readonly<ViewUserDetailsProps>): JSX.Element {
  const labels = {
    ...DEFAULT_VIEW_USER_LABELS,
    ...providedLabels,
  };
  const rootClass = className ? `${styles.root} ${className}` : styles.root;

  // Resolve data from either direct `data` prop or fallback `profile`
  const firstName = directData?.firstName ?? profile?.firstName ?? "";
  const lastName = directData?.lastName ?? profile?.lastName ?? "";
  const fullName = directData?.fullName ?? (`${firstName} ${lastName}`.trim() || "User Profile");
  const initials = `${firstName?.[0] ?? fullName?.[0] ?? "U"}${lastName?.[0] ?? ""}`.toUpperCase();
  const email = directData?.email ?? profile?.email ?? "";
  const phone = directData?.phone ?? profile?.phone ?? "";
  const role = directData?.role ?? profile?.role ?? "Staff";
  const status = directData?.accountStatus ?? directData?.status ?? "Active";
  const dateOfBirth = directData?.dateOfBirth ?? (typeof profile?.dateOfBirth === "string" ? profile.dateOfBirth : "");
  const avatarUrl = directData?.avatarUrl ?? "";
  const lastLogin = formatLastLogin(directData?.lastLogin);
  const notes = directData?.notes ?? "";
  const formattedPhone = phone ? formatOpsPhoneDisplay(phone) : undefined;

  // Normalize addresses into StorefrontAddressBookCardData[]
  const addressCards: StorefrontAddressBookCardData[] = (() => {
    if (directData?.addresses && directData.addresses.length > 0) {
      return directData.addresses.map((addr, index) => ({
        addressId: typeof addr.addressId === "number" ? addr.addressId : index + 1,
        addressType: addr.addressType ?? addr.nickname ?? `Address ${index + 1}`,
        nameOnAddress: addr.nameOnAddress ?? fullName,
        emailOnAddress: addr.emailOnAddress ?? email,
        phoneOnAddress: addr.phoneOnAddress ?? phone,
        streetAddress: addr.streetAddress,
        streetAddress2: addr.streetAddress2,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
        country: addr.country ?? "United States",
        countryCode: addr.countryCode ?? (addr.country?.length === 2 ? addr.country : "US"),
        isPrimary: addr.isPrimary ?? index === 0,
      }));
    }
    if (directData?.address) {
      return [{
        addressId: typeof directData.address.addressId === "number" ? directData.address.addressId : 1,
        addressType: directData.address.addressType ?? directData.address.nickname ?? "Primary Address",
        nameOnAddress: directData.address.nameOnAddress ?? fullName,
        emailOnAddress: directData.address.emailOnAddress ?? email,
        phoneOnAddress: directData.address.phoneOnAddress ?? phone,
        streetAddress: directData.address.streetAddress,
        streetAddress2: directData.address.streetAddress2,
        city: directData.address.city,
        state: directData.address.state,
        postalCode: directData.address.postalCode,
        country: directData.address.country ?? "United States",
        countryCode: directData.address.countryCode ?? (directData.address.country?.length === 2 ? directData.address.country : "US"),
        isPrimary: true,
      }];
    }
    if (profile?.addresses && profile.addresses.length > 0) {
      return profile.addresses.map((addr, index) => ({
        addressId: index + 1,
        addressType: typeof addr.addressNickName === "string" ? addr.addressNickName : `Address ${index + 1}`,
        nameOnAddress: fullName,
        emailOnAddress: email,
        phoneOnAddress: phone,
        streetAddress: addr.streetAddress,
        city: addr.city,
        state: addr.state,
        postalCode: addr.postalCode,
        country: addr.country ?? "United States",
        countryCode: addr.country?.length === 2 ? addr.country : "US",
        isPrimary: index === 0,
      }));
    }
    return [];
  })();

  // Normalize user groups for UserGroupGrid
  const groups = directData?.groups ?? propGroups ?? [];
  const resolvedUserGroupRows: GridValidRowModel[] = propUserGroupRows && propUserGroupRows.length > 0
    ? [...propUserGroupRows]
    : groups.map((group, index) => ({
        id: group.id ?? `grp-${index + 1}`,
        userGroupId: group.id ?? `grp-${index + 1}`,
        name: group.name,
        description: group.description ?? "",
        memberCount: group.memberCount ?? 0,
        createdBy: directData?.createdBy ?? { name: "System Admin", email: "admin@simplishelf.com" },
        createdAt: directData?.createdAt ?? "2026-01-12T09:00:00Z",
      }));

  // Group permissions into PermissionCategoryData[] for PermissionCategoryCard
  const permissions = directData?.permissions ?? propPermissions ?? [];
  const permissionCategories: PermissionCategoryData[] = (() => {
    const map = new Map<string, PermissionCategoryData["permissions"] extends readonly (infer P)[] ? P[] : never>();
    permissions.forEach((perm, index) => {
      const cat = perm.category || "General Permissions";
      const list = map.get(cat) ?? [];
      list.push({
        id: perm.id != null ? String(perm.id) : `${cat}-${index}`,
        code: perm.code,
        name: perm.name,
        description: perm.description,
        enabled: perm.enabled ?? true,
      });
      map.set(cat, list);
    });
    return Array.from(map.entries()).map(([category, perms]) => ({ category, permissions: perms }));
  })();

  const auditLabels = labels.audit ?? DEFAULT_AUDIT_LABELS;
  const createdBy = directData?.createdBy ?? { name: "System Admin", email: "admin@simplishelf.com" };
  const createdAt = directData?.createdAt ?? "2026-06-10T08:00:00.000Z";
  const modifiedBy = directData?.modifiedBy ?? { name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com" };
  const modifiedAt = directData?.modifiedAt ?? "2026-11-20T14:30:00.000Z";

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />

      {/* Master Card 1: User Profile */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PersonOutlineOutlinedIcon /> {labels.title}
          </OpsText>
          {(labels.subtitle || labels.description) && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle ?? labels.description}
            </OpsText>
          )}
        </header>

        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18, flexWrap: "wrap" }}>
          <Avatar
            src={avatarUrl || undefined}
            alt={fullName}
            sx={{
              width: 68,
              height: 68,
              bgcolor: "#e7f5ef",
              color: "#087d70",
              fontSize: 22,
              fontWeight: 700,
              border: "2px solid #dce9df",
            }}
          >
            {initials}
          </Avatar>
          <div style={{ minWidth: 0, flex: 1 }}>
            <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#173e2c" }}>
              {fullName}
            </OpsText>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, flexWrap: "wrap" }}>
              <GridChip label={role} tone={roleTone(role)} size="small" />
              <GridChip label={status} tone={statusTone(status)} size="small" />
            </div>
          </div>
        </div>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>{labels.email ?? "Email address"}</dt>
            <dd style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <EmailOutlinedIcon sx={{ fontSize: 16, color: "#087d70" }} />
              {email ? (
                <a href={`mailto:${email}`} style={{ color: "#087d70", textDecoration: "none", fontWeight: 600 }}>
                  {email}
                </a>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.phone ?? "Phone number"}</dt>
            <dd style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <PhoneOutlinedIcon sx={{ fontSize: 16, color: "#087d70" }} />
              {formattedPhone?.flag ? <span aria-hidden="true">{formattedPhone.flag}</span> : null}
              <span>{formattedPhone?.display ?? (phone || labels.empty)}</span>
            </dd>
          </div>
          <div className={styles.field}>
            <dt>Date of birth</dt>
            <dd>{dateOfBirth || labels.empty}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.lastLogin ?? "Last login"}</dt>
            <dd style={{ fontWeight: 600, color: "#334155" }}>{lastLogin}</dd>
          </div>
        </dl>
      </section>

      {/* Master Card 2: Addresses (reusing StorefrontAddressBookCard, read-only) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PlaceOutlinedIcon /> {labels.addressTitle ?? "Addresses"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.addressSubtitle ?? "Registered contact, billing, and shipping locations"}
          </OpsText>
        </header>

        {addressCards.length > 0 ? (
          <StorefrontAddressBookCard
            addresses={addressCards}
            showActions={false}
            testId={`${testId}-addresses`}
          />
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 3: User Groups (reusing UserGroupGrid) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <GroupsOutlinedIcon /> {labels.groupsTitle ?? labels.groups ?? "User groups"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.groupsSubtitle ?? "Assigned team memberships and functional groups"}
          </OpsText>
        </header>

        {resolvedUserGroupRows.length > 0 ? (
          <div style={{ width: "100%", minWidth: 0 }}>
            <UserGroupGrid
              rows={resolvedUserGroupRows}
              userCatalog={userCatalog}
              columnsConfig={{ visibleColumns: ["groupDetails", "members", "createdBy"] }}
              showActionsColumn={false}
              checkboxSelection={false}
              hideViews
              disableViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20]}
              gridPreferenceDefaultPageSize={5}
              minHeight={0}
              height={resolvedUserGroupRows.length <= 5 ? Math.max(260, 128 + resolvedUserGroupRows.length * 88) : 520}
              gridKey={`${testId}-user-groups`}
              dataTestId={`${testId}-user-groups`}
            />
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 4: Permissions (reusing PermissionCategoryCard) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <SecurityOutlinedIcon /> {labels.permissionsTitle ?? labels.permissions ?? "Permissions"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.permissionsSubtitle ?? "Granted and declined capability scopes across categories"}
          </OpsText>
        </header>

        {permissionCategories.length > 0 ? (
          <PermissionCategoryCard
            categories={permissionCategories}
            testId={`${testId}-permissions`}
          />
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 5: Saved Payments (reusing StorefrontSavedPaymentMethodCard, read-only) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PaymentsOutlinedIcon /> Saved payments
          </OpsText>
          <OpsText kind="secondary" component="p">
            Payment cards and billing methods saved on this user account
          </OpsText>
        </header>

        {savedPaymentMethods.length > 0 ? (
          <StorefrontSavedPaymentMethodCard
            methods={[...savedPaymentMethods]}
            labels={savedPaymentLabels}
            showActions={false}
          />
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 6: Orders (reusing OrderGrid, read-only) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <ShoppingBagOutlinedIcon /> Orders
          </OpsText>
          <OpsText kind="secondary" component="p">
            Storefront orders associated with this user account
          </OpsText>
        </header>

        {orderRows.length > 0 ? (
          <div style={{ width: "100%", minWidth: 0 }}>
            <OrderGrid
              rows={[...orderRows]}
              showActionsColumn={false}
              checkboxSelection={false}
              hideViews
              disableViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              autoSizeColumns={false}
              pageSizeOptions={[5, 10, 20]}
              gridPreferenceDefaultPageSize={5}
              minHeight={0}
              height={orderRows.length <= 5 ? Math.max(280, 136 + orderRows.length * 100) : 580}
              gridKey={`${testId}-orders`}
              dataTestId={`${testId}-orders`}
            />
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 7: User Logs (reusing UserLogsGrid, read-only) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <HistoryOutlinedIcon /> User logs
          </OpsText>
          <OpsText kind="secondary" component="p">
            Activity history, authentication events, and session telemetry
          </OpsText>
        </header>

        {userLogRows.length > 0 ? (
          <div style={{ width: "100%", minWidth: 0 }}>
            <UserLogsGrid
              rows={[...userLogRows]}
              showActionsColumn={false}
              checkboxSelection={false}
              hideViews
              disableViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20]}
              gridPreferenceDefaultPageSize={5}
              minHeight={0}
              height={userLogRows.length <= 5 ? Math.max(280, 136 + userLogRows.length * 96) : 560}
              gridKey={`${testId}-user-logs`}
              dataTestId={`${testId}-user-logs`}
            />
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 8: Internal Notes */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <NotesOutlinedIcon /> {labels.notesTitle ?? labels.notes ?? "Internal notes"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.notesSubtitle ?? "Internal account context for authorized administrators"}
          </OpsText>
        </header>

        <div className={styles.note}>
          <div
            style={{
              padding: 16,
              borderRadius: 10,
              backgroundColor: "#f9fbf9",
              border: "1px solid #e2ebe4",
              color: "#334e3f",
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
            }}
          >
            {notes ? notes : <span className={styles.empty}>{labels.empty}</span>}
          </div>
        </div>
      </section>

      {/* Master Card 6: Audit Trail */}
      <AuditTrailCard
        labels={auditLabels}
        createdBy={createdBy}
        createdAt={createdAt}
        modifiedBy={modifiedBy}
        modifiedAt={modifiedAt}
      />
    </article>
  );
}

export interface ViewUserGroupDetailsData {
  id?: number | string;
  groupId?: number | string;
  name: string;
  description?: string;
  notes?: string;
  status?: string;
  memberCount?: number;
  members?: readonly IdentityMember[];
  permissions?: readonly (string | IdentityPermission)[];
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewUserGroupDetailsProps extends OpsViewFieldsProps {
  data: ViewUserGroupDetailsData;
  labels?: Partial<ViewIdentityLabels>;
  /** Optional rows for the embedded UsersGrid inside the Assigned members card. */
  userRows?: readonly GridValidRowModel[];
  /** Optional catalog of UserGroupGrid rows used inside the UsersGrid modal. */
  userGroupCatalog?: readonly GridValidRowModel[];
}

/**
 * Enterprise View User Group Details component.
 * Structured with User group details, Assigned members (reusing UsersGrid),
 * Internal notes, and Audit Trail.
 */
export function ViewUserGroupDetails({
  data,
  labels: providedLabels,
  detailFields,
  userRows: propUserRows,
  userGroupCatalog,
  className,
  style,
  testId = "view-user-group-details",
}: Readonly<ViewUserGroupDetailsProps>): JSX.Element {
  const labels = {
    ...DEFAULT_VIEW_USER_GROUP_LABELS,
    ...providedLabels,
  };
  const rootClass = className ? `${styles.root} ${className}` : styles.root;

  const members = data.members ?? [];
  const resolvedUserRows: GridValidRowModel[] = propUserRows && propUserRows.length > 0
    ? [...propUserRows]
    : members.map((member, index) => ({
        id: member.id ?? `usr-${index + 1}`,
        userId: member.id ?? `usr-${index + 1}`,
        fullName: member.name,
        email: member.email ?? "",
        role: member.role ?? "Staff",
        avatarUrl: member.avatarUrl,
        status: "Active",
        createdBy: data.createdBy ?? { name: "System Admin", email: "admin@simplishelf.com" },
        createdAt: data.createdAt ?? "2026-05-12T10:00:00.000Z",
      }));

  const auditLabels = labels.audit ?? DEFAULT_AUDIT_LABELS;
  const createdBy = data.createdBy ?? { name: "System Admin", email: "admin@simplishelf.com" };
  const createdAt = data.createdAt ?? "2026-05-12T10:00:00.000Z";
  const modifiedBy = data.modifiedBy ?? { name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com" };
  const modifiedAt = data.modifiedAt ?? "2026-11-18T16:15:00.000Z";

  const format = (val: unknown) => (val != null && val !== "" ? String(val) : labels.empty);

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />

      {/* Master Card 1: User group details */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <GroupsOutlinedIcon /> {labels.title ?? "User group details"}
          </OpsText>
          {(labels.subtitle || labels.description) && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle ?? labels.description}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field} style={{ gridColumn: "1 / -1" }}>
            <dt>{labels.name ?? "Group name"}</dt>
            <dd style={{ fontWeight: 700, fontSize: "1.05rem" }}>{format(data.name)}</dd>
          </div>
          <div className={styles.field} style={{ gridColumn: "1 / -1" }}>
            <dt>{labels.groupDescription ?? "Description"}</dt>
            <dd style={{ fontWeight: 500, color: "#475569", lineHeight: 1.6 }}>
              {format(data.description)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Master Card 2: Assigned members (reusing UsersGrid, no checkboxes) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PeopleAltOutlinedIcon /> {labels.membersTitle ?? labels.members ?? "Assigned members"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.membersSubtitle ?? "Active user accounts currently assigned to this operational group"}
          </OpsText>
        </header>

        {resolvedUserRows.length > 0 ? (
          <div style={{ width: "100%", minWidth: 0 }}>
            <UsersGrid
              rows={resolvedUserRows}
              userGroupCatalog={userGroupCatalog}
              columnsConfig={{ visibleColumns: ["userDetails", "statusAndLastLogin", "resources", "createdBy"] }}
              showActionsColumn={false}
              checkboxSelection={false}
              hideViews
              disableViews
              defaultViewsOpen={false}
              hideIncludeDeleted
              embedded
              embeddedFrame={false}
              workspacePadding="none"
              columnHeaderHeight={72}
              pageSizeOptions={[5, 10, 20]}
              gridPreferenceDefaultPageSize={5}
              minHeight={0}
              height={resolvedUserRows.length <= 5 ? Math.max(260, 128 + resolvedUserRows.length * 100) : 560}
              gridKey={`${testId}-members-users`}
              dataTestId={`${testId}-members-users`}
            />
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 3: Internal notes */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <NotesOutlinedIcon /> {labels.notesTitle ?? labels.notes ?? "Internal notes"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.notesSubtitle ?? "Internal notes, department ownership, and escalation procedures"}
          </OpsText>
        </header>

        <div className={styles.note}>
          <div
            style={{
              padding: 16,
              borderRadius: 10,
              backgroundColor: "#f9fbf9",
              border: "1px solid #e2ebe4",
              color: "#334e3f",
              fontSize: 14,
              lineHeight: 1.6,
              whiteSpace: "pre-wrap",
            }}
          >
            {data.notes ? data.notes : <span className={styles.empty}>{labels.empty}</span>}
          </div>
        </div>
      </section>

      {/* Master Card 5: Audit Trail */}
      <AuditTrailCard
        labels={auditLabels}
        createdBy={createdBy}
        createdAt={createdAt}
        modifiedBy={modifiedBy}
        modifiedAt={modifiedAt}
      />
    </article>
  );
}
