import type { ComponentDoc, FeatureGroup } from "../../types";
import { mockSupportService } from "../../mockservices";
import { supportGridApiDoc } from "../Customer/apiDoc/supportgrid-api";
import { supportTicketCardApiDoc } from "../Customer/apiDoc/supportticketcard-api";
import { SUPPORT_GRID_API_ENDPOINTS, supportGridProps } from "../Customer/data/supportgrid-data";
import { supportTicketCardProps } from "../Customer/data/legacy-data";
import SupportGridExample from "../Customer/components/SupportGridExample";
import SupportTicketCardExample from "../Customer/components/SupportTicketCardExample";
import supportGridCode from "../Customer/components/SupportGridExample.tsx?raw";
import supportTicketCardCode from "../Customer/components/SupportTicketCardExample.tsx?raw";

const supportContactUsComponents: ComponentDoc[] = [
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
    dataPreview: { ...supportTicketCardProps },
    code: supportTicketCardCode,
    render: () => <SupportTicketCardExample />,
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
