import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  AttachmentCard,
  AttachmentCards,
  type AttachmentCardProps,
  type AttachmentCardsProps,
  type AttachmentItem,
  GridChip,
  GridActionsCell,
  GridDataCell,
  GridAssignedCreatedByCell,
  GridResourceChipsCell,
  GridCompanyDetailsCell,
  GridMetricList,
  GridNoRowsOverlay,
  SuperDataGridLoadingOverlay,
  TableAsJson,
  GridIdentifierListCell,
  GridIdentifierListCard,
  GridExternalIdentifiersCell,
  type GridIdentifierListCellProps,
  type GridExternalIdentifiersCellOptions,
  type GridCompanyDetailsCellProps,
  type GridResourceChipsCellProps,
  type GridNoRowsOverlayProps,
  type SuperDataGridLoadingOverlayProps,
  type GridAssignedCreatedByCellProps,
} from "@simplishelf/opscards";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import { OpsText } from "@simplishelf/opscards";
import { sampleGridAddresses, sampleGridAssignedCreated, sampleGridAudit, sampleGridChipAddressLabels, sampleGridCompany, sampleGridExternalIdentifierOptions, sampleGridExternalIdentifierRows, sampleGridIds, sampleGridIdentifierListContext, sampleGridIdentifierListLabels, sampleGridPurchaseOrder, sampleGridResources, sampleGridShippingAddress, sampleGridUser, sampleJsonData, sampleTableAsJsonLabels, sampleTableAsJsonTitle } from "./data";

const gridIdentifierListProps: GridIdentifierListCellProps = {
  label: "PO row IDs",
  title: "Imported row identifiers",
  subtitle: "Identifiers linked to this purchase order row",
  values: sampleGridIds,
  labels: sampleGridIdentifierListLabels,
};

const gridExternalIdentifiersSurface = {
  width: "min(100%, 820px)",
  display: "grid",
  gap: 12,
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
};

const gridCompanyDetailsProps: GridCompanyDetailsCellProps = {
  data: sampleGridCompany,
  labels: { employeeLabel: "employees", revenueLabel: "Annual revenue" },
  currency: "USD",
  locale: "en-US",
  emptyText: "—",
};

const gridCompanyDetailsSurface = {
  width: "min(100%, 480px)",
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
};

const gridResourceChipsProps: GridResourceChipsCellProps = {
  resources: sampleGridResources,
  chipsPerRow: 3,
};

const gridResourceChipsSurface = {
  width: "min(100%, 820px)",
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
};

const gridNoRowsProps: GridNoRowsOverlayProps = {
  hasFilters: true,
  title: "No purchase orders match your filters",
  description: "Try adjusting your status or date range criteria.",
  labels: { eyebrow: "PURCHASE ORDER STATUS" },
};

const gridNoRowsSurface = {
  height: 260,
  width: "fit-content",
  maxWidth: "100%",
  position: "relative" as const,
};

const gridLoadingProps: SuperDataGridLoadingOverlayProps = {
  label: "Fetching 1,420 product records...",
  description: "Loading this page of records",
};

const gridLoadingSurface = {
  height: 200,
  width: "fit-content",
  maxWidth: "100%",
  position: "relative" as const,
};

const gridAssignedCreatedProps: GridAssignedCreatedByCellProps = {
  data: sampleGridAssignedCreated,
  labels: {
    assignedTitle: "Assigned to",
    createdTitle: "Created by",
    emptyName: "Not assigned",
    emptyEmail: "No email provided",
  },
};

const gridAssignedCreatedSurface = {
  width: "min(100%, 720px)",
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
};

const gridChipExamples = [
  { title: "Standard chip", chip: <GridChip label="Ready to ship" color="#17815a" /> },
  { title: "Counter chip", chip: <GridChip kind="count" value={128} countLabel="Products" color="#2563eb" leadingIcon={<Inventory2OutlinedIcon />} /> },
  { title: "Dual chip", chip: <GridChip kind="dual" segments={[{ label: "On hand", value: 128, color: "#7c3aed" }, { label: "Reserved", value: 16, color: "#d97706" }]} /> },
  { title: "Outlined chip", chip: <GridChip label="Needs review" color="#be123c" variant="outlined" /> },
  { title: "Inventory icon", chip: <GridChip label="In stock" color="#0f766e" leadingIcon={<Inventory2OutlinedIcon />} /> },
  { title: "Courier icon", chip: <GridChip label="Priority freight" color="#075985" variant="solid" leadingIcon={<LocalShippingOutlinedIcon />} /> },
  { title: "Distribution centers", chip: <GridChip kind="addresses" value={sampleGridAddresses} addressLabels={sampleGridChipAddressLabels} /> },
];

const gridDataExamples = [
  { title: "Currency", cell: <GridDataCell type="currency" value={{ amount: 2450, currency: "USD" }} /> },
  { title: "Date", cell: <GridDataCell type="date" value="2026-11-11T14:32:00Z" options={{ locale: "en-GB", timeZone: "Europe/London" }} /> },
  { title: "Date and time", cell: <GridDataCell type="datetime" value="2026-11-11T14:32:00Z" options={{ locale: "en-US", timeZone: "America/New_York" }} /> },
  { title: "Email", cell: <GridDataCell type="email" value="sofia.bennett@example.com" /> },
  { title: "Phone", cell: <GridDataCell type="phone" value="+44 20 7946 0958" countryCode="GB" /> },
];

const gridActionExamples = [
  { key: "view", label: "View details", icon: <VisibilityOutlinedIcon fontSize="small" />, onClick: () => console.log("View details") },
  { key: "edit", label: "Edit order", icon: <EditOutlinedIcon fontSize="small" />, onClick: () => console.log("Edit order") },
  { key: "share", label: "Share", icon: <ShareOutlinedIcon fontSize="small" />, textColor: "#2563eb", onClick: () => console.log("Share order") },
  { key: "delete", label: "Delete", icon: <DeleteOutlineOutlinedIcon fontSize="small" />, color: "error" as const, onClick: () => console.log("Delete order") },
];

const extendedGridActionExamples = [
  { key: "view", label: "View details", icon: <VisibilityOutlinedIcon fontSize="small" />, textColor: "#21613d", onClick: () => console.log("View details") },
  { key: "edit", label: "Edit order", icon: <EditOutlinedIcon fontSize="small" />, textColor: "#43564a", onClick: () => console.log("Edit order") },
  { key: "share", label: "Share", icon: <ShareOutlinedIcon fontSize="small" />, textColor: "#2563eb", onClick: () => console.log("Share order") },
  { key: "link", label: "Copy link", icon: <LinkOutlinedIcon fontSize="small" />, textColor: "#7c3aed", onClick: () => console.log("Copy order link") },
  { key: "assign", label: "Assign", icon: <PersonAddAlt1OutlinedIcon fontSize="small" />, textColor: "#0f766e", onClick: () => console.log("Assign order") },
  { key: "archive", label: "Archive", icon: <ArchiveOutlinedIcon fontSize="small" />, textColor: "#a16207", onClick: () => console.log("Archive order") },
];

const gridActionsExampleCardStyle = {
  width: "100%",
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
};

const gridActionsExamplesStyle = {
  width: "min(100%, 820px)",
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))",
  alignItems: "start",
  gap: 14,
};

