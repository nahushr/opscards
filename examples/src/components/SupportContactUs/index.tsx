import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildSupportDashboard } from "../executiveDashboardsDataPart2";
import { makeMcpGuide } from "../mcpGuides";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { supportTicketCardApiDoc } from "../Customer/apiDoc/supportticketcard-api";
import { sampleTickets, supportTicketCardProps } from "../Customer/data/legacy-data";
import { addEditSupportTicketProps, supportTicketDetailsProps, SUPPORT_TICKET_FORM_OPTIONS, supportQueueOverviewProps } from "./data";
import { addEditSupportTicketApiDoc } from "./apiDoc/addeditsupportticket-api";
import { viewSupportTicketDetailsApiDoc } from "./apiDoc/viewsupportticketdetails-api";
import { supportQueueOverviewApiDoc } from "./apiDoc/supportqueueoverview-api";
import { supportGridApiDoc } from "./apiDoc/supportgrid-api";
import SupportTicketCardExample from "../Customer/components/SupportTicketCardExample";
import AddEditSupportTicketExample from "./components/AddEditSupportTicketExample";
import ViewSupportTicketDetailsExample from "./components/ViewSupportTicketDetailsExample";
import SupportQueueOverviewCardExample from "./components/SupportQueueOverviewCardExample";
import SupportGridExample from "./components/SupportGridExample";
import supportTicketCardCode from "../Customer/components/SupportTicketCardExample.tsx?raw";
import addEditSupportTicketCode from "./components/AddEditSupportTicketExample.tsx?raw";
import viewSupportTicketDetailsCode from "./components/ViewSupportTicketDetailsExample.tsx?raw";
import supportQueueOverviewCardCode from "./components/SupportQueueOverviewCardExample.tsx?raw";
import supportGridCode from "./components/SupportGridExample.tsx?raw";
import { SUPPORT_GRID_API_ENDPOINTS, supportGridProps } from "./data/supportgrid-data";
import { mockSupportService } from "../../mockservices";

const supportContactUsComponents: ComponentDoc[] = [
  {
    id: "support-executive-dashboard",
    name: "SupportExecutiveDashboard",
    category: "Support/Contact Us",
    description: "Executive support dashboard showing unresolved backlog, resolved share, thread reply load, ticket cohorts, and latest-update timing.",
    tags: ["Dashboard", "Executive", "Support", "Backlog", "Tickets"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven queue, status, resolved-share, reply-load, and ticket-cohort snapshot computed from support ticket records." }],
    dataPreview: buildSupportDashboard(),
    code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildSupportDashboard } from "../executiveDashboardsDataPart2";\n\nexport default function SupportExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildSupportDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildSupportDashboard()} />,
  },
  {
    ...supportQueueOverviewApiDoc,
    category: "Support/Contact Us",
    dataPreview: { ...supportQueueOverviewProps },
    code: supportQueueOverviewCardCode,
    render: () => <SupportQueueOverviewCardExample />,
  },
  {
    ...supportGridApiDoc,
    category: "Support/Contact Us",
    dataPreview: {
      ...supportGridProps,
      endpoints: SUPPORT_GRID_API_ENDPOINTS,
      activeViews: mockSupportService.getInitialViews(),
      sampleTicketRow: mockSupportService.getAllRowsSnapshot()[0],
    },
    code: supportGridCode,
    render: () => <SupportGridExample />,
  },
  {
    ...supportTicketCardApiDoc,
    category: "Support/Contact Us",
    dataPreview: { ...supportTicketCardProps, tickets: sampleTickets },
    code: supportTicketCardCode,
    render: () => <SupportTicketCardExample />,
  },
  {
    ...addEditSupportTicketApiDoc,
    category: "Support/Contact Us",
    dataPreview: { ...addEditSupportTicketProps, ...SUPPORT_TICKET_FORM_OPTIONS },
    code: addEditSupportTicketCode,
    render: () => <AddEditSupportTicketExample />,
  },
  {
    ...viewSupportTicketDetailsApiDoc,
    category: "Support/Contact Us",
    dataPreview: { data: supportTicketDetailsProps },
    code: viewSupportTicketDetailsCode,
    render: () => <ViewSupportTicketDetailsExample />,
  },
];

export const supportContactUsCategory: FeatureGroup = {
  id: "SupportContactUs",
  name: "Support/Contact Us",
  icon: "chat",
  badge: `${supportContactUsComponents.length} Cards`,
  description: "Customer support queues, contact requests, and service operations.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "support",
    "opscards-support",
    "Support/Contact Us covers support queue overviews, ticket cards, add/edit forms, ticket detail threads, and executive resolution analytics. Connect AI to Support only (--scope support) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: supportContactUsComponents,
};
