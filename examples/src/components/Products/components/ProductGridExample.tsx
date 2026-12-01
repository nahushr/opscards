import { useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  AppButton,
  ProductGrid,
  toast,
  type SuperDataGridFilterModel,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import { mockProductService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import {
  productGridImageGalleryLabels,
  productGridLabelsConfig,
  productGridTestId,
  productGridVariantOptions,
  sampleProductGridRows,
} from "../data/productgrid-data";

export default function ProductGridExample(): JSX.Element {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [views, setViews] = useState<SuperDataGridView[]>(() => [...mockProductService.getInitialViews()]);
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
      <ProductGrid
        dataTestId={productGridTestId}
        rows={sampleProductGridRows}
        labels={productGridLabelsConfig}
        imageGalleryLabels={productGridImageGalleryLabels}
        variantDetails={productGridVariantOptions}
        endpoints={{
          fetchData: async (request) => {
            logToShowcaseConsole(`[ProductGrid] fetchData: ${JSON.stringify(request)}`);
            return mockProductService.fetchData(request);
          },
          getViews: async () => {
            const list = await mockProductService.getViews();
            logToShowcaseConsole(`[ProductGrid] getViews: ${list.length} saved views`);
            return list;
          },
          addEditView: async (payload) => {
            const saved = await mockProductService.addEditView(payload);
            const next = await mockProductService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[ProductGrid] addEditView: ${JSON.stringify(saved)}`);
            return saved;
          },
          deleteView: async (viewId) => {
            await mockProductService.deleteView(viewId);
            const next = await mockProductService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[ProductGrid] deleteView: ${viewId}`);
          },
        }}
        views={views}
        onViewsChange={setViews}
        selectedViewId={activeViewId}
        onSelectedViewChange={(viewId) => {
          setActiveViewId(viewId);
          logToShowcaseConsole(`[ProductGrid] selectedViewId: ${String(viewId)}`);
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
          logToShowcaseConsole(`[ProductGrid] filterModelChange: ${JSON.stringify(next)}`);
        }}
        paginationModel={paginationModel}
        onPaginationModelChange={(next) => {
          setPaginationModel(next);
          logToShowcaseConsole(`[ProductGrid] paginationModelChange: ${JSON.stringify(next)}`);
        }}
        sortModel={sortModel}
        onSortModelChange={(next) => {
          setSortModel(next);
          logToShowcaseConsole(`[ProductGrid] sortModelChange: ${JSON.stringify(next)}`);
        }}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={(checked) => {
          setIncludeDeleted(checked);
          logToShowcaseConsole(`[ProductGrid] includeDeleted: ${checked}`);
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection
        gridKey="products-showcase-product-grid"
        gridPreferenceDefaultPageSize={5}
        minHeight={440}
        height={900}
        cardHeaderActions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <AppButton
              variant="contained"
              size="small"
              sx={filledActionStyle}
              startIcon={<AddIcon />}
              onClick={() => {
                logToShowcaseConsole("[ProductGrid] headerAction: Add Product");
                toast.info("Add Product clicked");
              }}
            >
              Add Product
            </AppButton>
            <AppButton
              variant="outlined"
              size="small"
              sx={actionButtonStyle}
              startIcon={<FileUploadOutlinedIcon />}
              onClick={() => {
                logToShowcaseConsole("[ProductGrid] headerAction: Import Products");
                toast.info("Import Products clicked");
              }}
            >
              Import Products
            </AppButton>
          </div>
        }
        onAction={({ action, row }: { action: string; row: GridValidRowModel }) => {
          logToShowcaseConsole(`[ProductGrid] rowAction: ${action} on row ${String(row.id)}`);
          toast.info(`Product action "${action}" on #${String(row.id)}`);
        }}
      />
    </div>
  );
}
