import React from "react";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import AssignmentReturnOutlined from "@mui/icons-material/AssignmentReturnOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ClientCard,
  SupportTicketCard,
  ProspectFinderSearchPanel,
  StorefrontTemplateCard,
  AddEditLead,
  type StorefrontTemplateCardData,
  type GridActionDefinition,
  type ProspectFinderSearchPanelProps,
  leadFormTestData,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../utils/showcaseLogger";
import {
  sampleClients,
  sampleClientCardLabels,
  sampleTickets,
  sampleSupportTicketCardLabels,
  sampleProspectFinderFieldOptions,
  sampleProspectFinderInitialValues,
  sampleProspectFinderLabels,
  sampleProspectFinderPlaceRange,
  sampleStorefrontTemplates,
} from "./data";
import { customerGridDocs } from "../Tables";
import { leadDetailsDoc } from "../DetailViews";

const prospectFinderProps = {
  labels: sampleProspectFinderLabels,
  fieldOptions: sampleProspectFinderFieldOptions,
  initialValues: sampleProspectFinderInitialValues,
  placeRange: sampleProspectFinderPlaceRange,
} satisfies Pick<ProspectFinderSearchPanelProps, "labels" | "fieldOptions" | "initialValues" | "placeRange">;

const searchProspects = (criteria: { searchString: string; maxPlaces: number; fields: string[] }) =>
  console.log("Search criteria:", criteria);

const supportTicketIcons = [
  <SupportAgentOutlined />,
  <PaymentsOutlined />,
  <Inventory2Outlined />,
  <AssignmentReturnOutlined />,
];

function storefrontTemplateActions(template: StorefrontTemplateCardData): GridActionDefinition[] {
  return [
    { key: "edit", label: `Edit ${template.title}`, icon: <EditOutlinedIcon />, onClick: () => console.log("Edit template:", template.id) },
    { key: "delete", label: `Delete ${template.title}`, icon: <DeleteOutlineOutlinedIcon style={{ color: "#e11d48" }} />, color: "error", onClick: () => console.log("Delete template:", template.id) },
    { key: "open", label: `Open ${template.website}`, icon: <OpenInNewOutlinedIcon />, href: template.websiteUrl },
  ];
}

function StorefrontTemplateDemo(): JSX.Element {
  return (
    <div style={{ display: "grid", width: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 380px))", gap: 14 }}>
      {sampleStorefrontTemplates.map((template) => (
        <StorefrontTemplateCard
          key={template.id}
          data={{
            ...template,
            icon: <StorefrontOutlinedIcon />,
            actions: storefrontTemplateActions(template),
          }}
        />
      ))}
    </div>
  );
}

