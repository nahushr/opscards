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
  components: promotionsComponents,
};
