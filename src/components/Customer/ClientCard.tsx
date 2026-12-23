import FacebookIcon from "@mui/icons-material/Facebook";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import InstagramIcon from "@mui/icons-material/Instagram";
import LanguageOutlinedIcon from "@mui/icons-material/LanguageOutlined";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import PaidOutlinedIcon from "@mui/icons-material/PaidOutlined";
import XIcon from "@mui/icons-material/X";
import YouTubeIcon from "@mui/icons-material/YouTube";
import { OpsText } from "../Primitives/typography";
import { useState, type CSSProperties, type ReactElement } from "react";
import type { ClientCardBusinessProfileData, ClientCardData, ClientCardSocialLinks, OpsCardProps } from "../../types";
import { formatOpsCompactNumber, getInitials } from "../../utils/formatters";
import { CardFrame, Icon } from "../Content/shared";
import { GridDataCell } from "../Grid/GridCells";
import { GridChip } from "../Grid/GridChip";

interface ClientSocialLinkItem {
  id: keyof ClientCardSocialLinks;
  label: string;
  href: string;
  color: string;
  icon: ReactElement;
}

const normalizeExternalUrl = (url: string): string =>
  /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;

function formatProfileValue(value: unknown): string {
  if (value == null || value === "") return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map(formatProfileValue).filter(Boolean).join(" · ");
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .map(([key, nested]) => {
        const formatted = formatProfileValue(nested);
        return formatted ? `${key}: ${formatted}` : "";
      })
      .filter(Boolean)
      .join(" · ");
  }
  return String(value);
}

function formatProfileLabel(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^./, (character) => character.toLocaleUpperCase());
}

function flattenProfileDetails(value: unknown, parentLabel = ""): Array<{ label: string; value: string }> {
  if (Array.isArray(value)) return value.flatMap((entry) => flattenProfileDetails(entry, parentLabel));
  if (value && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(([key, nested]) => {
      const label = parentLabel ? `${parentLabel} · ${formatProfileLabel(key)}` : formatProfileLabel(key);
      return nested && typeof nested === "object"
        ? flattenProfileDetails(nested, label)
        : formatProfileValue(nested) ? [{ label, value: formatProfileValue(nested) }] : [];
    });
  }
  return parentLabel && formatProfileValue(value) ? [{ label: parentLabel, value: formatProfileValue(value) }] : [];
}

function getBusinessProfileDetails(
  profile: ClientCardBusinessProfileData,
  labels: ClientCardLabels,
): Array<{ label: string; value: string }> {
  const fields: Array<[string, unknown]> = [
    [labels.subtitle, profile.subTitle],
    [labels.category, profile.categoryName],
    [labels.domain, profile.domain],
    [labels.businessProfileId, profile.businessProfileId],
    [labels.knowledgeGraphId, profile.kgmid],
    [labels.featureId, profile.fid],
    [labels.searchPageUrl, profile.searchPageUrl],
    [labels.language, profile.language],
  ];
  return [
    ...fields.flatMap(([label, value]) => formatProfileValue(value) ? [{ label, value: formatProfileValue(value) }] : []),
    ...flattenProfileDetails(profile.additionalDetails),
  ];
}

function getClientSocialLinks(links?: ClientCardSocialLinks): ClientSocialLinkItem[] {
  const items: ClientSocialLinkItem[] = [];
  if (links?.linkedin?.trim()) items.push({ id: "linkedin", label: "LinkedIn", href: normalizeExternalUrl(links.linkedin), color: "#0a66c2", icon: <LinkedInIcon fontSize="small" aria-hidden="true" /> });
  if (links?.instagram?.trim()) items.push({ id: "instagram", label: "Instagram", href: normalizeExternalUrl(links.instagram), color: "#db2777", icon: <InstagramIcon fontSize="small" aria-hidden="true" /> });
  if (links?.facebook?.trim()) items.push({ id: "facebook", label: "Facebook", href: normalizeExternalUrl(links.facebook), color: "#1877f2", icon: <FacebookIcon fontSize="small" aria-hidden="true" /> });
  if (links?.x?.trim()) items.push({ id: "x", label: "X", href: normalizeExternalUrl(links.x), color: "#0f172a", icon: <XIcon fontSize="small" aria-hidden="true" /> });
  if (links?.youtube?.trim()) items.push({ id: "youtube", label: "YouTube", href: normalizeExternalUrl(links.youtube), color: "#dc2626", icon: <YouTubeIcon fontSize="small" aria-hidden="true" /> });
  return items;
}

