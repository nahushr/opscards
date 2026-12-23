import { useState, type FormEvent } from "react";
import type { OpsBaseComponentProps } from "../../models";
import { AppBox, AppPaper } from "../Primitives";
import { OpsText } from "../Primitives/typography";
import {
  AppCheckbox,
  AppFormControlLabel,
  TextFieldInput,
} from "../Primitives/inputs";
import { PolyFormActionButton } from "../Content/PolyFormCards";
import { Search as SearchIcon } from "@simplishelf/polyform/icons";
import { toast } from "../Toast";
import { IntegrationUsageCard, type IntegrationUsageData } from "../Integrations/IntegrationUsageCard";
import { APIFY_PROSPECT_FINDER_FIELDS, type ApifyProspectFinderField } from "../../integrations/apifyService";
import styles from "../../styles/customer.module.scss";

export interface ProspectFinderSearchValues {
  searchString: string;
  maxPlaces: number;
  fields: ApifyProspectFinderField[];
}

export interface ProspectFinderSearchPanelLabels {
  title: string;
  submitAction: string;
  submittingAction: string;
  searchString: string;
  searchStringPlaceholder: string;
  maxPlaces: string;
  fieldsTitle: string;
  fieldsHelpText: string;
  selectAllFields: string;
  deselectAllFields: string;
  emptySearchError: string;
  searchError: string;
}

export const DEFAULT_PROSPECT_FINDER_SEARCH_LABELS: ProspectFinderSearchPanelLabels = {
  title: "Find Prospect Leads",
  submitAction: "Find prospects",
  submittingAction: "Starting…",
  searchString: "Search string",
  searchStringPlaceholder: "e.g., Outdoor retailers in Austin, TX",
  maxPlaces: "Max places to crawl",
  fieldsTitle: "Fields to return",
  fieldsHelpText: "All documented Apify output fields are selected by default. Detailed place pages, social profiles, and up to 5 named business contacts per place can be requested. Paid enrichments may increase Apify usage, and named contacts may include personal data.",
  selectAllFields: "Select all",
  deselectAllFields: "Deselect all",
  emptySearchError: "Please enter a search query.",
  searchError: "Unable to execute search.",
};

