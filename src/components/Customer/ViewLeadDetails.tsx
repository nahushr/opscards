import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import BusinessOutlinedIcon from "@mui/icons-material/BusinessOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import type { OpsViewFieldsProps } from "../../models";
import { OpsViewDetailFields } from "../Content/OpsViewDetailFields";
import { GridChip, type GridChipTone } from "../Grid/GridChip";
import { AuditTrailCard, type AuditTrailCardLabels } from "../Grid/AuditTrailCard";
import type { GridAuditActor } from "../Grid/GridAuditCell";
import { DEFAULT_AUDIT_TRAIL_LABELS } from "../Tables/defaultGridLabels";
import { OpsText } from "../Primitives/typography";
import styles from "../../styles/viewProductDetails.module.scss";

export interface ViewLeadAddress {
  nickname?: string;
  streetAddress?: string;
  streetAddress2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface ViewLeadAgent {
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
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
  company?: string;
  companySize?: number | string;
  annualRevenue?: string | number;
  website?: string;
  fax?: string;
  labels?: readonly (string | { label: string; color?: string })[];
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
  title: "Lead identity & contact",
  subtitle: "Contact profile, acquisition channel, and pipeline stage.",
  leadId: "Lead ID",
  contactName: "Contact name",
  jobTitle: "Job title",
  email: "Email address",
  phone: "Direct phone",
  stage: "Lead stage",
  source: "Acquisition source",
  assignedAgent: "Assigned representative",
  labels: "Labels & tags",
  companyTitle: "Company profile",
  companySubtitle: "Organization size, revenue, and corporate links.",
  companyName: "Company name",
  companySize: "Company size",
  annualRevenue: "Annual revenue",
  website: "Website",
  fax: "Fax",
  addressTitle: "Primary business address",
  addressSubtitle: "Headquarters location and operating region.",
  streetAddress: "Street address",
  city: "City",
  state: "State / Province",
  postalCode: "Postal code",
  country: "Country",
  notesTitle: "Qualification notes",
  notesSubtitle: "Discovery notes, procurement context, and next steps.",
  audit: DEFAULT_AUDIT_TRAIL_LABELS,
  empty: "—",
};

export interface ViewLeadDetailsProps extends OpsViewFieldsProps {
  data: ViewLeadData;
  labels?: Partial<ViewLeadLabels>;
}

const stageTone = (stage: string): GridChipTone => {
  const norm = stage.toUpperCase();
  if (norm.includes("QUALIFIED") || norm.includes("WON") || norm.includes("CLOSED")) return "green";
  if (norm.includes("NEW") || norm.includes("DISCOVERY") || norm.includes("CONTACTED")) return "blue";
  if (norm.includes("PROPOSAL") || norm.includes("PROGRESS") || norm.includes("REVIEW")) return "amber";
  if (norm.includes("LOST") || norm.includes("UNQUALIFIED") || norm.includes("DEAD")) return "rose";
  return "neutral";
};

/**
 * Enterprise View Lead Details component matching SimpliShelf-Admin standards.
 * Structured with master cards for Lead Identity & Stage, Company Profile,
 * Address & Location, Notes & Timeline, and Audit Trail.
 */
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
  const fullName = data.fullName ?? `${data.firstName || ""} ${data.lastName || ""}`.trim();

  const assignedAgentName = typeof data.assignedAgent === "object"
    ? data.assignedAgent.name || `${data.assignedAgent.firstName || ""} ${data.assignedAgent.lastName || ""}`.trim()
    : data.assignedAgent || "";

  const assignedAgentEmail = typeof data.assignedAgent === "object"
    ? data.assignedAgent.email || ""
    : "";

  const format = (val: unknown) => (val != null && val !== "" ? String(val) : labels.empty);

  const formatRevenue = (rev: string | number | undefined) => {
    if (rev == null || rev === "") return labels.empty;
    if (typeof rev === "number") {
      return `$${rev.toLocaleString()}`;
    }
    return String(rev);
  };

  const primaryAddress = data.address || (data.addresses && data.addresses[0]);

