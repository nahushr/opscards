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
  type EntityGridProps,
} from "@simplishelf/opscards";
import { ServerGridPreview } from "./ServerGridPreview";
import { productGridLabels, tableGridLabels, tableGridPreviewLabels, tableSamples } from "./data";
import { sampleGridProductItemLabels, sampleProductImageGalleryLabels, sampleProductStockLocationLabels } from "../Products/data";

const productVariantDetails = {
  productItemLabels: sampleGridProductItemLabels,
  locationLabels: sampleProductStockLocationLabels,
  expandLabelTemplate: "Expand variants for {product}",
  collapseLabelTemplate: "Collapse variants for {product}",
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
  const isCatalogGrid = isProductGrid || isPackageGrid;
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
    ] : commonProps,
    code: `import React, { useState } from "react";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
${isCatalogGrid ? 'import AddIcon from "@mui/icons-material/Add";\nimport FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";' : ""}
import { ${name}, ${isCatalogGrid ? "AppButton, filterGridRows, sortGridRows" : "GridActionButton, filterGridRows, sortGridRows"}, toast, type SuperDataGridFilterModel, type SuperDataGridLabels${isCatalogGrid ? ", type SuperDataGridView" : ""} } from "@simplishelf/opscards";

const sourceRows: GridValidRowModel[] = ${JSON.stringify(rows, null, 2)};
const labels: SuperDataGridLabels = ${JSON.stringify(gridLabels, null, 2)};
const imageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};
${isPackageGrid ? `const pickupLocationLabels = ${JSON.stringify(sampleProductStockLocationLabels, null, 2)};` : ""}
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
  const [views, setViews] = useState<SuperDataGridView[]>(${isPackageGrid ? `[{ id: "fragile", name: "Fragile", filterModel: { items: [{ id: "fragile-type", field: "packageType", operator: "equals", value: "FRAGILE" }], logicOperator: GridLogicOperator.And } }]` : `[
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
    ${isCatalogGrid ? `<AppButton variant="contained" size="small" sx={filledProductActionStyle} startIcon={<AddIcon />} onClick={() => toast.info(previewCopy.addToastTemplate.replace("{entity}", entity))}>{previewCopy.addActionTemplate.replace("{entity}", entity)}</AppButton>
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
      ${id === "package-grid" ? `columnOptions={{ packageDetails: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit" }, dimensionUnit: "cm" } }, packageMetrics: { packageDetails: { labels: { maxWeight: "Max weight", pricePerUnit: "Price per unit", capacity: "Total units", capacityUnit: "units" } } }, pickupLocations: { packageLocations: { labels: pickupLocationLabels, maxHeight: 176, chipColor: "#7c3aed" } }, createdByUserInfo: { audit: { showAvatar: true } } }}
      getRowHeight={() => "auto"}
      getEstimatedRowHeight={() => 140}` : ""}
      ${isCatalogGrid ? `filterFields={[{ field: "${isPackageGrid ? "packageType" : "category"}", headerName: "${isPackageGrid ? "Package type" : "Category"}", type: "string" }]}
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
      height={${isProductGrid ? "900" : id === "package-grid" ? "1000" : "500"}}
      ${isCatalogGrid ? `onAction={({ action, row }) => {
        if (action === "delete") {
          const nextRows = workingRows.map(item => item.id === row.id ? { ...item, isDeleted: true, tags: [...(Array.isArray(item.tags) ? item.tags : []), { label: previewCopy.deletedTag, color: "#be123c" }], actions: (Array.isArray(item.actions) ? item.actions : []).filter((value: string) => value !== "delete") } : item);
          setWorkingRows(nextRows);
          void requestServerPage({ filterModel, paginationModel, sortModel, rows: nextRows });
          return;
        }
        toast.info(previewCopy.rowActionToastTemplate.replace("{entity}", entity));
      }}` : `onAction={() => toast.info(previewCopy.rowActionToastTemplate.replace("{entity}", entity))}`}
    />
  </div>;
}`,
    render: () => <ServerGridPreview gridName={name.replace("Grid", "")} Grid={Grid} rows={rows} labels={gridLabels} imageGalleryLabels={sampleProductImageGalleryLabels} copy={tableGridPreviewLabels} responseDelayMs={160} selectors={selectors} productVariantDetails={isProductGrid ? productVariantDetails : undefined} />,
  };
}

export const productGridDoc: ComponentDoc = {
  ...gridDoc("product-grid", "ProductGrid", "Product catalog grid with expandable variant details, product terms, audit information, and selectable rows.", ProductGrid, tableSamples.products, true, ["Catalog", "Products", "Variants", "OpsCards cells"]),
  category: "Product",
};

const packageLocationNames = ["Austin Distribution Center", "Denver Fulfillment Hub", "Toronto North Warehouse", "Seattle Regional Depot", "Chicago Lakeside Hub", "Atlanta Distribution Center", "Phoenix Valley Warehouse", "Boston Harbor Depot", "Portland Returns Center", "Miami South Logistics Hub"];
const firstNames = ["Sofia", "Jordan", "Avery", "Maya", "Luca", "Noah", "Priya", "Elliot"];
const lastNames = ["Bennett", "Lee", "Chen", "Patel", "Vargas", "Kim", "Nair", "Brooks"];
const extraRows = {
  packages: Array.from({length: 20}, (_, i) => ({
    id: i + 1,
    packageId: i + 1,
    packageName: `Shipping carton ${i + 1}`,
    packageType: i % 2 ? "STANDARD" : "FRAGILE",
    isDeleted: i >= 18,
    length: 60,
    breadth: 40,
    height: 35,
    maxWeight: 2 + i,
    weightUnit: "kg",
    pricePerUnit: 5 + i,
    currency: "USD",
    capacity: 24 + i * 2,
    capacityUnit: "units",
    images: [
      "/products/packing-kit.svg",
      "/products/quilted-jacket.jpg",
      "/products/outerwear-rack.jpg",
      "/products/field-jacket.svg",
      "/products/packing-kit.svg",
    ],
    pickupLocations: Array.from({length: 30}, (_, locationIndex) => ({
      id: `${i + 1}-${locationIndex + 1}`,
      name: `${packageLocationNames[locationIndex % packageLocationNames.length]} · ${String(locationIndex + 1).padStart(2, "0")}`,
      packageQuantity: 1 + ((i + locationIndex) % 8),
    })),
    createdByUserInfo: { firstName: firstNames[i % firstNames.length], lastName: lastNames[i % lastNames.length], email: "packaging@example.com", avatarUrl: "/avatars/sofia-bennett.svg" },
    createdAt: new Date(Date.UTC(2026, 9, i + 1, 12)).toISOString(),
    actions: ["view", "edit", "share", "delete"],
  })),
  support: Array.from({length: 20}, (_, i) => ({id: i + 1, number: `#${4800 + i}`, title: ["Order tracking", "Damaged delivery", "Account access"][i % 3], state: i % 2 ? "Open" : "Resolved", createdAt: new Date(2026, 9, i + 1), updatedAt: new Date(2026, 10, i + 1), comments: i + 1, actions: ["view", "edit"]})),
  permissions: Array.from({length: 20}, (_, i) => ({id: i + 1, permissionId: i + 1, permissionName: `Manage ${["products", "users", "orders", "packages"][i % 4]}`, permissionCode: `PERMISSION_${i + 1}`, category: ["Catalog", "Identity", "Orders"][i % 3]})),
  logs: Array.from({length: 20}, (_, i) => ({id: i + 1, logId: i + 1, logDetails: ["Signed in", "Updated profile", "Viewed order"][i % 3], ipAddress: "192.0.2.1", userAgent: "Browser", sessionId: `session-${i + 1}`, createdAt: new Date(2026, 9, i + 1)})),
};

export const packageGridDoc = {...gridDoc("package-grid", "PackageGrid", "Package administration with shared grid controls and server pagination.", PackageGrid, extraRows.packages, true, ["Packages", "Inventory"]), category: "Product"};
export const pickupLocationGridDoc = {...gridDoc("pickup-location-grid", "PickupLocationGrid", "Pickup and fulfillment location grid with shipping addresses, contact details, inventory counts, location status, and server filtering.", PickupLocationGrid, tableSamples.pickupLocations, true, ["Fulfillment", "Locations", "Inventory"]), category: "FulfillmentCenters"};
export const customerGridDocs = [
  {...gridDoc("support-grid", "SupportGrid", "Support ticket administration.", SupportGrid, extraRows.support, true, ["Support"]), category: "Customer"},
  {...gridDoc("customer-prospect-grid", "ProspectFinderGrid", "Prospect discovery and filtering.", ProspectFinderGrid, tableSamples.prospects, true, ["Prospects"]), category: "Customer"},
];
export const identityGridDocs = [
  {...gridDoc("identity-users-grid", "UsersGrid", "User administration.", UsersGrid, tableSamples.users, true, ["Users"]), category: "User"},
  {...gridDoc("identity-user-group-grid", "UserGroupGrid", "User group administration.", UserGroupGrid, tableSamples.userGroups, true, ["Groups"]), category: "User"},
  {...gridDoc("permissions-grid", "PermissionsGrid", "Permission administration.", PermissionsGrid, extraRows.permissions, true, ["Permissions"]), category: "User"},
  {...gridDoc("user-logs-grid", "UserLogsGrid", "User activity records.", UserLogsGrid, extraRows.logs, false, ["Activity"]), category: "User"},
];

export const tablesComponents: ComponentDoc[] = [
  gridDoc("users-grid", "UsersGrid", "User administration grid with reusable OpsCards user details, status chips, server filtering, pagination, export, and configurable row selection.", UsersGrid, tableSamples.users, true, ["Users", "Server filtering", "Selection", "Export"]),
  gridDoc("leads-grid", "LeadsGrid", "Lead pipeline grid with company and contact summaries, source and stage filters, owner details, and nested server-side filters.", LeadsGrid, tableSamples.leads, false, ["CRM", "Leads", "Nested filters"]),
  gridDoc("promo-grid", "PromoGrid", "Promotion management grid with codes, discount values, active windows, status, sorting, and server pagination.", PromoGrid, tableSamples.promos, false, ["Promotions", "Dates", "Server pagination"]),
  gridDoc("user-group-grid", "UserGroupGrid", "User group grid with member counts, permissions, last-updated data, shared row actions, and a prop-controlled toolbar.", UserGroupGrid, tableSamples.userGroups, true, ["Identity", "Permissions", "Selection"]),
  gridDoc("prospect-finder-grid", "ProspectFinderGrid", "Prospect discovery grid with company profiles, regions, industry, fit score, selectable results, and nested filters for qualification.", ProspectFinderGrid, tableSamples.prospects, true, ["Prospecting", "Companies", "Nested filters"]),
  gridDoc("messages-grid", "MessagesGrid", "Message delivery grid with recipients, channel and delivery status, server date filtering, and export actions.", MessagesGrid, tableSamples.messages, false, ["Messaging", "Delivery", "Export"]),
];

export const tablesCategory: FeatureGroup = {
  id: "Tables",
  name: "Tables",
  icon: "table",
  badge: `${tablesComponents.length} Grids`,
  description: "Prop-driven operational grids with multi-level filters, server pagination, export, density controls, host actions, and optional row selectors.",
  components: tablesComponents,
};
