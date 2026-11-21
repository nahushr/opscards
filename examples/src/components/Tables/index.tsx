import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  LeadsGrid,
  MessagesGrid,
  PickupLocationGrid,
  ProductGrid,
  ProspectFinderGrid,
  PromoGrid,
  UserGroupGrid,
  UsersGrid,
} from "@simplishelf/opscards";
import { ServerGridPreview } from "./ServerGridPreview";
import { tableGridLabels, tableGridPreviewLabels, tableSamples } from "./data";
import { sampleProductImageGalleryLabels } from "../Product/data";

const commonProps = [
  { name: "rows", type: "GridValidRowModel[]", required: true, description: "The visible records supplied by the host or current server response." },
  { name: "labels", type: "SuperDataGridLabels", required: true, description: "Complete JSON-compatible copy configuration for toolbar, pagination, saved views, dialogs, filter builder, empty states, and operational errors. Templates support the named tokens documented by each field." },
  { name: "columns", type: "GridColDef[]", required: false, description: "Override the domain columns while keeping the shared grid, toolbar, filters, and pagination." },
  { name: "checkboxSelection", type: "boolean", required: false, default: "false", description: "Show or hide the row selector column for this grid instance." },
  { name: "filterModel / onFilterModelChange", type: "SuperDataGridFilterModel", required: false, description: "Control nested AND/OR filters and forward each filter request to the server." },
  { name: "paginationMode / paginationModel / onPaginationModelChange / totalCount", type: "server | client; GridPaginationModel; callback; number", required: false, description: "Use controlled server pagination and report the total number of matching rows." },
  { name: "cardHeaderActions", type: "ReactNode", required: false, description: "Supply host-owned Add, Import, or other actions in the grid header." },
];

function gridDoc(
  id: string,
  name: string,
  description: string,
  Grid: typeof UsersGrid,
  rows: typeof tableSamples.users,
  selectors: boolean,
  tags: string[],
): ComponentDoc {
  return {
    id,
    name,
    category: "Tables",
    description,
    tags,
    props: commonProps,
    code: `import React, { useState } from "react";
import { GridLogicOperator, type GridPaginationModel, type GridSortModel, type GridValidRowModel } from "@mui/x-data-grid";
import { ${name}, GridActionButton, OpsText, toast, type SuperDataGridFilterModel, type SuperDataGridLabels } from "@simplishelf/opscards";

const sourceRows: GridValidRowModel[] = ${JSON.stringify(rows, null, 2)};
const labels: SuperDataGridLabels = ${JSON.stringify(tableGridLabels, null, 2)};
const imageGalleryLabels = ${JSON.stringify(sampleProductImageGalleryLabels, null, 2)};
const previewCopy = ${JSON.stringify(tableGridPreviewLabels, null, 2)};
const entity = ${JSON.stringify(name.replace("Grid", ""))};
const responseDelayMs = 160;

export function ${name}Example() {
  const [filterModel, setFilterModel] = useState<SuperDataGridFilterModel>({ items: [], logicOperator: GridLogicOperator.And });
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 5 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [serverPage, setServerPage] = useState({ rows: sourceRows.slice(0, 5), totalCount: sourceRows.length, loading: false });

  async function requestServerPage(next: { filterModel: SuperDataGridFilterModel; paginationModel: GridPaginationModel; sortModel: GridSortModel }) {
    setServerPage((current) => ({ ...current, loading: true }));
    const response = await fetch("/api/" + entity.toLowerCase() + "/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    const result = await response.json() as { rows: GridValidRowModel[]; totalCount: number };
    setServerPage({ ...result, loading: false });
  }

  const actions = <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
    <GridActionButton appearance="primary" size="small" onClick={() => toast.info(previewCopy.addToastTemplate.replace("{entity}", entity.toLowerCase()))}>{previewCopy.addActionTemplate.replace("{entity}", entity)}</GridActionButton>
    <GridActionButton appearance="secondary" size="small" onClick={() => toast.info(previewCopy.importToastTemplate.replace("{entity}", entity.toLowerCase()))}>{previewCopy.importAction}</GridActionButton>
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
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 8 }}>
      <OpsText kind="secondary">{previewCopy.requestDescriptionTemplate.replace("{records}", String(sourceRows.length)).replace("{delay}", String(responseDelayMs))}</OpsText>
      <OpsText kind="secondary">{${selectors ? "previewCopy.selectorsEnabled" : "previewCopy.selectorsDisabled"}}</OpsText>
    </div>
    <${name}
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
      height={500}
      onAction={() => toast.info(previewCopy.rowActionToastTemplate.replace("{entity}", entity))}
    />
  </div>;
}`,
    render: () => <ServerGridPreview gridName={name.replace("Grid", "")} Grid={Grid} rows={rows} labels={tableGridLabels} imageGalleryLabels={sampleProductImageGalleryLabels} copy={tableGridPreviewLabels} responseDelayMs={160} selectors={selectors} />,
  };
}

export const tablesComponents: ComponentDoc[] = [
  gridDoc("users-grid", "UsersGrid", "User administration grid with reusable OpsCards user details, status chips, server filtering, pagination, export, and configurable row selection.", UsersGrid, tableSamples.users, true, ["Users", "Server filtering", "Selection", "Export"]),
  gridDoc("leads-grid", "LeadsGrid", "Lead pipeline grid with company and contact summaries, source and stage filters, owner details, and nested server-side filters.", LeadsGrid, tableSamples.leads, false, ["CRM", "Leads", "Nested filters"]),
  gridDoc("product-grid", "ProductGrid", "Product catalog grid with the shared product details cell, SKU, pricing, stock status, density controls, and selectable rows.", ProductGrid, tableSamples.products, true, ["Catalog", "Products", "OpsCards cells"]),
  gridDoc("promo-grid", "PromoGrid", "Promotion management grid with codes, discount values, active windows, status, sorting, and server pagination.", PromoGrid, tableSamples.promos, false, ["Promotions", "Dates", "Server pagination"]),
  gridDoc("user-group-grid", "UserGroupGrid", "User group grid with member counts, permissions, last-updated data, shared row actions, and a prop-controlled toolbar.", UserGroupGrid, tableSamples.userGroups, true, ["Identity", "Permissions", "Selection"]),
  gridDoc("pickup-location-grid", "PickupLocationGrid", "Pickup and fulfillment location grid with shipping addresses, contact details, inventory counts, location status, and server filtering.", PickupLocationGrid, tableSamples.pickupLocations, true, ["Fulfillment", "Locations", "Inventory"]),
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
