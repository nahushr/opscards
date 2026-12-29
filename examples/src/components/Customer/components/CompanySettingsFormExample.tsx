import { useMemo, useState } from "react";
import {
  CompanySettingsForm,
  CountryStateCityUsagePanel,
  SupportQueueOverviewCard,
  createCountryStateCityService,
  type CompanyLocationCountryOption,
  type CompanyLocationStateOption,
} from "@simplishelf/opscards";
import { companySettingsFormProps } from "../data/companysettingsform-data.tsx";
import SupportGridExample from "../../SupportContactUs/components/SupportGridExample";
import { supportQueueOverviewProps } from "../../SupportContactUs/data";
import secrets from "../../../integrations/exampleIntegrationDefaults";

const CSC_KEY = secrets.countrystatecity.apiKey;

export default function CompanySettingsFormExample(): JSX.Element {
  const cscService = useMemo(
    () =>
      createCountryStateCityService({
        apiKey: CSC_KEY,
        cacheTtlMs: 7 * 24 * 60 * 60 * 1000, // 7 days — protects the 100 req/day community limit
      }),
    [],
  );

  const [quota, setQuota] = useState(() => cscService.getQuota());
  const [cacheCount, setCacheCount] = useState(() => cscService.getCacheStats().cachedEntries);

  const syncQuota = () => {
    setQuota(cscService.getQuota());
    setCacheCount(cscService.getCacheStats().cachedEntries);
  };

  const quotaLabel =
    quota.available && quota.dailyUsed != null && quota.dailyLimit != null
      ? `CSC Quota: ${Math.max(0, quota.dailyLimit - quota.dailyUsed)}/${quota.dailyLimit} left today`
      : "CSC Quota: 100/day (cached 7d)";

  const liveIntegrations = useMemo(
    () =>
      (companySettingsFormProps.integrations ?? []).map((item) =>
        item.id === "countrystatecity"
          ? {
              ...item,
              footer: (
                <CountryStateCityUsagePanel
                  quota={quota}
                  cachedEntries={cacheCount}
                  onRefresh={syncQuota}
                />
              ),
            }
          : item,
      ),
    [cacheCount, quota],
  );

  const handleLoadCountries = async (): Promise<readonly CompanyLocationCountryOption[]> => {
    const countries = await cscService.getCountries();
    syncQuota();
    return countries.map((c) => ({
      name: c.name,
      code: c.iso2,
      flag: c.emoji,
      states: [],
    }));
  };

  const handleLoadStates = async (countryCode: string): Promise<readonly CompanyLocationStateOption[]> => {
    const states = await cscService.getStates(countryCode);
    syncQuota();
    return states.map((s) => ({
      name: s.name,
      code: s.iso2,
      cities: [],
    }));
  };

  const normalizeCity = (value: string) =>
    value
      .trim()
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .replace(/\s+/g, " ");

  const handleLoadCities = async (countryCode: string, stateCode: string): Promise<readonly string[]> => {
    const cities = await cscService.getCities(countryCode, stateCode);
    syncQuota();
    if (countryCode.toUpperCase() === "US") {
      try {
        const bulkZips = await cscService.getZipCodesForState(countryCode, stateCode);
        if (Object.keys(bulkZips).length > 0) {
          return cities
            .map((c) => c.name)
            .filter((name) => {
              const norm = normalizeCity(name);
              const matched =
                bulkZips[norm] ??
                bulkZips[norm.replace(/\bsaint\b/g, "st")] ??
                bulkZips[norm.replace(/\bfort\b/g, "ft")] ??
                bulkZips[norm.replace(/\bmount\b/g, "mt")];
              return Boolean(matched && matched.length > 0);
            });
        }
      } catch {
        // Fall back to unfiltered list if bulk USPS dataset fails to load.
      }
    }
    return cities.map((c) => c.name);
  };

  const handleLoadZipCodes = async (countryCode: string, stateCode: string, cityName: string): Promise<readonly string[]> =>
    cscService.getZipCodes(countryCode, stateCode, cityName);

  const handleLoadStateZipCodes = async (countryCode: string, stateCode: string): Promise<Record<string, string[]>> =>
    cscService.getZipCodesForState(countryCode, stateCode);

  return (
    <CompanySettingsForm
      {...companySettingsFormProps}
      integrations={liveIntegrations}
      locationQuotaLabel={quotaLabel}
      supportTabContent={
        <div style={{ display: "grid", gap: 20 }}>
          <SupportQueueOverviewCard {...supportQueueOverviewProps} />
          <SupportGridExample />
        </div>
      }
      onLoadCountries={handleLoadCountries}
      onLoadStates={handleLoadStates}
      onLoadCities={handleLoadCities}
      onLoadZipCodes={handleLoadZipCodes}
      onLoadStateZipCodes={handleLoadStateZipCodes}
      onSave={(values) => {
        console.log("Saved company settings:", values);
      }}
    />
  );
}