const gridMetricExamples = [
  { label: "Open purchase orders", value: "28", icon: <ShoppingCartOutlinedIcon />, iconColor: "#2563eb", tone: "blue" },
  { label: "Items awaiting receipt", value: "1,248", icon: <Inventory2OutlinedIcon />, iconColor: "#17815a", tone: "green" },
  { label: "On-time fulfillment", value: "96.4%", icon: <TaskAltOutlinedIcon />, iconColor: "#0f766e", tone: "teal" },
  { label: "At-risk shipments", value: "7", icon: <LocalShippingOutlinedIcon />, iconColor: "#d97706", tone: "amber" },
] as const;

export const gridComponents: ComponentDoc[] = [
  {
    id: "grid-chip",
    name: "GridChip",
    category: "Grid",
    description: "One chip component for labels, counters, paired values, outlines, icons, and distribution center shortcuts. Give each chip its own color and style.",
    tags: ["Grid Cells", "Status", "Badges", "Dual Chips", "Counts"],
    props: [
      { name: "kind", type: "'label' | 'status' | 'count' | 'list' | 'dual' | 'account-status' | 'addresses'", required: false, default: "'label'", description: "Selects the chip layout." },
      { name: "label", type: "ReactNode", required: false, description: "Text or content for a standard chip." },
      { name: "value", type: "unknown", required: false, description: "Status, count, list, account, or address data depending on kind." },
      { name: "color", type: "string", required: false, description: "Any CSS color, including hex, rgb, hsl, or named colors." },
      { name: "segments", type: "GridChipSegment[]", required: false, description: "Label, value, icon, and optional color for each half of a dual chip." },
      { name: "countLabel", type: "string", required: false, description: "Counter chip label, displayed beside the numeric counter." },
      { name: "zeroLabel", type: "string", required: false, description: "Optional label for zero counts. Without it, the numeric zero is displayed." },
      { name: "accountStatusLabels", type: "GridChipAccountStatusLabels", required: false, description: "Caller supplied account-state labels and last-login prefix/title template for account-status mode." },
      { name: "addressLabels", type: "GridChipAddressLabels", required: false, description: "Caller supplied address trigger and popover labels for addresses mode." },
      { name: "items", type: "GridChipItem[]", required: false, description: "Optional tag items for list chips; value can be used instead." },
      { name: "moreItemsTitleTemplate", type: "string", required: false, description: "Optional overflow tooltip template. Supports {count}; omitted titles stay empty." },
      { name: "emptyText", type: "string", required: false, description: "Optional caller supplied fallback for empty status, list, or address data." },
      { name: "variant", type: "'soft' | 'outlined' | 'solid'", required: false, default: "'soft'", description: "Chip surface treatment." },
      { name: "leadingIcon", type: "ReactNode", required: false, description: "Optional icon before the label." },
      { name: "onClick", type: "MouseEventHandler<HTMLButtonElement>", required: false, description: "Makes the chip interactive." },
    ],
    code: `import React from "react";
import { GridChip } from "@simplishelf/opscards";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import { OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const exampleCardStyle = { display: "grid", alignContent: "start", gap: 12, minWidth: 0, padding: 16, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" };
const addressLabels = ${JSON.stringify(sampleGridChipAddressLabels, null, 2)};
const addresses = ${JSON.stringify(sampleGridAddresses, null, 2)};

export default function GridChipExample() {
  return (
    <div style={{ width: "min(100%, 980px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 14, padding: 20, border: "1px solid #e2ebe4", borderRadius: 18, background: "#f8fbf8" }}>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Standard chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="Ready to ship" color="#17815a" /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Counter chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip kind="count" value={128} countLabel="Products" color="#2563eb" leadingIcon={<Inventory2OutlinedIcon />} /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Dual chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip kind="dual" segments={[{ label: "On hand", value: 128, color: "#7c3aed" }, { label: "Reserved", value: 16, color: "#d97706" }]} /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Outlined chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="Needs review" color="#be123c" variant="outlined" /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Inventory icon</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="In stock" color="#0f766e" leadingIcon={<Inventory2OutlinedIcon />} /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Courier icon</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="Priority freight" color="#075985" variant="solid" leadingIcon={<LocalShippingOutlinedIcon />} /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Distribution centers</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip kind="addresses" value={addresses} addressLabels={addressLabels} /></div></div>
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 980px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 14, padding: 20, border: "1px solid #e2ebe4", borderRadius: 18, background: "#f8fbf8" }}>
        {gridChipExamples.map(({ title, chip }) => <div key={title} style={{ display: "grid", alignContent: "start", gap: 12, minWidth: 0, padding: 16, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" }}><OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#52675b" }}>{title}</OpsText><div style={{ display: "flex", minHeight: 36, flexWrap: "wrap", alignItems: "center", gap: 8 }}>{chip}</div></div>)}
      </div>
    ),
  },
  {
    id: "grid-no-rows-overlay",
    name: "GridNoRowsOverlay",
    category: "Grid",
    description: "Table empty state overlay featuring illustration, guidance explanation, and action button.",
    tags: ["Empty State", "Table Overlay", "Zero State"],
    props: [
      { name: "hasFilters", type: "boolean", required: false, default: "false", description: "Chooses the filtered empty-state variation and filter illustration." },
      { name: "selectedViewName", type: "string", required: false, description: "Optional selected view name; it is also used as the eyebrow." },
      { name: "labels", type: "GridNoRowsOverlayLabels", required: false, description: "Optional eyebrow, empty/filtered copy, and view-name templates. Omitted strings are not generated." },
      { name: "title / description", type: "string", required: false, description: "Direct text overrides for the current empty state." },
    ],
    dataSchema: {
      name: "GridNoRowsOverlayProps",
      description: "All empty-state copy is supplied by the consuming grid. View templates accept {viewName}; omitted fields stay out of the layout.",
      typescriptInterface: `export interface GridNoRowsOverlayLabels {
  eyebrow?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  filteredTitle?: string;
  filteredDescription?: string;
  viewTitleTemplate?: string; // supports {viewName}
  viewDescriptionTemplate?: string; // supports {viewName}
}

export interface GridNoRowsOverlayProps {
  hasFilters?: boolean;
  selectedViewName?: string;
  labels?: GridNoRowsOverlayLabels;
  title?: string;
  description?: string;
}`,
      fields: [
        { name: "hasFilters", type: "boolean", required: false, description: "Selects the filter-related icon and filtered message set." },
        { name: "selectedViewName", type: "string", required: false, description: "Current view name, shown as the eyebrow and substituted into view templates." },
        { name: "labels.eyebrow", type: "string", required: false, description: "Eyebrow for the no-view empty state." },
        { name: "labels.emptyTitle / emptyDescription", type: "string", required: false, description: "Text for the standard no-data state." },
        { name: "labels.filteredTitle / filteredDescription", type: "string", required: false, description: "Text for the filtered no-results state." },
        { name: "labels.viewTitleTemplate / viewDescriptionTemplate", type: "string", required: false, description: "Optional selected-view text templates with the {viewName} placeholder." },
        { name: "title / description", type: "string", required: false, description: "Direct overrides for the title and description in this render." },
      ],
    },
    code: `import React from "react";
import { GridNoRowsOverlay, type GridNoRowsOverlayProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: GridNoRowsOverlayProps = ${JSON.stringify(gridNoRowsProps, null, 2)};
const surfaceStyle: React.CSSProperties = ${JSON.stringify(gridNoRowsSurface, null, 2)};

export default function GridNoRowsOverlayExample() {
  return <div style={surfaceStyle}><GridNoRowsOverlay {...props} /></div>;
}`,
    render: () => <div style={gridNoRowsSurface}><GridNoRowsOverlay {...gridNoRowsProps} /></div>,
  },
  {
    id: "super-data-grid-loading-overlay",
    name: "SuperDataGridLoadingOverlay",
    category: "Grid",
    description: "Grid progress overlay displaying pulsing indeterminate shimmer bar and loading message.",
    tags: ["Loading", "Progress", "Shimmer"],
    props: [
      { name: "label", type: "string", required: false, description: "Caller-supplied accessible status and loading label. Omit to show only the progress indicator." },
      { name: "description", type: "string", required: false, description: "Optional caller-supplied supporting status text." },
    ],
    dataSchema: {
      name: "SuperDataGridLoadingOverlayProps",
      description: "Loading copy comes from the caller. When label and description are omitted, only the visual progress indicator is rendered.",
      typescriptInterface: `export interface SuperDataGridLoadingOverlayProps {
  className?: string;
  label?: string;
  description?: string;
}`,
      fields: [
        { name: "label", type: "string", required: false, description: "Visible message and accessible status name." },
        { name: "description", type: "string", required: false, description: "Optional visible supporting message." },
        { name: "className", type: "string", required: false, description: "Optional CSS class on the overlay root." },
      ],
    },
    code: `import React from "react";
import { SuperDataGridLoadingOverlay, type SuperDataGridLoadingOverlayProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: SuperDataGridLoadingOverlayProps = ${JSON.stringify(gridLoadingProps, null, 2)};
const surfaceStyle: React.CSSProperties = ${JSON.stringify(gridLoadingSurface, null, 2)};

export default function LoadingOverlayExample() {
  return <div style={surfaceStyle}><SuperDataGridLoadingOverlay {...props} /></div>;
}`,
    render: () => <div style={gridLoadingSurface}><SuperDataGridLoadingOverlay {...gridLoadingProps} /></div>,
  },
  {
    id: "table-as-json",
    name: "TableAsJson",
    category: "Grid",
    description: "Interactive JSON viewer modal/panel formatting raw table records with syntax highlighting and copy button.",
    tags: ["JSON", "Raw Data", "Inspector"],
    props: [
      { name: "data", type: "any", required: true, description: "JSON data payload." },
      { name: "title", type: "string", required: true, description: "Visible heading and section accessible name." },
      { name: "labels", type: "TableAsJsonLabels", required: true, description: "All structural type names, empty state, action labels, and accessible button names." },
      { name: "showCopyButton", type: "boolean", required: false, default: "true", description: "Whether the copy JSON action is shown." },
    ],
    code: `import React from "react";
import { TableAsJson } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data = ${JSON.stringify(sampleJsonData, null, 2)};
const title = ${JSON.stringify(sampleTableAsJsonTitle)};
const labels = ${JSON.stringify(sampleTableAsJsonLabels, null, 2)};

export default function TableAsJsonExample() {
  return (
    <div style={{ width: "min(100%, 1120px)", maxWidth: "100%" }}>
      <TableAsJson title={title} data={data} labels={labels} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 1120px)", maxWidth: "100%" }}>
        <TableAsJson title={sampleTableAsJsonTitle} data={sampleJsonData} labels={sampleTableAsJsonLabels} />
      </div>
    ),
  },
  {
    id: "grid-identifier-list-cell",
    name: "GridIdentifierListCell",
    category: "Grid",
    description: "A grid-friendly identifier count that opens a scrollable ID list, with a matching standalone card for denser layouts.",
    tags: ["Identifiers", "UUID", "Popover", "Data Grid"],
    props: [
      { name: "label", type: "string", required: true, description: "Identifier category shown in the cell trigger." },
      { name: "labels", type: "GridIdentifierListLabels", required: true, description: "Required display-copy and accessibility templates used for card title, supporting text, total count, trigger, and empty state." },
      { name: "values", type: "readonly (string | number)[]", required: false, description: "IDs displayed in the popover or card." },
      { name: "id", type: "string | number", required: false, description: "Single ID shorthand." },
      { name: "title", type: "string", required: false, description: "Custom card title override. When omitted, labels.titleTemplate receives {label}." },
      { name: "subtitle", type: "string", required: false, description: "Supporting text override below the title. When omitted, labels.defaultSubtitle is used." },
      { name: "defaultOpen", type: "boolean", required: false, default: "false", description: "Opens the popover on mount for showcase layouts." },
      { name: "ariaLabel", type: "string", required: false, description: "Accessible label for the count trigger." },
      { name: "emptyText", type: "string", required: false, description: "Empty state override. When omitted, labels.emptyText is used." },
    ],
    code: `import React from "react";
import { GridIdentifierListCell, OpsText, type GridIdentifierListCellProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: GridIdentifierListCellProps = ${JSON.stringify(gridIdentifierListProps, null, 2)};
const purchaseOrderContext = ${JSON.stringify(sampleGridIdentifierListContext, null, 2)};

export default function GridIdentifierListCellExample() {
  return <div style={{ width: "min(100%, 620px)", padding: 18, border: "1px solid #dce8de", borderRadius: 14, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <div style={{ display: "grid", gap: 4 }}>
        <OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#315c43" }}>{purchaseOrderContext.recordId}</OpsText>
        <OpsText kind="caption" component="span" sx={{ color: "#647a6d" }}>{purchaseOrderContext.description}</OpsText>
      </div>
      <GridIdentifierListCell {...props} />
    </div>
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 620px)", padding: 18, border: "1px solid #dce8de", borderRadius: 14, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <div style={{ display: "grid", gap: 4 }}>
            <OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#315c43" }}>{sampleGridIdentifierListContext.recordId}</OpsText>
            <OpsText kind="caption" component="span" sx={{ color: "#647a6d" }}>{sampleGridIdentifierListContext.description}</OpsText>
          </div>
          <GridIdentifierListCell {...gridIdentifierListProps} />
        </div>
      </div>
    ),
  },
];

const additionalGridComponents: ComponentDoc[] = [
  {
    id: "grid-external-identifiers-cell",
    name: "GridExternalIdentifiersCell",
    category: "Grid",
    description: "Provider-aware external ID count for data grids. The trigger opens a scrollable popup that formats provider and identifier values and can fall back to legacy ID fields.",
    tags: ["External IDs", "Identifiers", "Providers", "Popover", "Data Grid"],
    props: [
      { name: "triggerLabel", type: "string", required: true, description: "Compact label shown next to the external-ID count in the grid cell." },
      { name: "listLabels", type: "GridIdentifierListLabels", required: true, description: "Required caller-supplied title, subtitle, empty-state, total-count, and accessibility templates for the popup." },
      { name: "row", type: "GridValidRowModel", required: false, description: "Source record. The component reads the configured identifier field and provider fallback fields from this row." },
      { name: "field", type: "string", required: false, default: "'externalIds'", description: "Row property containing the preferred identifier array or scalar." },
      { name: "values / value", type: "readonly unknown[] / unknown", required: false, description: "Direct identifier data override. Supports strings, numbers, and objects with id, externalId, identifier, or value plus an optional provider, service, system, or label." },
      { name: "sources", type: "readonly GridExternalIdentifierSource[]", required: false, description: "Legacy row fields used when the preferred identifier field has no readable values. Each source defines a field and provider label." },
      { name: "title / subtitle / emptyText", type: "string", required: false, description: "Optional popup copy overrides. When omitted, the required listLabels values provide the copy." },
      { name: "defaultOpen / ariaLabel / className", type: "boolean / string / string", required: false, description: "Optional showcase initial state, accessible trigger name, and CSS class." },
    ],
    dataSchema: {
      name: "GridExternalIdentifiersCellProps",
      description: "Use this component directly inside a grid cell renderer or in a standalone preview. Structured identifier records are displayed as `provider: id`; scalar values are shown as provided. If the selected field is empty, configured source fields are used.",
      typescriptInterface: `export interface GridExternalIdentifierSource {
  field: string;
  label: string;
}

export interface GridExternalIdentifiersCellOptions {
  triggerLabel: string;
  listLabels: GridIdentifierListLabels;
  title?: string;
  subtitle?: string;
  emptyText?: string;
  field?: string; // defaults to "externalIds"
  sources?: readonly GridExternalIdentifierSource[];
}

export interface GridExternalIdentifiersCellProps extends GridExternalIdentifiersCellOptions {
  row?: GridValidRowModel;
  values?: readonly unknown[];
  value?: unknown;
  defaultOpen?: boolean;
  ariaLabel?: string;
  className?: string;
}`,
      fields: [
        { name: "row[field]", type: "readonly unknown[] | string | number", required: false, description: "Preferred IDs. Object entries can use id, externalId, identifier, or value and any provider/service/system/label field." },
        { name: "sources[]", type: "{ field: string; label: string }", required: false, description: "Provider fallback mapping for records that store identifiers in separate legacy columns." },
        { name: "listLabels", type: "GridIdentifierListLabels", required: true, description: "All visible and accessible copy for the popup list and its count trigger." },
      ],
    },
    code: `import React from "react";
import { GridExternalIdentifiersCell, OpsText, type GridExternalIdentifiersCellOptions } from "@simplishelf/opscards";
import type { GridValidRowModel } from "@mui/x-data-grid";
import "@simplishelf/opscards/style.css";

const options: GridExternalIdentifiersCellOptions = ${JSON.stringify(sampleGridExternalIdentifierOptions, null, 2)};
const rows: GridValidRowModel[] = ${JSON.stringify(sampleGridExternalIdentifierRows, null, 2)};
const surfaceStyle: React.CSSProperties = ${JSON.stringify(gridExternalIdentifiersSurface, null, 2)};

export default function GridExternalIdentifiersCellExample() {
  return <div style={surfaceStyle}>
    {rows.map((row, index) => <div key={String(row.locationName)} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 12, border: "1px solid #e8eee9", borderRadius: 12 }}>
      <OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#315c43" }}>{String(row.locationName)}</OpsText>
      <GridExternalIdentifiersCell {...options} row={row} ariaLabel={"Show external IDs for location " + (index + 1)} />
    </div>)}
  </div>;
}`,
    render: () => (
      <div style={gridExternalIdentifiersSurface}>
        {sampleGridExternalIdentifierRows.map((row, index) => (
          <div key={String(row.locationName)} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 12, border: "1px solid #e8eee9", borderRadius: 12 }}>
            <OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#315c43" }}>{String(row.locationName)}</OpsText>
            <GridExternalIdentifiersCell {...sampleGridExternalIdentifierOptions} row={row} ariaLabel={`Show external IDs for location ${index + 1}`} />
          </div>
        ))}
      </div>
    ),
  },
  {
    id: "grid-actions-cell",
    name: "GridActionsCell",
    category: "Grid",
    description: "Reusable row actions with two buttons per row in list order. Labels, icons, text colors, tooltips, and click handlers are supplied per action.",
    tags: ["Actions", "Buttons", "Rows", "PolyForm"],
    props: [
      { name: "actions", type: "GridActionDefinition[]", required: true, description: "Actions to render in array order, two buttons per row. Each action accepts its own label, icon, textColor, handler, href, and status." },
      { name: "actions[].textColor", type: "string", required: false, description: "Per-action CSS color for that button's label and icon." },
      { name: "layout", type: "'grid' | 'inline' | 'compact'", required: false, default: "'grid'", description: "Grid displays two actions per row; inline and compact keep the actions on one line." },
      { name: "iconOnly", type: "boolean", required: false, default: "false", description: "Shows icon buttons with accessible labels and tooltips." },
      { name: "emptyText", type: "string", required: false, description: "Optional caller supplied text shown when the actions array is empty. When omitted, the empty cell stays blank." },
    ],
    code: `import React from "react";
import { GridActionsCell, type GridActionDefinition } from "@simplishelf/opscards";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ShareOutlinedIcon from "@mui/icons-material/ShareOutlined";
import LinkOutlinedIcon from "@mui/icons-material/LinkOutlined";
import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import ArchiveOutlinedIcon from "@mui/icons-material/ArchiveOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import "@simplishelf/opscards/style.css";

const standardActions: GridActionDefinition[] = [
  { key: "view", label: "View details", icon: <VisibilityOutlinedIcon />, onClick: () => console.log("View") },
  { key: "edit", label: "Edit order", icon: <EditOutlinedIcon />, onClick: () => console.log("Edit") },
  { key: "share", label: "Share", icon: <ShareOutlinedIcon />, textColor: "#2563eb", onClick: () => console.log("Share") },
  { key: "delete", label: "Delete", icon: <DeleteOutlineOutlinedIcon />, color: "error", onClick: () => console.log("Delete") },
];

const extendedActions: GridActionDefinition[] = [
  ...standardActions.slice(0, 3),
  { key: "link", label: "Copy link", icon: <LinkOutlinedIcon />, textColor: "#7c3aed", onClick: () => console.log("Copy link") },
  { key: "assign", label: "Assign", icon: <PersonAddAlt1OutlinedIcon />, textColor: "#0f766e", onClick: () => console.log("Assign") },
  { key: "archive", label: "Archive", icon: <ArchiveOutlinedIcon />, textColor: "#a16207", onClick: () => console.log("Archive") },
];

const exampleCardStyle = {
  width: "100%",
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
};

export default function GridActionsCellExample() {
  return <div style={{ width: "min(100%, 820px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 1fr))", gap: 14 }}>
    <div style={exampleCardStyle}><strong>Standard actions</strong><GridActionsCell actions={standardActions} /></div>
    <div style={exampleCardStyle}><strong>Extended actions</strong><GridActionsCell actions={extendedActions} /></div>
  </div>;
}`,
    render: () => <div style={gridActionsExamplesStyle}>
      <div style={gridActionsExampleCardStyle}><OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#52675b" }}>Standard actions</OpsText><GridActionsCell actions={gridActionExamples} /></div>
      <div style={gridActionsExampleCardStyle}><OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#52675b" }}>Extended actions · array order</OpsText><GridActionsCell actions={extendedGridActionExamples} /></div>
    </div>,
  },
  {
    id: "grid-data-cell",
    name: "GridDataCell",
    category: "Grid",
    description: "One reusable renderer for currency, date, date-time, email, and phone values. Type selects locale-aware formatting, the matching icon, and contact links.",
    tags: ["Currency", "Date", "Date Time", "Email", "Phone", "International"],
    props: [
      { name: "type", type: "'currency' | 'date' | 'datetime' | 'email' | 'phone'", required: true, description: "Selects the formatting and icon behavior." },
      { name: "value", type: "unknown", required: true, description: "Value or typed record to format." },
      { name: "row", type: "unknown", required: false, description: "Current row, used with options.currencyField." },
      { name: "options", type: "GridDataCellOptions", required: false, description: "Locale, time zone, currency, phone format, flags, and icon settings." },
      { name: "emptyText", type: "string", required: false, description: "Optional caller supplied fallback for missing or invalid values. When omitted, the cell stays blank." },
      { name: "countryCode", type: "string", required: false, description: "Country used to format national phone values." },
      { name: "showFlag", type: "boolean", required: false, description: "Shows the detected phone country flag." },
      { name: "title / ariaLabel", type: "string", required: false, description: "Caller supplied link tooltip and accessible label for email and phone values." },
    ],
    code: `import React from "react";
import { GridDataCell, OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const exampleCardStyle = { display: "grid", alignContent: "start", gap: 10, minWidth: 0, padding: 16, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fbfdfb" };

export default function GridDataCellExample() {
  return <div style={{ width: "min(100%, 980px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 14, padding: 20, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff" }}>
    <div style={exampleCardStyle}><OpsText kind="body" component="span">Currency</OpsText><GridDataCell type="currency" value={{ amount: 2450, currency: "USD" }} /></div>
    <div style={exampleCardStyle}><OpsText kind="body" component="span">Date</OpsText><GridDataCell type="date" value="2026-11-11T14:32:00Z" options={{ locale: "en-GB", timeZone: "Europe/London" }} /></div>
    <div style={exampleCardStyle}><OpsText kind="body" component="span">Date and time</OpsText><GridDataCell type="datetime" value="2026-11-11T14:32:00Z" options={{ locale: "en-US", timeZone: "America/New_York" }} /></div>
    <div style={exampleCardStyle}><OpsText kind="body" component="span">Email</OpsText><GridDataCell type="email" value="sofia.bennett@example.com" /></div>
    <div style={exampleCardStyle}><OpsText kind="body" component="span">Phone</OpsText><GridDataCell type="phone" value="+44 20 7946 0958" countryCode="GB" /></div>
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 980px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 14, padding: 20, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff" }}>
        {gridDataExamples.map(({ title, cell }) => <div key={title} style={{ display: "grid", alignContent: "start", gap: 10, minWidth: 0, padding: 16, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fbfdfb" }}><OpsText kind="body" component="span" sx={{ fontWeight: 700, color: "#52675b" }}>{title}</OpsText>{cell}</div>)}
      </div>
    ),
  },
  {
    id: "grid-metric-list",
    name: "GridMetricList",
    category: "Grid",
    description: "A vertical, one-column list of customizable operational metrics with per-item values, icons, icon colors, and text tones.",
    tags: ["Metrics", "Key Value", "Responsive"],
    props: [
      { name: "metrics", type: "GridMetric[]", required: true, description: "Pass any label and value, plus a custom ReactNode icon, optional iconColor, and value tone for each row." },
      { name: "className", type: "string", required: false, description: "Additional root class." },
    ],
    code: `import React from "react";
import { GridMetricList, type GridMetric } from "@simplishelf/opscards";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import "@simplishelf/opscards/style.css";

const metrics: GridMetric[] = [
  { label: "Open purchase orders", value: "28", icon: <ShoppingCartOutlinedIcon />, iconColor: "#2563eb", tone: "blue" },
  { label: "Items awaiting receipt", value: "1,248", icon: <Inventory2OutlinedIcon />, iconColor: "#17815a", tone: "green" },
  { label: "On-time fulfillment", value: "96.4%", icon: <TaskAltOutlinedIcon />, iconColor: "#0f766e", tone: "teal" },
  { label: "At-risk shipments", value: "7", icon: <LocalShippingOutlinedIcon />, iconColor: "#d97706", tone: "amber" },
];

export default function MetricListExample() {
  return <div style={{ width: "min(100%, 440px)", padding: 22, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff", boxShadow: "0 10px 28px rgb(28 56 38 / 7%)" }}>
    <GridMetricList metrics={metrics} />
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 440px)", padding: 22, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff", boxShadow: "0 10px 28px rgb(28 56 38 / 7%)" }}>
        <GridMetricList metrics={gridMetricExamples} />
      </div>
    ),
  },
  {
    id: "grid-assigned-created-by-cell",
    name: "GridAssignedCreatedByCell",
    category: "Grid",
    description: "Two-person assignment and audit cell with configurable titles, linked email, and creation date.",
    tags: ["Assignment", "Audit", "People", "Grid Cells"],
    props: [
      { name: "data / value", type: "GridAssignedCreatedByCellData | unknown", required: false, description: "Assigned and created-by person records, including optional email and createdAt values." },
      { name: "labels", type: "GridAssignedCreatedByCellLabels", required: false, description: "Caller-supplied section titles and optional placeholder strings for missing names or email addresses." },
      { name: "assignedTitle / createdTitle", type: "string", required: false, description: "Direct title overrides for the two sections." },
      { name: "showEmptyFields", type: "boolean", required: false, default: "true", description: "Show placeholders for missing people and email values." },
    ],
    dataSchema: {
      name: "GridAssignedCreatedByCellProps",
      description: "Person records and all section/empty-state text are caller supplied. Omitted labels leave empty fields visually blank.",
      typescriptInterface: `export interface GridAuditPersonData {
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  loginName?: string | null;
  createdAt?: string | Date | null;
}

export interface GridAssignedCreatedByCellData {
  assignedTo?: GridAuditPersonData | string | null;
  createdBy?: GridAuditPersonData | string | null;
}

export interface GridAssignedCreatedByCellLabels {
  assignedTitle?: string;
  createdTitle?: string;
  emptyName?: string;
  emptyEmail?: string;
}

export interface GridAssignedCreatedByCellProps {
  data?: GridAssignedCreatedByCellData | null;
  value?: unknown;
  labels?: GridAssignedCreatedByCellLabels;
  assignedTitle?: string;
  createdTitle?: string;
  showEmptyFields?: boolean;
  className?: string;
  testId?: string;
}`,
      fields: [
        { name: "data.assignedTo / data.createdBy", type: "GridAuditPersonData | string | null", required: false, description: "Person identity. String values are treated as names." },
        { name: "person.name / firstName / lastName", type: "string", required: false, description: "Person name fields; a display name is composed from firstName and lastName when needed." },
        { name: "person.email / loginName", type: "string", required: false, description: "Email or login address, rendered as a mail link." },
        { name: "data.createdBy.createdAt", type: "string | Date", required: false, description: "Creation timestamp formatted by GridDataCell's datetime formatter." },
        { name: "labels.assignedTitle / labels.createdTitle", type: "string", required: false, description: "Section headings for assigned and created-by records." },
        { name: "labels.emptyName / labels.emptyEmail", type: "string", required: false, description: "Caller-owned placeholder text for missing identity fields; omitted values leave the field blank." },
        { name: "showEmptyFields", type: "boolean", required: false, default: "true", description: "Whether to retain empty person sections." },
      ],
    },
    code: `import React from "react";
import { GridAssignedCreatedByCell, type GridAssignedCreatedByCellProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: GridAssignedCreatedByCellProps = ${JSON.stringify(gridAssignedCreatedProps, null, 2)};
const surfaceStyle: React.CSSProperties = ${JSON.stringify(gridAssignedCreatedSurface, null, 2)};

export default function GridAssignedCreatedByCellExample() {
  return <div style={surfaceStyle}><GridAssignedCreatedByCell {...props} /></div>;
}`,
    render: () => <div style={gridAssignedCreatedSurface}><GridAssignedCreatedByCell {...gridAssignedCreatedProps} /></div>,
  },
  {
    id: "grid-resource-chips-cell",
    name: "GridResourceChipsCell",
    category: "Grid",
    description: "Configurable resource chips with per-item colors, icons, counters, click handlers, and a selectable number of chips per row.",
    tags: ["Resources", "Chips", "Counters", "Grid Cells"],
    props: [
      { name: "resources", type: "GridResourceChipData[]", required: true, description: "Each resource defines its label, optional count, color, icon, title, disabled state, and click handler." },
      { name: "chipsPerRow", type: "number", required: false, default: "3", description: "Maximum number of resource chips in each row." },
      { name: "emptyText", type: "string", required: false, description: "Optional caller supplied fallback for an empty resources array. When omitted, the cell stays blank." },
    ],
    dataSchema: {
      name: "GridResourceChipsCellProps",
      description: "Resource display records are JSON-friendly; optional icon and click handler values can be supplied by the consuming application.",
      typescriptInterface: `export type GridResourceKind = "products" | "shipments" | "financials" | "payments" | "pdf" | "attachments";

export interface GridResourceChipData {
  key: string;
  label: string;
  kind?: GridResourceKind;
  count?: number;
  color?: string;
  icon?: React.ReactNode;
  variant?: "soft" | "outlined" | "solid";
  title?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export interface GridResourceChipsCellProps {
  resources: readonly GridResourceChipData[];
  chipsPerRow?: number;
  emptyText?: string;
  className?: string;
  testId?: string;
}`,
      fields: [
        { name: "resources", type: "GridResourceChipData[]", required: true, description: "Resource chips in displayed order. This example passes six records." },
        { name: "resources[].key", type: "string", required: true, description: "Stable key and test-id suffix." },
        { name: "resources[].label", type: "string", required: true, description: "Visible resource name and base accessible label." },
        { name: "resources[].kind", type: "GridResourceKind", required: false, description: "Selects the conventional icon and default color for a resource category. Explicit icon and color props override those appearance defaults." },
        { name: "resources[].count", type: "number", required: false, description: "Optional count rendered with locale number formatting." },
        { name: "resources[].color / variant / icon", type: "string / GridChipVariant / ReactNode", required: false, description: "Optional visual overrides for color, surface style, or icon." },
        { name: "resources[].title", type: "string", required: false, description: "Tooltip text. When omitted, the supplied resource label is used." },
        { name: "resources[].disabled / onClick", type: "boolean / () => void", required: false, description: "Disables the item or handles its click. Omit onClick to render it as a non-interactive chip." },
        { name: "chipsPerRow", type: "number", required: false, default: "3", description: "Layout-only maximum column count; clamped to the supported grid range." },
        { name: "emptyText", type: "string", required: false, description: "Optional caller-provided text when resources is empty. Omit to leave the cell blank." },
      ],
    },
    code: `import React from "react";
import { GridResourceChipsCell, type GridResourceChipsCellProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: GridResourceChipsCellProps = ${JSON.stringify(gridResourceChipsProps, null, 2)};
const surfaceStyle: React.CSSProperties = ${JSON.stringify(gridResourceChipsSurface, null, 2)};

export default function GridResourceChipsCellExample() {
  return <div style={surfaceStyle}><GridResourceChipsCell {...props} /></div>;
}`,
    render: () => <div style={gridResourceChipsSurface}><GridResourceChipsCell {...gridResourceChipsProps} /></div>,
  },
  {
    id: "grid-company-details-cell",
    name: "GridCompanyDetailsCell",
    category: "Grid",
    description: "Company profile renderer with optional logo, role, employee count, and compact revenue chips.",
    tags: ["Company", "CRM", "Metrics", "Grid Cells"],
    props: [
      { name: "data / value", type: "GridCompanyDetailsData | string", required: true, description: "Company name, optional logo, role, employee count, and revenue." },
      { name: "labels", type: "GridCompanyDetailsCellLabels", required: false, description: "Optional metric captions. Omitted captions are not generated; direct employeeLabel or revenueLabel props override these values." },
      { name: "employeeLabel / revenueLabel", type: "string", required: false, description: "Optional direct caption overrides for the employee and revenue metrics." },
      { name: "currency", type: "string", required: false, description: "ISO 4217 code for currency formatting. Without a currency, revenue is rendered as a compact number." },
      { name: "locale", type: "string", required: false, description: "BCP 47 locale for numeric formatting." },
      { name: "emptyText", type: "string", required: false, description: "Optional caller-supplied text when the company record contains no displayable values. Omit it to render an empty cell." },
      { name: "showLogo", type: "boolean", required: false, default: "true", description: "Show the company logo or a business icon fallback." },
    ],
    dataSchema: {
      name: "GridCompanyDetailsCellProps",
      description: "Company identity and metrics are supplied as business data; captions and numeric formatting options are supplied independently.",
      typescriptInterface: `export interface GridCompanyDetailsData {
  company?: string | null;
  companyName?: string | null;
  name?: string | null;
  title?: string | null;
  jobTitle?: string | null;
  role?: string | null;
  companySize?: number | string | null;
  employeeCount?: number | string | null;
  employees?: number | string | null;
  annualRevenue?: number | string | null;
  revenue?: number | string | null;
  logoUrl?: string | null;
  website?: string | null;
}

export interface GridCompanyDetailsCellLabels {
  employeeLabel?: string;
  revenueLabel?: string;
}

export interface GridCompanyDetailsCellProps {
  data?: GridCompanyDetailsData | string | null;
  value?: unknown;
  labels?: GridCompanyDetailsCellLabels;
  employeeLabel?: string;
  revenueLabel?: string;
  emptyText?: string;
  currency?: string;
  locale?: string;
  companyColor?: string;
  metricsColor?: string;
  showLogo?: boolean;
  className?: string;
  testId?: string;
}`,
      fields: [
        { name: "data / value", type: "GridCompanyDetailsData | string", required: false, description: "Provide either data or value. The renderer supports common alternate company-name, role, size, and revenue property names." },
        { name: "data.company / companyName / name", type: "string | null", required: false, description: "Company display name. The first non-empty supplied value is used." },
        { name: "data.title / jobTitle / role", type: "string | null", required: false, description: "Optional role or job title shown with the company identity." },
        { name: "data.companySize / employeeCount / employees", type: "number | string | null", required: false, description: "Optional employee count. The first non-empty value is displayed." },
        { name: "data.annualRevenue / revenue", type: "number | string | null", required: false, description: "Optional annual revenue; numeric values use the supplied currency and locale." },
        { name: "data.logoUrl", type: "string | null", required: false, description: "Optional company logo URL. A static business icon is used when no logo exists." },
        { name: "labels.employeeLabel / labels.revenueLabel", type: "string", required: false, description: "Captions for employee count and annual revenue. No captions are generated when omitted." },
        { name: "emptyText", type: "string", required: false, description: "Caller-owned empty record text. Omit to show no text when all company data is empty." },
        { name: "currency / locale", type: "string", required: false, description: "Numeric display formatting options. Currency is optional; locale defaults to the runtime formatter locale." },
        { name: "showLogo", type: "boolean", required: false, default: "true", description: "Shows the company logo or the static icon fallback." },
      ],
    },
    code: `import React from "react";
import { GridCompanyDetailsCell, type GridCompanyDetailsCellProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: GridCompanyDetailsCellProps = ${JSON.stringify(gridCompanyDetailsProps, null, 2)};
const surfaceStyle: React.CSSProperties = ${JSON.stringify(gridCompanyDetailsSurface, null, 2)};

export default function GridCompanyDetailsCellExample() {
  return <div style={surfaceStyle}><GridCompanyDetailsCell {...props} /></div>;
}`,
    render: () => <div style={gridCompanyDetailsSurface}><GridCompanyDetailsCell {...gridCompanyDetailsProps} /></div>,
  },
  {
    id: "attachment-card",
    name: "AttachmentCard",
    category: "Grid",
    description: "Operational card for displaying an attached document, image, spreadsheet, or archive with automatic file-type detection, badge, formatted size, and download/preview actions.",
    tags: ["Attachment", "Files", "Documents", "PDF", "Download", "Grid"],
    props: [
      { name: "attachment", type: "AttachmentItem | string | unknown", required: false, description: "Attachment record or URL string." },
      { name: "name / fileName", type: "string", required: false, description: "Explicit filename override shown as the card title." },
      { name: "fileType / mimeType", type: "string", required: false, description: "File format or MIME type used for automatic icon and badge resolution." },
      { name: "fileSize / size", type: "number | string", required: false, description: "File size in bytes (formatted automatically) or preformatted string." },
      { name: "url / downloadUrl", type: "string", required: false, description: "Direct download URL for the file link." },
      { name: "uploadedAt", type: "string | number | Date", required: false, description: "Optional timestamp of file upload rendered in metadata." },
      { name: "uploadedBy", type: "string", required: false, description: "Optional uploader name shown in the metadata line." },
      { name: "variant", type: "'card' | 'compact' | 'row'", required: false, default: "'card'", description: "Visual presentation layout style." },
      { name: "icon", type: "ReactNode", required: false, description: "Optional custom icon overriding the automatic file-type icon." },
      { name: "labels", type: "AttachmentCardLabels", required: false, description: "Optional custom action and fallback text strings." },
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "Locale for numeric and date formatting." },
      { name: "onDownload", type: "(item: AttachmentItem) => void", required: false, description: "Callback invoked when download button is clicked." },
      { name: "onPreview", type: "(item: AttachmentItem) => void", required: false, description: "Optional callback showing preview button." },
      { name: "onRemove", type: "(item: AttachmentItem) => void", required: false, description: "Optional callback showing delete button." },
      { name: "disabled", type: "boolean", required: false, default: "false", description: "Disables action buttons." },
    ],
    dataSchema: {
      name: "AttachmentCardProps",
      description: "Attachment item data structure with auto-detected file categories (PDF, Image, Spreadsheet, ZIP, DOC, CODE) and flexible metadata.",
      typescriptInterface: `export interface AttachmentItem {
  id?: string | number;
  fileName?: string;
  name?: string;
  title?: string;
  url?: string;
  downloadUrl?: string;
  fileType?: string;
  mimeType?: string;
  fileSize?: number | string;
  uploadedAt?: string | number | Date;
  uploadedBy?: string;
  previewUrl?: string;
  thumbnailUrl?: string;
  [key: string]: unknown;
}

export interface AttachmentCardLabels {
  fallbackName?: string;
  download?: string;
  preview?: string;
  remove?: string;
  emptyText?: string;
}`,
      fields: [
        { name: "attachment", type: "AttachmentItem | string | unknown", required: false, description: "Primary attachment record or URL string." },
        { name: "variant", type: "'card' | 'compact' | 'row'", required: false, default: "'card'", description: "Card presentation variant." },
        { name: "onDownload", type: "(item: AttachmentItem) => void", required: false, description: "Download action handler." },
        { name: "onPreview", type: "(item: AttachmentItem) => void", required: false, description: "Preview action handler." },
        { name: "onRemove", type: "(item: AttachmentItem) => void", required: false, description: "Delete action handler." },
      ],
    },
    code: `import React, { useState } from "react";
import { AttachmentCard, type AttachmentItem } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const sampleFile: AttachmentItem = {
  fileName: "commercial_invoice_PO-1001.pdf",
  fileType: "application/pdf",
  fileSize: 245760,
  url: "https://example.com/files/invoice_PO-1001.pdf",
  uploadedAt: "2026-11-18T09:30:00Z",
  uploadedBy: "Alex Vance",
};

export default function AttachmentCardExample() {
  const [downloading, setDownloading] = useState(false);

  return (
    <div style={{ maxWidth: 380 }}>
      <AttachmentCard
        attachment={sampleFile}
        onDownload={(file) => {
          setDownloading(true);
          setTimeout(() => setDownloading(false), 2000);
        }}
        onPreview={(file) => alert(\`Previewing \${file.fileName}\`)}
      />
      {downloading && <p style={{ fontSize: "0.8rem", color: "#087d58" }}>Downloading file...</p>}
    </div>
  );
}`,
    render: () => <AttachmentCardInteractiveShowcase />,
  },
  {
    id: "attachment-cards",
    name: "AttachmentCards",
    category: "Grid",
    description: "Responsive collection of AttachmentCards supporting grid, list, or flex layouts with built-in empty states and event delegation.",
    tags: ["Attachments", "File List", "Collection", "Documents", "Grid"],
    props: [
      { name: "attachments", type: "readonly unknown[]", required: true, description: "List of attachment records or file URL strings." },
      { name: "layout", type: "'grid' | 'list' | 'flex'", required: false, default: "'grid'", description: "Responsive grid, vertical list, or flex container layout." },
      { name: "variant", type: "'card' | 'compact' | 'row'", required: false, default: "'card'", description: "Layout variant applied to each item card." },
      { name: "labels", type: "AttachmentCardLabels", required: false, description: "Shared labels for download, preview, and empty state." },
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "Locale for number and date formatting." },
      { name: "emptyContent", type: "ReactNode", required: false, description: "Custom React node shown when attachments list is empty." },
      { name: "onDownload", type: "(item: AttachmentItem, index: number) => void", required: false, description: "Download callback receiving item and index." },
      { name: "onPreview", type: "(item: AttachmentItem, index: number) => void", required: false, description: "Preview callback receiving item and index." },
      { name: "onRemove", type: "(item: AttachmentItem, index: number) => void", required: false, description: "Remove callback receiving item and index." },
    ],
    code: `import React, { useState } from "react";
import { AttachmentCards, type AttachmentItem } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const attachments: AttachmentItem[] = [
  { fileName: "commercial_invoice_PO-1001.pdf", fileSize: 245760, url: "#" },
  { fileName: "freight_bol_manifest.xlsx", fileSize: 1258291, url: "#" },
  { fileName: "dock_cargo_inspection_proof.png", fileSize: 3984588, url: "#" },
  { fileName: "customs_export_bundle.zip", fileSize: 8808038, url: "#" },
];

export default function AttachmentCardsExample() {
  const [items, setItems] = useState(attachments);

  return (
    <AttachmentCards
      attachments={items}
      layout="grid"
      onDownload={(file) => alert(\`Downloading \${file.fileName}\`)}
      onRemove={(_, index) => setItems((prev) => prev.filter((_, i) => i !== index))}
    />
  );
}`,
    render: () => <AttachmentCardsGridInteractiveShowcase />,
  },
];

const sampleAttachmentsShowcase: AttachmentItem[] = [
  {
    id: "att-1",
    fileName: "commercial_invoice_PO-1001.pdf",
    fileType: "application/pdf",
    fileSize: 245760,
    url: "https://example.com/files/commercial_invoice_PO-1001.pdf",
    uploadedAt: "2026-11-18T09:30:00Z",
    uploadedBy: "Alex Vance",
  },
  {
    id: "att-2",
    fileName: "freight_bol_manifest.xlsx",
    fileType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    fileSize: 1258291,
    url: "https://example.com/files/freight_bol_manifest.xlsx",
    uploadedAt: "2026-11-19T14:15:00Z",
    uploadedBy: "Logistics Desk",
  },
  {
    id: "att-3",
    fileName: "dock_cargo_inspection_proof.png",
    fileType: "image/png",
    fileSize: 3984588,
    url: "https://example.com/files/dock_cargo_inspection_proof.png",
    uploadedAt: "2026-11-20T11:05:00Z",
    uploadedBy: "Marcus Reed",
  },
  {
    id: "att-4",
    fileName: "customs_export_bundle.zip",
    fileType: "application/zip",
    fileSize: 8808038,
    url: "https://example.com/files/customs_export_bundle.zip",
    uploadedAt: "2026-11-21T16:45:00Z",
    uploadedBy: "Customs Broker",
  },
  {
    id: "att-5",
    fileName: "vendor_sla_terms_2026.docx",
    fileType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    fileSize: 524288,
    url: "https://example.com/files/vendor_sla_terms_2026.docx",
    uploadedAt: "2026-11-22T08:20:00Z",
    uploadedBy: "Procurement Desk",
  },
  {
    id: "att-6",
    fileName: "dispatch_webhook_audit.json",
    fileType: "application/json",
    fileSize: 43008,
    url: "https://example.com/files/dispatch_webhook_audit.json",
    uploadedAt: "2026-11-22T12:00:00Z",
    uploadedBy: "API Gateway",
  },
];

function AttachmentCardInteractiveShowcase(): JSX.Element {
  const [lastAction, setLastAction] = useState<string | null>(null);

  return (
    <div style={{ width: "min(100%, 980px)", display: "grid", gap: 20 }}>
      {lastAction && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderRadius: 10, background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#065f43", fontSize: "0.85rem", fontWeight: 600 }}>
          <span>{lastAction}</span>
          <button type="button" onClick={() => setLastAction(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#065f43", fontWeight: 700 }}>✕</button>
        </div>
      )}

      <div>
        <div style={{ marginBottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <OpsText kind="heading" component="h4" sx={{ color: "#164e3f", fontSize: "1.05rem" }}>
            Single AttachmentCard Examples
          </OpsText>
          <span style={{ fontSize: "0.8rem", color: "#64748b" }}>Supported variants: Card, Compact, and Row</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 14 }}>
          <AttachmentCard
            attachment={sampleAttachmentsShowcase[0]}
            onDownload={(item) => setLastAction(`Downloading ${item.fileName}...`)}
            onPreview={(item) => setLastAction(`Previewing ${item.fileName}...`)}
          />
          <AttachmentCard
            attachment={sampleAttachmentsShowcase[2]}
            onDownload={(item) => setLastAction(`Downloading ${item.fileName}...`)}
            onPreview={(item) => setLastAction(`Previewing ${item.fileName}...`)}
          />
          <AttachmentCard
            attachment={sampleAttachmentsShowcase[3]}
            onDownload={(item) => setLastAction(`Downloading ${item.fileName}...`)}
            onPreview={(item) => setLastAction(`Previewing ${item.fileName}...`)}
          />
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))", gap: 16 }}>
        <div>
          <OpsText kind="heading" component="h4" sx={{ color: "#164e3f", fontSize: "0.95rem", marginBottom: 10 }}>
            Compact Variant (Sidebar / Dense Lists)
          </OpsText>
          <AttachmentCard
            variant="compact"
            attachment={sampleAttachmentsShowcase[1]}
            onDownload={(item) => setLastAction(`Downloading ${item.fileName}...`)}
            onPreview={(item) => setLastAction(`Previewing ${item.fileName}...`)}
          />
        </div>

        <div>
          <OpsText kind="heading" component="h4" sx={{ color: "#164e3f", fontSize: "0.95rem", marginBottom: 10 }}>
            Row Variant (Horizontal Data Rows)
          </OpsText>
          <AttachmentCard
            variant="row"
            attachment={sampleAttachmentsShowcase[4]}
            onDownload={(item) => setLastAction(`Downloading ${item.fileName}...`)}
            onPreview={(item) => setLastAction(`Previewing ${item.fileName}...`)}
          />
        </div>
      </div>
    </div>
  );
}

function AttachmentCardsGridInteractiveShowcase(): JSX.Element {
  const [items, setItems] = useState<AttachmentItem[]>(sampleAttachmentsShowcase);
  const [notification, setNotification] = useState<string | null>(null);

  const handleRemove = (_item: AttachmentItem, index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
    setNotification(`Removed ${_item.fileName}`);
  };

  const handleReset = () => {
    setItems(sampleAttachmentsShowcase);
    setNotification("Reset sample attachments.");
  };

  return (
    <div style={{ width: "min(100%, 980px)", display: "grid", gap: 16 }}>
      {notification && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderRadius: 10, background: "#f0f9ff", border: "1px solid #bae6fd", color: "#0369a1", fontSize: "0.85rem", fontWeight: 600 }}>
          <span>{notification}</span>
          <button type="button" onClick={() => setNotification(null)} style={{ background: "none", border: "none", cursor: "pointer", color: "#0369a1", fontWeight: 700 }}>✕</button>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: "0.85rem", color: "#52675b", fontWeight: 600 }}>
          {items.length} {items.length === 1 ? "file" : "files"} attached
        </span>
        {items.length < sampleAttachmentsShowcase.length && (
          <button
            type="button"
            onClick={handleReset}
            style={{
              padding: "6px 12px",
              borderRadius: 8,
              border: "1px solid #cfe8d5",
              background: "#edf8f0",
              color: "#087d58",
              fontSize: "0.8rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Reset All
          </button>
        )}
      </div>

      <AttachmentCards
        attachments={items}
        layout="grid"
        onDownload={(item) => setNotification(`Downloading ${item.fileName}...`)}
        onPreview={(item) => setNotification(`Opening preview for ${item.fileName}...`)}
        onRemove={handleRemove}
      />
    </div>
  );
}

gridComponents.push(...additionalGridComponents);

export const gridCategory: FeatureGroup = {
  id: "Grid",
  name: "Data Grid & Tables",
  icon: "table",
  badge: `${gridComponents.length} Components`,
  description: "Reusable identity, contact, external-ID, assignment, address, resource, metric, status, date, currency, overlay, and JSON components for operational data grids.",
  components: gridComponents,
};
