import { forwardRef, useMemo, useState } from "react";
import type { GridColDef, GridValidRowModel } from "@mui/x-data-grid";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PhoneIphoneOutlinedIcon from "@mui/icons-material/PhoneIphoneOutlined";
import DataObjectOutlinedIcon from "@mui/icons-material/DataObjectOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import type { SuperDataGridCellProps } from "../Tables/types";
import { DEFAULT_IMAGE_GALLERY_LABELS } from "../Tables/defaultGridLabels";
import { ProspectFinderGrid, PROSPECT_FINDER_GRID_DEFAULT_COLUMNS, type ProspectFinderGridProps } from "./ProspectFinderGrid";
import { OpsModalWithTabs, type OpsModalWithTabsLabels, type OpsModalWithTabsTab } from "../Dialog/OpsModalWithTabs";
import { OpsPressable } from "../Primitives/inputs";
import { SearchInput } from "../Primitives/inputs";
import miscStyles from "../../styles/miscellaneous.module.scss";
import { ClientCard } from "./ClientCard";
import { GoogleMapsDetails } from "./GoogleMapsDetails";
import { SentEmailCard } from "./SentEmailCard";
import { SentSmsCard } from "./SentSmsCard";
import { ContactDetailsCard } from "../Grid/ContactDetailsCard";
import type { ContactHistoryItem } from "../Tables/components/cells/ContactHistoryCell";
import ChatBubbleOutlineOutlinedIcon from "@mui/icons-material/ChatBubbleOutlineOutlined";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import { ProspectLocationHoursCard, type ProspectLocationHoursData } from "./ProspectLocationHoursCard";
import { ProspectReviewsDiscoveryCard, type ProspectReviewsDiscoveryData } from "./ProspectReviewsDiscoveryCard";
import { ResourceList } from "../Miscellaneous/ResourceList";
import { TableAsJson, DEFAULT_TABLE_AS_JSON_LABELS, type TableAsJsonLabels } from "../Grid/TableAsJson";
import styles from "../../styles/customer.module.scss";
import gridStyles from "../../styles/grid.module.scss";
import purchaseOrderResourceStyles from "../Tables/styles/predefined-cells.module.css";

const reachedOutColumns: GridColDef[] = [
  { ...PROSPECT_FINDER_GRID_DEFAULT_COLUMNS[0]!, minWidth: 440, flex: 1.35 },
  { ...PROSPECT_FINDER_GRID_DEFAULT_COLUMNS[1]!, headerName: "Google Maps details", minWidth: 360, flex: 1.1 },
  { field: "resources", headerName: "Resources & activity", minWidth: 360, flex: 1, sortable: false, filterable: false },
  PROSPECT_FINDER_GRID_DEFAULT_COLUMNS[4]!,
];

export interface ReachedOutLeadsGridLabels {
  businessChipLabel: string;
  emailChipLabel: string;
  phoneChipLabel: string;
  leadChipLabel: string;
  responseChipLabel: string;
  locationChipLabel: string;
  reviewsChipLabel: string;
  businessTabLabel: string;
  emailTabLabel: string;
  phoneTabLabel: string;
  leadTabLabel: string;
  responseTabLabel: string;
  locationTabLabel: string;
  reviewsTabLabel: string;
  modalTitleTemplate: string;
  modalSubtitle: string;
  tabListLabel: string;
  closeLabel: string;
  emptyEmails: string;
  emptyPhones: string;
  emailSearchPlaceholder: string;
  phoneSearchPlaceholder: string;
  leadSearchPlaceholder: string;
  searchAriaLabel: string;
  noContactSearchResults: string;
  showMoreLabel: string;
  resultCountTemplate: string;
  emptyLeadDetails: string;
  emptyActorResponse: string;
  actorResponseJsonLabels?: Partial<TableAsJsonLabels>;
}

export const DEFAULT_REACHED_OUT_LEADS_GRID_LABELS: ReachedOutLeadsGridLabels = {
  businessChipLabel: "Business",
  emailChipLabel: "Email",
  phoneChipLabel: "Phone",
  leadChipLabel: "Leads",
  responseChipLabel: "Actor response",
  locationChipLabel: "Location",
  reviewsChipLabel: "Reviews",
  businessTabLabel: "Business details",
  emailTabLabel: "Emails",
  phoneTabLabel: "Phones",
  leadTabLabel: "Lead enrichment",
  responseTabLabel: "Actor response",
  locationTabLabel: "Location & hours",
  reviewsTabLabel: "Reviews & discovery",
  modalTitleTemplate: "Resources · {business}",
  modalSubtitle: "All email addresses and phone numbers available for this business.",
  tabListLabel: "Business resources",
  closeLabel: "Close",
  emptyEmails: "No email addresses are available.",
  emptyPhones: "No phone numbers are available.",
  emailSearchPlaceholder: "Search email addresses",
  phoneSearchPlaceholder: "Search phone numbers",
  leadSearchPlaceholder: "Search lead details",
  searchAriaLabel: "Search contact details",
  noContactSearchResults: "No contact details match your search.",
  showMoreLabel: "Show more",
  resultCountTemplate: "{visible} of {total}",
  emptyLeadDetails: "No lead enrichment is available.",
  emptyActorResponse: "No actor response is available.",
  actorResponseJsonLabels: DEFAULT_TABLE_AS_JSON_LABELS,
};