const APIFY_FIELD_LABELS: Record<ApifyProspectFinderField, { label: string; group: string }> = {
  subTitle: { label: "Subtitle", group: "Business profile" },
  title: { label: "Business name", group: "Business profile" },
  categoryName: { label: "Primary category", group: "Business profile" },
  categories: { label: "All categories", group: "Business profile" },
  isAdvertisement: { label: "Paid listing flag", group: "Business profile" },
  description: { label: "Google description", group: "Business profile" },
  ownerDescription: { label: "Owner description", group: "Business profile" },
  imageUrl: { label: "Primary image URL", group: "Business profile" },
  imagesCount: { label: "Image count", group: "Business profile" },
  placeId: { label: "Place ID", group: "Identifiers & search" },
  cid: { label: "CID", group: "Identifiers & search" },
  fid: { label: "Feature ID", group: "Identifiers & search" },
  kgmid: { label: "Knowledge Graph ID", group: "Identifiers & search" },
  businessProfileId: { label: "Business profile ID", group: "Identifiers & search" },
  parentPlaceUrl: { label: "Parent place URL", group: "Identifiers & search" },
  url: { label: "Google Maps URL", group: "Identifiers & search" },
  searchPageUrl: { label: "Search page URL", group: "Identifiers & search" },
  searchString: { label: "Matched search string", group: "Identifiers & search" },
  inputPlaceId: { label: "Input place ID", group: "Identifiers & search" },
  inputStartUrl: { label: "Input start URL", group: "Identifiers & search" },
  language: { label: "Result language", group: "Identifiers & search" },
  rank: { label: "Search result rank", group: "Identifiers & search" },
  scrapedAt: { label: "Scraped at", group: "Identifiers & search" },
  address: { label: "Full address", group: "Location" },
  street: { label: "Street", group: "Location" },
  neighborhood: { label: "Neighborhood", group: "Location" },
  city: { label: "City", group: "Location" },
  state: { label: "State / region", group: "Location" },
  postalCode: { label: "Postal code", group: "Location" },
  countryCode: { label: "Country code", group: "Location" },
  plusCode: { label: "Google Plus Code", group: "Location" },
  location: { label: "Coordinates", group: "Location" },
  phone: { label: "Primary phone", group: "Contacts & social profiles" },
  phoneUnformatted: { label: "Unformatted phone", group: "Contacts & social profiles" },
  website: { label: "Website", group: "Contacts & social profiles" },
  emails: { label: "Emails", group: "Contacts & social profiles" },
  phones: { label: "Additional phones", group: "Contacts & social profiles" },
  phonesUncertain: { label: "Possible phone numbers", group: "Contacts & social profiles" },
  linkedin: { label: "LinkedIn URL", group: "Contacts & social profiles" },
  linkedIns: { label: "LinkedIn profiles", group: "Contacts & social profiles" },
  instagram: { label: "Instagram URL", group: "Contacts & social profiles" },
  instagrams: { label: "Instagram profiles", group: "Contacts & social profiles" },
  facebook: { label: "Facebook URL", group: "Contacts & social profiles" },
  facebooks: { label: "Facebook profiles", group: "Contacts & social profiles" },
  twitters: { label: "X / Twitter profiles", group: "Contacts & social profiles" },
  youtubes: { label: "YouTube profiles", group: "Contacts & social profiles" },
  tiktoks: { label: "TikTok profiles", group: "Contacts & social profiles" },
  pinterests: { label: "Pinterest profiles", group: "Contacts & social profiles" },
  discords: { label: "Discord links", group: "Contacts & social profiles" },
  leadsEnrichment: { label: "Named business leads & verified contacts", group: "Contacts & social profiles" },
  facebookProfiles: { label: "Facebook profile details", group: "Contacts & social profiles" },
  instagramProfiles: { label: "Instagram profile details", group: "Contacts & social profiles" },
  youtubeProfiles: { label: "YouTube profile details", group: "Contacts & social profiles" },
  tiktokProfiles: { label: "TikTok profile details", group: "Contacts & social profiles" },
  twitterProfiles: { label: "X / Twitter profile details", group: "Contacts & social profiles" },
  impressum: { label: "Legal notice", group: "Contacts & social profiles" },
  totalScore: { label: "Rating", group: "Reviews & availability" },
  reviewsCount: { label: "Review count", group: "Reviews & availability" },
  reviewsDistribution: { label: "Rating distribution", group: "Reviews & availability" },
  reviewsTags: { label: "Review topic tags", group: "Reviews & availability" },
  placesTags: { label: "Place tags", group: "Reviews & availability" },
  reviewsRemovedNotice: { label: "Review removal notices", group: "Reviews & availability" },
  price: { label: "Price level", group: "Reviews & availability" },
  permanentlyClosed: { label: "Permanently closed", group: "Reviews & availability" },
  temporarilyClosed: { label: "Temporarily closed", group: "Reviews & availability" },
  wasOpenAtScrapeTime: { label: "Open at scrape time", group: "Reviews & availability" },
  futureOpeningNote: { label: "Next opening time note", group: "Hours & activity" },
  openingHoursBusinessConfirmationText: { label: "Hours confirmation text", group: "Hours & activity" },
  openingHours: { label: "Opening hours", group: "Hours & activity" },
  additionalOpeningHours: { label: "Service-specific hours", group: "Hours & activity" },
  popularTimesLiveText: { label: "Live popular-times text", group: "Hours & activity" },
  popularTimesLivePercent: { label: "Live popular-times percentage", group: "Hours & activity" },
  popularTimesHistogram: { label: "Popular-times by hour", group: "Hours & activity" },
  additionalInfo: { label: "Amenities & attributes", group: "Hours & activity" },
  claimThisBusiness: { label: "Claimable business flag", group: "Hours & activity" },
  peopleAlsoSearch: { label: "People also search for", group: "Updates & related places" },
  updatesFromCustomers: { label: "Customer updates", group: "Updates & related places" },
  ownerUpdates: { label: "Owner updates", group: "Updates & related places" },
  questionsAndAnswers: { label: "Questions & answers", group: "Updates & related places" },
  imageCategories: { label: "Image gallery categories", group: "Updates & related places" },
  webResults: { label: "Related web results", group: "Updates & related places" },
  bookingLinks: { label: "Booking links", group: "Ordering & business-specific" },
  tableReservationLinks: { label: "Table reservation links", group: "Ordering & business-specific" },
  tableReservationProviders: { label: "Table reservation providers", group: "Ordering & business-specific" },
  reserveTableUrl: { label: "Reserve table URL", group: "Ordering & business-specific" },
  orderOnline: { label: "Online ordering options", group: "Ordering & business-specific" },
  googleFoodUrl: { label: "Google Food URL", group: "Ordering & business-specific" },
  menu: { label: "Menu URL", group: "Ordering & business-specific" },
  servicesLink: { label: "Services / booking URL", group: "Ordering & business-specific" },
  locatedIn: { label: "Located inside", group: "Ordering & business-specific" },
  floor: { label: "Floor", group: "Ordering & business-specific" },
  restaurantData: { label: "Restaurant-specific data", group: "Ordering & business-specific" },
  gasPrices: { label: "Fuel prices", group: "Ordering & business-specific" },
  hotelStars: { label: "Hotel star rating", group: "Ordering & business-specific" },
  hotelDescription: { label: "Hotel description", group: "Ordering & business-specific" },
  checkInDate: { label: "Hotel check-in date", group: "Ordering & business-specific" },
  checkOutDate: { label: "Hotel check-out date", group: "Ordering & business-specific" },
  similarHotelsNearby: { label: "Nearby hotels", group: "Ordering & business-specific" },
  hotelReviewSummary: { label: "Hotel review summary", group: "Ordering & business-specific" },
  hotelAds: { label: "Hotel booking ads", group: "Ordering & business-specific" },
  isExternalServicePlace: { label: "External service listing", group: "Other actor metadata" },
  externalServiceProvider: { label: "External service provider", group: "Other actor metadata" },
  externalId: { label: "External service ID", group: "Other actor metadata" },
  userPlaceNote: { label: "Personal place note", group: "Other actor metadata" },
};

