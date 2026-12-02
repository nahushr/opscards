import type { ComponentDoc, FeatureGroup } from "../../types";
import type { ComponentType } from "react";
import type { GridValidRowModel } from "@mui/x-data-grid";
import {
  LeadsGrid,
  MessagesGrid,
  PickupLocationGrid,
  ProductGrid,
  ProspectFinderGrid,
  PromoGrid,
  UserGroupGrid,
  UsersGrid,
  PackageGrid, SupportGrid, PermissionsGrid, UserLogsGrid,
  PurchaseOrderGrid, OrderGrid,
  PaymentsGrid,
  type EntityGridProps,
  type PickupLocationInventoryDialogOptions,
  type PurchaseOrderResourcesDialogOptions,
} from "@simplishelf/opscards";
import { ServerGridPreview } from "./ServerGridPreview";
import { mockProductService } from "../../services";
import { pickupLocationExternalIdentifierOptions, productGridLabels, tableGridLabels, tableGridPreviewLabels, tableSamples } from "./entityGridData";
import { sampleProductImageGalleryLabels } from "../Products/data";
import { sampleFulfillmentCenterDetailsCardLabels, sampleProductStockLocationLabels } from "../FulfillmentCenters/data";
import { sampleOrderSummaryLabels } from "../OrderAndShipments/data";
import { sampleFulfillmentShipmentLabels } from "../OrderAndShipments/shipmentLabels";
import {
  pickupLocationInventoryPackageRows,
  pickupLocationInventoryPackageGridOptions,
  pickupLocationInventoryProductRows,
  pickupLocationInventoryProductGridOptions,
  pickupLocationInventoryProductVariantDetails,
} from "./pickupLocationInventoryGridOptions";

const productVariantDetails = pickupLocationInventoryProductVariantDetails;

const purchaseOrderResourceDialog: PurchaseOrderResourcesDialogOptions = {
  labels: {
    titleTemplate: "Purchase order · {purchaseOrderNumber}",
    tabsAriaLabel: "Purchase order resources",
    productsTab: "Products",
    shipmentsTab: "Shipments",
    financialsTab: "Financials",
    paymentsTab: "Payments",
    attachmentsTab: "Attachments",
    closeButtonLabel: "Close purchase order resources",
    noProducts: "No products are attached to this purchase order.",
    noShipments: "No shipment plans are available for this purchase order.",
    noFinancials: "Financial details are unavailable.",
    noPayments: "No payments are recorded for this purchase order.",
    noAttachments: "No attachments are available for this purchase order.",
    attachmentFallbackName: "Purchase order attachment",
    downloadAttachment: "Download",
    paymentReference: "Reference",
    paymentMethod: "Payment method",
    paymentDate: "Payment date",
    financials: sampleOrderSummaryLabels,
  },
  shipmentLabels: sampleFulfillmentShipmentLabels,
  productGrid: {
    rows: pickupLocationInventoryProductRows,
    ...pickupLocationInventoryProductGridOptions,
  },
  paymentGrid: {
    rows: tableSamples.payments,
  },
  maxWidth: "xl",
};

const commonProps = [
  { name: "rows", type: "GridValidRowModel[]", required: true, description: "The visible records supplied by the host or current server response." },
  { name: "labels", type: "SuperDataGridLabels", required: true, description: "Complete JSON-compatible copy configuration for toolbar, pagination, saved views, dialogs, filter builder, empty states, and operational errors. Templates support the named tokens documented by each field." },
  { name: "columns", type: "GridColDef[]", required: false, description: "Override the domain columns while keeping the shared grid, toolbar, filters, and pagination." },
  { name: "checkboxSelection", type: "boolean", required: false, default: "false", description: "Show or hide the row selector column for this grid instance." },
  { name: "filterModel / onFilterModelChange", type: "SuperDataGridFilterModel", required: false, description: "Control nested AND/OR filters and forward each filter request to the server." },
  { name: "paginationMode / paginationModel / onPaginationModelChange / totalCount", type: "server | client; GridPaginationModel; callback; number", required: false, description: "Use controlled server pagination and report the total number of matching rows." },
  { name: "cardHeaderActions", type: "ReactNode", required: false, description: "Supply host-owned Add, Import, or other actions in the same toolbar row as Views, Filter, Columns, Density, and Export." },
];