  return (
    <article
      className={rootClass}
      style={{ width: "100%", minWidth: 0, ...style }}
      data-testid={testId}
      data-test-id={testId}
    >
      <OpsViewDetailFields fields={detailFields ?? []} testId={`${testId}-detail-fields`} />
      {/* Master Card 1: Lead Details & Contact */}
      <section className={styles.card} data-testid={`${testId}-contact-card`} data-test-id={`${testId}-contact-card`}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PersonOutlineOutlinedIcon /> {labels.title}
          </OpsText>
          {labels.subtitle && (
            <OpsText kind="secondary" component="p">
              {labels.subtitle}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>{labels.leadId}</dt>
            <dd style={{ color: "#087d70", fontWeight: 700, fontSize: "1.05rem" }}>
              {typeof data.leadId === "number" ? `#LEAD-${data.leadId}` : String(data.leadId)}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.contactName}</dt>
            <dd style={{ fontWeight: 700, fontSize: "1.05rem" }}>
              {format(fullName)}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.jobTitle}</dt>
            <dd style={{ fontWeight: 600 }}>{format(data.title)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.email}</dt>
            <dd>
              {data.email ? (
                <a
                  href={`mailto:${data.email}`}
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
                  {data.email}
                </a>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.phone}</dt>
            <dd>
              {data.phone ? (
                <a
                  href={`tel:${data.phone}`}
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
                  {data.phone}
                </a>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.source}</dt>
            <dd style={{ fontWeight: 600 }}>{format(data.source)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.stage}</dt>
            <dd>
              <GridChip label={data.stage} tone={stageTone(data.stage)} size="medium" />
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.assignedAgent}</dt>
            <dd>
              {assignedAgentName ? (
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: "50%",
                      backgroundColor: "#e8f5ec",
                      color: "#087d70",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      fontSize: 12,
                    }}
                  >
                    {assignedAgentName[0]?.toUpperCase()}
                  </div>
                  <div>
                    <span style={{ fontWeight: 600 }}>{assignedAgentName}</span>
                    {assignedAgentEmail && (
                      <span style={{ display: "block", fontSize: 11, color: "#6a7e71" }}>
                        {assignedAgentEmail}
                      </span>
                    )}
                  </div>
                </div>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
        </dl>

        {data.labels && data.labels.length > 0 && (
          <div className={styles.flags}>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#6a7e71", display: "inline-flex", alignItems: "center", gap: 4, marginRight: 6 }}>
              <LocalOfferOutlinedIcon fontSize="inherit" /> Labels:
            </span>
            {data.labels.map((item, index) => {
              const labelText = typeof item === "string" ? item : item.label;
              const color = typeof item === "string" ? undefined : item.color;
              return (
                <GridChip
                  key={index}
                  label={labelText}
                  tone={color ? undefined : "teal"}
                  size="small"
                  style={color ? { backgroundColor: `${color}15`, color, borderColor: color } : undefined}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Master Card 2: Company Details */}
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

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>{labels.companyName}</dt>
            <dd style={{ fontWeight: 700, fontSize: "1.05rem" }}>{format(data.company)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.companySize}</dt>
            <dd>{format(typeof data.companySize === "number" ? `${data.companySize} employees` : data.companySize)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.annualRevenue}</dt>
            <dd style={{ color: "#087d70", fontWeight: 700 }}>{formatRevenue(data.annualRevenue)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.website}</dt>
            <dd>
              {data.website ? (
                <a
                  href={data.website.startsWith("http") ? data.website : `https://${data.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "#087d70",
                    textDecoration: "none",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <LanguageOutlinedIcon style={{ fontSize: 16 }} />
                  {data.website}
                  <OpenInNewOutlinedIcon style={{ fontSize: 14 }} />
                </a>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
          {data.fax && (
            <div className={styles.field}>
              <dt>{labels.fax}</dt>
              <dd>{data.fax}</dd>
            </div>
          )}
        </dl>
      </section>

      {/* Master Card 3: Address & Location */}
      <section className={styles.card}>
        <header className={styles.header}>
          <OpsText kind="heading" component="h3">
            <PlaceOutlinedIcon /> {labels.addressTitle}
          </OpsText>
          {labels.addressSubtitle && (
            <OpsText kind="secondary" component="p">
              {labels.addressSubtitle}
            </OpsText>
          )}
        </header>

        <dl className={styles.fields}>
          <div className={styles.field}>
            <dt>{labels.streetAddress}</dt>
            <dd style={{ fontWeight: 600 }}>
              {primaryAddress ? (
                <>
                  {primaryAddress.streetAddress || labels.empty}
                  {primaryAddress.streetAddress2 ? `, ${primaryAddress.streetAddress2}` : ""}
                </>
              ) : (
                labels.empty
              )}
            </dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.city}</dt>
            <dd>{format(primaryAddress?.city)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.state}</dt>
            <dd>{format(primaryAddress?.state)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.postalCode}</dt>
            <dd>{format(primaryAddress?.postalCode)}</dd>
          </div>
          <div className={styles.field}>
            <dt>{labels.country}</dt>
            <dd>{format(primaryAddress?.country ?? "United States")}</dd>
          </div>
        </dl>
      </section>

      {/* Master Card 4: Notes & Timeline */}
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

      {/* Master Card 5: Audit Trail */}
      <AuditTrailCard
        labels={labels.audit}
        createdBy={data.createdBy}
        createdAt={data.createdAt}
        modifiedBy={data.modifiedBy}
        modifiedAt={data.modifiedAt}
        testId={`${testId}-audit`}
      />
    </article>
  );
}

export { ViewLeadDetails as ViewLead };