/** Prospect discovery grid with message-history and business-resource dialogs. */
export interface ReachedOutLeadsGridProps extends ProspectFinderGridProps {
  resourcesLabels?: Partial<ReachedOutLeadsGridLabels>;
  /** Shows email/SMS outreach history chips inside the Resources & activity column. Defaults to true. */
  showContactHistory?: boolean;
}

type ResourceTab = "BUSINESS" | "EMAIL" | "PHONE" | "LEADS" | "RESPONSE" | "LOCATION" | "REVIEWS" | "SENT_EMAIL" | "SENT_SMS";

function buildFullClientCardData(row: GridValidRowModel) {
  return {
    id: String(row.id ?? row.prospectId ?? ""),
    name: String(row.title ?? "Unknown business"),
    description: toText(row.description) || undefined,
    ownerDescription: toText(row.ownerDescription) || undefined,
    categories: getCategoryLabels(row.categories, row.categoryName),
    location: toText(row.address) || undefined,
    website: toText(row.website) || undefined,
    logoUrl: toText(row.imageUrl) || undefined,
    logoAlt: String(row.title ?? "Business logo"),
    socialLinks: {
      linkedin: toText(row.linkedIns?.[0]) || undefined,
      instagram: toText(row.instagrams?.[0]) || undefined,
      facebook: toText(row.facebook ?? row.facebooks?.[0]) || undefined,
      x: toText(row.twitters?.[0]) || undefined,
      youtube: toText(row.youtubes?.[0]) || undefined,
    },
    businessProfile: {
      subTitle: toText(row.subTitle) || undefined,
      categoryName: toText(row.categoryName) || undefined,
      price: toText(row.price) || undefined,
      claimThisBusiness: typeof row.claimThisBusiness === "boolean" ? row.claimThisBusiness : undefined,
      permanentlyClosed: typeof row.permanentlyClosed === "boolean" ? row.permanentlyClosed : undefined,
      temporarilyClosed: typeof row.temporarilyClosed === "boolean" ? row.temporarilyClosed : undefined,
      isAdvertisement: typeof row.isAdvertisement === "boolean" ? row.isAdvertisement : undefined,
      rank: typeof row.rank === "string" || typeof row.rank === "number" ? row.rank : undefined,
      domain: toText(row.domain) || undefined,
      businessProfileId: toText(row.businessProfileId) || undefined,
      kgmid: toText(row.kgmid) || undefined,
      fid: toText(row.fid) || undefined,
      searchPageUrl: toText(row.searchPageUrl) || undefined,
      language: toText(row.language) || undefined,
      additionalDetails: {
        menu: row.menu,
        servicesLink: row.servicesLink,
        reserveTableUrl: row.reserveTableUrl,
        googleFoodUrl: row.googleFoodUrl,
        hotelStars: row.hotelStars,
        hotelDescription: row.hotelDescription,
        checkInDate: row.checkInDate,
        checkOutDate: row.checkOutDate,
        hotelAds: row.hotelAds,
        tableReservationLinks: row.tableReservationLinks,
        tableReservationProviders: row.tableReservationProviders,
        bookingLinks: row.bookingLinks,
        orderOnline: row.orderOnline,
        restaurantData: row.restaurantData,
      },
    },
  };
}

const toText = (value: unknown): string => typeof value === "string" ? value.trim() : value == null ? "" : String(value).trim();

