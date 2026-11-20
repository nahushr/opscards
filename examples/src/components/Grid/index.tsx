import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  GridChip,
  GridActionsCell,
  GridAuditCell,
  GridDataCell,
  GridPackageDetailsCell,
  GridProductDetailsCell,
  GridPurchaseOrderCell,
  GridShippingAddressCell,
  GridAssignedCreatedByCell,
  GridResourceChipsCell,
  GridCompanyDetailsCell,
  GridUserDetailsCell,
  GridMetricList,
  GridNoRowsOverlay,
  SuperDataGridLoadingOverlay,
  TableAsJson,
  SheetIngestIdCard,
} from "@simplishelf/opscards";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import TaskAltOutlinedIcon from "@mui/icons-material/TaskAltOutlined";
import { OpsText } from "@simplishelf/opscards";
import { sampleGridAddresses, sampleGridAssignedCreated, sampleGridAudit, sampleGridCompany, sampleGridIngestIds, sampleGridPackageDetails, sampleGridProductDetails, sampleGridProductVariants, sampleGridPurchaseOrder, sampleGridResources, sampleGridShippingAddress, sampleGridUser, sampleJsonData } from "./data";

const gridChipExamples = [
  { title: "Standard chip", chip: <GridChip label="Ready to ship" color="#17815a" /> },
  { title: "Counter chip", chip: <GridChip kind="count" value={128} countLabel="Products" color="#2563eb" /> },
  { title: "Dual chip", chip: <GridChip kind="dual" segments={[{ label: "On hand", value: 128, color: "#7c3aed" }, { label: "Reserved", value: 16, color: "#d97706" }]} /> },
  { title: "Outlined chip", chip: <GridChip label="Needs review" color="#be123c" variant="outlined" /> },
  { title: "Inventory icon", chip: <GridChip label="In stock" color="#0f766e" leadingIcon={<Inventory2OutlinedIcon />} /> },
  { title: "Courier icon", chip: <GridChip label="Priority freight" color="#075985" variant="solid" leadingIcon={<LocalShippingOutlinedIcon />} /> },
  { title: "Distribution centers", chip: <GridChip kind="addresses" value={sampleGridAddresses} /> },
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
  { key: "duplicate", label: "Duplicate", icon: <ContentCopyOutlinedIcon fontSize="small" />, onClick: () => console.log("Duplicate order") },
  { key: "delete", label: "Delete", icon: <DeleteOutlineOutlinedIcon fontSize="small" />, color: "error" as const, onClick: () => console.log("Delete order") },
];

const gridActionsExampleCardStyle = {
  width: "min(100%, 380px)",
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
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
      { name: "items", type: "GridChipItem[]", required: false, description: "Optional tag items for list chips; value can be used instead." },
      { name: "variant", type: "'soft' | 'outlined' | 'solid'", required: false, default: "'soft'", description: "Chip surface treatment." },
      { name: "leadingIcon", type: "ReactNode", required: false, description: "Optional icon before the label." },
      { name: "dot", type: "boolean", required: false, default: "false", description: "Shows a leading status dot." },
      { name: "onClick", type: "MouseEventHandler<HTMLButtonElement>", required: false, description: "Makes the chip interactive." },
    ],
    code: `import React from "react";
import { GridChip } from "@simplishelf/opscards";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import { OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const exampleCardStyle = { display: "grid", alignContent: "start", gap: 12, minWidth: 0, padding: 16, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" };

export default function GridChipExample() {
  return (
    <div style={{ width: "min(100%, 980px)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 220px), 1fr))", gap: 14, padding: 20, border: "1px solid #e2ebe4", borderRadius: 18, background: "#f8fbf8" }}>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Standard chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="Ready to ship" color="#17815a" /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Counter chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip kind="count" value={128} countLabel="Products" color="#2563eb" /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Dual chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip kind="dual" segments={[{ label: "On hand", value: 128, color: "#7c3aed" }, { label: "Reserved", value: 16, color: "#d97706" }]} /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Outlined chip</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="Needs review" color="#be123c" variant="outlined" /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Inventory icon</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="In stock" color="#0f766e" leadingIcon={<Inventory2OutlinedIcon />} /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Courier icon</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip label="Priority freight" color="#075985" variant="solid" leadingIcon={<LocalShippingOutlinedIcon />} /></div></div>
      <div style={exampleCardStyle}><OpsText kind="body" component="span">Distribution centers</OpsText><div style={{ display: "flex", minHeight: 36, alignItems: "center" }}><GridChip kind="addresses" value={${JSON.stringify(sampleGridAddresses, null, 2)}} /></div></div>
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
      { name: "title", type: "string", required: false, default: "'No records found'", description: "Headline." },
      { name: "description", type: "string", required: false, description: "Guidance message." },
    ],
    code: `import React from "react";