export interface ClientCardLabels {
  cardAriaTemplate: string;
  selectedAriaSuffix: string;
  ownerDescription: string;
  employees: string;
  annualRevenue: string;
  phone: string;
  fax: string;
  email: string;
  website: string;
  businessProfileTitle: string;
  claimed: string;
  unclaimed: string;
  permanentlyClosed: string;
  notPermanentlyClosed: string;
  temporarilyClosed: string;
  notTemporarilyClosed: string;
  advertisement: string;
  organicListing: string;
  searchRank: string;
  priceLevel: string;
  profileDetails: string;
  subtitle: string;
  category: string;
  domain: string;
  businessProfileId: string;
  knowledgeGraphId: string;
  featureId: string;
  searchPageUrl: string;
  language: string;
}

export const DEFAULT_CLIENT_CARD_LABELS: ClientCardLabels = {
  cardAriaTemplate: "{name}{selectedSuffix}",
  selectedAriaSuffix: ", selected",
  ownerDescription: "Owner description",
  employees: "Employees",
  annualRevenue: "Annual revenue",
  phone: "Phone",
  fax: "Fax",
  email: "Email",
  website: "Website",
  businessProfileTitle: "Business profile & status",
  claimed: "Claimed",
  unclaimed: "Unclaimed",
  permanentlyClosed: "Permanently closed",
  notPermanentlyClosed: "Open permanently",
  temporarilyClosed: "Temporarily closed",
  notTemporarilyClosed: "Not temporarily closed",
  advertisement: "Advertisement",
  organicListing: "Organic listing",
  searchRank: "Search rank",
  priceLevel: "Price level",
  profileDetails: "More business details",
  subtitle: "Subtitle",
  category: "Category",
  domain: "Domain",
  businessProfileId: "Business profile ID",
  knowledgeGraphId: "Knowledge Graph ID",
  featureId: "Feature ID",
  searchPageUrl: "Search page URL",
  language: "Language",
};

export type ClientCardProps = Omit<OpsCardProps<ClientCardData>, "data"> & {
  /** A single client record or a list of client records to render. */
  data: ClientCardData | readonly ClientCardData[];
  labels?: Partial<ClientCardLabels>;
  /** Marks a single client card as the current selection. */
  selected?: boolean;
  /** Marks the matching card as selected when data is an array. */
  selectedClientId?: string;
  /** Controls the profile composition. Horizontal places company identity beside profile details. */
  layout?: "horizontal" | "vertical";
  /** Uses a shorter layout for dense client pickers. */
  compact?: boolean;
  /** Places the website link in the social link row as an icon. */
  websiteAsIcon?: boolean;
  /** Optional test selector for the client name heading. Array items append their ID or index. */
  nameTestId?: string;
  testId?: string;
};

type ClientCardItemProps = Omit<ClientCardProps, "data"> & {
  data: ClientCardData;
};

const isClientList = (data: ClientCardData | readonly ClientCardData[]): data is readonly ClientCardData[] => Array.isArray(data);