function gridDoc(
  id: string,
  name: string,
  description: string,
  Grid: ComponentType<EntityGridProps>,
  rows: GridValidRowModel[],
  selectors: boolean,
  tags: string[],
): ComponentDoc {
  const isProductGrid = id === "product-grid";
  const isPackageGrid = id === "package-grid";
  const isPickupLocationGrid = id === "pickup-location-grid";
  const isPurchaseOrderGrid = id === "purchase-order-grid";
  const isOrderGrid = id === "order-grid";
  const isPaymentGrid = id === "payments-grid";
  const isLeadGrid = id === "leads-grid" || id === "customer-leads-grid";
  const isSupportGrid = id === "support-grid";
  const isProspectGrid = id === "customer-prospect-grid" || id === "prospect-finder-grid";
  const isCustomerDocGrid = isLeadGrid || isSupportGrid || isProspectGrid;
  const isCatalogGrid = isProductGrid || isPackageGrid || isPickupLocationGrid || isPurchaseOrderGrid || isOrderGrid || isPaymentGrid || isCustomerDocGrid;
  const gridLabels = isProductGrid ? productGridLabels : tableGridLabels;
  return {
    id,
    name,
    category: "Tables",
    description,
    tags,
    props: isProductGrid ? [
      ...commonProps,
      { name: "variantDetails", type: "ProductGridVariantOptions", required: false, description: "Enables expandable variant rows and supplies variant, inventory, and accessible expand/collapse labels." },
      { name: "expandedProductIds / onExpandedProductIdsChange", type: "readonly GridRowId[] / callback", required: false, description: "Optionally control which product variant rows are expanded." },
      { name: "views / onViewsChange", type: "SuperDataGridView[] / callback", required: false, description: "Caller-owned saved views and changes. Omit views or set hideViews to hide the panel." },
      { name: "showAllView / defaultViewsOpen", type: "boolean", required: false, description: "Control whether the all-rows view is offered and whether the views panel starts open." },
      { name: "includeDeleted / onIncludeDeletedChange", type: "boolean / callback", required: false, description: "Control the Include deleted checkbox and send its value with server requests." },
      { name: "onServerRequest", type: "(request: ProductGridServerRequest) => void", required: false, description: "Receives serializable viewId, filterModel (including nested filterQuery), paginationModel, sortModel, and includeDeleted whenever controlled query state changes. Send this object to your API." },
      { name: "onBulkDelete / bulkDeleteLabel / hideBulkDelete", type: "(request: SuperDataGridBulkDeleteRequest) => void | Promise<void> / string / boolean", required: false, description: "Enable a bulk delete action while rows are selected. The callback receives the selection model, active filters, pagination, Include deleted state, selected count, and currently loaded selected rows; handle exclude selections on the server." },
      { name: "toolbarFeatures / onDensityChange / onColumnVisibilityModelChange / onFilterPanelOpenChange / onExport", type: "toolbar feature list / callbacks", required: false, description: "Choose visible controls and observe density, columns, filter dialog, and export changes. Supply cardHeaderActions for custom Add and Import buttons in the same toolbar row." },
    ] : isPackageGrid ? [
      ...commonProps,
      { name: "columnOptions.packageMetrics.packageDetails.labels", type: "GridPackageDetailsCellLabels", required: true, description: "Supplies the package weight, unit price, and capacity captions and the package capacity unit. Pass metric data through maxWeight, weightUnit, pricePerUnit, capacity, and capacityUnit row properties." },
      { name: "columnOptions.pickupLocations.packageLocations", type: "SuperDataGridPackageLocationsOptions", required: true, description: "Passes the reusable ProductStockLocationList labels plus an optional maxHeight and chipColor. Each pickupLocations entry supplies a name and packageQuantity; the list scrolls within the grid row." },
      { name: "columnOptions.createdByUserInfo.audit.showAvatar", type: "boolean", required: false, default: "true in this example", description: "Uses the shared audit cell to display the creator avatar, name, email, and created timestamp." },
    ] : isPickupLocationGrid ? [
      ...commonProps,
      { name: "locationDetailsLabels", type: "FulfillmentCenterDetailsCardLabels", required: false, description: "Supplies every visible label and accessibility template used by the reusable FulfillmentCenterDetailsCard in each location row." },
      { name: "externalIdentifierOptions", type: "GridExternalIdentifiersCellOptions", required: false, description: "Configures the reusable GridExternalIdentifiersCell trigger, popup copy, identifier field, and provider fallback fields. Long values wrap inside its scrollable popover." },
      { name: "inventoryDialog", type: "PickupLocationInventoryDialogOptions", required: false, description: "Opens a tabbed OpsModal from the inventory count chip. Each tab renders the shared ProductGrid or PackageGrid with caller-supplied rows and labels; the embedded grids hide Views, Add/Import actions, and row selectors." },
      { name: "columnOptions.inventory.inventoryCounts", type: "SuperDataGridInventoryCountsOptions", required: false, description: "Displays the products/packages count chip. Its onClick callback receives the counts and clicked location row; supply inventoryDialog to show the built-in tabbed grid modal." },
      { name: "columnOptions.createdAt.audit.showAvatar", type: "boolean", required: false, default: "true", description: "Uses the shared audit cell to display the creator avatar, name, email, and timestamp. The default Created column has a wider minimum width." },
    ] : (isPurchaseOrderGrid || isOrderGrid) ? [
      ...commonProps,
      { name: "resourceDialog", type: "PurchaseOrderResourcesDialogOptions", required: false, description: "Opens the reusable five-tab modal for products, shipments, financials, payments, and downloadable attachments. The Products tab uses the same ProductGrid configuration as pickup-location inventory." },
    ] : isPaymentGrid ? [
      ...commonProps,
      { name: "Payment rows", type: "PaymentResponseModel[]", required: true, description: "Supply the UltimateCompany Payment response fields: entity type/id; Stripe, PayPal, and Razorpay references; customer; gateway and instrument; amount and fee values; refund and settlement state; payment dates; errors; notes; creator/modifier; and paymentMetadata." },
      { name: "Payment data cells", type: "OpsCards predefined cells", required: false, description: "The grid composes the shared title/description, avatar contact, colored badge list, metric list, audit, activity, long-text, and JSON preview cells. Amounts accept major-unit fields or the corresponding paise fields." },
    ] : commonProps,
    dataPreview: {
      endpoint: `/api/v1/${id.replace(/-grid$/, "")}`,
      filterMode: "server",
      paginationMode: "server",
      sortingMode: "server",
      pageSizeOptions: [5, 10, 20],
      sampleRows: rows.slice(0, 3),
    },
    code: `import React, { useState } from "react";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
${isCatalogGrid ? `import AddIcon from "@mui/icons-material/Add";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";${isPickupLocationGrid ? '\nimport MapOutlinedIcon from "@mui/icons-material/MapOutlined";' : ""}` : ""}
import { ${name}, ${isCatalogGrid ? "AppButton, filterGridRows, sortGridRows" : "GridActionButton, filterGridRows, sortGridRows"}, toast, type SuperDataGridFilterModel, type SuperDataGridLabels${isCatalogGrid ? ", type SuperDataGridView" : ""}${isPickupLocationGrid ? ", type GridExternalIdentifiersCellOptions, type PickupLocationInventoryDialogOptions" : ""}${(isPurchaseOrderGrid || isOrderGrid) ? ", type PurchaseOrderResourcesDialogOptions" : ""} } from "@simplishelf/opscards";

const sourceRows: GridValidRowModel[] = ${JSON.stringify(rows, null, 2)};
const labels: SuperDataGridLabels = ${JSON.stringify(gridLabels, null, 2)};
const imageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};
${isPackageGrid ? `const pickupLocationLabels = ${JSON.stringify(sampleProductStockLocationLabels, null, 2)};` : ""}
${isPickupLocationGrid ? `const locationDetailsLabels = ${JSON.stringify(sampleFulfillmentCenterDetailsCardLabels, null, 2)};
const externalIdentifierOptions: GridExternalIdentifiersCellOptions = ${JSON.stringify(pickupLocationExternalIdentifierOptions, null, 2)};
const productRows: GridValidRowModel[] = ${JSON.stringify(pickupLocationInventoryProductRows, null, 2)};
const packageRows: GridValidRowModel[] = ${JSON.stringify(pickupLocationInventoryPackageRows, null, 2)};
const inventoryDialog: PickupLocationInventoryDialogOptions = {
  labels: { titleTemplate: "Inventory · {location}", tabsAriaLabel: "Location inventory", productsTab: "Products", packagesTab: "Packages", closeButtonLabel: "Close location inventory" },
  productGrid: { rows: productRows, ...${JSON.stringify(pickupLocationInventoryProductGridOptions, null, 2)} },
  packageGrid: { rows: packageRows, ...${JSON.stringify(pickupLocationInventoryPackageGridOptions, null, 2)} },
};` : ""}
${(isPurchaseOrderGrid || isOrderGrid) ? `const resourceDialog: PurchaseOrderResourcesDialogOptions = ${JSON.stringify(purchaseOrderResourceDialog, null, 2)};` : ""}
const previewCopy = ${JSON.stringify(tableGridPreviewLabels, null, 2)};
${isProductGrid ? `const variantDetails = ${JSON.stringify(productVariantDetails, null, 2)};` : ""}
const entity = ${JSON.stringify(name.replace("Grid", ""))};
const responseDelayMs = 160;

export function ${name}Example() {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  ${isCatalogGrid ? `const [workingRows, setWorkingRows] = useState(sourceRows);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [views, setViews] = useState<SuperDataGridView[]>(${isPackageGrid ? `[{ id: "fragile", name: "Fragile", filterModel: { items: [{ id: "fragile-type", field: "packageType", operator: "equals", value: "FRAGILE" }], logicOperator: GridLogicOperator.And } }]` : isPickupLocationGrid ? `[
    { id: "active-hubs", name: "Active Hubs", filterModel: { items: [{ id: "active-status", field: "status", operator: "equals", value: "Open" }], logicOperator: GridLogicOperator.And } },
    { id: "us-fulfillment", name: "US Fulfillment", filterModel: { items: [{ id: "us-country", field: "country", operator: "contains", value: "United States" }], logicOperator: GridLogicOperator.And } },
    { id: "high-inventory", name: "High Inventory", filterModel: { items: [{ id: "high-inv", field: "productCount", operator: "greaterThan", value: 300 }], logicOperator: GridLogicOperator.And } },
  ]` : `[
    { id: "outerwear", name: "Outerwear", filterModel: { items: [{ id: "outerwear-category", field: "category", operator: "contains", value: "Outerwear" }], logicOperator: GridLogicOperator.And } },
    { id: "standard-tax", name: "Standard tax", filterModel: { items: [{ id: "tax", field: "taxCategory", operator: "equals", value: "Standard" }], logicOperator: GridLogicOperator.And } },
  ]`});` : ""}
  const [serverPage, setServerPage] = useState({ rows: ${isCatalogGrid ? "sourceRows.filter(row => !row.isDeleted).slice(0, 5)" : "sourceRows.slice(0, 5)"}, totalCount: ${isCatalogGrid ? "sourceRows.filter(row => !row.isDeleted).length" : "sourceRows.length"}, loading: false });

  async function requestServerPage(next: { filterModel: SuperDataGridFilterModel; paginationModel: GridPaginationModel; sortModel: GridSortModel${isCatalogGrid ? "; includeDeleted?: boolean; rows?: GridValidRowModel[]; all?: boolean" : ""} }) {
    ${isCatalogGrid ? "if (!next.all) " : ""}setServerPage((current) => ({ ...current, loading: true }));
    ${isCatalogGrid ? `const available = (next.rows ?? workingRows).filter(row => (next.includeDeleted ?? includeDeleted) || !row.isDeleted);
    const sorted = sortGridRows(filterGridRows(available, next.filterModel), next.sortModel);
    await new Promise(resolve => window.setTimeout(resolve, responseDelayMs));
    if (next.all) return sorted;
    const page = Math.min(next.paginationModel.page, Math.max(0, Math.ceil(sorted.length / next.paginationModel.pageSize) - 1));
    if (page !== next.paginationModel.page) setPaginationModel({ ...next.paginationModel, page });
    setServerPage({ rows: sorted.slice(page * next.paginationModel.pageSize, (page + 1) * next.paginationModel.pageSize), totalCount: sorted.length, loading: false });
    return sorted;` : `
    const sorted = sortGridRows(filterGridRows(sourceRows, next.filterModel), next.sortModel);
    await new Promise(resolve => window.setTimeout(resolve, responseDelayMs));
    setServerPage({ rows: sorted.slice(next.paginationModel.page * next.paginationModel.pageSize, (next.paginationModel.page + 1) * next.paginationModel.pageSize), totalCount: sorted.length, loading: false });`}
  }

  ${isCatalogGrid ? 'const productActionStyle = { color: "#087d70", borderColor: "#087d70", borderRadius: 2, boxShadow: "none", textTransform: "none", "&:hover": { backgroundColor: "#eef8f3", borderColor: "#066a60", boxShadow: "none" } } as const;' : ""}
  ${isCatalogGrid ? 'const filledProductActionStyle = { ...productActionStyle, color: "#fff", backgroundColor: "#087d70", "&:hover": { backgroundColor: "#066a60", boxShadow: "none" } } as const;' : ""}
  const actions = <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    ${isPickupLocationGrid ? `<AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info(previewCopy.addToastTemplate.replace("{entity}", "Location"))}>Add Location</AppButton>
    <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info(previewCopy.importToastTemplate.replace("{entity}", "Locations"))}>Import Locations</AppButton>
    <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<MapOutlinedIcon />} onClick={() => toast.info("Map View")}>Map View</AppButton>` : isCatalogGrid ? `<AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info(previewCopy.addToastTemplate.replace("{entity}", entity))}>{previewCopy.addActionTemplate.replace("{entity}", entity)}</AppButton>
    <AppButton variant="outlined" size="small" sx={productActionStyle} startIcon={<FileUploadOutlinedIcon />} onClick={() => toast.info(previewCopy.importToastTemplate.replace("{entity}", entity))}>{previewCopy.${isPackageGrid ? "importPackagesAction" : "importProductsAction"}}</AppButton>` : `<GridActionButton appearance="primary" size="small" onClick={() => toast.info(previewCopy.addToastTemplate.replace("{entity}", entity))}>{previewCopy.addActionTemplate.replace("{entity}", entity)}</GridActionButton>
    <GridActionButton appearance="secondary" size="small" onClick={() => toast.info(previewCopy.importToastTemplate.replace("{entity}", entity))}>{previewCopy.importAction}</GridActionButton>`}
  </div>;

  const applyFilter = (nextFilter: SuperDataGridFilterModel) => {
    const nextPage = { ...paginationModel, page: 0 };
    setFilterModel(nextFilter);
    setPaginationModel(nextPage);
    void requestServerPage({ filterModel: nextFilter, paginationModel: nextPage, sortModel });
  };

  const applySort = (nextSort: GridSortModel) => {
    const nextPage = { ...paginationModel, page: 0 };
    setSortModel(nextSort);
    setPaginationModel(nextPage);
    void requestServerPage({ filterModel, paginationModel: nextPage, sortModel: nextSort });
  };

  return <div style={{ width: "100%", minWidth: 0 }}>
    <${name}
      ${isProductGrid ? "variantDetails={variantDetails}" : ""}
      ${(isPurchaseOrderGrid || isOrderGrid) ? "resourceDialog={resourceDialog}" : ""}
      ${id === "package-grid" ? `columnOptions={{ packageDetails: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" }, dimensionUnit: "cm" } }, packageMetrics: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit", capacity: "Total units", capacityUnit: "units" } } }, pickupLocations: { packageLocations: { labels: pickupLocationLabels, maxHeight: 176, chipColor: "#7c3aed" } }, createdByUserInfo: { audit: { showAvatar: true } } }}
      getRowHeight={() => "auto"}
      getEstimatedRowHeight={() => 140}` : id === "pickup-location-grid" ? `locationDetailsLabels={locationDetailsLabels}
      externalIdentifierOptions={externalIdentifierOptions}
      inventoryDialog={inventoryDialog}
      columnOptions={{ inventory: { inventoryCounts: { ariaLabel: "View products and packages at this location" } }, createdAt: { audit: { showAvatar: true } } }}
      getRowHeight={() => "auto"}
      getEstimatedRowHeight={() => 100}` : ""}
      ${isCatalogGrid ? `filterFields={${isPackageGrid ? `[{ field: "packageType", headerName: "Package type", type: "string" }]` : isPickupLocationGrid ? `[{ field: "locationName", headerName: "Location name", type: "string" }, { field: "country", headerName: "Country", type: "string" }, { field: "status", headerName: "Status", type: "string" }]` : `[{ field: "category", headerName: "Category", type: "string" }]`}}
      views={views}
      onViewsChange={setViews}
      showAllView
      defaultViewsOpen={true}
      onBulkDelete={({ rowSelectionModel, filterModel: selectedFilter, includeDeleted: include }) => {
        const matchingIds = new Set(filterGridRows(workingRows.filter(row => include || !row.isDeleted), selectedFilter).map(row => row.id));
        const nextRows = workingRows.map(item => matchingIds.has(item.id) && (rowSelectionModel.type === "include" ? rowSelectionModel.ids.has(item.id) : !rowSelectionModel.ids.has(item.id)) && !item.isDeleted
          ? { ...item, isDeleted: true, tags: [...(Array.isArray(item.tags) ? item.tags : []), { label: previewCopy.deletedTag, color: "#be123c" }], actions: (Array.isArray(item.actions) ? item.actions : []).filter((value: string) => value !== "delete") } : item);
        setWorkingRows(nextRows);
        void requestServerPage({ filterModel, paginationModel, sortModel, rows: nextRows });
      }}
      includeDeleted={includeDeleted}
      getAllData={({ filterModel: requested, includeDeleted: include }) => requestServerPage({ filterModel: requested, paginationModel, sortModel, includeDeleted: include, all: true })}
      getAllRows={({ filterModel: requested, includeDeleted: include }) => requestServerPage({ filterModel: requested, paginationModel, sortModel, includeDeleted: include, all: true })}
      onIncludeDeletedChange={(checked) => {
        const nextPage = { ...paginationModel, page: 0 };
        setIncludeDeleted(checked);
        setPaginationModel(nextPage);
        void requestServerPage({ filterModel, paginationModel: nextPage, sortModel, includeDeleted: checked });
      }}` : ""}
      rows={serverPage.rows}
      totalCount={serverPage.totalCount}
      loading={serverPage.loading}
      labels={labels}
      imageGalleryLabels={imageGalleryLabels}
      filterMode="server"
      paginationMode="server"
      sortingMode="server"
      filterModel={filterModel}
      onFilterModelChange={applyFilter}
      paginationModel={paginationModel}
      onPaginationModelChange={(next) => {
        setPaginationModel(next);
        void requestServerPage({ filterModel, paginationModel: next, sortModel });
      }}
      sortModel={sortModel}
      onSortModelChange={applySort}
      pageSizeOptions={[5, 10, 20]}
      checkboxSelection={${selectors}}
      gridKey="tables-showcase-${id}"
      gridPreferenceDefaultPageSize={5}
      cardHeaderActions={actions}
      minHeight={440}
      height={${isProductGrid ? "900" : (id === "package-grid" || id === "pickup-location-grid") ? "800" : "500"}}
      ${isCatalogGrid ? `onAction={({ action, row }) => {
        console.log("[${name}] onAction:", { action, rowId: row.id });
        if (action === "delete") {
          const nextRows = workingRows.map(item => item.id === row.id ? { ...item, isDeleted: true, tags: [...(Array.isArray(item.tags) ? item.tags : []), { label: previewCopy.deletedTag, color: "#be123c" }], actions: (Array.isArray(item.actions) ? item.actions : []).filter((value: string) => value !== "delete") } : item);
          setWorkingRows(nextRows);
          void requestServerPage({ filterModel, paginationModel, sortModel, rows: nextRows });
          return;
        }
        toast.info(previewCopy.rowActionToastTemplate.replace("{entity}", entity));
      }}` : `onAction={({ action, row }) => {
        console.log("[${name}] onAction:", { action, rowId: row.id });
        toast.info(previewCopy.rowActionToastTemplate.replace("{entity}", entity));
      }}`}
    />
  </div>;
}`,
    render: () => <ServerGridPreview gridName={name.replace("Grid", "")} Grid={Grid} rows={rows} labels={gridLabels} imageGalleryLabels={sampleProductImageGalleryLabels} copy={tableGridPreviewLabels} responseDelayMs={160} selectors={selectors} productVariantDetails={isProductGrid ? productVariantDetails : undefined} inventoryDialog={isPickupLocationGrid ? pickupLocationInventoryDialog : undefined} resourceDialog={(isPurchaseOrderGrid || isOrderGrid) ? purchaseOrderResourceDialog : undefined} />,
  };
}

export const productGridDoc: ComponentDoc = {
  ...gridDoc("product-grid", "ProductGrid", "Product catalog grid with expandable variant details, product terms, audit information, and selectable rows.", ProductGrid, mockProductService.getAllRowsSnapshot().slice(0, 12), true, ["Catalog", "Products", "Variants", "OpsCards cells"]),
  category: "Product",
};

const extraRows = {
  support: Array.from({length: 20}, (_, i) => ({id: i + 1, number: `#${4800 + i}`, title: ["Order tracking", "Damaged delivery", "Account access"][i % 3], state: i % 2 ? "Open" : "Resolved", createdAt: new Date(2026, 9, i + 1), updatedAt: new Date(2026, 10, i + 1), comments: i + 1, actions: ["view", "edit"]})),
  permissions: Array.from({ length: 24 }, (_, i) => {
    const permDefs = [
      { name: "Manage Product Catalog", code: "PRODUCT_CATALOG_WRITE", category: "PRODUCT_MANAGEMENT", desc: "Create, update, archive, and manage product specifications, media assets, SKU hierarchies, and pricing rules." },
      { name: "View Inventory Levels", code: "INVENTORY_STOCK_READ", category: "LOGISTICS", desc: "Monitor stock balances across physical fulfillment warehouses and reserve thresholds." },
      { name: "Identity & Access Control", code: "USER_IDENTITY_ADMIN", category: "USER_MANAGEMENT", desc: "Administer user accounts, security credentials, multi-factor authentication policies, and role-based permissions." },
      { name: "Manage User Groups", code: "USER_GROUP_MANAGE", category: "USER_GROUP_MANAGEMENT", desc: "Define organizational boundaries, assemble department teams, and enforce bulk security policy inheritance." },
      { name: "Process Order Fulfillment", code: "ORDER_FULFILL_DISPATCH", category: "SHIPMENT_MANAGEMENT", desc: "Authorize order fulfillment routing, generate packing slips, assign pickup facilities, and initiate regional courier dispatch." },
      { name: "Capture & Refund Payments", code: "PAYMENT_PROCESS_EXEC", category: "PAYMENT_MANAGEMENT", desc: "Capture authorized customer payments, issue partial or full refunds, and reconcile gateway settlement records." },
      { name: "Procurement & Purchase Orders", code: "PURCHASE_ORDER_WRITE", category: "PURCHASE_MANAGEMENT", desc: "Draft and approve purchase orders, track vendor line items, review receiving manifests, and audit supplier contracts." },
      { name: "Manage Customer Support", code: "SUPPORT_TICKET_MANAGE", category: "SUPPORT_MANAGEMENT", desc: "Triage inbound customer disputes, update ticket escalation status, and draft resolution correspondence." },
      { name: "Manage Pipeline & Leads", code: "LEAD_CRM_MANAGE", category: "LEAD_MANAGEMENT", desc: "Qualify inbound prospective enterprise leads, manage stage transitions, and maintain sales rep assignments." },
      { name: "System Settings & Audit", code: "SYSTEM_CONFIG_MANAGE", category: "SYSTEM_ADMIN", desc: "Configure global enterprise tenant settings, integration API webhooks, and review tamper-evident audit logs." },
    ];
    const def = permDefs[i % permDefs.length];
    return {
      id: 201 + i,
      permissionId: 201 + i,
      permissionName: def.name + (i >= permDefs.length ? ` · Extended Tier` : ""),
      permissionCode: def.code,
      category: def.category,
      description: def.desc,
      actions: ["view", "edit", "share"],
    };
  }),
  logs: Array.from({ length: 24 }, (_, i) => {
    const logDefs = [
      { action: "USER_AUTHENTICATION", level: "INFO", desc: "User authenticated successfully using WebAuthn passkey from trusted browser." },
      { action: "ROLE_PERMISSIONS_UPDATED", level: "WARN", desc: "Administrative role permissions modified: added 'PRODUCT_CATALOG_WRITE' authority." },
      { action: "ORDER_REFUND_EXECUTED", level: "INFO", desc: `Processed full refund of $${280 + i * 15}.00 for customer order ORD-2026-${4100 + i}.` },
      { action: "ACCOUNT_SECURITY_LOCKED", level: "ERROR", desc: "User account locked temporarily after 5 consecutive invalid credential attempts." },
      { action: "INTEGRATION_KEY_ROTATED", level: "SECURITY", desc: "Rotated external courier API credential token for Shippo / ShipRocket webhook gateway." },
      { action: "PURCHASE_ORDER_APPROVED", level: "INFO", desc: `Approved supplier purchase order PO-2026-${8800 + i} totaling $${12400 + i * 500}.` },
      { action: "SESSION_TIMEOUT_EXPIRED", level: "DEBUG", desc: "Terminated inactive administrative browser session after 60 minutes idle duration." },
      { action: "USER_GROUP_MEMBERSHIP_MODIFIED", level: "INFO", desc: "Added 3 store supervisor personnel to functional group 'Store Operations & Regional Managers'." },
    ];
    const def = logDefs[i % logDefs.length];
    const ips = ["192.168.1.142", "10.0.4.88", "172.16.254.1", "198.51.100.45", "192.0.2.14"];
    const userAgents = [
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/128.0.0.0 Safari/537.36",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:130.0) Gecko/20100101 Firefox/130.0",
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_6 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
    ];
    return {
      id: 8401 + i,
      logId: 8401 + i,
      logDetails: def.desc,
      action: def.action,
      description: def.desc,
      logLevel: def.level,
      ipAddress: ips[i % ips.length],
      userAgent: userAgents[i % userAgents.length],
      sessionId: `sess_usr_${90000 + i}_${String(1000 + i * 37).slice(-4)}`,
      createdAt: new Date(Date.UTC(2026, 9, i + 1, 10 + (i % 8), 12 + i * 2)).toISOString(),
      actions: ["view", "share"],
    };
  }),
};

