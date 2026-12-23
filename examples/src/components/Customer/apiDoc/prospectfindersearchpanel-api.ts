import type { ComponentDoc } from "../../../types";

export const prospectFinderSearchPanelApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "find-prospect-leads",
  name: "Find Prospect Leads",
  description: "Live Apify prospect search form with account credit balance, documented Google Maps actor fields, and a server-side token bridge.",
  tags: ["Prospecting", "B2B Lead Finder", "Filters"],
  props: [
    { name: "onSearch", type: "(values: ProspectFinderSearchValues) => void | Promise<void>", required: true, description: "Submit callback receiving the Apify search query, result cap, and selected actor fields." },
    { name: "labels", type: "Partial<ProspectFinderSearchPanelLabels>", required: false, description: "Optional overrides for headings, field captions, button labels, and validation copy." },
    { name: "fieldOptions / initialValues", type: "Optional (defaulted)", required: false, description: "The documented Apify output fields and initial query values default automatically. Max places defaults to 5 and can be adjusted from 1 to 5 per query." },
    { name: "Detailed result fields", type: "ApifyProspectFinderField[]", required: false, description: "Includes business identity, coordinates, identifiers, contacts, social profiles, employee-level leads, opening hours, review summaries, place updates, ordering links, and business-type-specific details. Some fields need paid Apify enrichment and may be absent for a given listing." },
    { name: "usage / usageLoading / usageLabels / onRefreshUsage", type: "IntegrationUsageData / boolean / labels / callback", required: false, description: "Shows monthly account usage returned by the live Apify limits API. The token is held by the local server bridge." },
    { name: "disabled / isSubmitting", type: "boolean", required: false, default: "false", description: "Disable the form or show its submitting state." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Standard `OpsBaseComponentProps` (`data-testid` / `data-test-id`)." },
  ],
  dataSchema: {
    name: "ProspectFinderSearchPanelProps",
    description: "Apify Google Maps prospect search and provider-neutral usage display contract.",
    typescriptInterface: `export interface ProspectFinderSearchPanelProps extends OpsBaseComponentProps {
  onSearch: (values: ProspectFinderSearchValues) => Promise<void> | void;
  labels?: Partial<ProspectFinderSearchPanelLabels>;
  fieldOptions?: readonly ProspectFinderFieldOption[];
  initialValues?: ProspectFinderSearchValues;
  usage?: IntegrationUsageData | null;
  usageLoading?: boolean;
  usageLabels?: Partial<ProspectFinderUsageLabels>;
  onRefreshUsage?: () => void;
}`,
    fields: [
      { name: "searchString / maxPlaces / fields", type: "string / number / ApifyProspectFinderField[]", required: true, description: "Actor request fields: searchStringsArray, maxCrawledPlacesPerSearch, and selected documented output columns. Selected detail, social-profile, web-result, order-online, reservation, up-to-five-per-place named lead, and email-verification enrichments are requested as applicable. These may increase Apify usage and some results include personal data." },
    ],
  },
};
