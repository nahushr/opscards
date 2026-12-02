import { useEffect, useState, type ComponentType } from "react";
import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import { ViewPaymentDetails, type ViewPaymentData } from "@simplishelf/opscards";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import { AppButton, GridActionButton, toast, filterGridRows, sortGridRows, type SuperDataGridBulkDeleteRequest, type EntityGridProps, type FulfillmentCenterDetailsCardLabels, type GridExternalIdentifiersCellOptions, type PickupLocationInventoryDialogOptions, type ProductGridVariantOptions, type PurchaseOrderResourcesDialogOptions, type PurchaseOrderGridProps, type SuperDataGridFilterModel, type SuperDataGridView } from "@simplishelf/opscards";
import { pickupLocationExternalIdentifierOptions, tableGridLabels, tableGridPreviewLabels } from "./entityGridData";
import { logToShowcaseConsole } from "../../utils/showcaseLogger";
import {
  mockProductService,
  mockPackageService,
  mockPickupLocationService,
  mockOrderService,
  mockPurchaseOrderService,
  mockPaymentService,
  type MockEntityGridService,
} from "../../services";
import { sampleProductImageGalleryLabels } from "../Products/data";
import { sampleFulfillmentCenterDetailsCardLabels, sampleProductStockLocationLabels } from "../FulfillmentCenters/data";
import { sampleSavedCards, sampleSavedPaymentMethodLabels } from "../Payments/data";
import { loadQaPaymentGatewayConfiguration } from "../Payments/qaPaymentGatewayConfiguration";
import { runGatewayQaCheck } from "../Payments/integrations";

interface ServerGridPreviewProps {
  gridName: string;
  Grid: ComponentType<EntityGridProps>;
  rows: GridValidRowModel[];
  labels: typeof tableGridLabels;
  imageGalleryLabels: typeof sampleProductImageGalleryLabels;
  copy: typeof tableGridPreviewLabels;
  responseDelayMs: number;
  selectors?: boolean;
  productVariantDetails?: ProductGridVariantOptions;
  inventoryDialog?: PickupLocationInventoryDialogOptions;
  resourceDialog?: PurchaseOrderResourcesDialogOptions;
}