const pickupLocationInventoryDialog: PickupLocationInventoryDialogOptions = {
  labels: {
    titleTemplate: "Inventory · {location}",
    tabsAriaLabel: "Location inventory",
    productsTab: "Products",
    packagesTab: "Packages",
    closeButtonLabel: "Close location inventory",
  },
  productGrid: {
    rows: pickupLocationInventoryProductRows,
    ...pickupLocationInventoryProductGridOptions,
  },
  packageGrid: {
    rows: pickupLocationInventoryPackageRows,
    ...pickupLocationInventoryPackageGridOptions,
  },
};

export const packageGridDoc = {...gridDoc("package-grid", "PackageGrid", "Package administration with shared grid controls and server pagination.", PackageGrid, pickupLocationInventoryPackageRows, true, ["Packages", "Inventory"]), category: "Product"};
export const pickupLocationGridDoc = {...gridDoc("pickup-location-grid", "PickupLocationGrid", "Pickup location grid with reusable facility detail cards, scrollable long external identifiers, inventory counts, saved views, and server filtering.", PickupLocationGrid, tableSamples.pickupLocations, true, ["Fulfillment", "Locations", "Inventory", "Carrier IDs"]), category: "FulfillmentCenters"};
export const purchaseOrderGridDoc = {...gridDoc("purchase-order-grid", "PurchaseOrderGrid", "Enterprise Purchase Order grid with vendor specifications, delivery dates, assigned leads, resource chips, and server filtering matching Ultimate Company standards.", PurchaseOrderGrid, tableSamples.purchaseOrders, true, ["Orders", "Purchase Orders", "Procurement", "Resources"]), category: "Order"};
export const orderGridDoc = {...gridDoc("order-grid", "OrderGrid", "Enterprise customer storefront order administration grid with order status, customer details, grand total, shipping destination, and server filtering matching Ultimate Company standards.", OrderGrid, tableSamples.orders, true, ["Orders", "Checkout", "Storefront", "Sales"]), category: "Order"};
export const paymentsGridDoc = {...gridDoc("payments-grid", "PaymentsGrid", "Enterprise payment operations grid with unified payment details and financials, visual refund indicators, customer source with billing address, audit creators, and interactive gateway metadata.", PaymentsGrid, tableSamples.payments, true, ["Payments", "Transactions", "Gateway", "Stripe", "Razorpay", "PayPal", "Settlements"]), category: "Payments"};
export const leadsGridDoc = {...gridDoc("leads-grid", "LeadsGrid", "Enterprise B2B Lead pipeline grid with company summaries, lead contact, source, stage, assigned agents, and server-side filtering matching SimpliShelf-Admin standards.", LeadsGrid, tableSamples.leads, true, ["CRM", "Leads", "Pipeline", "Contacts", "Sales"]), category: "Customer"};
export const customerGridDocs = [
  leadsGridDoc,
  {...gridDoc("support-grid", "SupportGrid", "Enterprise customer support ticket administration with ticket numbers, issue summaries, state chips, and server pagination.", SupportGrid, extraRows.support, true, ["Support", "Tickets", "Customer Service"]), category: "Customer"},
  {...gridDoc("customer-prospect-grid", "ProspectFinderGrid", "Enterprise prospect discovery and qualification grid with company ratings, locations, social links, and fit scores.", ProspectFinderGrid, tableSamples.prospects, true, ["Prospects", "B2B", "Discovery", "Outreach"]), category: "Customer"},
];
export const identityGridDocs = [
  {...gridDoc("identity-users-grid", "UsersGrid", "Enterprise user administration grid matching SimpliShelf-Admin standards with avatar user details, role access badges, group memberships, account status chips, last login timestamps, and server filtering.", UsersGrid, tableSamples.users, true, ["Users", "Identity", "Access", "RBAC"]), category: "User"},
  {...gridDoc("identity-user-group-grid", "UserGroupGrid", "Enterprise user group administration grid matching SimpliShelf-Admin standards with group details, member count chips, inherited permissions badges, and server filtering.", UserGroupGrid, tableSamples.userGroups, true, ["Groups", "Identity", "Permissions", "Teams"]), category: "User"},
  {...gridDoc("permissions-grid", "PermissionsGrid", "Enterprise system permission administration grid matching SimpliShelf-Admin standards with permission IDs, display names, permission codes, category chips, description text, and server filtering.", PermissionsGrid, extraRows.permissions, true, ["Permissions", "Security", "Capabilities", "RBAC"]), category: "User"},
  {...gridDoc("user-logs-grid", "UserLogsGrid", "Enterprise user activity audit log grid matching SimpliShelf-Admin standards with activity events, IP address, user-agent details, session identifiers, UTC timestamps, and server filtering.", UserLogsGrid, extraRows.logs, true, ["Activity", "Audit", "Logs", "Security"]), category: "User"},
];
