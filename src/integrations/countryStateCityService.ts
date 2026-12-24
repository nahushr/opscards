export interface CountryStateCityCountry {
  id: number | string;
  name: string;
  iso2: string;
  iso3?: string;
  phonecode?: string;
  capital?: string;
  currency?: string;
  emoji?: string;
  region?: string;
  subregion?: string;
}

export interface CountryStateCityState {
  id: number | string;
  name: string;
  iso2: string;
  country_code?: string;
  latitude?: string | null;
  longitude?: string | null;
}

export interface CountryStateCityCity {
  id: number | string;
  name: string;
  latitude?: string | null;
  longitude?: string | null;
}

export interface CountryStateCityQuota {
  available: boolean;
  plan?: string | null;
  dailyUsed?: number | null;
  dailyLimit?: number | null;
  monthlyUsed?: number | null;
  monthlyLimit?: number | null;
  dataVersion?: string | null;
  updatedAt?: string | null;
  message?: string | null;
}

export interface CountryStateCityCacheEntry<T> {
  data: T;
  savedAt: number;
}

export interface CountryStateCityStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key?(index: number): string | null;
  readonly length?: number;
}

export interface CountryStateCityServiceConfig {
  apiKey: string;
  apiBaseUrl?: string;
  /** Cache TTL in milliseconds. Defaults to 7 days to protect the 100 req/day community quota. */
  cacheTtlMs?: number;
  /** Namespace prefix for storage keys. */
  cachePrefix?: string;
  /** Optional custom storage (defaults to window.localStorage when available). */
  storage?: CountryStateCityStorage | null;
  /** Optional fetch implementation. */
  fetcher?: typeof fetch;
}

const DEFAULT_API_BASE_URL = "https://api.countrystatecity.in/v1";
const DEFAULT_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const DEFAULT_CACHE_PREFIX = "opscards_csc_v1:";

const parseHeaderNumber = (headers: Headers, name: string): number | null => {
  const raw = headers.get(name);
  if (raw == null || raw.trim() === "") return null;
  const num = Number(raw);
  return Number.isFinite(num) ? num : null;
};

