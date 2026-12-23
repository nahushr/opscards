import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import { GridChip } from "../Grid/GridChip";
import styles from "../../styles/customer.module.scss";

export interface ProspectBusinessProfileData {
  subTitle?: unknown;
  categoryName?: unknown;
  price?: unknown;
  claimThisBusiness?: unknown;
  permanentlyClosed?: unknown;
  temporarilyClosed?: unknown;
  isAdvertisement?: unknown;
  rank?: unknown;
  domain?: unknown;
  businessProfileId?: unknown;
  kgmid?: unknown;
  fid?: unknown;
  searchPageUrl?: unknown;
  language?: unknown;
  additionalDetails?: unknown;
}

export interface ProspectBusinessProfileLabels {
  title: string;
  claimed: string;
  unclaimed: string;
  permanentlyClosedYes: string;
  permanentlyClosedNo: string;
  permanentlyClosed: string;
  temporarilyClosedYes: string;
  temporarilyClosedNo: string;
  temporarilyClosed: string;
  advertisement: string;
  organic: string;
  searchRank: string;
  priceLevel: string;
  domain: string;
  businessProfileId: string;
  knowledgeGraphId: string;
  additionalDetails: string;
  unavailable: string;
}

export interface ProspectBusinessProfileCardProps {
  data: ProspectBusinessProfileData;
  labels?: Partial<ProspectBusinessProfileLabels>;
  testId?: string;
}

const DEFAULT_LABELS: ProspectBusinessProfileLabels = {
  title: "Business profile",
  claimed: "Claimed",
  unclaimed: "Unclaimed",
  permanentlyClosedYes: "Permanent: Yes",
  permanentlyClosedNo: "Permanent: No",
  permanentlyClosed: "Permanently closed",
  temporarilyClosedYes: "Temporary: Yes",
  temporarilyClosedNo: "Temporary: No",
  temporarilyClosed: "Temporarily closed",
  advertisement: "Advertisement",
  organic: "Organic listing",
  searchRank: "Search rank",
  priceLevel: "Price level",
  domain: "Domain",
  businessProfileId: "Business profile ID",
  knowledgeGraphId: "Knowledge Graph ID",
  additionalDetails: "Identifiers & more",
  unavailable: "Not provided",
};

const readText = (value: unknown): string =>
  value == null ? "" : typeof value === "string" ? value.trim() : String(value).trim();

const formatStructuredValue = (value: unknown): string => {
  if (value == null || value === "") return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(formatStructuredValue).filter(Boolean).join(" · ");
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => {
        const detail = formatStructuredValue(nested);
        return detail ? `${key}: ${detail}` : "";
      })
      .filter(Boolean)
      .join(" · ");
  }
  return String(value);
};

const formatLabel = (value: string): string => value
  .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
  .replace(/[_-]+/g, " ")
  .replace(/^./, (character) => character.toLocaleUpperCase());

function Detail({ label, value }: Readonly<{ label: string; value: string }>): JSX.Element {
  return (
    <div className={styles.prospectProfileDetail}>
      <span>{label}</span>
      <strong title={value}>{value}</strong>
    </div>
  );
}

/** Compact business profile, listing status, and identifier summary for prospect grids. */
export function ProspectBusinessProfileCard({ data, labels: suppliedLabels, testId }: ProspectBusinessProfileCardProps): JSX.Element {
  const labels = { ...DEFAULT_LABELS, ...suppliedLabels };
  const subtitle = readText(data.subTitle) || readText(data.categoryName);
  const claimed = data.claimThisBusiness === true;
  const permanentlyClosed = data.permanentlyClosed === true;
  const temporarilyClosed = data.temporarilyClosed === true;
  const advertised = data.isAdvertisement === true;
  const identifiers = ([
    [labels.domain, readText(data.domain)],
    [labels.businessProfileId, readText(data.businessProfileId)],
    [labels.knowledgeGraphId, readText(data.kgmid)],
    ["Feature ID", readText(data.fid)],
    ["Search page URL", readText(data.searchPageUrl)],
    ["Language", readText(data.language)],
  ] as const).filter(([, value]) => value);
  const extraDetails = data.additionalDetails && typeof data.additionalDetails === "object"
    ? Object.entries(data.additionalDetails as Record<string, unknown>)
      .map(([key, value]) => [formatLabel(key), formatStructuredValue(value)] as const)
      .filter(([, value]) => value !== "")
    : [];
  const additionalDetails = [...identifiers, ...extraDetails];

  return (
    <section className={styles.prospectDetailCard} data-testid={testId} aria-label={labels.title}>
      <header className={styles.prospectDetailCardHeader}>
        <span className={styles.prospectDetailCardIcon} aria-hidden="true"><StorefrontOutlinedIcon /></span>
        <div className={styles.prospectDetailCardHeading}>
          <h4>{labels.title}</h4>
          {subtitle && <p title={subtitle}>{subtitle}</p>}
        </div>
      </header>
      <div className={styles.prospectProfileStatus}>
        <GridChip className={styles.prospectStatusChip} size="small" label={claimed ? labels.claimed : labels.unclaimed} tone={claimed ? "green" : "slate"} variant="soft" />
        <GridChip className={styles.prospectStatusChip} size="small" label={permanentlyClosed ? labels.permanentlyClosedYes : labels.permanentlyClosedNo} tone={permanentlyClosed ? "rose" : "green"} variant="soft" />
        <GridChip className={styles.prospectStatusChip} size="small" label={temporarilyClosed ? labels.temporarilyClosedYes : labels.temporarilyClosedNo} tone={temporarilyClosed ? "amber" : "green"} variant="soft" />
        <GridChip className={styles.prospectStatusChip} size="small" label={advertised ? labels.advertisement : labels.organic} tone={advertised ? "amber" : "slate"} variant="soft" />
      </div>
      <div className={styles.prospectProfileFacts}>
        {readText(data.rank) && <Detail label={labels.searchRank} value={readText(data.rank)} />}
        {readText(data.price) && <Detail label={labels.priceLevel} value={readText(data.price)} />}
      </div>
      {additionalDetails.length > 0 && (
        <details className={styles.prospectProfileAdditional}>
          <summary>{labels.additionalDetails}<span>{additionalDetails.length}</span></summary>
          <div>
            {additionalDetails.map(([label, value]) => <Detail key={label} label={label} value={value} />)}
          </div>
        </details>
      )}
    </section>
  );
}

export default ProspectBusinessProfileCard;