function interpolate(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

/** Demonstrates the same controlled request/response loop used by an API-backed table. */
export function ServerGridPreview({ gridName, Grid, rows: sourceRows, labels, imageGalleryLabels, copy, responseDelayMs, selectors = false, productVariantDetails, inventoryDialog, resourceDialog }: ServerGridPreviewProps) {
  const isPackage = gridName === "Package";
  const isPickupLocation = gridName === "PickupLocation" || gridName === "pickup-locations";
  const isPurchaseOrder = gridName === "PurchaseOrder" || gridName === "purchase-orders";
  const [qaExpressCheckout, setQaExpressCheckout] = useState<PurchaseOrderGridProps["expressCheckout"]>();
  const [viewPayment, setViewPayment] = useState<ViewPaymentData | null>(null);
  useEffect(() => {
    if (!isPurchaseOrder) return;
    let active = true;
    void loadQaPaymentGatewayConfiguration().then((configuration) => {
      if (active) {
        setQaExpressCheckout({
          ...configuration,
          savedPaymentMethods: sampleSavedCards.slice(0, 5),
          savedPaymentMethodLabels: sampleSavedPaymentMethodLabels,
          onSelectSavedPaymentMethod: (method) => toast.info(`Selected saved card ending in ${method.last4}.`),
        });
      }
    });
    return () => { active = false; };
  }, [isPurchaseOrder]);
  const isOrder = gridName === "Order" || gridName === "orders";
  const isPayment = gridName === "Payment" || gridName === "payments" || gridName === "Payments";
  const isProduct = Boolean(productVariantDetails) || gridName === "Product" || gridName === "products";
  const mockService: MockEntityGridService<GridValidRowModel> | null = isProduct
    ? mockProductService
    : isPackage
      ? mockPackageService
      : isPickupLocation
        ? mockPickupLocationService
        : isPurchaseOrder
          ? mockPurchaseOrderService
          : isOrder
            ? mockOrderService
            : isPayment
              ? mockPaymentService
              : null;
  const isLead = gridName === "Leads" || gridName === "leads" || gridName === "Lead";
  const isSupport = gridName === "Support" || gridName === "support";
  const isProspectFinder = gridName === "ProspectFinder" || gridName === "prospect-finder" || gridName === "prospects";
  const isCustomerGrid = isLead || isSupport || isProspectFinder;
  const isUser = (gridName === "Users" || gridName === "users" || gridName === "UsersGrid" || gridName === "identity-users-grid" || gridName === "users-grid") && !gridName.toLowerCase().includes("group") && !gridName.toLowerCase().includes("log");
  const isUserGroup = gridName === "UserGroup" || gridName === "UserGroupGrid" || gridName === "user-groups" || gridName === "user-group-grid" || gridName === "identity-user-group-grid";
  const isPermission = gridName === "Permissions" || gridName === "permissions" || gridName === "PermissionsGrid" || gridName === "permissions-grid";
  const isUserLog = gridName === "UserLogs" || gridName === "user-logs" || gridName === "UserLogsGrid" || gridName === "user-logs-grid";
  const isIdentityGrid = isUser || isUserGroup || isPermission || isUserLog;
  const isPromo = gridName === "Promo" || gridName === "promos" || gridName === "PromoGrid" || gridName === "promo-grid" || gridName === "Promotions" || gridName === "promotions";
  const isMessage = gridName === "Messages" || gridName === "messages" || gridName === "MessagesGrid" || gridName === "messages-grid";
  const isCatalog = Boolean(productVariantDetails) || isPackage || isPickupLocation || isPurchaseOrder || isOrder || isPayment || isCustomerGrid || isIdentityGrid || isPromo || isMessage;
  const PreviewGrid = Grid as ComponentType<EntityGridProps & {
    locationDetailsLabels?: FulfillmentCenterDetailsCardLabels;
    externalIdentifierOptions?: GridExternalIdentifiersCellOptions;
    inventoryDialog?: PickupLocationInventoryDialogOptions;
    resourceDialog?: PurchaseOrderResourcesDialogOptions;
    expressCheckout?: PurchaseOrderGridProps["expressCheckout"];
    onExpressPayment?: PurchaseOrderGridProps["onExpressPayment"];
    onView?: (paymentId: string | number) => void;
  }>;
  const [page, setPage] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [workingRows, setWorkingRows] = useState(sourceRows);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [views, setViews] = useState<SuperDataGridView[]>(isPackage ? [
    { id: "fragile", name: "Fragile", filterModel: { items: [{ id: "fragile-type", field: "packageType", operator: "equals", value: "FRAGILE" }], logicOperator: GridLogicOperator.And } },
  ] : isPickupLocation ? [
    { id: "active-hubs", name: "Active Hubs", filterModel: { items: [{ id: "active-status", field: "status", operator: "equals", value: "Open" }], logicOperator: GridLogicOperator.And } },
    { id: "us-fulfillment", name: "US Fulfillment", filterModel: { items: [{ id: "us-country", field: "country", operator: "contains", value: "United States" }], logicOperator: GridLogicOperator.And } },
    { id: "high-inventory", name: "High Inventory", filterModel: { items: [{ id: "high-inv", field: "productCount", operator: "greaterThan", value: 300 }], logicOperator: GridLogicOperator.And } },
  ] : isPurchaseOrder ? [
    { id: "pending-approval", name: "Pending Approval", filterModel: { items: [{ id: "po-status", field: "purchaseOrderStatus", operator: "contains", value: "Pending" }], logicOperator: GridLogicOperator.And } },
    { id: "approved", name: "Approved", filterModel: { items: [{ id: "po-approved", field: "purchaseOrderStatus", operator: "equals", value: "Approved" }], logicOperator: GridLogicOperator.And } },
    { id: "high-priority", name: "High Priority", filterModel: { items: [{ id: "po-priority", field: "priority", operator: "equals", value: "High" }], logicOperator: GridLogicOperator.And } },
  ] : isOrder ? [
    { id: "paid", name: "Paid Orders", filterModel: { items: [{ id: "order-paid", field: "orderStatus", operator: "equals", value: "PAID" }], logicOperator: GridLogicOperator.And } },
    { id: "pending", name: "Pending Payment", filterModel: { items: [{ id: "order-pending", field: "orderStatus", operator: "equals", value: "PENDING_PAYMENT" }], logicOperator: GridLogicOperator.And } },
    { id: "high-value", name: "High Value (> $300)", filterModel: { items: [{ id: "order-amount", field: "grandTotal", operator: "greaterThan", value: 300 }], logicOperator: GridLogicOperator.And } },
  ] : isPayment ? [
    { id: "captured", name: "Captured", filterModel: { items: [{ id: "payment-status", field: "paymentStatus", operator: "equals", value: "CAPTURED" }], logicOperator: GridLogicOperator.And } },
    { id: "pending", name: "Pending", filterModel: { items: [{ id: "payment-pending", field: "paymentStatus", operator: "equals", value: "PENDING" }], logicOperator: GridLogicOperator.And } },
    { id: "high-value", name: "High Value (> $300)", filterModel: { items: [{ id: "payment-val", field: "amountPaid", operator: "greaterThan", value: 300 }], logicOperator: GridLogicOperator.And } },
    { id: "refund-activity", name: "Refund activity", filterModel: { items: [{ id: "payment-refunds", field: "refundCount", operator: "greaterThan", value: 0 }], logicOperator: GridLogicOperator.And } },
  ] : isLead ? [
    { id: "qualified-leads", name: "Qualified Leads", filterModel: { items: [{ id: "lead-stage-qual", field: "stage", operator: "equals", value: "Qualified" }], logicOperator: GridLogicOperator.And } },
    { id: "new-leads", name: "New Leads", filterModel: { items: [{ id: "lead-stage-new", field: "stage", operator: "equals", value: "New" }], logicOperator: GridLogicOperator.And } },
    { id: "proposal-leads", name: "Proposal Stage", filterModel: { items: [{ id: "lead-stage-prop", field: "stage", operator: "equals", value: "Proposal" }], logicOperator: GridLogicOperator.And } },
    { id: "trade-show", name: "Trade Show Leads", filterModel: { items: [{ id: "lead-src-ts", field: "source", operator: "equals", value: "Trade show" }], logicOperator: GridLogicOperator.And } },
  ] : isSupport ? [
    { id: "open-tickets", name: "Open Tickets", filterModel: { items: [{ id: "sup-state-open", field: "state", operator: "equals", value: "Open" }], logicOperator: GridLogicOperator.And } },
    { id: "resolved-tickets", name: "Resolved Tickets", filterModel: { items: [{ id: "sup-state-res", field: "state", operator: "equals", value: "Resolved" }], logicOperator: GridLogicOperator.And } },
    { id: "damaged-delivery", name: "Damaged Delivery", filterModel: { items: [{ id: "sup-title-dam", field: "title", operator: "contains", value: "Damaged" }], logicOperator: GridLogicOperator.And } },
  ] : isProspectFinder ? [
    { id: "contacted", name: "Contacted", filterModel: { items: [{ id: "pros-contacted", field: "contacted", operator: "equals", value: "Yes" }], logicOperator: GridLogicOperator.And } },
    { id: "uncontacted", name: "Not Contacted", filterModel: { items: [{ id: "pros-uncontacted", field: "contacted", operator: "equals", value: "No" }], logicOperator: GridLogicOperator.And } },
    { id: "retail-prospects", name: "Retail Operations", filterModel: { items: [{ id: "pros-desc", field: "description", operator: "contains", value: "Retail" }], logicOperator: GridLogicOperator.And } },
  ] : isUser ? [
    { id: "active-users", name: "Active Users", filterModel: { items: [{ id: "usr-active", field: "accountStatus", operator: "equals", value: "Active" }], logicOperator: GridLogicOperator.And } },
    { id: "admin-users", name: "Administrators", filterModel: { items: [{ id: "usr-admin", field: "role", operator: "equals", value: "Administrator" }], logicOperator: GridLogicOperator.And } },
    { id: "ops-managers", name: "Store Operations", filterModel: { items: [{ id: "usr-ops", field: "role", operator: "contains", value: "Operations" }], logicOperator: GridLogicOperator.And } },
    { id: "inactive-locked", name: "Inactive / Locked", filterModel: { items: [{ id: "usr-inact", field: "accountStatus", operator: "equals", value: "Inactive" }], logicOperator: GridLogicOperator.And } },
  ] : isUserGroup ? [
    { id: "large-teams", name: "Large Teams (> 15)", filterModel: { items: [{ id: "grp-large", field: "members", operator: "greaterThan", value: 15 }], logicOperator: GridLogicOperator.And } },
    { id: "store-ops", name: "Store Operations", filterModel: { items: [{ id: "grp-store", field: "groupDetails", operator: "contains", value: "Store" }], logicOperator: GridLogicOperator.And } },
    { id: "warehouse-teams", name: "Warehouse Teams", filterModel: { items: [{ id: "grp-wh", field: "groupDetails", operator: "contains", value: "Warehouse" }], logicOperator: GridLogicOperator.And } },
  ] : isPermission ? [
    { id: "prod-permissions", name: "Product Catalog", filterModel: { items: [{ id: "perm-prod", field: "category", operator: "contains", value: "PRODUCT" }], logicOperator: GridLogicOperator.And } },
    { id: "user-permissions", name: "User Management", filterModel: { items: [{ id: "perm-usr", field: "category", operator: "contains", value: "USER" }], logicOperator: GridLogicOperator.And } },
    { id: "logistics-permissions", name: "Logistics & Shipping", filterModel: { items: [{ id: "perm-log", field: "category", operator: "contains", value: "LOGISTICS" }], logicOperator: GridLogicOperator.And } },
    { id: "finance-permissions", name: "Finance & Payments", filterModel: { items: [{ id: "perm-fin", field: "category", operator: "contains", value: "PAYMENT" }], logicOperator: GridLogicOperator.And } },
  ] : isUserLog ? [
    { id: "auth-events", name: "Authentication Events", filterModel: { items: [{ id: "log-auth", field: "action", operator: "contains", value: "AUTH" }], logicOperator: GridLogicOperator.And } },
    { id: "security-warn", name: "Security Warnings", filterModel: { items: [{ id: "log-sec", field: "logLevel", operator: "equals", value: "WARN" }], logicOperator: GridLogicOperator.And } },
    { id: "admin-changes", name: "Privileged Updates", filterModel: { items: [{ id: "log-adm", field: "action", operator: "contains", value: "ROLE" }], logicOperator: GridLogicOperator.And } },
  ] : isPromo ? [
    { id: "active-promos", name: "Active Campaigns", filterModel: { items: [{ id: "promo-active", field: "status", operator: "equals", value: "Active" }], logicOperator: GridLogicOperator.And } },
    { id: "percent-discounts", name: "Percentage Offers", filterModel: { items: [{ id: "promo-pct", field: "isPercent", operator: "equals", value: true }], logicOperator: GridLogicOperator.And } },
    { id: "vouchers", name: "Refund Vouchers", filterModel: { items: [{ id: "promo-vouch", field: "refundGeneratedVoucher", operator: "equals", value: true }], logicOperator: GridLogicOperator.And } },
    { id: "scheduled-promos", name: "Scheduled Campaigns", filterModel: { items: [{ id: "promo-sched", field: "status", operator: "equals", value: "Scheduled" }], logicOperator: GridLogicOperator.And } },
  ] : isMessage ? [
    { id: "delivered-msgs", name: "Delivered Messages", filterModel: { items: [{ id: "msg-deliv", field: "status", operator: "equals", value: "Delivered" }], logicOperator: GridLogicOperator.And } },
    { id: "email-channel", name: "Email Notifications", filterModel: { items: [{ id: "msg-email", field: "channel", operator: "contains", value: "Email" }], logicOperator: GridLogicOperator.And } },
    { id: "inapp-alerts", name: "In-App Alerts", filterModel: { items: [{ id: "msg-inapp", field: "channel", operator: "contains", value: "In-App" }], logicOperator: GridLogicOperator.And } },
    { id: "queued-msgs", name: "Queued / Scheduled", filterModel: { items: [{ id: "msg-queue", field: "status", operator: "equals", value: "Queued" }], logicOperator: GridLogicOperator.And } },
  ] : [
    { id: "outerwear", name: "Outerwear", filterModel: { items: [{ id: "outerwear-category", field: "category", operator: "contains", value: "Outerwear" }], logicOperator: GridLogicOperator.And } },
    { id: "standard-tax", name: "Standard tax", filterModel: { items: [{ id: "tax", field: "taxCategory", operator: "equals", value: "Standard" }], logicOperator: GridLogicOperator.And } },
  ]);
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [selectedViewId, setSelectedViewId] = useState<string | null>(null);
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [pageRows, setPageRows] = useState<GridValidRowModel[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (mockService) {
      void mockService.getViews().then((loaded) => {
        if (!cancelled) {
          setViews(loaded);
          logToShowcaseConsole(`[${gridName}Grid] getViews -> loaded ${loaded.length} saved views`);
        }
      });
      return () => { cancelled = true; };
    }
    return undefined;
  }, [mockService, gridName]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    if (mockService) {
      void mockService.fetchData({
        page: page.page,
        pageSize: page.pageSize,
        viewId: selectedViewId,
        filterModel: selectedViewId ? null : filterModel,
        sortModel,
        includeDeleted,
      }).then((res) => {
        if (cancelled) return;
        logToShowcaseConsole(
          `[${gridName}Grid] fetchData -> rows=${res.rows.length}/${res.rowCount} | viewId=${selectedViewId ?? "none"} | SQL WHERE: ${res.translatedQuery.whereClause} | params=${JSON.stringify(res.translatedQuery.params)}`,
        );
        setPageRows([...res.rows]);
        setRowCount(res.rowCount);
        setLoading(false);
      });
      return () => { cancelled = true; };
    }
    const timer = window.setTimeout(() => {
      const available = isCatalog ? workingRows.filter(row => includeDeleted || !row.isDeleted) : sourceRows;
      const filtered = filterGridRows(available, filterModel);
      const sorted = sortGridRows(filtered, sortModel);
      if (page.page > 0 && page.page * page.pageSize >= sorted.length) {
        setPage(current => ({ ...current, page: Math.max(0, Math.ceil(sorted.length / current.pageSize) - 1) }));
        return;
      }
      setRowCount(sorted.length);
      setPageRows(sorted.slice(page.page * page.pageSize, (page.page + 1) * page.pageSize));
      setLoading(false);
    }, responseDelayMs);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [filterModel, page, sortModel, sourceRows, responseDelayMs, workingRows, includeDeleted, isCatalog, mockService, selectedViewId, views, gridName]);

  const entityName = gridName.toLowerCase();
  const actionLabels = {
    entity: gridName,
  };

  const productActionStyle = { color: "#087d70", borderColor: "#087d70", borderRadius: 2, boxShadow: "none", textTransform: "none", "&:hover": { backgroundColor: "#eef8f3", borderColor: "#066a60", boxShadow: "none" } } as const;
  const filledProductActionStyle = { ...productActionStyle, color: "#fff", backgroundColor: "#087d70", "&:hover": { backgroundColor: "#066a60", boxShadow: "none" } } as const;
  const actions = (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {isPickupLocation ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("Add Location from the host application")}>Add Location</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Import Locations from the host application")}>Import Locations</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<MapOutlinedIcon />} onClick={() => toast.info("Map View: Visualizing fulfillment centers and regional coverage")}>Map View</AppButton>
      </> : isPurchaseOrder ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("Add Purchase Order from the host application")}>+ Add Purchase Order</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Import Purchase Orders from the host application")}>Import Orders</AppButton>
      </> : isOrder ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("Create Customer Order from the host application")}>+ Create Order</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Import Customer Orders from the host application")}>Import Orders</AppButton>
      </> : isLead ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("+ Add Lead from the host application")}>+ Add Lead</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Import Leads into pipeline")}>Import Leads</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Leads data")}>Export Leads</AppButton>
      </> : isSupport ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("+ Create Support Ticket from host application")}>+ New Ticket</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Support Tickets")}>Export Tickets</AppButton>
      </> : isProspectFinder ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("Discover new B2B prospects")}>+ Find Prospects</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Prospects list")}>Export Prospects</AppButton>
      </> : isUser ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("+ Add User from host application")}>+ Add User</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Import Users into directory")}>Import Users</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Users roster")}>Export Users</AppButton>
      </> : isUserGroup ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("+ Create User Group from host application")}>+ Add Group</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export User Groups")}>Export Groups</AppButton>
      </> : isPermission ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("+ Define New Permission from host application")}>+ Add Permission</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Permissions matrix")}>Export Permissions</AppButton>
      </> : isUserLog ? <>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Tamper-evident Audit Logs")}>Export Audit Logs</AppButton>
      </> : isPromo ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("+ Add Promotion from host application")}>+ Add Promotion</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Import Promos from CSV")}>Import Promos</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Promotions data")}>Export Promos</AppButton>
      </> : isMessage ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info("+ New Message from host application")}>+ New Message</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Import Messages from CSV")}>Import Messages</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info("Export Messages archive")}>Export Messages</AppButton>
      </> : (productVariantDetails || isPackage) ? <>
        <AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => { logToShowcaseConsole(`[${gridName}Grid] headerAddClick`); toast.info(interpolate(copy.addToastTemplate, actionLabels)); }}>{interpolate(copy.addActionTemplate, actionLabels)}</AppButton>
        <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => { logToShowcaseConsole(`[${gridName}Grid] headerImportClick`); toast.info(interpolate(copy.importToastTemplate, actionLabels)); }}>{isPackage ? copy.importPackagesAction : copy.importProductsAction}</AppButton>
      </> : <>
        <GridActionButton appearance="primary" size="small" onClick={() => { logToShowcaseConsole(`[${gridName}Grid] headerAddClick`); toast.info(interpolate(copy.addToastTemplate, actionLabels)); }}>{interpolate(copy.addActionTemplate, actionLabels)}</GridActionButton>
        <GridActionButton appearance="secondary" size="small" onClick={() => { logToShowcaseConsole(`[${gridName}Grid] headerImportClick`); toast.info(interpolate(copy.importToastTemplate, actionLabels)); }}>{copy.importAction}</GridActionButton>
      </>}
    </div>
  );

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <PreviewGrid
        {...(isPayment ? { onView: (paymentId: string | number) => {
          logToShowcaseConsole(`[${gridName}Grid] onView: ${JSON.stringify({ paymentId })}`);
          const payment = workingRows.find((row) => (row.paymentId ?? row.id) === paymentId);
          if (payment) setViewPayment(payment as ViewPaymentData);
        } } : {})}
        {...(gridName === "Package" ? { getRowHeight: () => "auto" as const, getEstimatedRowHeight: () => 140, height: 800 } : {})}
        {...(productVariantDetails ? {
          variantDetails: {
            ...productVariantDetails,
            onQuantityChange: (productId, variantId, quantity) => {
              logToShowcaseConsole(`[ProductGrid] variantQuantityChange: ${JSON.stringify({ productId, variantId, quantity })}`);
              productVariantDetails.onQuantityChange?.(productId, variantId, quantity);
            },
          },
          onExpandedProductIdsChange: (ids: readonly (string | number)[]) => {
            logToShowcaseConsole(`[ProductGrid] expandedProductIdsChange: ${JSON.stringify({ ids })}`);
          },
        } : {})}
        {...((isPurchaseOrder || isOrder) ? {
          resourceDialog,
          onResourceClick: (row: GridValidRowModel, tab: string) => {
            logToShowcaseConsole(`[${gridName}Grid] resourceClick: ${JSON.stringify({ rowId: row.id ?? row.purchaseOrderId, tab })}`);
          },
        } : {})}
        {...(isPurchaseOrder ? {
          expressCheckout: qaExpressCheckout,
          onExpressPayment: async (provider, payment) => {
            try {
              toast.success(await runGatewayQaCheck(provider, payment.configuration, payment.amount));
            } catch (error) {
              toast.error(error instanceof Error ? error.message : "The gateway QA check failed.");
            }
          },
        } : {})}
        {...(isPurchaseOrder ? {
          onApprovePurchaseOrder: (data: unknown) => {
            const approveData = data as { purchaseOrderId?: number; amount?: number; remainingAmount?: number };
            const purchaseOrderId = approveData?.purchaseOrderId;
            if (!purchaseOrderId) return;
            setWorkingRows((current) =>
              current.map((row) => {
                if (row.id === purchaseOrderId || row.purchaseOrderId === purchaseOrderId) {
                  const details =
                    typeof row.purchaseOrderDetails === "object" && row.purchaseOrderDetails !== null
                      ? { ...(row.purchaseOrderDetails as Record<string, unknown>), purchaseOrderStatus: "APPROVED" }
                      : { purchaseOrderStatus: "APPROVED" };
                  return {
                    ...row,
                    purchaseOrderStatus: "APPROVED",
                    purchaseOrderDetails: details,
                    approvedByUser: {
                      firstName: "Admin",
                      lastName: "User",
                      email: "admin@simplishelf.com",
                    },
                    approvedDate: new Date().toISOString(),
                  };
                }
                return row;
              }),
            );
          },
          onRejectPurchaseOrder: (purchaseOrderId: number) => {
            setWorkingRows((current) =>
              current.map((row) => {
                if (row.id === purchaseOrderId || row.purchaseOrderId === purchaseOrderId) {
                  const details =
                    typeof row.purchaseOrderDetails === "object" && row.purchaseOrderDetails !== null
                      ? { ...(row.purchaseOrderDetails as Record<string, unknown>), purchaseOrderStatus: "REJECTED" }
                      : { purchaseOrderStatus: "REJECTED" };
                  return {
                    ...row,
                    purchaseOrderStatus: "REJECTED",
                    purchaseOrderDetails: details,
                    rejectedByUser: {
                      firstName: "Admin",
                      lastName: "User",
                      email: "admin@simplishelf.com",
                    },
                    rejectedDate: new Date().toISOString(),
                  };
                }
                return row;
              }),
            );
          },
        } : {})}
        {...(gridName === "Package" ? { columnOptions: { packageDetails: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" }, dimensionUnit: "cm" } }, packageMetrics: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit", capacity: "Total units", capacityUnit: "units" } } }, pickupLocations: { packageLocations: { labels: sampleProductStockLocationLabels, maxHeight: 176, chipColor: "#7c3aed" } }, createdByUserInfo: { audit: { showAvatar: true } } } } : {})}
        {...(isPickupLocation ? {
          locationDetailsLabels: sampleFulfillmentCenterDetailsCardLabels,
          externalIdentifierOptions: pickupLocationExternalIdentifierOptions,
          inventoryDialog,
          columnOptions: {
            inventory: {
              valueGetter: (_value, row) => ({
                products: Number((row as Record<string, unknown>).productCount ?? ((row as Record<string, unknown>).inventory as Record<string, unknown>)?.products ?? 0),
                packages: Number((row as Record<string, unknown>).packageCount ?? ((row as Record<string, unknown>).inventory as Record<string, unknown>)?.packages ?? 0),
              }),
              inventoryCounts: {
                ariaLabel: "View products and packages at this location",
              },
            },
            createdAt: {
              audit: {
                showAvatar: true,
              },
            },
          },
          getRowHeight: () => "auto" as const,
          getEstimatedRowHeight: () => 100,
          height: 800,
        } : (isPurchaseOrder || isOrder || isPayment || isLead || isSupport || isProspectFinder || isIdentityGrid || isPromo || isMessage) ? {
          getRowHeight: () => "auto" as const,
          getEstimatedRowHeight: () => 110,
          height: 800,
        } : {})}
        {...(isCatalog ? {
          onBulkDelete: ({ rowSelectionModel, filterModel: selectedFilter, includeDeleted: include }: SuperDataGridBulkDeleteRequest<GridValidRowModel>) => {
            logToShowcaseConsole(`[${gridName}Grid] bulkDelete: ${JSON.stringify({ type: rowSelectionModel.type, includeDeleted: include })}`);
            setWorkingRows(current => {
              const matchingIds = new Set(filterGridRows(current.filter(row => include || !row.isDeleted), selectedFilter).map(row => row.id));
              return current.map(item => matchingIds.has(item.id) && (rowSelectionModel.type === "include" ? rowSelectionModel.ids.has(item.id) : !rowSelectionModel.ids.has(item.id)) && !item.isDeleted
                ? { ...item, isDeleted: true, tags: [...(Array.isArray(item.tags) ? item.tags : []), { label: copy.deletedTag, color: "#be123c" }], actions: (Array.isArray(item.actions) ? item.actions : []).filter((value: string) => value !== "delete") } : item);
            });
          },
          views,
          selectedViewId,
          onSelectedViewChange: (nextViewId: string | null) => {
            logToShowcaseConsole(`[${gridName}Grid] selectedViewChange: ${JSON.stringify({ viewId: nextViewId })}`);
            setSelectedViewId(nextViewId);
            setPage((current) => ({ ...current, page: 0 }));
          },
          addEditView: mockService
            ? async (payload) => {
                const saved = await mockService.addEditView(payload);
                logToShowcaseConsole(`[${gridName}Grid] addEditView (${payload.viewId ? "edit" : "add"}): ${JSON.stringify(saved)}`);
                return saved;
              }
            : undefined,
          deleteView: mockService
            ? async (viewId) => {
                await mockService.deleteView(viewId);
                logToShowcaseConsole(`[${gridName}Grid] deleteView: ${JSON.stringify({ viewId })}`);
              }
            : undefined,
          onViewsChange: (nextViews: SuperDataGridView[]) => {
            logToShowcaseConsole(`[${gridName}Grid] viewsChange: ${JSON.stringify({ count: nextViews.length })}`);
            setViews(nextViews);
          },
          showAllView: true, defaultViewsOpen: true,
          filterFields: isPackage
            ? [{ field: "packageType", headerName: "Package type", type: "string" as const }]
            : isPickupLocation
              ? [
                  { field: "locationName", headerName: "Location name", type: "string" as const },
                  { field: "country", headerName: "Country", type: "string" as const },
                  { field: "status", headerName: "Status", type: "string" as const },
                ]
              : isPurchaseOrder
                ? [
                    { field: "purchaseOrderStatus", headerName: "Status", type: "string" as const },
                    { field: "vendorNumber", headerName: "Vendor", type: "string" as const },
                    { field: "priority", headerName: "Priority", type: "string" as const },
                  ]
                : isOrder
                  ? [
                      { field: "orderStatus", headerName: "Status", type: "string" as const },
                      { field: "customerName", headerName: "Customer", type: "string" as const },
                      { field: "currency", headerName: "Currency", type: "string" as const },
                    ]
                  : isPayment
                    ? [
                        { field: "paymentId", headerName: "Payment ID", type: "number" as const },
                        { field: "customerEmail", headerName: "Customer Email", type: "string" as const },
                        { field: "paymentStatus", headerName: "Status", type: "string" as const },
                        { field: "paymentGateway", headerName: "Gateway", type: "string" as const },
                        { field: "refundStatus", headerName: "Refund status", type: "string" as const },
                        { field: "refundCount", headerName: "Refund count", type: "number" as const },
                      ]
                    : isLead
                      ? [
                          { field: "stage", headerName: "Stage", type: "string" as const },
                          { field: "source", headerName: "Source", type: "string" as const },
                          { field: "company", headerName: "Company", type: "string" as const },
                        ]
                    : isSupport
                      ? [
                          { field: "state", headerName: "Status", type: "string" as const },
                          { field: "title", headerName: "Issue Title", type: "string" as const },
                          { field: "number", headerName: "Ticket #", type: "string" as const },
                        ]
                    : isProspectFinder
                      ? [
                          { field: "contacted", headerName: "Contacted", type: "string" as const },
                          { field: "title", headerName: "Company", type: "string" as const },
                          { field: "description", headerName: "Category", type: "string" as const },
                        ]
                    : isUser
                      ? [
                          { field: "role", headerName: "Role", type: "string" as const },
                          { field: "accountStatus", headerName: "Status", type: "string" as const },
                          { field: "email", headerName: "Email", type: "string" as const },
                        ]
                      : isUserGroup
                        ? [
                            { field: "groupDetails", headerName: "Group Name", type: "string" as const },
                            { field: "members", headerName: "Member Count", type: "number" as const },
                          ]
                        : isPermission
                          ? [
                              { field: "permissionName", headerName: "Permission Name", type: "string" as const },
                              { field: "category", headerName: "Category", type: "string" as const },
                              { field: "permissionCode", headerName: "Code", type: "string" as const },
                            ]
                          : isUserLog
                            ? [
                                { field: "action", headerName: "Action", type: "string" as const },
                                { field: "logLevel", headerName: "Level", type: "string" as const },
                                { field: "ipAddress", headerName: "IP Address", type: "string" as const },
                              ]
                            : isPromo
                              ? [
                                  { field: "promoCode", headerName: "Promo Code", type: "string" as const },
                                  { field: "status", headerName: "Status", type: "string" as const },
                                  { field: "currency", headerName: "Currency", type: "string" as const },
                                ]
                              : isMessage
                                ? [
                                    { field: "subject", headerName: "Subject", type: "string" as const },
                                    { field: "channel", headerName: "Channel", type: "string" as const },
                                    { field: "status", headerName: "Status", type: "string" as const },
                                    { field: "recipient", headerName: "Recipient", type: "string" as const },
                                  ]
                  : [{ field: "category", headerName: "Category", type: "string" as const }],
          includeDeleted,
          onIncludeDeletedChange: (checked: boolean) => {
            logToShowcaseConsole(`[${gridName}Grid] includeDeletedChange: ${JSON.stringify({ includeDeleted: checked })}`);
            setIncludeDeleted(checked);
            setPage(current => ({ ...current, page: 0 }));
          },
          getAllData: async ({ filterModel: requested, includeDeleted: include }: { filterModel: SuperDataGridFilterModel; includeDeleted: boolean }) => filterGridRows(workingRows.filter(row => include || !row.isDeleted), requested),
          getAllRows: async ({ filterModel: requested, includeDeleted: include }: { filterModel: SuperDataGridFilterModel; includeDeleted: boolean }) => filterGridRows(workingRows.filter(row => include || !row.isDeleted), requested),
        } : {})}
        rows={pageRows}
        labels={labels}
        imageGalleryLabels={imageGalleryLabels}
        totalCount={rowCount}
        loading={loading}
        filterMode="server"
        paginationMode="server"
        sortingMode="server"
        filterModel={filterModel}
        onFilterModelChange={(nextModel) => {
          logToShowcaseConsole(`[${gridName}Grid] filterModelChange: ${JSON.stringify(nextModel)}`);
          setFilterModel(nextModel);
          setPage((current) => ({ ...current, page: 0 }));
        }}
        paginationModel={page}
        onPaginationModelChange={(nextPage) => {
          logToShowcaseConsole(`[${gridName}Grid] paginationModelChange: ${JSON.stringify(nextPage)}`);
          setPage(nextPage);
        }}
        sortModel={sortModel}
        onSortModelChange={(nextModel) => {
          logToShowcaseConsole(`[${gridName}Grid] sortModelChange: ${JSON.stringify(nextModel)}`);
          setSortModel(nextModel);
          setPage((current) => ({ ...current, page: 0 }));
        }}
        pageSizeOptions={[5, 10, 20]}
        checkboxSelection={selectors}
        gridKey={`tables-showcase-${entityName.replace(/\s+/g, "-")}`}
        gridPreferenceDefaultPageSize={5}
        cardHeaderActions={isPayment ? undefined : actions}
        minHeight={440}
        height={productVariantDetails ? 900 : (isPurchaseOrder || isOrder) ? 1000 : (isPackage || isPickupLocation || isPayment || isLead || isSupport || isProspectFinder || isIdentityGrid || isPromo || isMessage) ? 800 : 500}
        onAction={({ action, row }) => {
          logToShowcaseConsole(`[${gridName}Grid] onAction: ${JSON.stringify({ action, rowId: row.id ?? row.productId ?? row.packageId ?? row.paymentId })}`);
          if (isPayment && action === "view") {
            setViewPayment(row as ViewPaymentData);
            return;
          }
          if (isCatalog && action === "delete") {
            setWorkingRows(current => current.map(item => item.id === row.id ? { ...item, isDeleted: true, tags: [...(Array.isArray(item.tags) ? item.tags : []), { label: copy.deletedTag, color: "#be123c" }], actions: (Array.isArray(item.actions) ? item.actions : []).filter((value: string) => value !== "delete") } : item));
            return;
          }
          toast.info(interpolate(copy.rowActionToastTemplate, actionLabels));
        }}
      />
      <Dialog open={viewPayment !== null} onClose={() => setViewPayment(null)} fullWidth maxWidth="lg" aria-labelledby="payment-details-title">
        <DialogTitle id="payment-details-title" sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          Payment details
          <IconButton aria-label="Close payment details" onClick={() => setViewPayment(null)}><CloseIcon /></IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ backgroundColor: "#f7faf8" }}>
          {viewPayment && <ViewPaymentDetails data={viewPayment} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
