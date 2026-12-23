import { useEffect, useState } from "react";
import { ReachedOutLeadsGrid } from "@simplishelf/opscards";
import { CONTACTED_PROSPECTS_UPDATED_EVENT, mockContactedProspectService } from "../../../mockservices";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export const REACHED_OUT_LEADS_GRID_API_ENDPOINTS = {
  searchUrl: "/api/v1/prospects/reached-out/search",
} as const;

export default function ReachedOutLeadsGridExample(): JSX.Element {
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const refresh = () => setRefreshKey((current) => current + 1);
    window.addEventListener(CONTACTED_PROSPECTS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(CONTACTED_PROSPECTS_UPDATED_EVENT, refresh);
  }, []);

  return (
    <ReachedOutLeadsGrid
      dataTestId="reached-out-leads-grid-example"
      gridKey="customer-showcase-reached-out-leads-grid"
      endpoints={{
        fetchData: async (request) => {
          const response = await mockContactedProspectService.fetchData(request);
          logToShowcaseConsole(`[ReachedOutLeadsGrid] GET ${REACHED_OUT_LEADS_GRID_API_ENDPOINTS.searchUrl} source=mockLeadService rows=${response.rows.length}/${response.rowCount}`);
          return response;
        },
      }}
      refreshKey={refreshKey}
      checkboxSelection={false}
      hideViews
      showAllView={false}
      defaultViewsOpen={false}
      hideIncludeDeleted
      onIncludeDeletedChange={undefined}
      onSelectedViewChange={undefined}
      onAddProspect={undefined}
      onImportProspects={undefined}
      showToolbar
      toolbarFeatures={["filter", "columns", "density", "export"]}
      paginationMode="server"
      filterMode="server"
      sortingMode="server"
      pageSizeOptions={[5, 10, 20, 50]}
      gridPreferenceDefaultPageSize={10}
      minHeight={1140}
      height={1320}
      getRowHeight={() => "auto"}
      getEstimatedRowHeight={() => 145}
    />
  );
}
