import { useEffect, useMemo, useState } from "react";
import { EmailOutlined } from "@mui/icons-material";
import { Button } from "@mui/material";
import type { GridRowSelectionModel, GridValidRowModel } from "@mui/x-data-grid";
import { ReachedOutLeadsGrid } from "@simplishelf/opscards";
import { mockProspectService } from "../../../mockservices";
import { prospectFinderGridEndpoints, prospectFinderGridProps } from "../data/prospectfindergrid-data";
import { APIFY_PROSPECT_RESULTS_UPDATED_EVENT } from "../../../integrations/index";

interface ProspectFinderGridExampleProps {
  onReachOut: (prospects: readonly GridValidRowModel[]) => void;
}

function ProspectResultsEmptyState(): JSX.Element {
  return (
    <div
      role="status"
      style={{
        display: "grid",
        justifyItems: "center",
        gap: 8,
        padding: "28px 20px",
        color: "#5f7168",
        textAlign: "center",
      }}
    >
      <strong style={{ color: "#253b31", fontSize: 15 }}>No prospects yet</strong>
      <span>Run a search above and matching businesses will appear here.</span>
    </div>
  );
}

export default function ProspectFinderGridExample({ onReachOut }: ProspectFinderGridExampleProps): JSX.Element {
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectionModel, setSelectionModel] = useState<GridRowSelectionModel>({ type: "include", ids: new Set() });

  const selectedProspects = useMemo(() => {
    const allRows = mockProspectService.getAllRowsSnapshot();
    return allRows.filter((row) => {
      const id = row.id ?? row.prospectId;
      if (id == null) return false;
      return selectionModel.type === "include"
        ? selectionModel.ids.has(id)
        : !selectionModel.ids.has(id);
    });
  }, [selectionModel]);

  useEffect(() => {
    const refresh = () => {
      setRefreshKey((current) => current + 1);
      setSelectionModel({ type: "include", ids: new Set() });
    };
    window.addEventListener(APIFY_PROSPECT_RESULTS_UPDATED_EVENT, refresh);
    return () => window.removeEventListener(APIFY_PROSPECT_RESULTS_UPDATED_EVENT, refresh);
  }, []);

  const headerActions = selectedProspects.length > 0 ? (
    <Button
      variant="contained"
      color="success"
      startIcon={<EmailOutlined />}
      onClick={() => onReachOut(selectedProspects)}
      data-testid="prospect-finder-reach-out"
      sx={{ fontWeight: 700, textTransform: "none" }}
    >
      Reach out ({selectedProspects.length})
    </Button>
  ) : null;

  return (
    <ReachedOutLeadsGrid
      {...prospectFinderGridProps}
      showContactHistory={false}
      endpoints={{ fetchData: prospectFinderGridEndpoints.fetchData }}
      refreshKey={refreshKey}
      hideViews
      showAllView={false}
      defaultViewsOpen={false}
      hideIncludeDeleted
      onIncludeDeletedChange={undefined}
      onSelectedViewChange={undefined}
      onAddProspect={undefined}
      onImportProspects={undefined}
      checkboxSelection
      rowSelectionModel={selectionModel}
      onRowSelectionModelChange={setSelectionModel}
      keepNonExistentRowsSelected
      disableRowSelectionOnClick
      cardHeaderActions={headerActions}
      toolbarFeatures={["filter", "columns", "density", "export"]}
      minHeight={1140}
      height={1320}
      slots={{ noRowsOverlay: ProspectResultsEmptyState }}
    />
  );
}
