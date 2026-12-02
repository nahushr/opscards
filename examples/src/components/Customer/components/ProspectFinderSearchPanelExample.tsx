import { ProspectFinderSearchPanel, toast } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleProspectFinderInitialValues } from "../data";

export default function ProspectFinderSearchPanelExample(): JSX.Element {
  return (
    <div style={{ width: "100%" }}>
      <ProspectFinderSearchPanel
        initialValues={sampleProspectFinderInitialValues}
        onSearch={(criteria) => {
          logToShowcaseConsole(`[ProspectFinderSearchPanel] search: ${JSON.stringify(criteria)}`);
          toast.info(`Searching "${criteria.searchString}" (max ${criteria.maxPlaces})`);
        }}
        testId="prospect-finder-search-panel-example"
      />
    </div>
  );
}
