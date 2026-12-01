import { useState } from "react";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  GridActionButton,
  OrderGrid,
  toast,
  type SuperDataGridFilterModel,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import { mockOrderService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import { tableSamples } from "../../Tables/data";
import {
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Tables/pickupLocationInventoryGridOptions";
import {
  orderGridLabelsConfig,
  sampleOrderGridPreviewRows,
} from "../data/ordergrid-data";
import {
  purchaseOrderResourceDialogLabels,
  purchaseOrderResourceShipmentLabels,
} from "../data/purchaseordergrid-data";

export default function OrderGridExample(): JSX.Element {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [views, setViews] = useState<SuperDataGridView[]>(() => [...mockOrderService.getInitialViews()]);
  const [includeDeleted, setIncludeDeleted] = useState(false);

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <OrderGrid
        rows={sampleOrderGridPreviewRows}
        labels={orderGridLabelsConfig}
        imageGalleryLabels={sampleProductImageGalleryLabels}
        resourceDialog={{
          labels: purchaseOrderResourceDialogLabels,
          shipmentLabels: purchaseOrderResourceShipmentLabels,
          productGrid: {
            rows: pickupLocationInventoryProductRows,
            ...pickupLocationInventoryProductGridOptions,
          },
          paymentGrid: {
            rows: tableSamples.payments,
          },
          maxWidth: "xl",
        }}
        endpoints={{
          fetchData: async (request) => {
            logToShowcaseConsole(`[OrderGrid] fetchData: ${JSON.stringify(request)}`);
            return mockOrderService.fetchData(request);
          },
          getViews: async () => {
            const list = await mockOrderService.getViews();
            logToShowcaseConsole(`[OrderGrid] getViews: ${list.length} saved views`);
            return list;
          },
          addEditView: async (payload) => {
            const saved = await mockOrderService.addEditView(payload);
            const next = await mockOrderService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[OrderGrid] addEditView: ${JSON.stringify(saved)}`);
            return saved;
          },
          deleteView: async (viewId) => {
            await mockOrderService.deleteView(viewId);
            const next = await mockOrderService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[OrderGrid] deleteView: ${viewId}`);
          },
        }}
        views={views}
        onViewsChange={setViews}
        selectedViewId={activeViewId}
        onSelectedViewChange={(viewId) => {
          setActiveViewId(viewId);
          logToShowcaseConsole(`[OrderGrid] selectedViewId: ${String(viewId)}`);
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
          logToShowcaseConsole(`[OrderGrid] filterModelChange: ${JSON.stringify(next)}`);
        }}
        paginationModel={paginationModel}
        onPaginationModelChange={(next) => {
          setPaginationModel(next);
          logToShowcaseConsole(`[OrderGrid] paginationModelChange: ${JSON.stringify(next)}`);
        }}
        sortModel={sortModel}
        onSortModelChange={(next) => {
          setSortModel(next);
          logToShowcaseConsole(`[OrderGrid] sortModelChange: ${JSON.stringify(next)}`);
        }}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={(checked) => {
          setIncludeDeleted(checked);
          logToShowcaseConsole(`[OrderGrid] includeDeleted: ${checked}`);
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection
        gridKey="orders-showcase-order-grid"
        gridPreferenceDefaultPageSize={5}
        minHeight={440}
        height={560}
        cardHeaderActions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <GridActionButton
              appearance="primary"
              size="small"
              onClick={() => {
                logToShowcaseConsole("[OrderGrid] headerAction: Add Order");
                toast.info("Add Order clicked");
              }}
            >
              Add Order
            </GridActionButton>
            <GridActionButton
              appearance="secondary"
              size="small"
              onClick={() => {
                logToShowcaseConsole("[OrderGrid] headerAction: Import");
                toast.info("Import Orders clicked");
              }}
            >
              Import
            </GridActionButton>
          </div>
        }
        onAction={({ action, row }: { action: string; row: GridValidRowModel }) => {
          logToShowcaseConsole(`[OrderGrid] rowAction: ${action} on row ${String(row.id)}`);
          toast.info(`Order action "${action}" on #${String(row.id)}`);
        }}
      />
    </div>
  );
}