import { GridNoRowsOverlay } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function GridNoRowsOverlayExample() {
  return (
    <div style={{ height: 260, width: "fit-content", maxWidth: "100%", position: "relative" }}>
      <GridNoRowsOverlay
        title="No purchase orders match your filters"
        description="Try adjusting your status or date range criteria."
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ height: 260, width: "fit-content", maxWidth: "100%", position: "relative" }}>
        <GridNoRowsOverlay
          title="No purchase orders match your filters"
          description="Try adjusting your status or date range criteria."
        />
      </div>
    ),
  },
  {
    id: "super-data-grid-loading-overlay",
    name: "SuperDataGridLoadingOverlay",
    category: "Grid",
    description: "Grid progress overlay displaying pulsing indeterminate shimmer bar and loading message.",
    tags: ["Loading", "Progress", "Shimmer"],
    props: [
      { name: "label", type: "string", required: false, default: "'Fetching details'", description: "Loading label." },
    ],
    code: `import React from "react";
import { SuperDataGridLoadingOverlay } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function LoadingOverlayExample() {
  return (
    <div style={{ height: 200, width: "fit-content", maxWidth: "100%", position: "relative" }}>
      <SuperDataGridLoadingOverlay label="Fetching 1,420 product records..." />
    </div>
  );
}`,
    render: () => (
      <div style={{ height: 200, width: "fit-content", maxWidth: "100%", position: "relative" }}>
        <SuperDataGridLoadingOverlay label="Fetching 1,420 product records..." />
      </div>
    ),
  },
  {
    id: "table-as-json",
    name: "TableAsJson",
    category: "Grid",
    description: "Interactive JSON viewer modal/panel formatting raw table records with syntax highlighting and copy button.",
    tags: ["JSON", "Raw Data", "Inspector"],
    props: [
      { name: "data", type: "any", required: true, description: "JSON data payload." },
    ],
    code: `import React from "react";
import { TableAsJson } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data = ${JSON.stringify(sampleJsonData, null, 2)};

export default function TableAsJsonExample() {
  return (
    <div style={{ width: "min(100%, 1120px)", maxWidth: "100%" }}>
      <TableAsJson title="Purchase order payload" data={data} />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "min(100%, 1120px)", maxWidth: "100%" }}>
        <TableAsJson title="Purchase order payload" data={sampleJsonData} />
      </div>
    ),
  },
  {
    id: "sheet-ingest-id-card",
    name: "SheetIngestIdCard",
    category: "Grid",
    description: "The standalone identifier card displayed inside SheetIngestIdPopover, with a total and readable ID list.",
    tags: ["UUID", "Identifier Card", "Popover Content"],
    props: [
      { name: "values", type: "readonly (string | number)[]", required: false, description: "IDs displayed in the popover." },
      { name: "id", type: "string | number", required: false, description: "Single ID shorthand." },
      { name: "label", type: "string", required: true, description: "Heading for the IDs." },
      { name: "title", type: "string", required: false, description: "Custom card title. Defaults to the label followed by IDs." },
      { name: "subtitle", type: "string", required: false, description: "Optional supporting text below the title." },
      { name: "className", type: "string", required: false, description: "Additional root class." },
    ],
    code: `import React from "react";
import { SheetIngestIdCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const ids = ${JSON.stringify(sampleGridIngestIds, null, 2)};

export default function SheetIngestIdCardExample() {
  return <SheetIngestIdCard label="PO UUID" title="Purchase order identifiers" subtitle="IDs associated with this procurement batch" values={ids} />;
}`,
    render: () => <SheetIngestIdCard label="PO UUID" title="Purchase order identifiers" subtitle="IDs associated with this procurement batch" values={sampleGridIngestIds} />,
  },
];

const additionalGridComponents: ComponentDoc[] = [
  {
    id: "grid-actions-cell",
    name: "GridActionsCell",
    category: "Grid",
    description: "Reusable row actions with PolyForm buttons, two per row by default, optional icons, tooltips, and click handlers.",
    tags: ["Actions", "Buttons", "Rows", "PolyForm"],
    props: [
      { name: "actions", type: "GridActionDefinition[]", required: true, description: "Actions to render. Each action has a key, label, and optional icon, handler, href, and status." },
      { name: "layout", type: "'grid' | 'inline' | 'compact'", required: false, default: "'grid'", description: "Grid displays two actions per row; inline and compact keep the actions on one line." },
      { name: "iconOnly", type: "boolean", required: false, default: "false", description: "Shows icon buttons with accessible labels and tooltips." },
      { name: "emptyText", type: "string", required: false, default: "'—'", description: "Text shown when the actions array is empty." },
    ],
    code: `import React from "react";
import { GridActionsCell, type GridActionDefinition } from "@simplishelf/opscards";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import "@simplishelf/opscards/style.css";

const actions: GridActionDefinition[] = [
  { key: "view", label: "View details", icon: <VisibilityOutlinedIcon />, onClick: () => console.log("View") },
  { key: "edit", label: "Edit order", icon: <EditOutlinedIcon />, onClick: () => console.log("Edit") },
  { key: "duplicate", label: "Duplicate", icon: <ContentCopyOutlinedIcon />, onClick: () => console.log("Duplicate") },
  { key: "delete", label: "Delete", icon: <DeleteOutlineOutlinedIcon />, color: "error", onClick: () => console.log("Delete") },
];

const exampleCardStyle = {
  width: "min(100%, 380px)",
  padding: 18,
  border: "1px solid #e2ebe4",
  borderRadius: 16,
  background: "#fff",
  boxShadow: "0 8px 24px rgb(28 56 38 / 7%)",
};

export default function GridActionsCellExample() {
  return <div style={exampleCardStyle}><GridActionsCell actions={actions} /></div>;
}`,
    render: () => <div style={gridActionsExampleCardStyle}><GridActionsCell actions={gridActionExamples} /></div>,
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
      { name: "countryCode", type: "string", required: false, description: "Country used to format national phone values." },
      { name: "showFlag", type: "boolean", required: false, description: "Shows the detected phone country flag." },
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
    id: "grid-user-details-cell",
    name: "GridUserDetailsCell",
    category: "Grid",
    description: "User contact and address renderer for data-grid columns, with an avatar, linked contact details, and address chips. The component has no card wrapper.",
    tags: ["User", "Contact", "Avatar", "Addresses", "Grid Cells"],
    props: [
      { name: "user", type: "GridUserDetailsCellData", required: false, description: "User name, email, phone, avatar, and address fields." },
      { name: "addresses", type: "unknown", required: false, description: "Address object or list, overriding addresses on the user data." },
      { name: "showAvatar", type: "boolean", required: false, default: "true", description: "Shows the user's photo or initials." },
      { name: "showPhone", type: "boolean", required: false, default: "true", description: "Shows a linked, country-aware phone number." },
      { name: "showAddress", type: "boolean", required: false, default: "true", description: "Shows available addresses as the shared GridChip address chips." },
      { name: "emptyText", type: "string", required: false, default: "'—'", description: "Text shown when the user data has no displayable fields." },
    ],
    code: `import React from "react";
import { GridUserDetailsCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const user = ${JSON.stringify(sampleGridUser, null, 2)};

export default function GridUserDetailsCellExample() {
  return <div style={{ width: "min(100%, 620px)", padding: 22, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff", boxShadow: "0 10px 28px rgb(28 56 38 / 7%)" }}>
    <GridUserDetailsCell user={user} />
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 620px)", padding: 22, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff", boxShadow: "0 10px 28px rgb(28 56 38 / 7%)" }}>
        <GridUserDetailsCell user={sampleGridUser} />
      </div>
    ),
  },
  {
    id: "grid-audit-cell",
    name: "GridAuditCell",
    category: "Grid",
    description: "Cardless audit renderer for an actor and timestamp, ready for created, updated, or modified columns.",
    tags: ["Audit", "Created By", "Updated By", "Date Time", "Grid Cells"],
    props: [
      { name: "actor", type: "GridUserDetailsCellData | string", required: false, description: "Name and email associated with the audited change." },
      { name: "timestamp", type: "string | number | Date", required: false, description: "Timestamp formatted using the selected locale and time zone." },
      { name: "formattedTimestamp", type: "string", required: false, description: "Optional preformatted date label for preserving a host grid's display format." },
      { name: "locale", type: "string", required: false, default: "'en-US'", description: "Locale used for the timestamp." },
      { name: "timeZone", type: "string", required: false, default: "'UTC'", description: "IANA time zone used for the timestamp." },
      { name: "emptyText", type: "string", required: false, default: "'—'", description: "Fallback for a missing actor or timestamp." },
    ],
    code: `import React from "react";
import { GridAuditCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const audit = ${JSON.stringify(sampleGridAudit, null, 2)};

export default function GridAuditCellExample() {
  return <div style={{ width: "min(100%, 560px)", display: "grid", gap: 12, padding: 22, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff", boxShadow: "0 10px 28px rgb(28 56 38 / 7%)" }}>
    <GridAuditCell actor={audit.actor} timestamp={audit.timestamp} />
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 560px)", display: "grid", gap: 12, padding: 22, border: "1px solid #e2ebe4", borderRadius: 18, background: "#fff", boxShadow: "0 10px 28px rgb(28 56 38 / 7%)" }}>
        <GridAuditCell actor={sampleGridAudit.actor} timestamp={sampleGridAudit.timestamp} />
      </div>
    ),
  },
  {
    id: "grid-package-details-cell",
    name: "GridPackageDetailsCell",
    category: "Grid",
    description: "Compact package identity renderer with the shared clickable image gallery, customizable type chip, and dimensions. It intentionally has no card wrapper.",
    tags: ["Packages", "Images", "Dimensions", "Grid Cells"],
    props: [
      { name: "title", type: "string", required: false, description: "Package title displayed beside the image." },
      { name: "images", type: "ProductGalleryImageSource", required: false, description: "Optional image list or named image map; clicking the thumbnail opens the shared OpsCards gallery modal." },
      { name: "type", type: "string", required: false, description: "Package type shown in the built-in GridChip." },
      { name: "typeChip", type: "ReactNode", required: false, description: "Optional custom chip that replaces the built-in package type chip." },
      { name: "typeColor", type: "string", required: false, description: "Custom chip color." },
      { name: "typeTone", type: "GridChipTone", required: false, description: "Built-in chip tone when no custom color is supplied." },
      { name: "typeVariant", type: "'soft' | 'outlined' | 'solid'", required: false, description: "Built-in chip surface style." },
      { name: "dimensions", type: "GridPackageDimensions | string", required: false, description: "Dimension values or preformatted dimension text." },
      { name: "dimensionUnit", type: "string", required: false, default: "'cm'", description: "Fallback unit for the dimensions object." },
      { name: "dimensionLabel", type: "string", required: false, default: "'Dims'", description: "Label displayed before the dimension values." },
      { name: "imageSize", type: "number", required: false, default: "72", description: "Thumbnail width and height in pixels." },
      { name: "showImage", type: "boolean", required: false, default: "true", description: "Shows or hides the image gallery thumbnail." },
      { name: "showTitle", type: "boolean", required: false, default: "true", description: "Shows or hides the package title." },
      { name: "showType", type: "boolean", required: false, default: "true", description: "Shows or hides the package type chip." },
      { name: "showDimensions", type: "boolean", required: false, default: "true", description: "Shows or hides the dimensions row." },
    ],
    code: `import React from "react";
import { GridPackageDetailsCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function GridPackageDetailsCellExample() {
  return <div style={{ width: "min(100%, 620px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
    <GridPackageDetailsCell
      title="Heavy-Duty Insulated Shipper · PKG-2048"
      images={[{ src: "/products/packing-kit.svg", alt: "Insulated shipping box" }]}
      type="Fragile"
      typeColor="#e11d48"
      typeVariant="solid"
      dimensions={{ length: 67, width: 19, height: 52, unit: "cm" }}
    />
  </div>;
}`,
    render: () => (
      <div style={{ width: "min(100%, 620px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <GridPackageDetailsCell {...sampleGridPackageDetails} />
      </div>
    ),
  },
  {
    id: "grid-product-details-cell",
    name: "GridProductDetailsCell",
    category: "Grid",
    description: "Cardless product identity cell for a product image, title, category chips, and brand; the shared image modal opens on the selected variant tab.",
    tags: ["Products", "Catalog", "Variants", "Images", "Grid Cells"],
    props: [
      { name: "data", type: "GridProductDetailsData", required: true, description: "Product title, brand, categories, main images, and optional image sets for each variant." },
      { name: "imageSize", type: "number", required: false, default: "72", description: "Square thumbnail size in pixels." },
      { name: "categoryColor", type: "string", required: false, default: "#64748b", description: "Color used by category chips." },
      { name: "brandColor", type: "string", required: false, default: "#18815b", description: "Color used by the brand chip." },
      { name: "showImage / showTitle / showCategories / showBrand", type: "boolean", required: false, default: "true", description: "Toggle each product detail field." },
    ],
    code: `import React from "react";
import { GridProductDetailsCell } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const product = {
  productId: 2048,
  title: "Thermal Shell Heavyweight Parka",
  brand: "Arc-Ops Apparel",
  categories: ["Apparel", "Outerwear", "Insulated Jackets"],
  imageVariants: [
    { id: "xl-olive", label: "XL · Olive", images: [{ src: "/products/field-jacket.svg", alt: "Olive jacket" }] },
    { id: "m-black", label: "M · Black", images: [{ src: "/products/quilted-jacket.jpg", alt: "Black jacket" }] },
    { id: "s-stone", label: "S · Stone", images: [{ src: "/products/outerwear-rack.jpg", alt: "Stone jacket" }] },
  ],
};

export default function GridProductDetailsCellExample() {
  return <GridProductDetailsCell data={product} />;
}`,
    render: () => (
      <div style={{ width: "min(100%, 820px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}>
        <OpsText kind="overline" component="div" sx={{ mb: 1, color: "#607367" }}>Product details · card supplied by the example</OpsText>
        <GridProductDetailsCell data={sampleGridProductDetails} />
      </div>
    ),
  },
  {
    id: "grid-purchase-order-cell",
    name: "GridPurchaseOrderCell",
    category: "Grid",
    description: "Purchase-order identity cell with status and priority chips, vendor, and expected delivery details.",
    tags: ["Purchase Orders", "Grid Cells", "Status", "Priority"],
    props: [
      { name: "data / value", type: "GridPurchaseOrderCellData / unknown", required: true, description: "Order number, vendor, status, priority, and expected delivery." },
      { name: "labels", type: "GridPurchaseOrderCellLabels", required: false, description: "Override the heading and vendor/delivery labels." },
    ],
    code: `import React from "react";
import { GridPurchaseOrderCell, OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const purchaseOrder = {
  purchaseOrderNumber: "210001", vendor: "Northstar Retail Supply",
  status: "Pending approval", priority: "High", expectedDelivery: "31 Oct 2026, 3:28 AM",
};

export default function GridPurchaseOrderCellExample() {
  return <div style={{ padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" }}>
    <OpsText kind="overline" component="div">Purchase order · card supplied by the example</OpsText>
    <GridPurchaseOrderCell data={purchaseOrder} labels={{ heading: "Purchase order" }} />
  </div>;
}`,
    render: () => <div style={{ width: "min(100%, 440px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}><OpsText kind="overline" component="div" sx={{ mb: 1, color: "#607367" }}>Purchase order · card supplied by the example</OpsText><GridPurchaseOrderCell data={sampleGridPurchaseOrder} /></div>,
  },
  {
    id: "grid-shipping-address-cell",
    name: "GridShippingAddressCell",
    category: "Grid",
    description: "Structured shipping address with recipient, linked email and international phone, and separate address lines.",
    tags: ["Address", "Shipping", "Contact", "Grid Cells"],
    props: [
      { name: "data / value", type: "GridShippingAddressData | unknown", required: true, description: "Address object, address list, or preformatted address string." },
      { name: "showContactInfo / showEmptyContactFields", type: "boolean", required: false, default: "true / false", description: "Control recipient contact rows and empty-field placeholders." },
    ],
    code: `import React from "react";
import { GridShippingAddressCell, OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const shippingAddress = {
  nameOnAddress: "Avery Chen", emailOnAddress: "avery.chen@example.com",
  phoneOnAddress: "+1 (415) 555-2671", phoneCountryCode: "US",
  streetAddress: "1 Microsoft Way", streetAddress2: "Receiving Suite",
  city: "Redmond", state: "WA", postalCode: "98052", country: "United States",
};

export default function GridShippingAddressCellExample() {
  return <div style={{ padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" }}>
    <OpsText kind="overline" component="div">Shipping address · card supplied by the example</OpsText>
    <GridShippingAddressCell value={shippingAddress} />
  </div>;
}`,
    render: () => <div style={{ width: "min(100%, 460px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}><OpsText kind="overline" component="div" sx={{ mb: 1, color: "#607367" }}>Shipping address · card supplied by the example</OpsText><GridShippingAddressCell value={sampleGridShippingAddress} /></div>,
  },
  {
    id: "grid-assigned-created-by-cell",
    name: "GridAssignedCreatedByCell",
    category: "Grid",
    description: "Two-person assignment and audit cell with configurable titles, linked email, and creation date.",
    tags: ["Assignment", "Audit", "People", "Grid Cells"],
    props: [
      { name: "data / value", type: "GridAssignedCreatedByCellData | unknown", required: true, description: "Assigned and created-by person records, including optional email and createdAt values." },
      { name: "assignedTitle / createdTitle", type: "string", required: false, default: "Assigned to / Created by", description: "Control the two section titles independently." },
      { name: "showEmptyFields", type: "boolean", required: false, default: "true", description: "Show placeholders for missing people and email values." },
    ],
    code: `import React from "react";
import { GridAssignedCreatedByCell, OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const assignmentAndAudit = {
  assignedTo: { firstName: "Marketing Test Director", lastName: "9405", email: "avery.chen@example.com" },
  createdBy: { firstName: "Maya", lastName: "Chen", email: "maya.chen@example.com", createdAt: "2026-10-29T14:16:00Z" },
};

export default function GridAssignedCreatedByCellExample() {
  return <div style={{ padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" }}>
    <OpsText kind="overline" component="div">Assignment & audit · card supplied by the example</OpsText>
    <GridAssignedCreatedByCell value={assignmentAndAudit} assignedTitle="Assigned to" createdTitle="Created by" />
  </div>;
}`,
    render: () => <div style={{ width: "min(100%, 720px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}><OpsText kind="overline" component="div" sx={{ mb: 1, color: "#607367" }}>Assignment & audit · card supplied by the example</OpsText><GridAssignedCreatedByCell value={sampleGridAssignedCreated} /></div>,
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
    ],
    code: `import React from "react";
import { GridResourceChipsCell, OpsText, type GridResourceChipData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const resources: GridResourceChipData[] = [
  { key: "products", kind: "products", label: "Products", count: 3, color: "#2563eb", title: "View products" },
  { key: "shipments", kind: "shipments", label: "Shipment plans", count: 1, color: "#0f766e" },
  { key: "financials", kind: "financials", label: "Financials", color: "#15803d" },
  { key: "payments", kind: "payments", label: "Payments", count: 0, color: "#7c3aed" },
];

export default function GridResourceChipsCellExample() {
  return <div style={{ padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" }}>
    <OpsText kind="overline" component="div">Resources · card supplied by the example</OpsText>
    <GridResourceChipsCell resources={resources} chipsPerRow={2} />
  </div>;
}`,
    render: () => <div style={{ width: "min(100%, 820px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}><OpsText kind="overline" component="div" sx={{ mb: 1, color: "#607367" }}>Resources · card supplied by the example</OpsText><GridResourceChipsCell resources={sampleGridResources} chipsPerRow={3} /></div>,
  },
  {
    id: "grid-company-details-cell",
    name: "GridCompanyDetailsCell",
    category: "Grid",
    description: "Company profile renderer with optional logo, role, employee count, and compact revenue chips.",
    tags: ["Company", "CRM", "Metrics", "Grid Cells"],
    props: [
      { name: "data / value", type: "GridCompanyDetailsData | string", required: true, description: "Company name, optional logo, role, employee count, and revenue." },
      { name: "employeeLabel / revenueLabel / currency / locale", type: "string", required: false, description: "Customize metric labels and locale-aware revenue formatting." },
      { name: "showLogo", type: "boolean", required: false, default: "true", description: "Show the company logo or a business icon fallback." },
    ],
    code: `import React from "react";
import { GridCompanyDetailsCell, OpsText } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const company = { company: "Juniper Works", title: "Product Manager", companySize: 42, annualRevenue: 1450000, logoUrl: "/clients/northstar.svg" };

export default function GridCompanyDetailsCellExample() {
  return <div style={{ padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff" }}>
    <OpsText kind="overline" component="div">Company details · card supplied by the example</OpsText>
    <GridCompanyDetailsCell data={company} currency="USD" />
  </div>;
}`,
    render: () => <div style={{ width: "min(100%, 480px)", padding: 18, border: "1px solid #e2ebe4", borderRadius: 16, background: "#fff", boxShadow: "0 8px 24px rgb(28 56 38 / 7%)" }}><OpsText kind="overline" component="div" sx={{ mb: 1, color: "#607367" }}>Company details · card supplied by the example</OpsText><GridCompanyDetailsCell data={sampleGridCompany} /></div>,
  },
];

gridComponents.push(...additionalGridComponents);

export const gridCategory: FeatureGroup = {
  id: "Grid",
  name: "Data Grid & Tables",
  icon: "table",
  badge: `${gridComponents.length} Components`,
  description: "Reusable identity, contact, assignment, address, resource, metric, status, date, currency, overlay, and JSON components for operational data grids.",
  components: gridComponents,
};
