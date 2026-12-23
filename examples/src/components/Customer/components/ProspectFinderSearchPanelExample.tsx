import { useCallback, useEffect, useState } from "react";
import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  APIFY_PROSPECT_FINDER_FIELDS,
  createApifyService,
  FindProspectLeads,
  toast,
  type ApifyProspectFinderField,
  type ApifyProspectFinderItem,
  type ApifyUsageResponse,
  type IntegrationUsageData,
  type ProspectFinderSearchValues,
} from "@simplishelf/opscards";
import { mockProspectService } from "../../../mockservices";
import { APIFY_PROSPECT_RESULTS_UPDATED_EVENT } from "../../../integrations/index";
import { prospectFinderSearchPanelProps } from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import ProspectFinderGridExample from "./ProspectFinderGridExample";
import ProspectReachOutModalExample from "./ProspectReachOutModalExample";

const availableFields = new Set<string>(APIFY_PROSPECT_FINDER_FIELDS);

const apifyService = createApifyService({
  apiBaseUrl: import.meta.env.VITE_OPSCARDS_APIFY_API_BASE_URL?.trim() || "/__apify",
});

function toApifyUsageCardData(usage: ApifyUsageResponse): IntegrationUsageData {
  const maximum = usage.maxMonthlyUsageUsd;
  const used = usage.currentMonthlyUsageUsd;
  const remaining = usage.remainingMonthlyUsageUsd;
  if (!usage.configured || !usage.available || maximum == null || used == null || remaining == null) {
    return {
      available: false,
      value: null,
      valueLabel: "remaining monthly credit",
      message: usage.message ?? "Apify monthly credit is unavailable.",
    };
  }
  const money = (value: number) => `$${value.toFixed(2)}`;
  const dateLabel = (value?: string | null) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(date);
  };
  return {
    available: true,
    value: money(remaining),
    valueLabel: "monthly credit remaining",
    summary: `${money(used)} used of ${money(maximum)}`,
    remainingPercent: maximum > 0 ? Math.round((remaining / maximum) * 10_000) / 100 : null,
    details: [
      { label: "Cycle starts", value: dateLabel(usage.monthlyUsageCycleStart) },
      { label: "Cycle ends", value: dateLabel(usage.monthlyUsageCycleEnd) },
    ],
  };
}

const getRowId = (item: ApifyProspectFinderItem, index: number): string => {
  const id = item.prospectFindId ?? item.id ?? item.prospectId;
  return id == null ? `apify-result-${Date.now()}-${index}` : `apify-${String(id)}`;
};

export default function ProspectFinderSearchPanelExample(): JSX.Element {
  const [usage, setUsage] = useState<IntegrationUsageData | null>(null);
  const [usageLoading, setUsageLoading] = useState(true);
  const [selectedProspects, setSelectedProspects] = useState<readonly GridValidRowModel[]>([]);
  const [reachOutOpen, setReachOutOpen] = useState(false);

  const refreshUsage = useCallback(async () => {
    setUsageLoading(true);
    try {
      const response: ApifyUsageResponse = await apifyService.getUsage();
      setUsage(toApifyUsageCardData(response));
      logToShowcaseConsole(`[FindProspectLeads] GET /__apify/usage response=${JSON.stringify(response)}`);
    } catch (error) {
      setUsage({
        available: false,
        value: null,
        valueLabel: "monthly credit remaining",
        message: error instanceof Error ? error.message : "Apify usage is unavailable.",
      });
    } finally {
      setUsageLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUsage();
  }, [refreshUsage]);

  const handleSearch = useCallback(async (values: ProspectFinderSearchValues) => {
    const fields = values.fields.filter((field): field is ApifyProspectFinderField => availableFields.has(field));
    const request = {
      searchStringsArray: [values.searchString.trim()],
      maxCrawledPlacesPerSearch: values.maxPlaces,
      fields,
    };
    logToShowcaseConsole(`[FindProspectLeads] POST /__apify/prospects/search body=${JSON.stringify(request)}`);
    try {
      const results = await apifyService.searchProspects(request);
      const gridRows = results.map((item, index) => {
        const id = getRowId(item, index);
        return {
          ...item,
          metadata: item.metadata ?? JSON.stringify(item),
          id,
          prospectId: item.prospectFindId ?? item.prospectId ?? id,
          searchQuery: item.searchQuery ?? values.searchString.trim(),
        };
      });
      const count = mockProspectService.replaceRows(gridRows);
      window.dispatchEvent(new Event(APIFY_PROSPECT_RESULTS_UPDATED_EVENT));
      logToShowcaseConsole(`[FindProspectLeads] Loaded ${count} live Apify result${count === 1 ? "" : "s"} into the grid.`);
      if (count === 0) toast.info("Apify returned no businesses for that search.");
      else toast.success(`Loaded ${count} Apify prospect${count === 1 ? "" : "s"} into the grid.`);
    } finally {
      await refreshUsage();
    }
  }, [refreshUsage]);

  return (
    <div style={{ display: "grid", gap: 16, width: "100%", minWidth: 0 }}>
      <FindProspectLeads
        {...prospectFinderSearchPanelProps}
        onSearch={handleSearch}
        usage={usage}
        usageLoading={usageLoading}
        onRefreshUsage={refreshUsage}
      />
      <ProspectFinderGridExample
        onReachOut={(prospects) => {
          setSelectedProspects(prospects);
          setReachOutOpen(true);
        }}
      />
      <ProspectReachOutModalExample
        open={reachOutOpen}
        prospects={selectedProspects}
        onClose={() => setReachOutOpen(false)}
        onSent={() => setSelectedProspects([])}
      />
    </div>
  );
}
