/** Output fields documented by the Apify Google Maps actor used by the showcase. */
export const APIFY_PROSPECT_FINDER_FIELDS = [
  "title",
  "subTitle",
  "categoryName",
  "categories",
  "isAdvertisement",
  "description",
  "ownerDescription",
  "imageUrl",
  "imagesCount",
  "placeId",
  "cid",
  "fid",
  "kgmid",
  "businessProfileId",
  "parentPlaceUrl",
  "url",
  "searchPageUrl",
  "searchString",
  "inputPlaceId",
  "inputStartUrl",
  "language",
  "rank",
  "scrapedAt",
  "address",
  "street",
  "neighborhood",
  "city",
  "state",
  "postalCode",
  "countryCode",
  "plusCode",
  "location",
  "phone",
  "phoneUnformatted",
  "website",
  "emails",
  "phones",
  "phonesUncertain",
  "linkedin",
  "linkedIns",
  "instagram",
  "instagrams",
  "facebook",
  "facebooks",
  "twitters",
  "youtubes",
  "tiktoks",
  "pinterests",
  "discords",
  "leadsEnrichment",
  "facebookProfiles",
  "instagramProfiles",
  "youtubeProfiles",
  "tiktokProfiles",
  "twitterProfiles",
  "impressum",
  "totalScore",
  "reviewsCount",
  "reviewsDistribution",
  "reviewsTags",
  "placesTags",
  "reviewsRemovedNotice",
  "price",
  "permanentlyClosed",
  "temporarilyClosed",
  "wasOpenAtScrapeTime",
  "futureOpeningNote",
  "openingHoursBusinessConfirmationText",
  "openingHours",
  "additionalOpeningHours",
  "popularTimesLiveText",
  "popularTimesLivePercent",
  "popularTimesHistogram",
  "additionalInfo",
  "claimThisBusiness",
  "peopleAlsoSearch",
  "updatesFromCustomers",
  "ownerUpdates",
  "questionsAndAnswers",
  "imageCategories",
  "webResults",
  "bookingLinks",
  "tableReservationLinks",
  "tableReservationProviders",
  "reserveTableUrl",
  "orderOnline",
  "googleFoodUrl",
  "menu",
  "servicesLink",
  "locatedIn",
  "floor",
  "restaurantData",
  "gasPrices",
  "hotelStars",
  "hotelDescription",
  "checkInDate",
  "checkOutDate",
  "similarHotelsNearby",
  "hotelReviewSummary",
  "hotelAds",
  "isExternalServicePlace",
  "externalServiceProvider",
  "externalId",
  "userPlaceNote",
] as const;

export type ApifyProspectFinderField = (typeof APIFY_PROSPECT_FINDER_FIELDS)[number];

export type ApifyJsonValue =
  | string
  | number
  | boolean
  | null
  | readonly ApifyJsonValue[]
  | { readonly [key: string]: ApifyJsonValue };

/** Search request accepted by the local server-side Apify adapter. */
export interface ApifyProspectFinderRequest {
  searchStringsArray: readonly string[];
  maxCrawledPlacesPerSearch: number;
  fields: readonly ApifyProspectFinderField[];
}

/** Fields returned by the Google Maps contact-details actor. */
export interface ApifyProspectFinderItem {
  [key: string]: ApifyJsonValue | undefined;
  id?: string | number;
  prospectId?: string | number;
  prospectFindId?: number;
  searchQuery?: string | null;
  title?: string | null;
  categoryName?: string | null;
  placeId?: string | null;
  cid?: string | null;
  url?: string | null;
  description?: string | null;
  address?: string | null;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  countryCode?: string | null;
  phone?: string | null;
  website?: string | null;
  emails?: ApifyJsonValue;
  phones?: ApifyJsonValue;
  instagram?: ApifyJsonValue;
  facebook?: ApifyJsonValue;
  linkedin?: ApifyJsonValue;
  totalScore?: number | null;
  reviewsCount?: number | null;
  price?: string | null;
  /** Exact raw Google Maps actor item persisted by UltimateCompany. */
  metadata?: string | null;
  createdAt?: string | null;
}

/** Sanitized Apify monthly allowance returned by the host API. */
export interface ApifyUsageResponse {
  configured: boolean;
  available: boolean;
  maxMonthlyUsageUsd?: number | null;
  currentMonthlyUsageUsd?: number | null;
  remainingMonthlyUsageUsd?: number | null;
  monthlyUsageCycleStart?: string | null;
  monthlyUsageCycleEnd?: string | null;
  message?: string | null;
}

export interface ApifyService {
  searchProspects: (request: ApifyProspectFinderRequest) => Promise<readonly ApifyProspectFinderItem[]>;
  getUsage: () => Promise<ApifyUsageResponse>;
}

export interface ApifyServiceConfiguration {
  /** Same-origin server endpoint. The Apify API token must remain server-side. */
  apiBaseUrl?: string;
  /** Fetch-compatible implementation, useful for host adapters and tests. */
  fetchImplementation?: typeof fetch;
}

export const DEFAULT_APIFY_API_BASE_URL = "/__apify";

/**
 * Creates an adapter for a local/server-side Apify proxy. The Apify API token stays on that server
 * and is never serialized into the OpsCards browser bundle.
 */
export function createApifyService(configuration: ApifyServiceConfiguration = {}): ApifyService {
  const baseUrl = (configuration.apiBaseUrl?.trim() || DEFAULT_APIFY_API_BASE_URL).replace(/\/+$/, "");
  const requestFetch = configuration.fetchImplementation ?? fetch;

  const requestApi = async (path: string, init: RequestInit = {}): Promise<Response> => {
    const headers = new Headers(init.headers);
    if (init.body != null && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return requestFetch(`${baseUrl}${path}`, {
      ...init,
      headers,
      credentials: init.credentials ?? "include",
    });
  };

  const readJson = async <T>(response: Response, requestName: string): Promise<T> => {
    if (!response.ok) {
      let detail = "";
      try {
        const body = await response.json() as { message?: unknown; error?: unknown };
        const message = body.message ?? body.error;
        if (typeof message === "string" && message.trim()) detail = ` ${message.trim()}`;
      } catch {
        // Preserve the HTTP status when an error is not JSON.
      }
      const authHint = response.status === 401 || response.status === 403
        ? " Check that the host supplied an active UltimateCompany login with the required permission."
        : "";
      throw new Error(`${requestName} failed (${response.status}).${detail}${authHint}`);
    }
    return (await response.json()) as T;
  };

  return {
    searchProspects: async (request) => {
      if (!request.searchStringsArray.some((value) => value.trim())) {
        throw new Error("Enter a search string before starting Apify.");
      }
      const places = Math.max(1, Math.min(5, Math.floor(request.maxCrawledPlacesPerSearch || 5)));
      const payload: ApifyProspectFinderRequest = {
        searchStringsArray: [...request.searchStringsArray],
        maxCrawledPlacesPerSearch: places,
        fields: [...request.fields],
      };

      const response = await requestApi("/prospects/search", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const result = await readJson<readonly ApifyProspectFinderItem[] | { items?: readonly ApifyProspectFinderItem[] }>(response, "Searching Apify places");
      if (Array.isArray(result)) return result.slice(0, places);
      return (result as { items?: readonly ApifyProspectFinderItem[] }).items?.slice(0, places) ?? [];
    },
    getUsage: async () => {
      const response = await requestApi("/usage", { method: "GET" });
      return readJson<ApifyUsageResponse>(response, "Loading Apify credits");
    },
  };
}
