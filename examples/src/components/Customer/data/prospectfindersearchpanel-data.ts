import {
  DEFAULT_PROSPECT_FINDER_FIELD_OPTIONS,
  DEFAULT_PROSPECT_FINDER_INITIAL_VALUES,
  DEFAULT_PROSPECT_FINDER_SEARCH_LABELS,
  DEFAULT_PROSPECT_FINDER_USAGE_LABELS,
  type ProspectFinderSearchPanelProps,
  type ProspectFinderSearchValues,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { toast } from "@simplishelf/opscards";

export const prospectFinderSearchPanelProps: ProspectFinderSearchPanelProps = {
  initialValues: {
    ...DEFAULT_PROSPECT_FINDER_INITIAL_VALUES,
    searchString: "outdoor retailers in Austin",
  },
  labels: {
    ...DEFAULT_PROSPECT_FINDER_SEARCH_LABELS,
    searchStringPlaceholder: "e.g., Outdoor retailers in Austin, TX",
  },
  usageLabels: DEFAULT_PROSPECT_FINDER_USAGE_LABELS,
  fieldOptions: DEFAULT_PROSPECT_FINDER_FIELD_OPTIONS,
  testId: "find-prospect-leads-example",
  onSearch: (criteria: ProspectFinderSearchValues) => {
    logToShowcaseConsole(`[FindProspectLeads] search: ${JSON.stringify(criteria)}`);
    toast.info(`Searching "${criteria.searchString}" (max ${criteria.maxPlaces})`);
  },
};
