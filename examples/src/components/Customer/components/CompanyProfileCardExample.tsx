import { useMemo, useState } from "react";
import {
  CompanyProfileCard,
  createCountryStateCityService,
  type CompanyLocationCountryOption,
  type CompanyLocationStateOption,
} from "@simplishelf/opscards";
import { companySettingsFormProps } from "../data/companysettingsform-data.tsx";

const CSC_KEY = "";

const normalizeCity = (value: string) =>
  value
    .trim()
    .toLocaleLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ");

export default function CompanyProfileCardExample(): JSX.Element {
  const cscService = useMemo(
    () => createCountryStateCityService({ apiKey: CSC_KEY, cacheTtlMs: 7 * 24 * 60 * 60 * 1000 }),
    [],
  );
  const [quota, setQuota] = useState(() => cscService.getQuota());

  const syncQuota = () => setQuota(cscService.getQuota());
  const quotaLabel =
    quota.available && quota.dailyUsed != null && quota.dailyLimit != null
      ? `CSC Quota: ${Math.max(0, quota.dailyLimit - quota.dailyUsed)}/${quota.dailyLimit} left today`
      : "CSC Quota: 100/day (cached 7d)";

  const handleLoadCountries = async (): Promise<readonly CompanyLocationCountryOption[]> => {
    const countries = await cscService.getCountries();
    syncQuota();
    return countries.map((c) => ({ name: c.name, code: c.iso2, flag: c.emoji, states: [] }));
  };

  const handleLoadStates = async (countryCode: string): Promise<readonly CompanyLocationStateOption[]> => {
    const states = await cscService.getStates(countryCode);
    syncQuota();
    return states.map((s) => ({ name: s.name, code: s.iso2, cities: [] }));
  };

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
        // Fallback to unfiltered list.
      }
    }
    return cities.map((c) => c.name);
  };

  return (
    <CompanyProfileCard
      {...companySettingsFormProps}
      locationQuotaLabel={quotaLabel}
      onLoadCountries={handleLoadCountries}
      onLoadStates={handleLoadStates}
      onLoadCities={handleLoadCities}
      onLoadZipCodes={(cc, sc, city) => cscService.getZipCodes(cc, sc, city)}
      onLoadStateZipCodes={(cc, sc) => cscService.getZipCodesForState(cc, sc)}
      onSave={(values) => console.log("Saved company profile:", values)}
    />
  );
}
