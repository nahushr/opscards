import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildPromotionsDashboard } from "../executiveDashboardsDataPart2";
import { makeMcpGuide } from "../mcpGuides";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { mockPromoService } from "../../mockservices";
import { addEditPromotionApiDoc, promoGridApiDoc, viewPromotionDetailsApiDoc } from "./apiDoc";
import { PROMO_GRID_API_ENDPOINTS, addEditPromotionProps, promoGridProps, viewPromotionDetailsProps } from "./data";

import PromoGridExample from "./components/PromoGridExample";
import ViewPromotionDetailsExample from "./components/ViewPromotionDetailsExample";
import AddEditPromotionExample from "./components/AddEditPromotionExample";

import promoGridCode from "./components/PromoGridExample.tsx?raw";
import viewPromotionDetailsCode from "./components/ViewPromotionDetailsExample.tsx?raw";
import addEditPromotionCode from "./components/AddEditPromotionExample.tsx?raw";

export const promotionsComponents: ComponentDoc[] = [
  {
    id: "promotions-executive-dashboard",
    name: "PromotionsExecutiveDashboard",
    category: "Promotions",
    description: "Executive promotion dashboard covering campaign lifecycle, redemptions against usage limits, active campaigns nearing their cap, and category coverage.",
    tags: ["Dashboard", "Executive", "Promotions", "Discounts", "Margins"],
    props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven KPI, campaign lifecycle, usage-limit, discount-type, and category snapshot computed from promotion records." }],
    dataPreview: buildPromotionsDashboard(),
    code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildPromotionsDashboard } from "../executiveDashboardsDataPart2";\n\nexport default function PromotionsExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildPromotionsDashboard()} />;\n}`,
    render: () => <ExecutiveDashboardView config={buildPromotionsDashboard()} />,
  },
  {
    ...promoGridApiDoc,
    category: "Promotions",
    dataPreview: {
      ...promoGridProps,
      endpoints: PROMO_GRID_API_ENDPOINTS,
      activeViews: mockPromoService.getInitialViews(),
      samplePromoRow: mockPromoService.getAllRowsSnapshot()[0],
    },
    code: promoGridCode,
    render: () => <PromoGridExample />,
  },
  {
    ...viewPromotionDetailsApiDoc,
    category: "Promotions",
    dataPreview: { ...viewPromotionDetailsProps },
    code: viewPromotionDetailsCode,
    render: () => <ViewPromotionDetailsExample />,
  },
  {
    ...addEditPromotionApiDoc,
    category: "Promotions",
    dataPreview: { ...addEditPromotionProps },
    code: addEditPromotionCode,
    render: () => <AddEditPromotionExample />,
  },
];

export const promotionsCategory: FeatureGroup = {
  id: "Promotions",
  name: "Promotions",
  icon: "tag",
  badge: `${promotionsComponents.length} Cards`,
  description:
    "Promotions management, discount codes, offer redemption lifecycles, and campaign governance.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "promotions",
    "opscards-promotions",
    "Promotions covers discount codes, offer lifecycle management, margin governance, and executive campaign analytics. Connect AI to Promotions only (--scope promotions) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: promotionsComponents,
};