const getCategoryLabels = (value: unknown, fallback: unknown): string[] => {
  const candidates = [fallback, ...(Array.isArray(value) ? value : [])];
  const seen = new Set<string>();
  return candidates.map((candidate) => {
    if (typeof candidate === "string") return candidate.trim();
    if (!candidate || typeof candidate !== "object") return "";
    const category = candidate as Record<string, unknown>;
    return toText(category.title ?? category.name ?? category.categoryName ?? category.label);
  }).filter((category) => {
    const key = category.toLocaleLowerCase();
    if (!category || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const flattenContactValues = (value: unknown): string[] => {
  if (value == null) return [];
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
      try {
        return flattenContactValues(JSON.parse(trimmed) as unknown);
      } catch {
        return [trimmed];
      }
    }
    return [trimmed];
  }
  if (typeof value === "number") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(flattenContactValues);
  if (typeof value === "object") return Object.values(value as Record<string, unknown>).flatMap(flattenContactValues);
  return [];
};

const collectNamedContactValues = (value: unknown, namePattern: RegExp): string[] => {
  if (value == null) return [];
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed || !((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}")))) return [];
    try {
      return collectNamedContactValues(JSON.parse(trimmed) as unknown, namePattern);
    } catch {
      return [];
    }
  }
  if (Array.isArray(value)) return value.flatMap((item) => collectNamedContactValues(item, namePattern));
  if (typeof value !== "object") return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, item]) => [
    ...(namePattern.test(key) ? flattenContactValues(item) : []),
    ...collectNamedContactValues(item, namePattern),
  ]);
};

