import { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import Dialog from "@mui/material/Dialog";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import IconButton from "@mui/material/IconButton";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import {
  GridActionButton,
  PaymentsGrid,
  ViewPaymentDetails,
  toast,
  type SuperDataGridFilterModel,
  type SuperDataGridView,
  type ViewPaymentData,
} from "@simplishelf/opscards";
import { mockPaymentService } from "../../../services";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";
import { sampleProductImageGalleryLabels } from "../../Products/data/productimagegallery-data";
import { tableSamples } from "../../Tables/data";
import {
  paymentsGridLabelsConfig,
  samplePaymentsGridPreviewRows,
} from "../data/paymentsgrid-data";

export default function PaymentsGridExample(): JSX.Element {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [activeViewId, setActiveViewId] = useState<string | null>(null);
  const [views, setViews] = useState<SuperDataGridView[]>(() => [...mockPaymentService.getInitialViews()]);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [viewPayment, setViewPayment] = useState<ViewPaymentData | null>(null);

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <PaymentsGrid
        rows={samplePaymentsGridPreviewRows}
        labels={paymentsGridLabelsConfig}
        imageGalleryLabels={sampleProductImageGalleryLabels}
        endpoints={{
          fetchData: async (request) => {
            logToShowcaseConsole(`[PaymentsGrid] fetchData: ${JSON.stringify(request)}`);
            return mockPaymentService.fetchData(request);
          },
          getViews: async () => {
            const list = await mockPaymentService.getViews();
            logToShowcaseConsole(`[PaymentsGrid] getViews: ${list.length} saved views`);
            return list;
          },
          addEditView: async (payload) => {
            const saved = await mockPaymentService.addEditView(payload);
            const next = await mockPaymentService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PaymentsGrid] addEditView: ${JSON.stringify(saved)}`);
            return saved;
          },
          deleteView: async (viewId) => {
            await mockPaymentService.deleteView(viewId);
            const next = await mockPaymentService.getViews();
            setViews([...next]);
            logToShowcaseConsole(`[PaymentsGrid] deleteView: ${viewId}`);
          },
        }}
        views={views}
        onViewsChange={setViews}
        selectedViewId={activeViewId}
        onSelectedViewChange={(viewId) => {
          setActiveViewId(viewId);
          logToShowcaseConsole(`[PaymentsGrid] selectedViewId: ${String(viewId)}`);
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
          logToShowcaseConsole(`[PaymentsGrid] filterModelChange: ${JSON.stringify(next)}`);
        }}
        paginationModel={paginationModel}
        onPaginationModelChange={(next) => {
          setPaginationModel(next);
          logToShowcaseConsole(`[PaymentsGrid] paginationModelChange: ${JSON.stringify(next)}`);
        }}
        sortModel={sortModel}
        onSortModelChange={(next) => {
          setSortModel(next);
          logToShowcaseConsole(`[PaymentsGrid] sortModelChange: ${JSON.stringify(next)}`);
        }}
        includeDeleted={includeDeleted}
        onIncludeDeletedChange={(checked) => {
          setIncludeDeleted(checked);
          logToShowcaseConsole(`[PaymentsGrid] includeDeleted: ${checked}`);
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection
        gridKey="payments-showcase-payments-grid"
        gridPreferenceDefaultPageSize={5}
        minHeight={440}
        height={600}
        onView={(paymentId) => {
          const found = tableSamples.payments.find((r) => r.id === paymentId) as ViewPaymentData | undefined;
          if (found) setViewPayment(found);
          logToShowcaseConsole(`[PaymentsGrid] onView: paymentId=${String(paymentId)}`);
        }}
        cardHeaderActions={
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <GridActionButton
              appearance="primary"
              size="small"
              onClick={() => {
                logToShowcaseConsole("[PaymentsGrid] headerAction: Add Payment");
                toast.info("Add Payment clicked");
              }}
            >
              Add Payment
            </GridActionButton>
            <GridActionButton
              appearance="secondary"
              size="small"
              onClick={() => {
                logToShowcaseConsole("[PaymentsGrid] headerAction: Export Ledger");
                toast.info("Export Ledger clicked");
              }}
            >
              Export Ledger
            </GridActionButton>
          </div>
        }
        onAction={({ action, row }: { action: string; row: GridValidRowModel }) => {
          logToShowcaseConsole(`[PaymentsGrid] rowAction: ${action} on row ${String(row.id)}`);
          if (action === "view") {
            setViewPayment(row as unknown as ViewPaymentData);
            return;
          }
          toast.info(`Payment action "${action}" on #${String(row.id)}`);
        }}
      />
      <Dialog open={Boolean(viewPayment)} onClose={() => setViewPayment(null)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          Payment Details
          <IconButton aria-label="Close payment details" onClick={() => setViewPayment(null)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>{viewPayment && <ViewPaymentDetails data={viewPayment} />}</DialogContent>
      </Dialog>
    </div>
  );
}
