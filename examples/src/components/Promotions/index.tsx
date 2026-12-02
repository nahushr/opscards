import type { ComponentDoc, FeatureGroup } from "../../types";
import { mockPromoService } from "../../services";
import { addEditPromotionApiDoc, promoGridApiDoc, viewPromotionDetailsApiDoc } from "./apiDoc";
import { PROMO_GRID_API_ENDPOINTS, addEditPromotionTestData, samplePromotionData } from "./data";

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
    dataPreview: { data: samplePromotionData },
    code: viewPromotionDetailsCode,
    render: () => <ViewPromotionDetailsExample />,
  },
  {
    ...addEditPromotionApiDoc,
    category: "Promotions",
    dataPreview: { testData: addEditPromotionTestData },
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