const uniqueContactValues = (values: readonly string[], kind: "EMAIL" | "PHONE"): string[] => {
  const seen = new Set<string>();
  return values.filter((value) => {
    const normalized = value.trim();
    if (kind === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) return false;
    const key = kind === "EMAIL" ? normalized.toLocaleLowerCase() : normalized.replace(/\D/g, "");
    if (!key || (kind === "PHONE" && (key.length < 7 || key.length > 16)) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const getLocationHoursData = (row: GridValidRowModel): ProspectLocationHoursData => ({
  address: row.address,
  neighborhood: row.neighborhood,
  street: row.street,
  city: row.city,
  state: row.state,
  postalCode: row.postalCode,
  country: row.country,
  countryCode: row.countryCode,
  locatedIn: row.locatedIn,
  floor: row.floor,
  plusCode: row.plusCode,
  location: row.location,
  openingHours: row.openingHours,
  wasOpenAtScrapeTime: row.wasOpenAtScrapeTime,
  popularTimesLiveText: row.popularTimesLiveText,
  popularTimesLivePercent: row.popularTimesLivePercent,
  popularTimesHistogram: row.popularTimesHistogram,
  gasPrices: row.gasPrices,
  additionalInfo: row.additionalInfo,
});

const getReviewsDiscoveryData = (row: GridValidRowModel): ProspectReviewsDiscoveryData => ({
  totalScore: row.totalScore,
  reviewsCount: row.reviewsCount,
  reviewsDistribution: row.reviewsDistribution,
  reviewsTags: row.reviewsTags,
  placesTags: row.placesTags,
  peopleAlsoSearch: row.peopleAlsoSearch,
  reviews: row.reviews,
  questionsAndAnswers: row.questionsAndAnswers,
  updatesFromCustomers: row.updatesFromCustomers,
  ownerUpdates: row.ownerUpdates,
  imagesCount: row.imagesCount,
  imageCategories: row.imageCategories,
  imageUrls: row.imageUrls,
  webResults: row.webResults,
  socialProfiles: {
    linkedIns: row.linkedIns,
    twitters: row.twitters,
    instagrams: row.instagrams,
    facebooks: row.facebooks,
    youtubes: row.youtubes,
    tiktoks: row.tiktoks,
    pinterests: row.pinterests,
    discords: row.discords,
    facebookProfiles: row.facebookProfiles,
    instagramProfiles: row.instagramProfiles,
    tiktokProfiles: row.tiktokProfiles,
    twitterProfiles: row.twitterProfiles,
    youtubeProfiles: row.youtubeProfiles,
  },
  scrapedAt: row.scrapedAt,
});

const resourceModalTabLabel = (label: string, icon: JSX.Element, count?: number): JSX.Element => (
  <span className="product-details-gallery__variant-label">
    <span className="product-details-gallery__variant-preview-fallback" aria-hidden="true">{icon}</span>
    <span className="product-details-gallery__variant-text">
      <span className="product-details-gallery__variant-size">{label}</span>
    </span>
    {count != null && <span className="ops-modal__tab-count">{count.toLocaleString()}</span>}
  </span>
);

function ReachedOutLeadResourceList({
  row,
  prospectId,
  labels,
}: Readonly<{ row: GridValidRowModel; prospectId: string; labels: ReachedOutLeadsGridLabels }>): JSX.Element {
  const leads = Array.isArray(row.leadsEnrichment) ? row.leadsEnrichment as Record<string, unknown>[] : [];
  const crmLead = row.leadRecord && typeof row.leadRecord === "object" ? row.leadRecord as Record<string, unknown> : undefined;
  const assignedTo = crmLead?.assignedTo && typeof crmLead.assignedTo === "object" ? crmLead.assignedTo as Record<string, unknown> : undefined;
  const assignedName = assignedTo ? [assignedTo.firstName, assignedTo.lastName].map(toText).filter(Boolean).join(" ") : "";

  const pageSize = 24;
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);

  const entries = useMemo(() => {
    const next: Array<{
      id: string;
      name: string;
      subtitle?: string;
      email?: string;
      phone?: string;
      countryCode?: string;
      badge?: string;
      extra?: string;
      searchText: string;
    }> = [];

    if (crmLead) {
      const leadTitle = toText(crmLead.title) || "Lead record";
      const createdAt = toText(crmLead.createdAt);
      const createdDate = createdAt && !Number.isNaN(new Date(createdAt).getTime())
        ? new Date(createdAt).toLocaleDateString()
        : "";
      const assignedEmail = toText(assignedTo?.email);
      const assignedPhone = toText(assignedTo?.phone ?? assignedTo?.phoneNumber);
      const extraParts = [
        toText(crmLead.stage) && `Stage: ${toText(crmLead.stage)}`,
        toText(crmLead.source) && `Source: ${toText(crmLead.source)}`,
        createdDate && `Created: ${createdDate}`,
      ].filter(Boolean);
      const name = assignedName || leadTitle;
      const subtitle = assignedName ? leadTitle : undefined;
      const extra = extraParts.join(" · ") || undefined;
      next.push({
        id: `${prospectId}-crm-lead`,
        name,
        subtitle,
        email: assignedEmail || undefined,
        phone: assignedPhone || undefined,
        countryCode: /^\s*\+/.test(assignedPhone) ? undefined : String(assignedTo?.countryCode ?? row.countryCode ?? "") || undefined,
        badge: "CRM Lead",
        extra,
        searchText: [name, subtitle, assignedEmail, assignedPhone, extra, "CRM Lead"].filter(Boolean).join(" ").toLocaleLowerCase(),
      });
    }

    leads.forEach((lead, index) => {
      const name = toText(lead.fullName) || [lead.firstName, lead.lastName].map(toText).filter(Boolean).join(" ") || `Business contact ${index + 1}`;
      const jobTitle = toText(lead.jobTitle);
      const email = toText(lead.email);
      const phone = toText(lead.mobileNumber ?? lead.phone);
      next.push({
        id: `${prospectId}-lead-${toText(lead.personId) || index}`,
        name,
        subtitle: jobTitle || undefined,
        email: email || undefined,
        phone: phone || undefined,
        countryCode: /^\s*\+/.test(phone) ? undefined : String(lead.countryCode ?? row.countryCode ?? "") || undefined,
        searchText: [name, jobTitle, email, phone].filter(Boolean).join(" ").toLocaleLowerCase(),
      });
    });

    return next;
  }, [assignedName, assignedTo, crmLead, leads, prospectId, row.countryCode]);

  const filteredEntries = useMemo(() => {
    const query = searchTerm.trim().toLocaleLowerCase();
    if (!query) return entries;
    return entries.filter((entry) => entry.searchText.includes(query));
  }, [entries, searchTerm]);

  const isSearching = searchTerm.trim().length > 0;
  const visibleEntries = filteredEntries.slice(0, isSearching ? pageSize : visibleCount);

  return (
    <section
      className={miscStyles.resourceList}
      data-testid={`reached-out-enrichment-${prospectId}`}
    >
      <div className={miscStyles.resourceListToolbar} role="search">
        <SearchInput
          value={searchTerm}
          onChange={(value) => {
            setSearchTerm(value);
            setVisibleCount(pageSize);
          }}
          onClear={() => {
            setSearchTerm("");
            setVisibleCount(pageSize);
          }}
          placeholder={labels.leadSearchPlaceholder}
          inputAriaLabel={labels.searchAriaLabel}
          minCharacters={0}
          testId={`reached-out-enrichment-${prospectId}-search`}
          className={miscStyles.resourceListSearch}
        />
        <span className={miscStyles.resourceListCount} aria-live="polite">
          {labels.resultCountTemplate
            .replace("{visible}", visibleEntries.length.toLocaleString())
            .replace("{total}", filteredEntries.length.toLocaleString())}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className={miscStyles.resourceListEmpty}>{labels.emptyLeadDetails}</p>
      ) : filteredEntries.length === 0 ? (
        <p className={miscStyles.resourceListEmpty} role="status">{labels.noContactSearchResults}</p>
      ) : (
        <div
          className={miscStyles.resourceListItems}
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}
          role="list"
          aria-label={labels.leadTabLabel}
        >
          {visibleEntries.map((entry) => (
            <div key={entry.id} role="listitem" style={{ minWidth: 0 }}>
              <ContactDetailsCard
                data={{
                  name: entry.name,
                  email: entry.email,
                  phone: entry.phone,
                  phoneCountryCode: entry.countryCode,
                }}
                title={entry.badge}
                subtitle={[entry.subtitle, entry.extra].filter(Boolean).join(" · ") || undefined}
                showPhone={Boolean(entry.phone)}
                showAddress={false}
                labels={{ emptyValue: "—" }}
                testId={`${entry.id}-card`}
              />
            </div>
          ))}
        </div>
      )}

      {!isSearching && visibleEntries.length < filteredEntries.length && (
        <button
          type="button"
          className={miscStyles.resourceListShowMore}
          onClick={() => setVisibleCount((current) => Math.min(current + pageSize, filteredEntries.length))}
          data-testid={`reached-out-enrichment-${prospectId}-show-more`}
        >
          {labels.showMoreLabel}
        </button>
      )}
    </section>
  );
}