function ClientCardItem({
  data,
  labels: suppliedLabels,
  className,
  style: customStyle,
  selected = false,
  layout = "vertical",
  compact = false,
  websiteAsIcon = false,
  nameTestId,
  testId,
  onClick,
  onHover,
}: ClientCardItemProps): ReactElement {
  const labels: ClientCardLabels = { ...DEFAULT_CLIENT_CARD_LABELS, ...suppliedLabels };
  const style = {
    ...customStyle,
    "--ops-client-accent": data.accentColor ?? "#4d805d",
  } as CSSProperties & { "--ops-client-accent": string };
  const phone = data.phone?.trim();
  const email = data.email?.trim();
  const fax = data.fax?.trim();
  const website = data.website?.trim();
  const employees = data.employees == null
    ? ""
    : typeof data.employees === "number"
      ? data.employees.toLocaleString(data.locale)
      : data.employees.trim();
  const annualRevenue = data.annualRevenue == null
    ? ""
    : typeof data.annualRevenue === "number"
      ? data.annualRevenue.toLocaleString(data.locale)
      : data.annualRevenue.trim();
  const logoUrl = data.logoUrl?.trim() ?? "";
  const [failedLogoUrl, setFailedLogoUrl] = useState("");
  const showLogo = Boolean(logoUrl && logoUrl !== failedLogoUrl);
  const socialLinks = getClientSocialLinks(data.socialLinks);
  const showWebsiteInSocialRow = websiteAsIcon && Boolean(website);
  const businessProfile = data.businessProfile;
  const businessProfileDetails = businessProfile ? getBusinessProfileDetails(businessProfile, labels) : [];
  const cardClassName = [className, `ops-client-card--${layout}`, selected && "ops-client-card--selected", compact && "ops-client-card--compact"]
    .filter(Boolean)
    .join(" ");

  return (
    <CardFrame
      data={data}
      variant="client"
      className={cardClassName}
      style={style}
      ariaLabel={labels.cardAriaTemplate.replace("{name}", data.name).replace("{selectedSuffix}", selected ? labels.selectedAriaSuffix : "")}
      data-testid={testId}
      data-test-id={testId}
      allowNestedInteractions
      onClick={onClick}
      onHover={onHover}
    >
      <div className="ops-client-card__glow" aria-hidden="true" />
      <div className="ops-client-card__header">
        <div className="ops-client-card__identity">
          <span className={`ops-client-card__logo ${showLogo ? "ops-client-card__logo--image" : ""}`} aria-hidden="true">
            {showLogo ? (
              <img
                src={logoUrl}
                alt={data.logoAlt?.trim() || ""}
                onError={() => setFailedLogoUrl(logoUrl)}
              />
            ) : getInitials(data.name)}
          </span>
          <div className="ops-client-card__heading">
            <OpsText kind="heading" component="h3" data-test-id={nameTestId}>{data.name}</OpsText>
            {data.clientCode && <OpsText kind="inherit" component="span" className="ops-client-card__code">{data.clientCode}</OpsText>}
            {data.location && (
              <OpsText kind="inherit" component="span" className="ops-client-card__location">
                <Icon name="map-pin" size={14} />
                {data.location}
              </OpsText>
            )}
          </div>
        </div>
      </div>

      {(data.description || data.ownerDescription) && (
        <div className="ops-client-card__descriptions">
          {data.description && (
            <OpsText kind="body" component="p" className="ops-client-card__description">{data.description}</OpsText>
          )}
          {data.ownerDescription && (
            <div className="ops-client-card__owner-description">
              <span className="ops-client-card__owner-description-label">{labels.ownerDescription}</span>
              <OpsText kind="body" component="p" className="ops-client-card__owner-description-text" title={data.ownerDescription}>
                {data.ownerDescription}
              </OpsText>
            </div>
          )}
        </div>
      )}

      {(data.industry || data.plan || data.status || data.categories?.length) && (
        <div className="ops-client-card__details">
          {data.industry && <OpsText kind="inherit" component="span" className="ops-client-card__industry">{data.industry}</OpsText>}
          {data.categories?.map((category, index) => (
            <OpsText
              kind="inherit"
              component="span"
              className="ops-client-card__category"
              key={`${category}-${index}`}
            >
              {category}
            </OpsText>
          ))}
          {data.plan && <OpsText kind="inherit" component="span" className="ops-client-card__plan">{data.plan}</OpsText>}
          {data.status && <OpsText kind="inherit" component="span" className="ops-client-card__status">{data.status}</OpsText>}
        </div>
      )}

      {businessProfile && (
        <section
          className="ops-client-card__business-profile"
          aria-label={labels.businessProfileTitle}
          style={{
            display: "flex",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 6,
            padding: "8px 10px",
            borderRadius: 10,
            background: "#f7fbf8",
            border: "1px solid #e2ece5",
          }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 700, color: "#173e2c", marginRight: 2 }}>
            {labels.businessProfileTitle}
          </span>
          {typeof businessProfile.claimThisBusiness === "boolean" && (
            <GridChip size="small" label={businessProfile.claimThisBusiness ? labels.claimed : labels.unclaimed} tone={businessProfile.claimThisBusiness ? "green" : "slate"} variant="soft" />
          )}
          {typeof businessProfile.permanentlyClosed === "boolean" && (
            <GridChip size="small" label={businessProfile.permanentlyClosed ? labels.permanentlyClosed : labels.notPermanentlyClosed} tone={businessProfile.permanentlyClosed ? "rose" : "green"} variant="soft" />
          )}
          {typeof businessProfile.temporarilyClosed === "boolean" && (
            <GridChip size="small" label={businessProfile.temporarilyClosed ? labels.temporarilyClosed : labels.notTemporarilyClosed} tone={businessProfile.temporarilyClosed ? "amber" : "green"} variant="soft" />
          )}
          {typeof businessProfile.isAdvertisement === "boolean" && (
            <GridChip size="small" label={businessProfile.isAdvertisement ? labels.advertisement : labels.organicListing} tone={businessProfile.isAdvertisement ? "amber" : "slate"} variant="soft" />
          )}
          {businessProfile.rank != null && businessProfile.rank !== "" && (
            <GridChip size="small" label={`${labels.searchRank} ${formatProfileValue(businessProfile.rank)}`} tone="teal" variant="outlined" />
          )}
          {businessProfile.price && (
            <GridChip size="small" label={`${labels.priceLevel} ${businessProfile.price}`} tone="neutral" variant="outlined" />
          )}
          {businessProfileDetails.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                gap: 10,
                width: "100%",
                marginTop: 6,
                paddingTop: 10,
                borderTop: "1px solid #e2ece5",
              }}
            >
              {businessProfileDetails.map(({ label, value }, index) => {
                const isUrl = /^https?:\/\//i.test(value);
                return (
                  <div
                    key={`${label}-${index}`}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      padding: "8px 10px",
                      borderRadius: 8,
                      border: "1px solid #e2ece5",
                      background: "#fff",
                      minWidth: 0,
                    }}
                  >
                    <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.05em", textTransform: "uppercase", color: "#647b6c" }}>
                      {label}
                    </span>
                    {isUrl ? (
                      <a
                        href={value}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(event) => event.stopPropagation()}
                        style={{ color: "#087d70", fontSize: 12.5, fontWeight: 600, overflowWrap: "anywhere", textDecoration: "none" }}
                      >
                        {value}
                      </a>
                    ) : (
                      <strong style={{ color: "#173e2c", fontSize: 13, fontWeight: 650, overflowWrap: "anywhere" }}>
                        {value}
                      </strong>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {(employees || annualRevenue) && (
        <div className="ops-client-card__company-facts" role="group" aria-label={`${data.name} company details`}>
          {employees && (
            <div className="ops-client-card__company-fact">
              <GroupsOutlinedIcon aria-hidden="true" />
              <span className="ops-client-card__company-fact-copy">
                <span>{labels.employees}</span>
                <strong>{employees}</strong>
              </span>
            </div>
          )}
          {annualRevenue && (
            <div className="ops-client-card__company-fact">
              <PaidOutlinedIcon aria-hidden="true" />
              <span className="ops-client-card__company-fact-copy">
                <span>{labels.annualRevenue}</span>
                <strong>{annualRevenue}</strong>
              </span>
            </div>
          )}
        </div>
      )}

      {(phone || email || fax || (website && !websiteAsIcon)) && (
        <div className="ops-client-card__contacts">
          <div className="ops-client-card__contact-links">
            {phone && (
              <div className="ops-client-card__contact-item">
                <span className="ops-client-card__contact-label">{labels.phone}</span>
                <GridDataCell
                  type="phone"
                  value={phone}
                  countryCode={data.phoneCountryCode}
                  showFlag
                  wrap
                  ariaLabel={`${labels.phone}: ${phone}`}
                  title={`${labels.phone}: ${phone}`}
                  className="ops-client-card__contact-link"
                  testId={testId ? `${testId}-phone` : undefined}
                />
              </div>
            )}
            {email && (
              <div className="ops-client-card__contact-item">
                <span className="ops-client-card__contact-label">{labels.email}</span>
                <GridDataCell
                  type="email"
                  value={email}
                  wrap
                  ariaLabel={`${labels.email}: ${email}`}
                  title={`${labels.email}: ${email}`}
                  className="ops-client-card__contact-link"
                  testId={testId ? `${testId}-email` : undefined}
                />
              </div>
            )}
            {fax && (
              <div className="ops-client-card__contact-item">
                <span className="ops-client-card__contact-label">{labels.fax}</span>
                <GridDataCell
                  type="phone"
                  value={fax}
                  countryCode={data.faxCountryCode}
                  showFlag
                  wrap
                  ariaLabel={`${labels.fax}: ${fax}`}
                  title={`${labels.fax}: ${fax}`}
                  className="ops-client-card__contact-link"
                  testId={testId ? `${testId}-fax` : undefined}
                />
              </div>
            )}
            {website && !websiteAsIcon && (
              <div className="ops-client-card__contact-item">
                <span className="ops-client-card__contact-label">{labels.website}</span>
                <a
                  className="ops-client-card__contact-link"
                  href={normalizeExternalUrl(website)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${labels.website}: ${website}`}
                  title={`${labels.website}: ${website}`}
                  onClick={(event) => event.stopPropagation()}
                >
                  <LanguageOutlinedIcon aria-hidden="true" />
                  <span>{website.replace(/^https?:\/\//i, "").replace(/\/$/u, "")}</span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {data.metrics && data.metrics.length > 0 && (
        <div className="ops-client-card__metrics">
          {data.metrics.slice(0, 3).map((metric) => (
            <div className="ops-client-card__metric" key={metric.label}>
              <OpsText kind="inherit" component="span">{metric.label}</OpsText>
              <OpsText kind="body" component="strong" sx={{ fontWeight: 700 }}>{typeof metric.value === "number" ? formatOpsCompactNumber(metric.value, data.locale) : metric.value}</OpsText>
            </div>
          ))}
        </div>
      )}

      {(socialLinks.length > 0 || showWebsiteInSocialRow) && (
        <div
          className="ops-client-card__social-row"
          style={{ display: "flex", justifyContent: "flex-end", width: "100%" }}
        >
          <div className="ops-client-card__social-links" role="group" aria-label={`${data.name} social media${showWebsiteInSocialRow ? " and website" : ""}`}>
            {socialLinks.map((social) => (
              <a
                key={social.id}
                className="ops-client-card__social-link"
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${data.name} on ${social.label}`}
                title={social.label}
                style={{ "--ops-client-social-color": social.color } as CSSProperties}
                onClick={(event) => event.stopPropagation()}
              >
                {social.icon}
              </a>
            ))}
            {showWebsiteInSocialRow && website && (
              <a
                className="ops-client-card__social-link"
                href={normalizeExternalUrl(website)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${data.name} website`}
                title={labels.website}
                style={{ "--ops-client-social-color": "#277549" } as CSSProperties}
                onClick={(event) => event.stopPropagation()}
              >
                <LanguageOutlinedIcon aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

    </CardFrame>
  );
}

export function ClientCard({
  data,
  className,
  style,
  selected = false,
  layout = "vertical",
  selectedClientId,
  testId = "client-card",
  ...itemProps
}: ClientCardProps): ReactElement {
  if (!isClientList(data)) {
    return <ClientCardItem {...itemProps} data={data} className={className} style={style} selected={selected} layout={layout} testId={testId} />;
  }

  return (
    <div
      className={["ops-client-card-grid", className].filter(Boolean).join(" ")}
      style={style}
      data-testid={testId}
      data-test-id={testId}
    >
      {data.map((client, index) => (
        <ClientCardItem
          {...itemProps}
          key={client.id ?? `${client.name}-${index}`}
          data={client}
          selected={selectedClientId ? client.id === selectedClientId : false}
          layout={layout}
          nameTestId={itemProps.nameTestId ? `${itemProps.nameTestId}-${client.id ?? index}` : undefined}
          testId={`${testId}-${client.id ?? index}`}
        />
      ))}
    </div>
  );
}
