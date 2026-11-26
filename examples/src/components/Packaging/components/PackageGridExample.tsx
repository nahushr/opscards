import { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  AppButton,
  PackageGrid,
  toast,
  type SuperDataGridFilterModel,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import { mockPackageService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  packageGridLabelsConfig,
  samplePackageGridPreviewRows,
} from "../data/packagegrid-data";
import { packageCardImageGalleryLabels, packageCardStockLocationLabels } from "../data/packagecard-data";

export default function PackageGridExample(): JSX.Element {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [views, setViews] = useState<SuperDataGridView[]>(() => [...mockPackageService.getInitialViews()]);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  const actionButtonStyle = {
    color: "#087d70",
    borderColor: "#087d70",
    borderRadius: 2,
    boxShadow: "none",
    textTransform: "none",
    "&:hover": { backgroundColor: "#eef8f3", borderColor: "#066a60", boxShadow: "none" },
  } as const;

  const filledActionStyle = {
    ...actionButtonStyle,
    color: "#fff",
    backgroundColor: "#087d70",
    "&:hover": { backgroundColor: "#066a60", boxShadow: "none" },
  } as const;

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <PackageGrid
        rows={samplePackageGridPreviewRows}
        labels={packageGridLabelsConfig}
        imageGalleryLabels={packageCardImageGalleryLabels}
        endpoints={{
          fetchData: async (request) => {
            logToShowcaseConsole(`[PackageGrid] fetchData: ${JSON.stringify(request)}`);
            return mockPackageService.fetchData(request);
          },
          getViews: async () => {
            const list = await mockPackageService.getViews();
            logToShowcaseConsole(`[PackageGrid] getViews: ${list.length} saved views`);
            return list;
          },
          addEditView: async (payload) => {
            const saved = await mockPackageService.addEditView(payload);
            const next = await mockPackageService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PackageGrid] addEditView: ${JSON.stringify(saved)}`);
            return saved;
          },
          deleteView: async (viewId) => {
            await mockPackageService.deleteView(viewId);
            const next = await mockPackageService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PackageGrid] deleteView: ${viewId}`);
          },
        }}
        columnOptions={{
          packageDetails: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" }, dimensionUnit: "cm" } },
          packageMetrics: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit", capacity: "Total units", capacityUnit: "units" } } },
          pickupLocations: { packageLocations: { labels: packageCardStockLocationLabels, maxHeight: 176, chipColor: "#7c3aed" } },
          createdByUserInfo: { audit: { showAvatar: true } },
        }}
        getRowHeight={() => "auto"}
        getEstimatedRowHeight={() => 140}
        views={views}
        onViewsChange={setViews}
        selectedViewId={activeViewId}
        onSelectedViewChange={(viewId) => {
          setActiveViewId(viewId);
          logToShowcaseConsole(`[PackageGrid] selectedViewId: ${String(viewId)}`);
        }}
        showAllView
        defaultViewsOpen={false}
        filterMode="server"
        paginationMode="server"
        sortingMode="server"
        filterModel={filterModel}
        onFilterModelChange={(next) => {
          setFilterModel(next);
          setPaginationModel((curr) => ({ ...curr, page: 0 }));
          logToShowcaseConsole(`[PackageGrid] filterModelChange: ${JSON.stringify(next)}`);
        }}
        paginationModel={paginationModel}
        onPaginationModelChange={(next) => {
          setPaginationModel(next);
          logToShowcaseConsole(`[PackageGrid] paginationModelChange: ${JSON.stringify(next)}`);
        }}
        sortModel={sortModel}
        onSortModelChange={(next) => {
          setSortModel(next);
          logToShowcaseConsole(`[PackageGrid] sortModelChange: ${JSON.stringify(next)}`);
        }}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={(checked) => {
          setIncludeDeleted(checked);
          logToShowcaseConsole(`[PackageGrid] includeDeleted: ${checked}`);
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection
        gridKey="packaging-showcase-package-grid"
        gridPreferenceDefaultPageSize={5}
        minHeight={440}
        height={800}
        cardHeaderActions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <AppButton
              variant="contained"
              size="small"
              sx={filledActionStyle}
              startIcon={<AddIcon />}
              onClick={() => {
                logToShowcaseConsole("[PackageGrid] headerAction: Add Package");
                toast.info("Add Package clicked");
              }}
            >
              Add Package
            </AppButton>
            <AppButton
              variant="outlined"
              size="small"
              sx={actionButtonStyle}
              startIcon={<FileUploadOutlinedIcon />}
              onClick={() => {
                logToShowcaseConsole("[PackageGrid] headerAction: Import Packages");
                toast.info("Import Packages clicked");
              }}
            >
              Import Packages
            </AppButton>
          </div>
        }
        onAction={({ action, row }: { action: string; row: GridValidRowModel }) => {
          logToShowcaseConsole(`[PackageGrid] rowAction: ${action} on row ${String(row.id)}`);
          toast.info(`Package action "${action}" on #${String(row.id)}`);
        }}
      />
    </div>
  );
}