export interface ProspectFinderFieldOption {
  value: ApifyProspectFinderField;
  label: string;
  group?: string;
}

export const DEFAULT_PROSPECT_FINDER_FIELD_OPTIONS: readonly ProspectFinderFieldOption[] =
  APIFY_PROSPECT_FINDER_FIELDS.map((value) => ({ ...APIFY_FIELD_LABELS[value], value }));

export const DEFAULT_PROSPECT_FINDER_INITIAL_VALUES: ProspectFinderSearchValues = {
  searchString: "",
  maxPlaces: 5,
  fields: [...APIFY_PROSPECT_FINDER_FIELDS],
};

export interface ProspectFinderUsageLabels {
  title: string;
  description: string;
  emptyMessage: string;
  unavailableMessage: string;
  emptyValue: string;
  loadingAriaLabelTemplate: string;
  refreshLabel: string;
  remainingAriaLabelTemplate: string;
}

export const DEFAULT_PROSPECT_FINDER_USAGE_LABELS: ProspectFinderUsageLabels = {
  title: "Apify credit",
  description: "Monthly actor allowance remaining",
  emptyMessage: "Apify usage is not available yet.",
  unavailableMessage: "Apify usage is unavailable.",
  emptyValue: "—",
  loadingAriaLabelTemplate: "Loading {title}",
  refreshLabel: "Refresh Apify credit",
  remainingAriaLabelTemplate: "{percent}% monthly credit remaining",
};

export interface ProspectFinderSearchPanelProps extends OpsBaseComponentProps {
  onSearch: (values: ProspectFinderSearchValues) => Promise<void> | void;
  labels?: Partial<ProspectFinderSearchPanelLabels>;
  fieldOptions?: readonly ProspectFinderFieldOption[];
  initialValues?: ProspectFinderSearchValues;
  disabled?: boolean;
  isSubmitting?: boolean;
  /** Sanitized monthly Apify usage supplied by the host API. Omit to hide the usage card. */
  usage?: IntegrationUsageData | null;
  usageLoading?: boolean;
  usageLabels?: Partial<ProspectFinderUsageLabels>;
  onRefreshUsage?: () => void;
}