function ReachedOutResourcesCell({
  row,
  prospectTitle,
  prospectId,
  labels,
  showContactHistory = true,
}: Readonly<{
  row: GridValidRowModel;
  prospectTitle: string;
  prospectId: string;
  labels: ReachedOutLeadsGridLabels;
  showContactHistory?: boolean;
}>): JSX.Element {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ResourceTab>("EMAIL");
  const contactHistory = useMemo(
    () => (Array.isArray(row.contactHistory) ? (row.contactHistory as ContactHistoryItem[]) : []),
    [row.contactHistory],
  );
  const sentEmails = useMemo(
    () => contactHistory.filter((item) => item.channel.toUpperCase().includes("EMAIL")),
    [contactHistory],
  );
  const sentSms = useMemo(
    () =>
      contactHistory.filter((item) => {
        const ch = item.channel.toUpperCase();
        return ch.includes("SMS") || ch.includes("PHONE");
      }),
    [contactHistory],
  );
  const leadCount = (Array.isArray(row.leadsEnrichment) ? row.leadsEnrichment.length : 0)
    + (row.leadRecord && typeof row.leadRecord === "object" ? 1 : 0);
  const rawResponse = useMemo(() => {
    if (typeof row.metadata !== "string") return row.metadata;
    try {
      return JSON.parse(row.metadata) as unknown;
    } catch {
      return row.metadata;
    }
  }, [row.metadata]);
  const responseCount = rawResponse && typeof rawResponse === "object" && !Array.isArray(rawResponse)
    ? Object.keys(rawResponse as Record<string, unknown>).length
    : rawResponse == null || rawResponse === "" ? 0 : 1;
  const locationData = getLocationHoursData(row);
  const reviewsData = getReviewsDiscoveryData(row);
  const locationCount = toText(row.address) || row.location || row.openingHours ? 1 : 0;
  const parsedReviewCount = Number(row.reviewsCount);
  const reviewCount = Number.isFinite(parsedReviewCount)
    ? Math.max(0, parsedReviewCount)
    : Array.isArray(row.reviews) ? row.reviews.length : 0;
  const contactData = useMemo(() => {
    const metadata = row.metadata;
    const emailValues = [
      ...flattenContactValues(row.emails),
      ...flattenContactValues(row.email),
      ...collectNamedContactValues(row.leadsEnrichment, /^(?:email|emails|emailAddress|workEmail|businessEmail|primaryEmail)$/i),
      ...collectNamedContactValues(metadata, /^(?:email|emails|emailAddress|workEmail|businessEmail|primaryEmail)$/i),
    ];
    const phoneValues = [
      ...flattenContactValues(row.phones),
      ...flattenContactValues(row.phonesUncertain),
      ...flattenContactValues(row.phone),
      ...flattenContactValues(row.phoneUnformatted),
      ...collectNamedContactValues(row.leadsEnrichment, /^(?:phone|phones|phoneNumber|mobile|mobilePhone|telephone|tel|workPhone|businessPhone|directPhone)$/i),
      ...collectNamedContactValues(metadata, /^(?:phone|phones|phoneNumber|phoneUnformatted|phonesUncertain|mobile|mobilePhone|telephone|tel|workPhone|businessPhone|directPhone)$/i),
    ];
    return {
      emails: uniqueContactValues(emailValues, "EMAIL"),
      phones: uniqueContactValues(phoneValues, "PHONE"),
    };
  }, [row]);

  const openTab = (tab: ResourceTab) => {
    setActiveTab(tab);
    setDialogOpen(true);
  };
  const contactListContent = (tab: "EMAIL" | "PHONE") => {
    const values = tab === "EMAIL" ? contactData.emails : contactData.phones;
    const isEmailTab = tab === "EMAIL";
    return (
      <ResourceList
        key={`${prospectId}-${tab}`}
        items={values.map((value, index) => ({
          id: `${tab}-${index}`,
          type: isEmailTab ? "email" : "phone",
          value,
          countryCode: /^\s*\+/.test(value) ? undefined : String(row.countryCode ?? "") || undefined,
        }))}
        pageSize={24}
        labels={{
          searchPlaceholder: isEmailTab ? labels.emailSearchPlaceholder : labels.phoneSearchPlaceholder,
          searchAriaLabel: labels.searchAriaLabel,
          listAriaLabel: isEmailTab ? labels.emailTabLabel : labels.phoneTabLabel,
          emptyMessage: isEmailTab ? labels.emptyEmails : labels.emptyPhones,
          noResultsMessage: labels.noContactSearchResults,
          showMoreLabel: labels.showMoreLabel,
          resultCountTemplate: labels.resultCountTemplate,
        }}
        testId={`reached-out-resources-${prospectId}-${tab.toLowerCase()}`}
      />
    );
  };
  const tabs: OpsModalWithTabsTab[] = [
    {
      id: "BUSINESS",
      label: resourceModalTabLabel(labels.businessTabLabel, <StorefrontOutlinedIcon fontSize="small" />, 1),
      content: (
        <div className={styles.reachedOutResourceDetailPanel} style={{ padding: 24 }}>
          <ClientCard
            data={buildFullClientCardData(row)}
            layout="vertical"
            websiteAsIcon
            className={styles.reachedOutBusinessModalCard}
            testId={`reached-out-business-modal-${prospectId}`}
            style={{ width: "100%", minWidth: 0, boxShadow: "none", background: "#fff" }}
          />
        </div>
      ),
    },
    { id: "EMAIL", label: resourceModalTabLabel(labels.emailTabLabel, <EmailOutlinedIcon fontSize="small" />, contactData.emails.length), content: contactListContent("EMAIL") },
    { id: "PHONE", label: resourceModalTabLabel(labels.phoneTabLabel, <PhoneIphoneOutlinedIcon fontSize="small" />, contactData.phones.length), content: contactListContent("PHONE") },
    {
      id: "LEADS",
      label: resourceModalTabLabel(labels.leadTabLabel, <GroupsOutlinedIcon fontSize="small" />, leadCount),
      content: <ReachedOutLeadResourceList row={row} prospectId={prospectId} labels={labels} />,
    },
    {
      id: "RESPONSE",
      label: resourceModalTabLabel(labels.responseTabLabel, <DataObjectOutlinedIcon fontSize="small" />, responseCount),
      content: responseCount > 0
        ? (
          <div className={styles.reachedOutResourceDetailPanel} data-testid={`reached-out-actor-response-${prospectId}`}>
            <TableAsJson
              data={rawResponse}
              title={labels.responseTabLabel}
              subtitle=""
              labels={labels.actorResponseJsonLabels}
              card={false}
              showCopyButton
            />
          </div>
        )
        : <p className={styles.reachedOutResourceEmpty}>{labels.emptyActorResponse}</p>,
    },
    {
      id: "LOCATION",
      label: resourceModalTabLabel(labels.locationTabLabel, <LocationOnOutlinedIcon fontSize="small" />, locationCount),
      content: (
        <div className={styles.reachedOutResourceDetailPanel} style={{ padding: 24 }}>
          <ProspectLocationHoursCard data={locationData} layout="showcase" testId={`reached-out-location-${prospectId}`} />
        </div>
      ),
    },
    {
      id: "REVIEWS",
      label: resourceModalTabLabel(labels.reviewsTabLabel, <StarRoundedIcon fontSize="small" />, reviewCount),
      content: (
        <div className={styles.reachedOutResourceDetailPanel} style={{ padding: 24 }}>
          <ProspectReviewsDiscoveryCard data={reviewsData} layout="modal" testId={`reached-out-discovery-${prospectId}`} />
        </div>
      ),
    },
    ...(showContactHistory
      ? [
          {
            id: "SENT_EMAIL" as const,
            label: resourceModalTabLabel("Sent emails", <MarkEmailReadOutlinedIcon fontSize="small" />, sentEmails.length),
            content: (
              <SentEmailCard
                key={`${prospectId}-SENT_EMAIL`}
                items={sentEmails.map((item, idx) => ({
                  id: item.prospectContactId ?? idx,
                  recipient: item.recipient,
                  subject: item.subject,
                  content: item.content,
                  sentAt: item.sentAt,
                  status: item.status,
                }))}
                searchable
                pageSize={6}
                testId={`reached-out-sent-email-${prospectId}`}
              />
            ),
          },
          {
            id: "SENT_SMS" as const,
            label: resourceModalTabLabel("Sent SMS", <ChatBubbleOutlineOutlinedIcon fontSize="small" />, sentSms.length),
            content: (
              <SentSmsCard
                key={`${prospectId}-SENT_SMS`}
                items={sentSms.map((item, idx) => ({
                  id: item.prospectContactId ?? idx,
                  recipient: item.recipient,
                  countryCode: item.countryCode,
                  content: item.content,
                  sentAt: item.sentAt,
                  status: item.status,
                }))}
                searchable
                pageSize={8}
                testId={`reached-out-sent-sms-${prospectId}`}
              />
            ),
          },
        ]
      : []),
  ];
  const modalLabels: OpsModalWithTabsLabels = {
    ...DEFAULT_IMAGE_GALLERY_LABELS,
    modalTabsAriaLabel: labels.tabListLabel,
    closeModalLabel: labels.closeLabel,
  };
  const resources = [
    {
      id: "BUSINESS" as const,
      label: labels.businessChipLabel,
      count: 1,
      icon: <StorefrontOutlinedIcon />,
      tone: purchaseOrderResourceStyles.poResourceProducts,
      title: `View full business details for ${prospectTitle}`,
      ariaLabel: `View full business details for ${prospectTitle}`,
    },
    {
      id: "EMAIL" as const,
      label: labels.emailChipLabel,
      count: contactData.emails.length,
      icon: <EmailOutlinedIcon />,
      tone: purchaseOrderResourceStyles.poResourceProducts,
      title: `${contactData.emails.length} email addresses`,
      ariaLabel: `${contactData.emails.length} email addresses for ${prospectTitle}`,
    },
    {
      id: "PHONE" as const,
      label: labels.phoneChipLabel,
      count: contactData.phones.length,
      icon: <PhoneIphoneOutlinedIcon />,
      tone: purchaseOrderResourceStyles.poResourceShipments,
      title: `${contactData.phones.length} phone numbers`,
      ariaLabel: `${contactData.phones.length} phone numbers for ${prospectTitle}`,
    },
    {
      id: "LEADS" as const,
      label: labels.leadChipLabel,
      count: leadCount,
      icon: <GroupsOutlinedIcon />,
      tone: purchaseOrderResourceStyles.poResourcePayments,
      title: `${leadCount} lead enrichment records`,
      ariaLabel: `${leadCount} lead enrichment records for ${prospectTitle}`,
    },
    {
      id: "RESPONSE" as const,
      label: labels.responseChipLabel,
      count: responseCount,
      icon: <DataObjectOutlinedIcon />,
      tone: purchaseOrderResourceStyles.poResourceFinancials,
      title: `${responseCount} actor response fields`,
      ariaLabel: `View ${responseCount} actor response fields for ${prospectTitle}`,
    },
    {
      id: "LOCATION" as const,
      label: labels.locationChipLabel,
      count: locationCount,
      icon: <LocationOnOutlinedIcon />,
      tone: purchaseOrderResourceStyles.poResourceShipments,
      title: `${locationCount} location and hours records`,
      ariaLabel: `View location and hours for ${prospectTitle}`,
    },
    {
      id: "REVIEWS" as const,
      label: labels.reviewsChipLabel,
      count: reviewCount,
      icon: <StarRoundedIcon />,
      tone: purchaseOrderResourceStyles.poResourceFinancials,
      title: `${reviewCount} reviews and discovery details`,
      ariaLabel: `View ${reviewCount} reviews and discovery details for ${prospectTitle}`,
    },
    ...(showContactHistory
      ? [
          {
            id: "SENT_EMAIL" as const,
            label: "Sent emails",
            count: sentEmails.length,
            icon: <MarkEmailReadOutlinedIcon />,
            tone: purchaseOrderResourceStyles.poResourceProducts,
            title: `${sentEmails.length} sent outreach emails`,
            ariaLabel: `View ${sentEmails.length} sent emails for ${prospectTitle}`,
          },
          {
            id: "SENT_SMS" as const,
            label: "Sent SMS",
            count: sentSms.length,
            icon: <ChatBubbleOutlineOutlinedIcon />,
            tone: purchaseOrderResourceStyles.poResourceShipments,
            title: `${sentSms.length} sent outreach SMS messages`,
            ariaLabel: `View ${sentSms.length} sent SMS messages for ${prospectTitle}`,
          },
        ]
      : []),
  ];
  return (
    <>
      <div className={styles.reachedOutResourceActivity}>
        <div className={purchaseOrderResourceStyles.purchaseOrderResources} aria-label="Resources and activity">
          {Array.from({ length: Math.ceil(resources.length / 2) }, (_, rowIndex) => resources.slice(rowIndex * 2, rowIndex * 2 + 2)).map((resourceRow, rowIndex) => (
            <div className={purchaseOrderResourceStyles.purchaseOrderResourceRow} key={`resource-row-${rowIndex}`}>
              {resourceRow.map((resource) => (
                <OpsPressable
                  key={resource.id}
                  type="button"
                  className={`${purchaseOrderResourceStyles.purchaseOrderResourcePill} ${resource.tone}`}
                  title={resource.title}
                  aria-label={resource.ariaLabel}
                  aria-haspopup="dialog"
                  aria-expanded={dialogOpen && activeTab === resource.id}
                  data-test-id={`reached-out-resources-${prospectId}-${resource.id.toLowerCase()}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    openTab(resource.id);
                  }}
                >
                  <span className={purchaseOrderResourceStyles.purchaseOrderResourceIcon} aria-hidden="true">{resource.icon}</span>
                  <span className={purchaseOrderResourceStyles.purchaseOrderResourceLabel}>{resource.label}</span>
                  <span className={purchaseOrderResourceStyles.purchaseOrderResourceCount}>{resource.count}</span>
                </OpsPressable>
              ))}
            </div>
          ))}
        </div>
      </div>
      <OpsModalWithTabs
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        labels={modalLabels}
        title={labels.modalTitleTemplate.replace("{business}", prospectTitle)}
        subtitle={labels.modalSubtitle}
        closeButtonLabel={labels.closeLabel}
        maxWidth={false}
        fullWidth
        tabs={tabs}
        activeTabId={activeTab}
        onTabChange={(tabId) => setActiveTab(tabId as ResourceTab)}
        surfaceClassName={`${gridStyles.purchaseOrderResourcesModalSurface} pickup-location-inventory-modal-surface`}
        className={`pickup-location-inventory-modal-content ${gridStyles.purchaseOrderResourcesModalContent}`}
        dataTestId={`reached-out-resources-${prospectId}-dialog`}
      />
    </>
  );
}

export const ReachedOutLeadsGrid = forwardRef<HTMLDivElement, ReachedOutLeadsGridProps>(
  function ReachedOutLeadsGrid({ columns, cellComponents, resourcesLabels: suppliedResourcesLabels, showContactHistory = true, ...props }, ref) {
    const resourcesLabels = useMemo(
      () => ({ ...DEFAULT_REACHED_OUT_LEADS_GRID_LABELS, ...suppliedResourcesLabels }),
      [suppliedResourcesLabels],
    );
    const resolvedCellComponents = useMemo(
      () => ({
        ...cellComponents,
        business: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <ClientCard
            data={{
              id: String(row.id ?? row.prospectId ?? ""),
              name: String(row.title ?? "Unknown business"),
              location: toText(row.address) || undefined,
              website: toText(row.website) || undefined,
              logoUrl: toText(row.imageUrl) || undefined,
              logoAlt: String(row.title ?? "Business logo"),
              socialLinks: {
                linkedin: toText(row.linkedIns?.[0]) || undefined,
                instagram: toText(row.instagrams?.[0]) || undefined,
                facebook: toText(row.facebook ?? row.facebooks?.[0]) || undefined,
                x: toText(row.twitters?.[0]) || undefined,
                youtube: toText(row.youtubes?.[0]) || undefined,
              },
            }}
            layout="vertical"
            websiteAsIcon
            className={styles.reachedOutBusinessCard}
            testId={`reached-out-business-${String(row.id ?? row.prospectId ?? "")}`}
            style={{ width: "100%", minWidth: 0 }}
          />
        ),
        providerDetails: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <GoogleMapsDetails
            embedded
            data={{
              searchQuery: toText(row.searchQuery ?? row.searchString),
              placeId: row.placeId as string | number | undefined,
              cid: row.cid as string | number | undefined,
              rating: row.totalScore == null ? undefined : Number(row.totalScore),
              reviewCount: row.reviewsCount == null ? undefined : Number(row.reviewsCount),
              googleMapsUrl: toText(row.url),
            }}
            testId={`reached-out-google-maps-${String(row.id ?? row.prospectId ?? "")}`}
          />
        ),
        resources: ({ row }: SuperDataGridCellProps<GridValidRowModel>) => (
          <ReachedOutResourcesCell
            row={row}
            prospectTitle={String(row.title ?? "Business")}
            prospectId={String(row.prospectId ?? row.id ?? "")}
            labels={resourcesLabels}
            showContactHistory={showContactHistory}
          />
        ),
      }),
      [cellComponents, resourcesLabels, showContactHistory],
    );

    return (
      <ProspectFinderGrid
        {...props}
        ref={ref}
        columns={columns ?? reachedOutColumns}
        cellComponents={resolvedCellComponents}
        checkboxSelection={props.checkboxSelection ?? false}
      />
    );
  },
);

ReachedOutLeadsGrid.displayName = "ReachedOutLeadsGrid";