const getDefaultStorage = (): CountryStateCityStorage | null => {
  try {
    return typeof window !== "undefined" && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
};

/**
 * Client/server adapter for the CountryStateCity API (https://github.com/dr5hn/countries-states-cities-database).
 * Includes aggressive in-memory + persistent caching and in-flight deduplication so the
 * 100 requests/day community quota is never exhausted by repeated renders or StrictMode mounts.
 */
export function createCountryStateCityService(config: CountryStateCityServiceConfig) {
  const fetcher = config.fetcher ?? fetch;
  const apiBaseUrl = (config.apiBaseUrl?.trim() || DEFAULT_API_BASE_URL).replace(/\/+$/, "");
  const cacheTtlMs = config.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;
  const prefix = config.cachePrefix ?? DEFAULT_CACHE_PREFIX;
  const storage = config.storage === undefined ? getDefaultStorage() : config.storage;

  const memoryCache = new Map<string, CountryStateCityCacheEntry<unknown>>();
  const inflight = new Map<string, Promise<unknown>>();
  const quotaKey = `${prefix}__quota__`;
  let sessionRequests = 0;

  let lastQuota: CountryStateCityQuota = (() => {
    try {
      const raw = storage?.getItem(quotaKey);
      if (raw) return JSON.parse(raw) as CountryStateCityQuota;
    } catch {
      // Ignore storage read errors.
    }
    return {
      available: false,
      dailyLimit: 100,
      monthlyLimit: 3000,
      plan: "community",
      message: "Quota updates automatically after the first API request.",
    };
  })();

  const persistQuota = (quota: CountryStateCityQuota) => {
    lastQuota = quota;
    try {
      storage?.setItem(quotaKey, JSON.stringify(quota));
    } catch {
      // Ignore quota storage errors.
    }
  };

  const readCache = <T>(cacheKey: string): T | null => {
    const now = Date.now();
    const mem = memoryCache.get(cacheKey);
    if (mem && now - mem.savedAt < cacheTtlMs) {
      return mem.data as T;
    }
    if (storage) {
      try {
        const raw = storage.getItem(cacheKey);
        if (raw) {
          const parsed = JSON.parse(raw) as CountryStateCityCacheEntry<T>;
          if (parsed && typeof parsed.savedAt === "number" && now - parsed.savedAt < cacheTtlMs) {
            memoryCache.set(cacheKey, parsed);
            return parsed.data;
          }
        }
      } catch {
        // Ignore corrupt cache entries.
      }
    }
    return null;
  };

  const writeCache = <T>(cacheKey: string, data: T): void => {
    const entry: CountryStateCityCacheEntry<T> = { data, savedAt: Date.now() };
    memoryCache.set(cacheKey, entry);
    if (storage) {
      try {
        storage.setItem(cacheKey, JSON.stringify(entry));
      } catch {
        // Ignore storage quota exceeded errors.
      }
    }
  };

  const fetchCached = async <T>(path: string): Promise<T> => {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const cacheKey = `${prefix}${normalizedPath}`;

    const cached = readCache<T>(cacheKey);
    if (cached !== null) return cached;

    const existing = inflight.get(cacheKey);
    if (existing) return existing as Promise<T>;

    if (!config.apiKey.trim()) {
      throw new Error("CountryStateCity API key is required.");
    }

    const requestPromise = (async () => {
      try {
        sessionRequests += 1;
        const response = await fetcher(`${apiBaseUrl}${normalizedPath}`, {
          headers: {
            "X-CSCAPI-KEY": config.apiKey.trim(),
            Accept: "application/json",
          },
        });

        const dailyUsed = parseHeaderNumber(response.headers, "X-CSC-Daily-Used");
        const dailyLimit = parseHeaderNumber(response.headers, "X-CSC-Daily-Limit");
        const monthlyUsed = parseHeaderNumber(response.headers, "X-CSC-Monthly-Used");
        const monthlyLimit = parseHeaderNumber(response.headers, "X-CSC-Monthly-Limit");
        const plan = response.headers.get("X-CSC-Plan");
        const dataVersion = response.headers.get("X-CSC-Data-Version");
        if (dailyUsed != null || dailyLimit != null || monthlyUsed != null) {
          persistQuota({
            available: true,
            plan: plan ?? lastQuota.plan ?? "community",
            dailyUsed,
            dailyLimit: dailyLimit ?? lastQuota.dailyLimit ?? 100,
            monthlyUsed,
            monthlyLimit: monthlyLimit ?? lastQuota.monthlyLimit ?? 3000,
            dataVersion: dataVersion ?? lastQuota.dataVersion,
            updatedAt: new Date().toISOString(),
            message: null,
          });
        }

        if (!response.ok) {
          if (response.status === 429) {
            throw new Error("CountryStateCity daily rate limit reached (100 req/day on community plan).");
          }
          throw new Error(`CountryStateCity returned HTTP ${response.status}.`);
        }

        const data = (await response.json()) as T;
        writeCache(cacheKey, data);
        return data;
      } finally {
        inflight.delete(cacheKey);
      }
    })();

    inflight.set(cacheKey, requestPromise);
    return requestPromise;
  };

  return {
    /** Fetches all 250 countries in a single cached call. */
    async getCountries(): Promise<CountryStateCityCountry[]> {
      const list = await fetchCached<CountryStateCityCountry[]>("/countries");
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    },

    /** Fetches full metadata for a single country by ISO2 code (e.g. "US"). */
    getCountryDetails(countryIso2: string): Promise<CountryStateCityCountry> {
      const code = countryIso2.trim().toUpperCase();
      return fetchCached<CountryStateCityCountry>(`/countries/${encodeURIComponent(code)}`);
    },

    /** Fetches all states/provinces for a country by ISO2 code (e.g. "US") in a single cached call. */
    async getStates(countryIso2: string): Promise<CountryStateCityState[]> {
      const code = countryIso2.trim().toUpperCase();
      if (!code) return [];
      const list = await fetchCached<CountryStateCityState[]>(`/countries/${encodeURIComponent(code)}/states`);
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    },

    /** Fetches all cities for a state by country ISO2 & state ISO2 code (e.g. "US", "TX") in a single cached call. */
    async getCities(countryIso2: string, stateIso2: string): Promise<CountryStateCityCity[]> {
      const cCode = countryIso2.trim().toUpperCase();
      const sCode = stateIso2.trim().toUpperCase();
      if (!cCode || !sCode) return [];
      const list = await fetchCached<CountryStateCityCity[]>(
        `/countries/${encodeURIComponent(cCode)}/states/${encodeURIComponent(sCode)}/cities`,
      );
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    },

    /**
     * Fetches a bulk map of `cityName (lowercased) -> string[]` of ALL official USPS zip codes
     * for a US state in ONE single cached request (zero CountryStateCity quota used).
     * Uses https://github.com/pseudosavant/USPSZIPCodes (CC0/public USPS-derived JSON, ~1.5MB).
     */
    async getZipCodesForState(countryIso2: string, stateIso2: string): Promise<Record<string, string[]>> {
      const cCode = countryIso2.trim().toUpperCase();
      const sCode = stateIso2.trim().toUpperCase();
      if (cCode !== "US" || !sCode) return {};

      const usBulkKey = `${prefix}__usps_zips_all__`;
      let rawMap = readCache<Record<string, { city: string; state: string }>>(usBulkKey);
      if (!rawMap) {
        const existing = inflight.get(usBulkKey);
        if (existing) {
          rawMap = (await existing) as Record<string, { city: string; state: string }>;
        } else {
          const url = "https://raw.githubusercontent.com/pseudosavant/USPSZIPCodes/main/dist/ZIPCodes.json";
          const promise = (async () => {
            try {
              const response = await fetcher(url, { headers: { Accept: "application/json" } });
              if (!response.ok) throw new Error(`USPS ZIP dataset returned HTTP ${response.status}.`);
              const data = (await response.json()) as Record<string, { city: string; state: string }>;
              // Keep in memory only (avoid blowing localStorage's ~5MB quota with the 1.5MB raw dataset)
              memoryCache.set(usBulkKey, { data, savedAt: Date.now() });
              return data;
            } finally {
              inflight.delete(usBulkKey);
            }
          })();
          inflight.set(usBulkKey, promise);
          rawMap = await promise;
        }
      }

      const normalize = (value: string) =>
        value
          .trim()
          .toLocaleLowerCase()
          .replace(/[^a-z0-9]+/g, " ")
          .replace(/\s+/g, " ");

      const byCity: Record<string, string[]> = {};
      for (const [zip, entry] of Object.entries(rawMap)) {
        if (!entry || entry.state?.toUpperCase() !== sCode) continue;
        const normCity = normalize(entry.city ?? "");
        if (!normCity) continue;
        if (!byCity[normCity]) byCity[normCity] = [];
        byCity[normCity].push(zip);
      }
      for (const cityKey of Object.keys(byCity)) {
        byCity[cityKey].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      }
      return byCity;
    },

    /**
     * Fetches real postal / zip codes for a city via the free, keyless Zippopotam.us API
     * (does NOT consume your 100 req/day CountryStateCity quota). Cached for 7 days.
     */
    async getZipCodes(countryIso2: string, stateIso2: string, cityName: string): Promise<string[]> {
      const cCode = countryIso2.trim().toLowerCase();
      const sCode = stateIso2.trim().toLowerCase();
      const city = cityName.trim();
      if (!cCode || !city) return [];

      const cacheKey = `${prefix}__zip__:${cCode}:${sCode}:${city.toLocaleLowerCase()}`;
      const cached = readCache<string[]>(cacheKey);
      if (cached !== null) return cached;

      const existing = inflight.get(cacheKey);
      if (existing) return existing as Promise<string[]>;

      const url = sCode
        ? `https://api.zippopotam.us/${encodeURIComponent(cCode)}/${encodeURIComponent(sCode)}/${encodeURIComponent(city)}`
        : `https://api.zippopotam.us/${encodeURIComponent(cCode)}/${encodeURIComponent(city)}`;

      const promise = (async () => {
        try {
          const response = await fetcher(url, { headers: { Accept: "application/json" } });
          if (!response.ok) return [];
          const payload = (await response.json()) as { places?: Array<{ "post code"?: string }> };
          const zips = Array.from(
            new Set(
              (payload.places ?? [])
                .map((p) => String(p["post code"] ?? "").trim())
                .filter(Boolean),
            ),
          ).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
          writeCache(cacheKey, zips);
          return zips;
        } finally {
          inflight.delete(cacheKey);
        }
      })();

      inflight.set(cacheKey, promise);
      return promise;
    },

    /** Returns the latest observed API quota from response headers. */
    getQuota(): CountryStateCityQuota {
      return { ...lastQuota };
    },

    /** Returns cache & session request diagnostics. */
    getCacheStats(): { cachedEntries: number; sessionRequests: number } {
      let storageEntries = 0;
      if (storage?.length && storage.key) {
        for (let i = 0; i < storage.length; i += 1) {
          const k = storage.key(i);
          if (k && k.startsWith(prefix) && k !== quotaKey) storageEntries += 1;
        }
      }
      return {
        cachedEntries: Math.max(memoryCache.size, storageEntries),
        sessionRequests,
      };
    },

    /** Clears cached location responses from memory and persistent storage. */
    clearCache(): void {
      memoryCache.clear();
      if (storage?.length && storage.key) {
        const toRemove: string[] = [];
        for (let i = 0; i < storage.length; i += 1) {
          const k = storage.key(i);
          if (k && k.startsWith(prefix) && k !== quotaKey) toRemove.push(k);
        }
        toRemove.forEach((k) => storage.removeItem(k));
      }
    },
  };
}
