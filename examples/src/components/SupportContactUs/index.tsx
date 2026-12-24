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
  components: supportContactUsComponents,
};
