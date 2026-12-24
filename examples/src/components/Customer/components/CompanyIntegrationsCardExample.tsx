import { useMemo, useState } from "react";
import {
  CompanyIntegrationsCard,
  CountryStateCityUsagePanel,
  createCountryStateCityService,
} from "@simplishelf/opscards";
import { companySettingsFormProps } from "../data/companysettingsform-data.tsx";

const CSC_KEY = "";

export default function CompanyIntegrationsCardExample(): JSX.Element {
  const cscService = useMemo(
    () => createCountryStateCityService({ apiKey: CSC_KEY, cacheTtlMs: 7 * 24 * 60 * 60 * 1000 }),
    [],
  );
  const [quota, setQuota] = useState(() => cscService.getQuota());
  const [cacheCount, setCacheCount] = useState(() => cscService.getCacheStats().cachedEntries);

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
                  onRefresh={() => {
                    setQuota(cscService.getQuota());
                    setCacheCount(cscService.getCacheStats().cachedEntries);
                  }}
                />
              ),
            }
          : item,
      ),
    [cacheCount, cscService, quota],
  );

  return (
    <CompanyIntegrationsCard
      {...companySettingsFormProps}
      integrations={liveIntegrations}
      onSave={(values) => console.log("Saved integrations:", values)}
    />
  );
}
