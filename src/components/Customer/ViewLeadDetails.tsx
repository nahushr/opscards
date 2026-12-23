import type { CSSProperties } from "react";
import Avatar from "@mui/material/Avatar";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { ClientCard } from "./ClientCard";
import {
  StorefrontAddressBookCard,
  type StorefrontAddressBookCardData,
} from "./StorefrontAddressBookCard";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import { formatOpsPhoneDisplay } from "../../utils/formatters";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewLeadAddress {
  addressId?: number | string;
  addressType?: string;
  nickname?: string;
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

export interface ViewLeadAgent {
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
}

export interface ViewLeadColoredLabel {
  label: string;
  color?: string;
}

/** Contact record for a lead associated with the same company. */
export interface ViewLeadContact {
  leadId?: number | string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  name?: string;
  title?: string;
  source?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  phoneCountryCode?: string;
  avatarUrl?: string;
  stage?: string;
  seniority?: string;
  department?: string;
  linkedin?: string;
  labels?: readonly (string | ViewLeadColoredLabel)[];
  assignedTo?: ViewLeadAgent | null;
  addresses?: readonly ViewLeadAddress[];
}

export interface ViewLeadData {
  leadId: number | string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phone: string;
  title?: string;
  stage: string;
  source?: string;
  seniority?: string;
  department?: string;
  linkedin?: string;
  // Company profile (mirrors AddEditLead)
  company?: string;
  logoUrl?: string;
  subTitle?: string;
  categoryName?: string;
  industry?: string;
  companySize?: number | string;
  annualRevenue?: string | number;
  priceLevel?: string;
  website?: string;
  companyPhone?: string;
  companyEmail?: string;
  fax?: string;
  description?: string;
  ownerDescription?: string;
  instagram?: string;
  facebook?: string;
  twitter?: string;
  youtube?: string;
  labels?: readonly (string | ViewLeadColoredLabel)[];
  /** Unified leads array (mirrors AddEditLead). */
  leads?: readonly ViewLeadContact[];
  /** Additional people assigned as leads for this company. */
  additionalLeads?: readonly ViewLeadContact[];
  assignedAgent?: ViewLeadAgent | string;
  address?: ViewLeadAddress;
  addresses?: readonly ViewLeadAddress[];
  notes?: string;
  createdBy?: GridAuditActor | string | null;
  createdAt?: string | number | Date | null;
  modifiedBy?: GridAuditActor | string | null;
  modifiedAt?: string | number | Date | null;
}

export interface ViewLeadLabels {
  title: string;
  subtitle?: string;
  leadId: string;
  contactName: string;
  jobTitle: string;
  email: string;
  phone: string;
  stage: string;
  source: string;
  assignedAgent: string;
  labels: string;
  additionalLeadsTitle: string;
  additionalLeadsSubtitle?: string;
  companyTitle: string;
  companySubtitle?: string;
  companyName: string;
  companySize: string;
  annualRevenue: string;
  website: string;
  fax: string;
  addressTitle: string;
  addressSubtitle?: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  notesTitle: string;
  notesSubtitle?: string;
  audit: AuditTrailCardLabels;
  empty: string;
}

export const DEFAULT_VIEW_LEAD_LABELS: ViewLeadLabels = {
  title: "Lead details",
  subtitle: "Lead contacts, roles, sources, colored labels, assigned owners, and addresses.",
  leadId: "Lead ID",
  contactName: "Contact name",
  jobTitle: "Job title",
  email: "Email address",
  phone: "Direct phone",
  stage: "Lead stage",
  source: "Lead source",
  assignedAgent: "Assigned to",
  labels: "Labels",
  additionalLeadsTitle: "Lead details",
  additionalLeadsSubtitle: "All lead contacts associated with this company.",
  companyTitle: "Company profile",
  companySubtitle: "Organization identity, Prospect Finder details, social links, and company addresses.",
  companyName: "Company name",
  companySize: "Company size",
  annualRevenue: "Annual revenue",
  website: "Website",
  fax: "Fax",
  addressTitle: "Company addresses",
  addressSubtitle: "Headquarters, regional offices, and fulfillment locations.",
  streetAddress: "Street address",
  city: "City",
  state: "State / Province",
  postalCode: "Postal code",
  country: "Country",
  notesTitle: "Internal notes",
  notesSubtitle: "Internal context for the next customer conversation.",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  empty: "—",
};

export interface ViewLeadDetailsProps extends OpsViewFieldsProps {
  data: ViewLeadData;
  labels?: Partial<ViewLeadLabels>;
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

const stageTone = (stage?: string): GridChipTone => {
  const norm = (stage ?? "").toLowerCase();
  if (norm.includes("won") || norm.includes("qualified")) return "green";
  if (norm.includes("lost")) return "rose";
  if (norm.includes("proposal") || norm.includes("negotiation")) return "purple";
  if (norm.includes("discovery") || norm.includes("contacted")) return "blue";
  return "teal";
};

const toAddressBookData = (
  addresses: readonly ViewLeadAddress[] | undefined,
  fallbackName?: string,
  fallbackEmail?: string,
  fallbackPhone?: string,
): StorefrontAddressBookCardData[] => {
  if (!addresses || addresses.length === 0) return [];
  return addresses.map((addr, index) => ({
    addressId: typeof addr.addressId === "number" ? addr.addressId : index + 1,
    addressType: addr.addressType ?? addr.nickname ?? `Address ${index + 1}`,
    nameOnAddress: addr.nameOnAddress ?? fallbackName,
    emailOnAddress: addr.emailOnAddress ?? fallbackEmail,
    phoneOnAddress: addr.phoneOnAddress ?? fallbackPhone,
    streetAddress: addr.streetAddress,
    streetAddress2: addr.streetAddress2,
    city: addr.city,
    state: addr.state,
    postalCode: addr.postalCode,
    country: addr.country ?? "United States",
    countryCode: addr.countryCode ?? (addr.country?.length === 2 ? addr.country : "US"),
    isPrimary: addr.isPrimary ?? index === 0,
  }));
};

const normalizeAgent = (agent?: ViewLeadAgent | string | null): ViewLeadAgent | null => {
  if (!agent) return null;
  if (typeof agent === "string") return { name: agent };
  return agent.name || agent.email || agent.firstName ? agent : null;
};

/** Full-width read-only ViewLeadDetails mirroring AddEditLead's master cards. */
export function ViewLeadDetails({
  data,
  labels: suppliedLabels,
  detailFields,
  className,
  style,
  testId = "view-lead-details",
}: Readonly<ViewLeadDetailsProps>): JSX.Element {
  const labels: ViewLeadLabels = {
    ...DEFAULT_VIEW_LEAD_LABELS,
    ...suppliedLabels,
    audit: { ...DEFAULT_VIEW_LEAD_LABELS.audit, ...suppliedLabels?.audit },
  };
  const rootClass = className ? `${styles.root} ${className}` : styles.root;

  // Company addresses
  const rawCompanyAddresses = data.addresses && data.addresses.length > 0
    ? data.addresses
    : data.address
      ? [data.address]
      : [];
  const companyAddressCards = toAddressBookData(
    rawCompanyAddresses,
    data.company,
    data.companyEmail ?? data.email,
    data.companyPhone ?? data.phone,
  );

  // Unified leads list (mirrors AddEditLead)
  const resolvedLeads: ViewLeadContact[] = data.leads && data.leads.length > 0
    ? [...data.leads]
    : [
        {
          leadId: data.leadId,
          firstName: data.firstName,
          lastName: data.lastName,
          fullName: data.fullName,
          title: data.title,
          source: data.source,
          email: data.email,
          phone: data.phone,
          stage: data.stage,
          seniority: data.seniority,
          department: data.department,
          linkedin: data.linkedin,
          labels: data.labels,
          assignedTo: normalizeAgent(data.assignedAgent),
          addresses: [],
        },
        ...(data.additionalLeads ?? []),
      ];

  const hasSocialLinks = Boolean(data.linkedin || data.instagram || data.facebook || data.twitter || data.youtube);

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />

      {/* Master Card 1: Company profile + Company addresses (reusing ClientCard + StorefrontAddressBookCard) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <BusinessOutlinedIcon /> {labels.companyTitle}
          </OpsText>
          {labels.companySubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.companySubtitle}
            </OpsText>
          )}
        </header>

        <ClientCard
          data={{
            id: String(data.leadId ?? data.company ?? "company"),
            name: data.company || "—",
            logoUrl: data.logoUrl,
            industry: data.industry,
            categories: data.categoryName ? [data.categoryName] : undefined,
            employees: data.companySize,
            annualRevenue: data.annualRevenue,
            website: data.website,
            phone: data.companyPhone ?? data.phone,
            email: data.companyEmail ?? data.email,
            fax: data.fax,
            description: data.description,
            ownerDescription: data.ownerDescription,
            location: rawCompanyAddresses[0]
              ? [rawCompanyAddresses[0].city, rawCompanyAddresses[0].state, rawCompanyAddresses[0].country].filter(Boolean).join(", ")
              : undefined,
            socialLinks: hasSocialLinks
              ? {
                  linkedin: data.linkedin,
                  instagram: data.instagram,
                  facebook: data.facebook,
                  x: data.twitter,
                  youtube: data.youtube,
                }
              : undefined,
            businessProfile: (data.subTitle || data.categoryName || data.priceLevel)
              ? {
                  subTitle: data.subTitle,
                  categoryName: data.categoryName,
                  price: data.priceLevel,
                }
              : undefined,
          }}
          layout="vertical"
          websiteAsIcon
          className={styles.viewLeadCompanyCard}
          style={{ width: "100%", minWidth: 0, boxShadow: "none", background: "transparent", border: 0, padding: 0, borderRadius: 0 }}
          testId={`${testId}-company-card`}
        />

        {companyAddressCards.length > 0 && (
          <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1px solid #e4ece6", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <PlaceOutlinedIcon sx={{ color: "#087d70", fontSize: 20 }} />
              <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "#173e2c" }}>
                {labels.addressTitle}
              </OpsText>
            </div>
            <StorefrontAddressBookCard
              addresses={companyAddressCards}
              showActions={false}
              testId={`${testId}-company-addresses`}
            />
          </div>
        )}
      </section>

      {/* Master Card 2: Lead details (all leads with roles, colored labels, assigned owner, lead addresses) */}
      <section className={styles.card}>
        <header className={styles.header}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <div>
              <OpsText kind="heading" component="h3">
                <PersonOutlineOutlinedIcon /> {labels.title}
              </OpsText>
              {labels.subtitle && (
                <OpsText kind="secondary" component="p">
                  {labels.subtitle}
                </OpsText>
              )}
            </div>
            <GridChip
              label={`${resolvedLeads.length} ${resolvedLeads.length === 1 ? "lead" : "leads"}`}
              color="#0f766e"
              variant="soft"
              size="small"
            />
          </div>
        </header>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {resolvedLeads.map((lead, index) => {
            const fullName =
              lead.fullName ??
              lead.name ??
              ([lead.firstName, lead.lastName].filter(Boolean).join(" ") || `Lead ${index + 1}`);
            const initials = `${lead.firstName?.[0] ?? fullName[0] ?? "L"}${lead.lastName?.[0] ?? ""}`.toUpperCase();
            const formattedPhone = lead.phone
              ? formatOpsPhoneDisplay(lead.phone, lead.countryCode ?? lead.phoneCountryCode)
              : undefined;
            const assigned = normalizeAgent(lead.assignedTo);
            const leadAddressCards = toAddressBookData(lead.addresses, fullName, lead.email, lead.phone);

            return (
              <div
                key={lead.leadId ?? lead.email ?? `lead-${index}`}
                style={{
                  border: "1px solid #dce9df",
                  borderRadius: 12,
                  padding: 18,
                  background: "#fbfdfb",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                {/* Lead Header */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                    <Avatar
                      src={lead.avatarUrl || undefined}
                      alt={fullName}
                      sx={{ width: 46, height: 46, bgcolor: "#e7f5ef", color: "#087d70", fontWeight: 700, fontSize: 16 }}
                    >
                      {initials}
                    </Avatar>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <OpsText kind="heading" component="h4" sx={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#173e2c" }}>
                          {fullName}
                        </OpsText>
                        {index === 0 && <GridChip label="Primary" color="#0f766e" variant="soft" size="small" />}
                        {lead.stage && <GridChip label={lead.stage} tone={stageTone(lead.stage)} size="small" />}
                      </div>
                      {lead.title && (
                        <OpsText kind="secondary" component="div" sx={{ fontSize: 13, marginTop: 0.25 }}>
                          {lead.title}
                        </OpsText>
                      )}
                    </div>
                  </div>

                  {assigned && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: "1px solid #dce9df",
                        background: "#fff",
                      }}
                    >
                      <Avatar src={assigned.avatarUrl || undefined} sx={{ width: 26, height: 26, fontSize: 11, bgcolor: "#e7f5ef", color: "#087d70" }}>
                        {assigned.name?.[0] ?? "A"}
                      </Avatar>
                      <div style={{ lineHeight: 1.2 }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#647b6c" }}>
                          Assigned to
                        </div>
                        <div style={{ fontSize: 12.5, fontWeight: 650, color: "#173e2c" }}>
                          {assigned.name || assigned.email}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Lead Fields (borderless ViewProductDetails style) */}
                <dl className={styles.fields}>
                  {lead.email && (
                    <div className={styles.field}>
                      <dt>Email</dt>
                      <dd>
                        <a href={`mailto:${lead.email}`} style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 600, color: "#087d70", textDecoration: "none" }}>
                          <EmailOutlinedIcon sx={{ fontSize: 15 }} />
                          {lead.email}
                        </a>
                      </dd>
                    </div>
                  )}
                  {lead.phone && (
                    <div className={styles.field}>
                      <dt>Phone</dt>
                      <dd style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <PhoneOutlinedIcon sx={{ fontSize: 15, color: "#087d70" }} />
                        {formattedPhone?.flag ? <span>{formattedPhone.flag}</span> : null}
                        <span>{formattedPhone?.display ?? lead.phone}</span>
                      </dd>
                    </div>
                  )}
                  {lead.source && (
                    <div className={styles.field}>
                      <dt>Lead source</dt>
                      <dd>{lead.source}</dd>
                    </div>
                  )}
                  {lead.seniority && (
                    <div className={styles.field}>
                      <dt>Seniority</dt>
                      <dd>{lead.seniority}</dd>
                    </div>
                  )}
                  {lead.department && (
                    <div className={styles.field}>
                      <dt>Department</dt>
                      <dd>{lead.department}</dd>
                    </div>
                  )}
                  {lead.linkedin && (
                    <div className={styles.field}>
                      <dt>LinkedIn</dt>
                      <dd>
                        <a href={lead.linkedin} target="_blank" rel="noopener noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontWeight: 600, color: "#0a66c2", textDecoration: "none" }}>
                          <LinkedInIcon sx={{ fontSize: 15 }} />
                          View profile
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Colored Labels */}
                {lead.labels && lead.labels.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {lead.labels.map((item, idx) => {
                      const labelText = typeof item === "string" ? item : item.label;
                      const labelColor = typeof item === "string" ? "#087d70" : item.color || "#087d70";
                      return (
                        <span
                          key={`${labelText}-${idx}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 6,
                            padding: "3px 10px",
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 650,
                            background: `${labelColor}18`,
                            color: labelColor,
                            border: `1px solid ${labelColor}55`,
                          }}
                        >
                          <span style={{ width: 7, height: 7, borderRadius: "50%", background: labelColor }} />
                          {labelText}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Lead Addresses */}
                {leadAddressCards.length > 0 && (
                  <div style={{ borderTop: "1px solid #e4ece6", paddingTop: 12, display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <PlaceOutlinedIcon sx={{ color: "#087d70", fontSize: 18 }} />
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#173e2c" }}>Lead addresses</span>
                    </div>
                    <StorefrontAddressBookCard
                      addresses={leadAddressCards}
                      showActions={false}
                      testId={`${testId}-lead-${index}-addresses`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Master Card 3: Internal notes */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <NotesOutlinedIcon /> {labels.notesTitle}
          </OpsText>
          {labels.notesSubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.notesSubtitle}
            </OpsText>
          )}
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

      {/* Master Card 4: Record activity */}
      <AuditTrailCard
        labels={labels.audit}
        createdBy={data.createdBy}
        createdAt={data.createdAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
      />
    </article>
  );
}

export default ViewLeadDetails;