export const customerComponents: ComponentDoc[] = [
  ...customerGridDocs,
  leadDetailsDoc,
  {
    id: "add-edit-lead",
    name: "AddEditLead",
    category: "Customer & CRM",
    description: "Create or edit CRM leads using OpsCards card shells and PolyForm sections for contact, company, ownership, address, and notes.",
    tags: ["Leads", "CRM", "PolyForm", "Create", "Edit"],
    props: [
      { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditLeadValues>', required: false, description: "Select create or edit mode and optionally preload a lead." },
      { name: "onSubmit", type: "(values: AddEditLeadValues) => void | Promise<void>", required: false, description: "Receives validated lead contact, company, ownership, address, labels, and notes." },
      { name: "testData", type: "Partial<AddEditLeadValues>", required: false, description: "Payload used by Fill test data." },
      { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives form interaction and submit payloads for host logging." },
      { name: "disabled / submitLabel", type: "boolean / string", required: false, description: "Disable editing or override the top-right submit label." },
    ],
    code: `import { AddEditLead, leadFormTestData } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nexport default function LeadEditor() {\n  return <AddEditLead testData={leadFormTestData} />;\n}`,
    render: () => <AddEditLead testData={leadFormTestData} onCustomConsoleLog={logToShowcaseConsole} />,
  },
  {
    id: "storefront-template-card",
    name: "StorefrontTemplateCard",
    category: "Customer",
    description: "Storefront identity card with a configurable icon, linked website, status chip, and PolyForm action buttons.",
    tags: ["Storefront", "Web Templates", "Website", "Actions"],
    props: [
      { name: "data", type: "StorefrontTemplateCardData", required: true, description: "Template title, website, optional status, leading icon, and row actions." },
      { name: "data.statusColor / data.statusOnClick", type: "string / MouseEventHandler", required: false, description: "Customize the status chip color and optional status action." },
      { name: "data.actions", type: "GridActionDefinition[]", required: false, description: "Optional icon actions rendered with PolyForm buttons." },
    ],
    code: `import React from "react";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import { StorefrontTemplateCard, type StorefrontTemplateCardData, type GridActionDefinition } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const templates: StorefrontTemplateCardData[] = [
  { id: "spring", title: "Northstar Spring Collection", website: "northstar-spring.surge.sh", websiteUrl: "https://northstar-spring.surge.sh", statusLabel: "Deployed", statusColor: "#15803d" },
  { id: "outlet", title: "Northstar Outlet", website: "northstar-outlet.surge.sh", websiteUrl: "https://northstar-outlet.surge.sh", statusLabel: "Draft", statusColor: "#64748b" },
];

export default function StorefrontTemplateCardExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 380px))", gap: 14 }}>
      {templates.map((template) => {
        const actions: GridActionDefinition[] = [
          { key: "edit", label: "Edit " + template.title, icon: <EditOutlinedIcon />, onClick: () => console.log("Edit", template.id) },
          { key: "delete", label: "Delete " + template.title, icon: <DeleteOutlineOutlinedIcon />, color: "error", onClick: () => console.log("Delete", template.id) },
          { key: "open", label: "Open " + template.website, icon: <OpenInNewOutlinedIcon />, href: template.websiteUrl },
        ];
        return <StorefrontTemplateCard key={template.id} data={{ ...template, icon: <StorefrontOutlinedIcon />, actions }} />;
      })}
    </div>
  );
}`,
    render: () => <StorefrontTemplateDemo />,
  },
  {
    id: "client-card",
    name: "ClientCard",
    category: "Customer",
    description: "Responsive client account cards with optional client logos, location, account details, and performance metrics.",
    tags: ["CRM", "Client Account", "B2B Accounts"],
    props: [
      { name: "data", type: "ClientCardData | ClientCardData[]", required: true, description: "One client record or a list of client records. Each record can provide a logoUrl." },
      { name: "labels", type: "ClientCardLabels", required: true, description: "Caller-provided workspace action text and selected-state accessibility templates." },
      { name: "onClick", type: "(data: ClientCardData) => void", required: false, description: "Card click handler." },
      { name: "selectedClientId", type: "string", required: false, description: "Client ID to highlight when data is an array." },
    ],
    code: `import React from "react";
import { ClientCard, type ClientCardData, type ClientCardLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const clients: ClientCardData[] = ${JSON.stringify(sampleClients, null, 2)};
const labels: ClientCardLabels = ${JSON.stringify(sampleClientCardLabels, null, 2)};

export default function ClientCardExample() {
  return (
    <ClientCard
      data={clients}
      labels={labels}
      selectedClientId="northstar-retail"
      onClick={(client) => alert(\`Client: \${client.name}\`)}
    />
  );
}`,
    render: () => <ClientCard data={sampleClients} labels={sampleClientCardLabels} selectedClientId="northstar-retail" onClick={(client) => console.log("Selected client:", client.name)} />,
  },
  {
    id: "support-ticket-card",
    name: "SupportTicketCard",
    category: "Customer",
    description: "Operations support ticket card displaying priority level, ticket ID, customer contact, and status badge.",
    tags: ["Support", "Tickets", "Customer Service"],
    props: [
      { name: "data", type: "SupportTicketCardData", required: true, description: "Ticket record with priority, contact info, and status." },
      { name: "labels", type: "SupportTicketCardLabels", required: true, description: "Visible and accessible copy for ticket context, priorities, requester fallbacks, contact links, and assignment state." },
      { name: "icon", type: "ReactNode", required: false, description: "Any custom icon element for the support request header. Defaults to a headset icon." },
      { name: "onClick", type: "(data: SupportTicketCardData) => void", required: false, description: "Selection click handler." },
    ],
    code: `import React from "react";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import AssignmentReturnOutlined from "@mui/icons-material/AssignmentReturnOutlined";
import { SupportTicketCard, type SupportTicketCardData, type SupportTicketCardLabels } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const tickets: SupportTicketCardData[] = ${JSON.stringify(sampleTickets, null, 2)};
const labels: SupportTicketCardLabels = ${JSON.stringify(sampleSupportTicketCardLabels, null, 2)};

const ticketIcons = [
  <SupportAgentOutlined />,
  <PaymentsOutlined />,
  <Inventory2Outlined />,
  <AssignmentReturnOutlined />,
];

export default function SupportTicketCardExample() {
  return (
    <div style={{ display: "grid", width: "100%", maxWidth: 1100, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))", gap: 16 }}>
      {tickets.map((ticket, index) => (
        <SupportTicketCard
          key={ticket.id}
          data={ticket}
          labels={labels}
          icon={ticketIcons[index % ticketIcons.length]}
          onClick={(t) => alert(\`Ticket \${t.ticketNumber}: \${t.summary}\`)}
        />
      ))}
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "grid", width: "100%", maxWidth: 1100, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))", gap: 16 }}>
        {sampleTickets.map((ticket, index) => (
          <SupportTicketCard
            key={ticket.id}
            data={ticket}
            labels={sampleSupportTicketCardLabels}
            icon={supportTicketIcons[index % supportTicketIcons.length]}
            onClick={(t) => console.log("Selected ticket:", t.ticketNumber)}
          />
        ))}
      </div>
    ),
  },
  {
    id: "prospect-finder-search-panel",
    name: "ProspectFinderSearchPanel",
    category: "Customer",
    description: "B2B prospect discovery filter panel with industry checkboxes, company revenue filters, and location selectors.",
    tags: ["Prospecting", "B2B Lead Finder", "Filters"],
    props: [
      { name: "onSearch", type: "(values: ProspectFinderSearchValues) => void | Promise<void>", required: true, description: "Submit callback receiving the search query, maximum results, and selected fields." },
      { name: "labels", type: "ProspectFinderSearchPanelLabels", required: true, description: "All headings, field captions, button labels, placeholders, and validation messages." },
      { name: "fieldOptions", type: "{ value: string; label: string }[]", required: true, description: "Search result fields and caller-provided display names. No default field list is generated by the panel." },
      { name: "initialValues", type: "ProspectFinderSearchValues", required: true, description: "Initial search text, maximum result count, and selected field keys." },
      { name: "placeRange", type: "{ minimum: number; maximum: number }", required: true, description: "Caller-provided bounds for the maximum result count input." },
      { name: "disabled / isSubmitting", type: "boolean", required: false, default: "false", description: "Disable the form or show its submitting state." },
    ],
    code: `import React from "react";
import { ProspectFinderSearchPanel, type ProspectFinderSearchPanelProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: Pick<ProspectFinderSearchPanelProps, "labels" | "fieldOptions" | "initialValues" | "placeRange"> = ${JSON.stringify(prospectFinderProps, null, 2)};

export default function ProspectFinderSearchPanelExample() {
  return (
    <div style={{ width: "100%" }}>
      <ProspectFinderSearchPanel
        {...props}
        onSearch={(criteria) => console.log("Search criteria:", criteria)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
        <ProspectFinderSearchPanel
          {...prospectFinderProps}
          onSearch={searchProspects}
        />
      </div>
    ),
  },
];

export const customerCategory: FeatureGroup = {
  id: "Customer",
  name: "Customer & CRM",
  icon: "user",
  badge: `${customerComponents.length} Cards`,
  description: "Storefront templates, account profiles, support tickets, and prospect filters.",
  components: customerComponents,
};
