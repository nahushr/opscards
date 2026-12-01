import { useEffect, useState } from "react";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  GridActionButton,
  PurchaseOrderGrid,
  toast,
  type PurchaseOrderGridProps,
  type SuperDataGridFilterModel,
  type SuperDataGridView,
} from "@simplishelf/opscards";
import { mockPurchaseOrderService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { loadQaPaymentGatewayConfiguration } from "../../Payments/qaPaymentGatewayConfiguration";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "../../Payments/data/storefrontsavedpaymentmethodcard-data";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import { tableSamples } from "../../Tables/data";
import {
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductRows,
} from "../../Tables/pickupLocationInventoryGridOptions";
import {
  purchaseOrderGridLabelsConfig,
  purchaseOrderResourceDialogLabels,
  purchaseOrderResourceShipmentLabels,
} from "../data/purchaseordergrid-data";

export default function PurchaseOrderGridExample(): JSX.Element {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [views, setViews] = useState<SuperDataGridView[]>(() => [...mockPurchaseOrderService.getInitialViews()]);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [expressCheckout, setExpressCheckout] = useState<PurchaseOrderGridProps["expressCheckout"]>();

  useEffect(() => {
    let active = true;
    void loadQaPaymentGatewayConfiguration().then((config) => {
      if (!active) return;
      setExpressCheckout({
        ...config,
        savedPaymentMethods: sampleSavedCards.slice(0, 5),
        savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
        onSelectSavedPaymentMethod: (method) => {
          logToShowcaseConsole(`[PurchaseOrderGrid] selectSavedPaymentMethod: *${method.last4}`);
          toast.info(`Selected saved card ending in ${method.last4}`);
        },
      });
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <PurchaseOrderGrid
        rows={tableSamples.purchaseOrders}
        labels={purchaseOrderGridLabelsConfig}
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
        expressCheckout={expressCheckout}
        endpoints={{
          fetchData: async (request) => {
            logToShowcaseConsole(`[PurchaseOrderGrid] fetchData: ${JSON.stringify(request)}`);
            return mockPurchaseOrderService.fetchData(request);
          },
          getViews: async () => {
            const list = await mockPurchaseOrderService.getViews();
            logToShowcaseConsole(`[PurchaseOrderGrid] getViews: ${list.length} saved views`);
            return list;
          },
          addEditView: async (payload) => {
            const saved = await mockPurchaseOrderService.addEditView(payload);
            const next = await mockPurchaseOrderService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PurchaseOrderGrid] addEditView: ${JSON.stringify(saved)}`);
            return saved;
          },
          deleteView: async (viewId) => {
            await mockPurchaseOrderService.deleteView(viewId);
            const next = await mockPurchaseOrderService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PurchaseOrderGrid] deleteView: ${viewId}`);
          },
        }}
        views={views}
        onViewsChange={setViews}
        selectedViewId={activeViewId}
        onSelectedViewChange={(viewId) => {
          setActiveViewId(viewId);
          logToShowcaseConsole(`[PurchaseOrderGrid] selectedViewId: ${String(viewId)}`);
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
          logToShowcaseConsole(`[PurchaseOrderGrid] filterModelChange: ${JSON.stringify(next)}`);
        }}
        paginationModel={paginationModel}
        onPaginationModelChange={(next) => {
          setPaginationModel(next);
          logToShowcaseConsole(`[PurchaseOrderGrid] paginationModelChange: ${JSON.stringify(next)}`);
        }}
        sortModel={sortModel}
        onSortModelChange={(next) => {
          setSortModel(next);
          logToShowcaseConsole(`[PurchaseOrderGrid] sortModelChange: ${JSON.stringify(next)}`);
        }}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={(checked) => {
          setIncludeDeleted(checked);
          logToShowcaseConsole(`[PurchaseOrderGrid] includeDeleted: ${checked}`);
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection
        gridKey="orders-showcase-purchase-order-grid"
        gridPreferenceDefaultPageSize={5}
        minHeight={440}
        height={600}
        cardHeaderActions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <GridActionButton
              appearance="primary"
              size="small"
              onClick={() => {
                logToShowcaseConsole("[PurchaseOrderGrid] headerAction: Add PurchaseOrder");
                toast.info("Add PurchaseOrder clicked");
              }}
            >
              Add PurchaseOrder
            </GridActionButton>
            <GridActionButton
              appearance="secondary"
              size="small"
              onClick={() => {
                logToShowcaseConsole("[PurchaseOrderGrid] headerAction: Import");
                toast.info("Import PurchaseOrders clicked");
              }}
            >
              Import
            </GridActionButton>
          </div>
        }
        onAction={({ action, row }: { action: string; row: GridValidRowModel }) => {
          logToShowcaseConsole(`[PurchaseOrderGrid] rowAction: ${action} on row ${String(row.id)}`);
          toast.info(`PO action "${action}" on #${String(row.id)}`);
        }}
      />
    </div>
  );
}
