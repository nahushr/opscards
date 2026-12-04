import type { ComponentDoc, FeatureGroup } from "../../types";
import { mockLeadService, mockProspectService, mockSupportService } from "../../services";
import {
  addEditLeadApiDoc,
  clientCardApiDoc,
  leadsGridApiDoc,
  prospectFinderGridApiDoc,
  prospectFinderSearchPanelApiDoc,
  storefrontTemplateCardApiDoc,
  supportGridApiDoc,
  supportTicketCardApiDoc,
  viewLeadDetailsApiDoc,
} from "./apiDoc";
import {
  LEADS_GRID_API_ENDPOINTS,
  PROSPECT_FINDER_GRID_API_ENDPOINTS,
  SUPPORT_GRID_API_ENDPOINTS,
  leadsGridProps,
  prospectFinderGridProps,
  supportGridProps,
  addEditLeadProps,
  clientCardProps,
  prospectFinderSearchPanelProps,
  storefrontTemplateCardProps,
  supportTicketCardProps,
  viewLeadDetailsProps,
} from "./data";

import LeadsGridExample from "./components/LeadsGridExample";
import SupportGridExample from "./components/SupportGridExample";
import ProspectFinderGridExample from "./components/ProspectFinderGridExample";
import ViewLeadDetailsExample from "./components/ViewLeadDetailsExample";
import AddEditLeadExample from "./components/AddEditLeadExample";
import StorefrontTemplateCardExample from "./components/StorefrontTemplateCardExample";
import ClientCardExample from "./components/ClientCardExample";
import SupportTicketCardExample from "./components/SupportTicketCardExample";
import ProspectFinderSearchPanelExample from "./components/ProspectFinderSearchPanelExample";

import leadsGridCode from "./components/LeadsGridExample.tsx?raw";
import supportGridCode from "./components/SupportGridExample.tsx?raw";
import prospectFinderGridCode from "./components/ProspectFinderGridExample.tsx?raw";
import viewLeadDetailsCode from "./components/ViewLeadDetailsExample.tsx?raw";
import addEditLeadCode from "./components/AddEditLeadExample.tsx?raw";
import storefrontTemplateCardCode from "./components/StorefrontTemplateCardExample.tsx?raw";
import clientCardCode from "./components/ClientCardExample.tsx?raw";
import supportTicketCardCode from "./components/SupportTicketCardExample.tsx?raw";
import prospectFinderSearchPanelCode from "./components/ProspectFinderSearchPanelExample.tsx?raw";

export const customerComponents: ComponentDoc[] = [
  {
    ...leadsGridApiDoc,
    category: "Customer",
    dataPreview: {
      ...leadsGridProps,
      endpoints: LEADS_GRID_API_ENDPOINTS,
      activeViews: mockLeadService.getInitialViews(),
      sampleLeadRow: mockLeadService.getAllRowsSnapshot()[0],
    },
    code: leadsGridCode,
    render: () => <LeadsGridExample />,
  },
  {
    ...supportGridApiDoc,
    category: "Customer",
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
    ...prospectFinderGridApiDoc,
    category: "Customer",
    dataPreview: {
      ...prospectFinderGridProps,
      endpoints: PROSPECT_FINDER_GRID_API_ENDPOINTS,
      activeViews: mockProspectService.getInitialViews(),
      sampleProspectRow: mockProspectService.getAllRowsSnapshot()[0],
    },
    code: prospectFinderGridCode,
    render: () => <ProspectFinderGridExample />,
  },
  {
    ...viewLeadDetailsApiDoc,
    category: "Customer",
    dataPreview: { ...viewLeadDetailsProps },
    code: viewLeadDetailsCode,
    render: () => <ViewLeadDetailsExample />,
  },
  {
    ...addEditLeadApiDoc,
    category: "Customer",
    dataPreview: { ...addEditLeadProps },
    code: addEditLeadCode,
    render: () => <AddEditLeadExample />,
  },
  {
    ...storefrontTemplateCardApiDoc,
    category: "Customer",
    dataPreview: { ...storefrontTemplateCardProps },
    code: storefrontTemplateCardCode,
    render: () => <StorefrontTemplateCardExample />,
  },
  {
    ...clientCardApiDoc,
    category: "Customer",
    dataPreview: { ...clientCardProps },
    code: clientCardCode,
    render: () => <ClientCardExample />,
  },
  {
    ...supportTicketCardApiDoc,
    category: "Customer",
    dataPreview: { ...supportTicketCardProps },
    code: supportTicketCardCode,
    render: () => <SupportTicketCardExample />,
  },
  {
    ...prospectFinderSearchPanelApiDoc,
    category: "Customer",
    dataPreview: { ...prospectFinderSearchPanelProps },
    code: prospectFinderSearchPanelCode,
    render: () => <ProspectFinderSearchPanelExample />,
  },
];

export const customerCategory: FeatureGroup = {
  id: "Customer",
  name: "Customer & CRM",
  icon: "user",
  badge: `${customerComponents.length} Cards`,
  description: "Storefront templates, account profiles, support tickets, CRM leads, and prospect discovery.",
  components: customerComponents,
};