export const ProspectFinderSearchPanel = ({
  onSearch,
  labels: suppliedLabels,
  fieldOptions = DEFAULT_PROSPECT_FINDER_FIELD_OPTIONS,
  initialValues = DEFAULT_PROSPECT_FINDER_INITIAL_VALUES,
  disabled = false,
  isSubmitting = false,
  usage,
  usageLoading = false,
  usageLabels: suppliedUsageLabels,
  onRefreshUsage,
  className,
  style,
  testId = "prospect-finder-search-form",
}: ProspectFinderSearchPanelProps): JSX.Element => {
  const labels: ProspectFinderSearchPanelLabels = { ...DEFAULT_PROSPECT_FINDER_SEARCH_LABELS, ...suppliedLabels };
  const usageLabels: ProspectFinderUsageLabels = { ...DEFAULT_PROSPECT_FINDER_USAGE_LABELS, ...suppliedUsageLabels };
  const [localSubmitting, setLocalSubmitting] = useState(false);
  const submitting = isSubmitting || localSubmitting;

  const [searchString, setSearchString] = useState(initialValues.searchString);
  // Keep the showcase query limit at five while allowing smaller user-selected runs.
  const [maxPlacesInput, setMaxPlacesInput] = useState(String(Math.min(5, Math.max(1, Math.floor(initialValues.maxPlaces || 5)))));
  const [selectedFields, setSelectedFields] = useState<ApifyProspectFinderField[]>(initialValues.fields);
  const [openFieldGroups, setOpenFieldGroups] = useState<Set<string>>(
    new Set(["Business profile", "Location", "Contacts & social profiles"]),
  );
  const fieldGroups = fieldOptions.reduce<Array<{ name: string; options: ProspectFinderFieldOption[] }>>((groups, option) => {
    const groupName = option.group || "Other fields";
    const group = groups.find((item) => item.name === groupName);
    if (group) group.options.push(option);
    else groups.push({ name: groupName, options: [option] });
    return groups;
  }, []);
  const allFieldsSelected = fieldOptions.every((option) => selectedFields.includes(option.value));
  const noFieldsSelected = fieldOptions.every((option) => !selectedFields.includes(option.value));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!searchString.trim()) {
      toast.error(labels.emptySearchError);
      return;
    }
    const requestedMaxPlaces = Number.parseInt(maxPlacesInput, 10);
    const maxPlaces = Number.isFinite(requestedMaxPlaces)
      ? Math.min(5, Math.max(1, requestedMaxPlaces))
      : 5;

    setLocalSubmitting(true);
    try {
      await onSearch({
        searchString: searchString.trim(),
        maxPlaces,
        fields: selectedFields,
      });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : labels.searchError,
      );
    } finally {
      setLocalSubmitting(false);
    }
  };

  const toggleField = (field: ApifyProspectFinderField) => {
    setSelectedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field],
    );
  };

  return (
    <AppPaper
      elevation={0}
      component="form"
      className={`${styles.panel} ${className ?? ""}`.trim()}
      style={style}
      data-testid={testId}
      data-test-id={testId}
      noValidate
      onSubmit={handleSubmit}
    >
      <AppBox className={styles.header}>
        <OpsText kind="heading" component="h2" className={styles.prospectSearchTitle}>
          {labels.title}
        </OpsText>
        <PolyFormActionButton
          className={styles.submitButton}
          data-test-id="prospect-finder-run-search"
          appearance="green"
          type="submit"
          startIcon={<SearchIcon />}
          disabled={disabled || submitting}
        >
          {submitting ? labels.submittingAction : labels.submitAction}
        </PolyFormActionButton>
      </AppBox>

      {usage !== undefined && (
        <IntegrationUsageCard
          className={styles.prospectUsageCard}
          title={usageLabels.title}
          description={usageLabels.description}
          usage={usage}
          loading={usageLoading}
          emptyMessage={usageLabels.emptyMessage}
          unavailableMessage={usageLabels.unavailableMessage}
          emptyValue={usageLabels.emptyValue}
          loadingAriaLabelTemplate={usageLabels.loadingAriaLabelTemplate}
          refreshLabel={usageLabels.refreshLabel}
          remainingAriaLabelTemplate={usageLabels.remainingAriaLabelTemplate}
          onRefresh={onRefreshUsage}
        />
      )}

      <AppBox className={styles.fields}>
        <TextFieldInput
          className={styles.textField}
          label={labels.searchString}
          placeholder={labels.searchStringPlaceholder}
          value={searchString}
          onChange={(e) => setSearchString(e.target.value)}
          required
          disabled={disabled || submitting}
          fullWidth
          color="success"
          inputProps={{ ...{ "data-test-id": "prospect-finder-search-string-input" } }}
        />
        <TextFieldInput
          className={styles.textField}
          label={labels.maxPlaces}
          type="number"
          value={maxPlacesInput}
          onChange={(e) => setMaxPlacesInput(e.target.value)}
          required
          disabled={disabled || submitting}
          fullWidth
          color="success"
          inputProps={{
            min: 1,
            max: 5,
            step: 1,
            ...{ "data-test-id": "prospect-finder-max-places-input" },
          }}
        />
      </AppBox>

      <AppBox className={styles.fieldsSection}>
        <AppBox className={styles.fieldsHeading}>
          <AppBox>
            <OpsText kind="subheader" component="h3" className={styles.fieldsTitle}>
              {labels.fieldsTitle}
            </OpsText>
            <OpsText kind="caption" component="p" className={styles.fieldsHelpText}>
              {labels.fieldsHelpText}
            </OpsText>
          </AppBox>
          <AppBox className={styles.fieldSelectionActions}>
            <button
              type="button"
              className={styles.fieldSelectionButton}
              onClick={() => setSelectedFields(fieldOptions.map((option) => option.value))}
              disabled={disabled || submitting || allFieldsSelected}
            >
              {labels.selectAllFields}
            </button>
            <button
              type="button"
              className={styles.fieldSelectionButton}
              onClick={() => setSelectedFields([])}
              disabled={disabled || submitting || noFieldsSelected}
            >
              {labels.deselectAllFields}
            </button>
          </AppBox>
        </AppBox>
        <AppBox className={styles.fieldGroups}>
          {fieldGroups.map((group) => {
            const selectedCount = group.options.filter((option) => selectedFields.includes(option.value)).length;
            const groupFullySelected = selectedCount === group.options.length;
            return (
              <section key={group.name} className={styles.fieldGroup}>
                <div className={styles.fieldGroupHeader}>
                  <button
                    type="button"
                    className={styles.fieldGroupToggle}
                    aria-expanded={openFieldGroups.has(group.name)}
                    onClick={() => setOpenFieldGroups((current) => {
                      const next = new Set(current);
                      if (next.has(group.name)) next.delete(group.name);
                      else next.add(group.name);
                      return next;
                    })}
                  >
                    <span className={styles.fieldGroupTitle}>{group.name}</span>
                    <span className={styles.fieldGroupCount}>
                      {selectedCount} / {group.options.length} selected
                    </span>
                    <span className={styles.fieldGroupChevron} aria-hidden="true">
                      {openFieldGroups.has(group.name) ? "−" : "+"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`${styles.fieldSelectionButton} ${styles.fieldGroupSelectionButton}`}
                    aria-label={`${groupFullySelected ? labels.deselectAllFields : labels.selectAllFields} ${group.name} fields`}
                    onClick={() => setSelectedFields((current) => {
                      if (groupFullySelected) {
                        const groupValues = new Set(group.options.map((option) => option.value));
                        return current.filter((field) => !groupValues.has(field));
                      }
                      return [...new Set([...current, ...group.options.map((option) => option.value)])];
                    })}
                    disabled={disabled || submitting}
                  >
                    {groupFullySelected ? labels.deselectAllFields : labels.selectAllFields}
                  </button>
                </div>
                {openFieldGroups.has(group.name) && (
                  <AppBox className={styles.fieldOptions}>
                    {group.options.map((opt) => (
                      <AppFormControlLabel
                        key={opt.value}
                        className={styles.fieldOption}
                        control={
                          <AppCheckbox
                            size="small"
                            color="success"
                            checked={selectedFields.includes(opt.value)}
                            onChange={() => toggleField(opt.value)}
                            disabled={disabled || submitting}
                          />
                        }
                        label={opt.label}
                      />
                    ))}
                  </AppBox>
                )}
              </section>
            );
          })}
        </AppBox>
      </AppBox>
    </AppPaper>
  );
};

export default ProspectFinderSearchPanel;

/** Backward-compatible explicit name for the prospect lead discovery form. */
export const FindProspectLeads = ProspectFinderSearchPanel;
export type FindProspectLeadsProps = ProspectFinderSearchPanelProps;
