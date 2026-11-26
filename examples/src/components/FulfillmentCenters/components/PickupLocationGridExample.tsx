import { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  AppButton,
  PickupLocationGrid,
  toast,
  type SuperDataGridFilterModel,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import { mockPickupLocationService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import {
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Tables/pickupLocationInventoryGridOptions";
import { sampleFulfillmentCenterDetailsCardLabels } from "../data/fulfillmentcenterdetailscard-data";
import {
  pickupLocationGridExternalIdOptions,
  pickupLocationGridLabelsConfig,
  samplePickupLocationGridPreviewRows,
} from "../data/pickuplocationgrid-data";

export default function PickupLocationGridExample(): JSX.Element {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [views, setViews] = useState<SuperDataGridView[]>(() => [...mockPickupLocationService.getInitialViews()]);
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
      <PickupLocationGrid
        rows={samplePickupLocationGridPreviewRows}
        labels={pickupLocationGridLabelsConfig}
        imageGalleryLabels={sampleProductImageGalleryLabels}
        locationDetailsLabels={sampleFulfillmentCenterDetailsCardLabels}
        externalIdentifierOptions={pickupLocationGridExternalIdOptions}
        inventoryDialog={{
          labels: {
            titleTemplate: "Inventory · {location}",
            tabsAriaLabel: "Location inventory",
            productsTab: "Products",
            packagesTab: "Packages",
            closeButtonLabel: "Close location inventory",
          },
          productGrid: { rows: pickupLocationInventoryProductRows, ...pickupLocationInventoryProductGridOptions },
          packageGrid: { rows: pickupLocationInventoryPackageRows, ...pickupLocationInventoryPackageGridOptions },
        }}
        endpoints={{
          fetchData: async (request) => {
            logToShowcaseConsole(`[PickupLocationGrid] fetchData: ${JSON.stringify(request)}`);
            return mockPickupLocationService.fetchData(request);
          },
          getViews: async () => {
            const list = await mockPickupLocationService.getViews();
            logToShowcaseConsole(`[PickupLocationGrid] getViews: ${list.length} saved views`);
            return list;
          },
          addEditView: async (payload) => {
            const saved = await mockPickupLocationService.addEditView(payload);
            const next = await mockPickupLocationService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PickupLocationGrid] addEditView: ${JSON.stringify(saved)}`);
            return saved;
          },
          deleteView: async (viewId) => {
            await mockPickupLocationService.deleteView(viewId);
            const next = await mockPickupLocationService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PickupLocationGrid] deleteView: ${viewId}`);
          },
        }}
        columnOptions={{
          inventory: { inventoryCounts: { ariaLabel: "View products and packages at this location" } },
          createdAt: { audit: { showAvatar: true } },
        }}
        getRowHeight={() => "auto"}
        getEstimatedRowHeight={() => 100}
        views={views}
        onViewsChange={setViews}
        selectedViewId={activeViewId}
        onSelectedViewChange={(viewId) => {
          setActiveViewId(viewId);
          logToShowcaseConsole(`[PickupLocationGrid] selectedViewId: ${String(viewId)}`);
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
          logToShowcaseConsole(`[PickupLocationGrid] filterModelChange: ${JSON.stringify(next)}`);
        }}
        paginationModel={paginationModel}
        onPaginationModelChange={(next) => {
          setPaginationModel(next);
          logToShowcaseConsole(`[PickupLocationGrid] paginationModelChange: ${JSON.stringify(next)}`);
        }}
        sortModel={sortModel}
        onSortModelChange={(next) => {
          setSortModel(next);
          logToShowcaseConsole(`[PickupLocationGrid] sortModelChange: ${JSON.stringify(next)}`);
        }}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={(checked) => {
          setIncludeDeleted(checked);
          logToShowcaseConsole(`[PickupLocationGrid] includeDeleted: ${checked}`);
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection
        gridKey="fulfillment-showcase-pickup-location-grid"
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
                logToShowcaseConsole("[PickupLocationGrid] headerAction: Add Location");
                toast.info("Add Location clicked");
              }}
            >
              Add Location
            </AppButton>
            <AppButton
              variant="outlined"
              size="small"
              sx={actionButtonStyle}
              startIcon={<FileUploadOutlinedIcon />}
              onClick={() => {
                logToShowcaseConsole("[PickupLocationGrid] headerAction: Import Locations");
                toast.info("Import Locations clicked");
              }}
            >
              Import Locations
            </AppButton>
            <AppButton
              variant="outlined"
              size="small"
              sx={actionButtonStyle}
              startIcon={<MapOutlinedIcon />}
              onClick={() => {
                logToShowcaseConsole("[PickupLocationGrid] headerAction: Map View");
                toast.info("Map View clicked");
              }}
            >
              Map View
            </AppButton>
          </div>
        }
        onAction={({ action, row }: { action: string; row: GridValidRowModel }) => {
          logToShowcaseConsole(`[PickupLocationGrid] rowAction: ${action} on row ${String(row.id)}`);
          toast.info(`Location action "${action}" on #${String(row.id)}`);
        }}
      />
    </div>
  );
}
