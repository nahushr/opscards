import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import SecurityOutlinedIcon from "@mui/icons-material/SecurityOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import BadgeOutlinedIcon from "@mui/icons-material/BadgeOutlined";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { OpsText } from "../Primitives/typography";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import type { UserProfileCardProps } from "./UserProfileCard";
import type { UserGroupCardLabels } from "./UserGroupCard";
import styles from "../../styles/viewProductDetails.module.scss";

export interface IdentityPermission {
  id?: string | number;
  code?: string;
  name: string;
  category?: string;
  description?: string;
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
  userId: "User ID",
  role: "Role",
  status: "Status",
  lastLogin: "Last login",
  addressTitle: "Primary address",
  addressSubtitle: "Registered billing and dispatch address on file",
  groupsTitle: "Assigned groups",
  groupsSubtitle: "Role-based team memberships and inherited group scopes",
  permissionsTitle: "Permissions matrix",
  permissionsSubtitle: "Effective capability grants across catalog, fulfillment, and administration",
  notesTitle: "Administrative notes",
  notesSubtitle: "Security compliance remarks and escalation guidance",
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
  title: "User group & access scope",
  subtitle: "Operational team profile, membership roster, and inherited capability grants",
  name: "Group name",
  groupDescription: "Description",
  membersTitle: "Assigned members",
  membersSubtitle: "Active staff accounts belonging to this operational group",
  permissionsTitle: "Group permissions matrix",
  permissionsSubtitle: "Capability scopes granted to all members of this group",
  notesTitle: "Operational guidelines & notes",
  notesSubtitle: "Administrative guidelines, department ownership, and escalation procedures",
  empty: "—",
};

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
  lastLogin?: string | Date;
  address?: {
    nickname?: string;
    streetAddress?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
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

/**
 * Enterprise View User Details component matching SimpliShelf-Admin standards.
 * Structured with master cards for Personal Identity & Status, Primary Address,
 * Assigned Groups, Permissions Matrix, Administrative Notes, and Audit Trail.
 */
export function ViewUserDetails({
  data: directData,
  profile,
  labels: providedLabels,
  detailFields,
  permissions: propPermissions,
  groups: propGroups,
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
  const userId = directData?.userId ?? "1001";
  const firstName = directData?.firstName ?? profile?.firstName ?? "";
  const lastName = directData?.lastName ?? profile?.lastName ?? "";
  const fullName = directData?.fullName ?? (`${firstName} ${lastName}`.trim() || "User Profile");
  const email = directData?.email ?? profile?.email ?? "";
  const phone = directData?.phone ?? profile?.phone ?? "";
  const role = directData?.role ?? profile?.role ?? "Administrator";
  const status = directData?.accountStatus ?? directData?.status ?? "Active";
  const dateOfBirth = directData?.dateOfBirth ?? (typeof profile?.dateOfBirth === "string" ? profile.dateOfBirth : "");
  const lastLogin = directData?.lastLogin ? String(directData.lastLogin) : "Nov 22, 2026, 12:45 PM UTC";
  const notes = directData?.notes ?? "User granted elevated corporate administration credentials with multi-factor hardware security key enforcement.";
  const securityBadges = directData?.securityBadges ?? ["MFA Active", "SSO Verified", "Internal Staff"];

  const address = directData?.address ?? (profile?.addresses && profile.addresses[0] ? {
    nickname: profile.addresses[0].addressNickName,
    streetAddress: profile.addresses[0].streetAddress,
    city: profile.addresses[0].city,
    state: profile.addresses[0].state,
    postalCode: profile.addresses[0].postalCode,
    country: profile.addresses[0].country,
  } : undefined);

  const groups = directData?.groups ?? propGroups ?? [
    { id: 1, name: "Store managers", description: "Regional storefront operations and catalog management", memberCount: 12 },
    { id: 2, name: "Operations Leads", description: "Order fulfillment, warehouse dispatch, and shipping coordination", memberCount: 8 },
  ];

  const permissions = directData?.permissions ?? propPermissions ?? [
    { id: 1, code: "CATALOG_PRODUCT_MANAGE", name: "Manage Products", category: "Catalog & Products", description: "Create, edit, and organize product variants and inventory." },
    { id: 2, code: "ORDER_FULL_ACCESS", name: "Fulfillment & Orders", category: "Orders & Shipping", description: "Process customer purchase orders and release shipments." },
    { id: 3, code: "USER_ADMIN_READ_WRITE", name: "User Administration", category: "Identity & Security", description: "Manage team accounts, access roles, and permission matrix." },
    { id: 4, code: "REPORTS_EXPORT", name: "Export Financial Reports", category: "Reporting & Analytics", description: "Download ledger, tax reports, and operational analytics." },
  ];

  const auditLabels = labels.audit ?? DEFAULT_AUDIT_LABELS;
  const createdBy = directData?.createdBy ?? { name: "System Admin", email: "admin@simplishelf.com" };
  const createdAt = directData?.createdAt ?? "2026-06-10T08:00:00.000Z";
  const modifiedBy = directData?.modifiedBy ?? { name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com" };
  const modifiedAt = directData?.modifiedAt ?? "2026-11-20T14:30:00.000Z";

  const format = (val: unknown) => (val != null && val !== "" ? String(val) : labels.empty);

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {/* Master Card 1: User Profile & Security Status */}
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

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>{labels.userId ?? "User ID"}</dt>
            <dd style={{ color: "#087d70", fontWeight: 700, fontSize: "1.05rem" }}>
              #{typeof userId === "number" ? `USR-${userId}` : String(userId)}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>Full Name</dt>
            <dd style={{ fontWeight: 700, fontSize: "1.05rem" }}>{format(fullName)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.role ?? "Role"}</dt>
            <dd>
              <GridChip label={role} tone={roleTone(role)} size="medium" />
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.status ?? "Account Status"}</dt>
            <dd>
              <GridChip label={status} tone={statusTone(status)} size="medium" />
            </dd>
          </div>
          <div className={styles.field}>
            <dt>Email Address</dt>
            <dd>
              {email ? (
                <a
                  href={`mailto:${email}`}
                  style={{
                    color: "#087d70",
                    textDecoration: "none",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <EmailOutlinedIcon style={{ fontSize: 16 }} />
                  {email}
                </a>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>Phone Number</dt>
            <dd>
              {phone ? (
                <a
                  href={`tel:${phone}`}
                  style={{
                    color: "#087d70",
                    textDecoration: "none",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <PhoneOutlinedIcon style={{ fontSize: 16 }} />
                  {phone}
                </a>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
          {dateOfBirth && (
            <div className={styles.field}>
              <dt>Date of Birth</dt>
              <dd>{dateOfBirth}</dd>
            </div>
          )}
          <div className={styles.field}>
            <dt>{labels.lastLogin ?? "Last Login"}</dt>
            <dd style={{ fontWeight: 600, color: "#334155" }}>{lastLogin}</dd>
          </div>
        </dl>

        {securityBadges.length > 0 && (
          <div className={styles.flags}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#6a7e71", display: "inline-flex", alignItems: "center", gap: 4, marginRight: 6 }}>
              <BadgeOutlinedIcon fontSize="inherit" /> Badges:
            </span>
            {securityBadges.map((badge, idx) => (
              <GridChip key={idx} label={badge} tone="teal" size="small" />
            ))}
          </div>
        )}
      </section>

      {/* Master Card 2: Primary Address & Office Location */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PlaceOutlinedIcon /> {labels.addressTitle ?? "Assigned Address & Location"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.addressSubtitle ?? "Primary workplace, residence, and regional jurisdiction"}
          </OpsText>
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>Street Address</dt>
            <dd style={{ fontWeight: 600 }}>{format(address?.streetAddress)}</dd>
          </div>
          <div className={styles.field}>
            <dt>City</dt>
            <dd>{format(address?.city)}</dd>
          </div>
          <div className={styles.field}>
            <dt>State / Province</dt>
            <dd>{format(address?.state)}</dd>
          </div>
          <div className={styles.field}>
            <dt>Postal Code</dt>
            <dd>{format(address?.postalCode)}</dd>
          </div>
          <div className={styles.field}>
            <dt>Country</dt>
            <dd>{format(address?.country ?? "United States")}</dd>
          </div>
        </dl>
      </section>

      {/* Master Card 3: Assigned User Groups */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <GroupsOutlinedIcon /> {labels.groupsTitle ?? labels.groups ?? "Assigned User Groups"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.groupsSubtitle ?? "Departmental group memberships and assigned functional teams"}
          </OpsText>
        </header>

        {groups.length > 0 ? (
          <div className={styles.richGrid}>
            {groups.map((group, index) => (
              <div key={group.id ?? index} className={styles.richValue}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                  <h4 style={{ margin: 0, color: "#1e293b", fontWeight: 700 }}>{group.name}</h4>
                  {group.memberCount != null && (
                    <GridChip label={`${group.memberCount} members`} tone="blue" size="small" />
                  )}
                </div>
                {group.description && (
                  <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.5 }}>
                    {group.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 4: Assigned Permissions Matrix */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <SecurityOutlinedIcon /> {labels.permissionsTitle ?? labels.permissions ?? "Assigned Permissions"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.permissionsSubtitle ?? "Direct role capabilities and group-inherited access privileges"}
          </OpsText>
        </header>

        {permissions.length > 0 ? (
          <div className={styles.richGrid}>
            {permissions.map((perm, index) => (
              <div key={perm.id ?? index} className={styles.richValue}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
                  <h4 style={{ margin: 0, color: "#087d70", fontWeight: 700 }}>{perm.name}</h4>
                  {perm.category && (
                    <GridChip label={perm.category} tone="purple" size="small" />
                  )}
                </div>
                {perm.code && (
                  <code style={{ display: "block", fontSize: 11, color: "#64748b", fontFamily: "monospace", marginBottom: 6 }}>
                    {perm.code}
                  </code>
                )}
                {perm.description && (
                  <p style={{ margin: 0, fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
                    {perm.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 5: Internal Notes */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <NotesOutlinedIcon /> {labels.notesTitle ?? labels.notes ?? "Notes & Security Comments"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.notesSubtitle ?? "Administrative remarks, hardware provisioning records, and access logs"}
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
}

/**
 * Enterprise View User Group Details component matching SimpliShelf-Admin standards.
 * Structured with master cards for Group Profile & Purpose, Assigned Members,
 * Group Permissions Matrix, Operational Guidelines & Notes, and Audit Trail.
 */
export function ViewUserGroupDetails({
  data,
  labels: providedLabels,
  detailFields,
  className,
  style,
  testId = "view-user-group-details",
}: Readonly<ViewUserGroupDetailsProps>): JSX.Element {
  const labels = {
    ...DEFAULT_VIEW_USER_GROUP_LABELS,
    ...providedLabels,
  };
  const rootClass = className ? `${styles.root} ${className}` : styles.root;

  const groupId = data.id ?? data.groupId ?? "GRP-101";
  const members = data.members ?? [
    { id: 1, name: "Sofia Bennett", email: "sofia.bennett@simplishelf.com", role: "Store Manager" },
    { id: 2, name: "Marcus Vance", email: "marcus.vance@simplishelf.com", role: "Assistant Manager" },
    { id: 3, name: "Jordan Rivera", email: "jordan.rivera@simplishelf.com", role: "Operations Lead" },
  ];

  const permissions = data.permissions?.map((p, idx) => {
    if (typeof p === "string") {
      return { id: idx + 1, name: p, code: `PERMISSION_${idx + 1}`, description: `Allows authorized members to access ${p.toLowerCase()} operations.` };
    }
    return p;
  }) ?? [
    { id: 1, name: "Storefront Catalog Access", code: "CATALOG_READ_WRITE", category: "Catalog", description: "Manage products, price lists, and inventory allocations for regional storefronts." },
    { id: 2, name: "Customer Orders Review", code: "ORDER_VIEW_PROCESS", category: "Orders", description: "Review customer purchase orders and release shipments to logistics hubs." },
  ];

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
      {/* Master Card 1: Group Profile & Purpose */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <GroupsOutlinedIcon /> {labels.title}
          </OpsText>
          {(labels.subtitle || labels.description) && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle ?? labels.description}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>Group ID</dt>
            <dd style={{ color: "#087d70", fontWeight: 700, fontSize: "1.05rem" }}>
              #{typeof groupId === "number" ? `GRP-${groupId}` : String(groupId)}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.name ?? "Group Name"}</dt>
            <dd style={{ fontWeight: 700, fontSize: "1.05rem" }}>{format(data.name)}</dd>
          </div>
          <div className={styles.field}>
            <dt>Total Members</dt>
            <dd>
              <GridChip label={`${members.length} members`} tone="blue" size="medium" />
            </dd>
          </div>
          <div className={styles.field}>
            <dt>Operational Status</dt>
            <dd>
              <GridChip label={data.status ?? "Active"} tone="green" size="medium" />
            </dd>
          </div>
          <div className={styles.field} style={{ gridColumn: "1 / -1" }}>
            <dt>{labels.groupDescription ?? "Description"}</dt>
            <dd style={{ fontWeight: 500, color: "#475569", lineHeight: 1.6 }}>
              {format(data.description)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Master Card 2: Assigned Group Members */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PeopleAltOutlinedIcon /> {labels.membersTitle ?? labels.members ?? "Assigned Group Members"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.membersSubtitle ?? "Active user accounts currently assigned to this operational group"}
          </OpsText>
        </header>

        {members.length > 0 ? (
          <div className={styles.richGrid}>
            {members.map((member, index) => (
              <div key={member.id ?? index} className={styles.richValue} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    backgroundColor: "#e8f5ec",
                    color: "#087d70",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: "0.95rem",
                    flexShrink: 0,
                  }}
                >
                  {member.name[0]?.toUpperCase() ?? "U"}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#1e293b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {member.name}
                  </div>
                  {member.email && (
                    <div style={{ fontSize: 12, color: "#64748b", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {member.email}
                    </div>
                  )}
                  {member.role && (
                    <div style={{ marginTop: 4 }}>
                      <GridChip label={member.role} tone="neutral" size="small" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 3: Group Permissions Matrix */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <SecurityOutlinedIcon /> {labels.permissionsTitle ?? labels.permissions ?? "Group Permissions Matrix"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.permissionsSubtitle ?? "Access privileges and capabilities automatically granted to all members"}
          </OpsText>
        </header>

        {permissions.length > 0 ? (
          <div className={styles.richGrid}>
            {permissions.map((perm, index) => (
              <div key={perm.id ?? index} className={styles.richValue}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6, flexWrap: "wrap", gap: 6 }}>
                  <h4 style={{ margin: 0, color: "#087d70", fontWeight: 700 }}>{perm.name}</h4>
                  {perm.category && (
                    <GridChip label={perm.category} tone="purple" size="small" />
                  )}
                </div>
                {perm.code && (
                  <code style={{ display: "block", fontSize: 11, color: "#64748b", fontFamily: "monospace", marginBottom: 6 }}>
                    {perm.code}
                  </code>
                )}
                {perm.description && (
                  <p style={{ margin: 0, fontSize: 13, color: "#475569", lineHeight: 1.5 }}>
                    {perm.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <span className={styles.empty}>{labels.empty}</span>
        )}
      </section>

      {/* Master Card 4: Operating Guidelines & Notes */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <NotesOutlinedIcon /> {labels.notesTitle ?? labels.notes ?? "Operational Guidelines & Notes"}
          </OpsText>
          <OpsText kind="secondary" component="p">
            {labels.notesSubtitle ?? "Administrative guidelines, department ownership, and escalation procedures"}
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
