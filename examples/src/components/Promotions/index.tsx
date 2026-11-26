import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  PromoGrid,
  AddEditPromotion,
  ViewPromotionDetails,
  type ViewPromotionData,
  type ViewPromotionLabels,
  promotionFormTestData,
} from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../utils/showcaseLogger";
import { ServerGridPreview } from "../Tables/ServerGridPreview";
import {
  tableGridLabels,
  tableGridPreviewLabels,
  tableSamples,
} from "../Tables/data";
import { sampleProductImageGalleryLabels } from "../Products/data";

const samplePromotionData: ViewPromotionData = {
  promoId: 532,
  name: "Fall Outdoor Essentials 20% Off",
  promoCode: "FALL20-2026",
  description:
    "Special seasonal discount campaign offering 20% off all technical outerwear, fleece layers, and mountaineering packs for verified members and newsletter subscribers.",
  discountValue: 20,
  isPercent: true,
  currency: "USD",
  usageLimit: 500,
  redemptionCount: 184,
  refundGeneratedVoucher: false,
  startDate: "2026-09-01T00:00:00Z",
  expiryDate: "2026-11-30T23:59:59Z",
  status: "Active",
  isActive: true,
  isDeleted: false,
  scope: {
    channels: [
      "Online Storefront",
      "Mobile Application",
      "B2B Wholesale Portal",
      "Retail Showrooms",
    ],
    customerGroups: [
      "All Registered Customers",
      "Verified Trade Members",
      "Regional Store Leads",
    ],
    applicableCategories: [
      "Outerwear & Shells",
      "Insulated Midlayers",
      "Mountaineering Packs",
      "Alpine Pants",
    ],
    excludedCategories: ["Gift Cards", "Clearance Blowout", "Repair Services"],
    minimumPurchaseAmount: 50,
    maximumDiscountCap: 150,
    perCustomerLimit: 2,
  },
  notes:
    "Campaign budget authorized under Q3 Marketing Initiative #MKT-2026-FALL. Applicable across US and Canadian fulfillment centers. Excludes shipping surcharges and oversize freight handling fees.",
  createdBy: {
    name: "Elena Rostova",
    email: "elena.rostova@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  createdAt: "2026-08-15T11:20:00Z",
  modifiedBy: {
    name: "Marcus Vance",
    email: "marcus.vance@simplishelf.example",
    avatarUrl: "/avatars/sofia-bennett.svg",
  },
  modifiedAt: "2026-10-01T09:15:00Z",
};

const samplePromotionLabels: ViewPromotionLabels = {
  title: "FALL20-2026",
  subtitle: "Fall Outdoor Essentials 20% Off · Campaign ID #532",
  description:
    "Special seasonal discount campaign offering 20% off all technical outerwear, fleece layers, and mountaineering packs for verified members and newsletter subscribers.",
  termsTitle: "Offer Terms & Discount Structure",
  termsSubtitle:
    "Percentage reductions, currency thresholds, and financial redemption parameters",
  scheduleTitle: "Campaign Lifecycle & Redemption Schedule",
  scheduleSubtitle:
    "Activation window, expiration boundaries, and redemption usage velocity",
  scopeTitle: "Eligibility & Audience Scope",
  scopeSubtitle:
    "Authorized sales channels, targeted customer tiers, and product category boundaries",
  notesTitle: "Administrative Guidelines & Campaign Notes",
  notesSubtitle:
    "Campaign accounting cost centers, co-op marketing agreements, and executive sign-off",
  audit: {
    title: "Audit Trail & Campaign Governance",
    createdBy: "Created by",
    modifiedBy: "Last modified by",
    emptyValue: "—",
    locale: "en-US",
    timeZone: "UTC",
  },
  empty: "—",
};

export const promoGridDoc: ComponentDoc = {
  id: "promo-grid",
  name: "PromoGrid",
  category: "Promotions",
  description:
    "Enterprise promotion and discount management grid matching SimpliShelf-Admin standards with promotion details, pricing and redemption metrics, lifecycle state, and server-side filtering.",
  tags: [
    "Promotions",
    "Discounts",
    "Vouchers",
    "Campaigns",
    "Marketing",
    "Lifecycle",
  ],
  props: [
    {
      name: "rows",
      type: "GridValidRowModel[]",
      required: true,
      description: "Promotion records with codes, discounts, and lifecycle dates.",
    },
    {
      name: "labels",
      type: "SuperDataGridLabels",
      required: true,
      description: "Column labels and accessibility copy.",
    },
  ],
  code: `import { PromoGrid } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function Example() {
  return (
    <PromoGrid
      rows={promos}
      labels={tableGridLabels}
      height={800}
    />
  );
}`,
  render: () => (
    <ServerGridPreview
      gridName="Promo"
      Grid={PromoGrid}
      rows={tableSamples.promos}
      labels={tableGridLabels}
      imageGalleryLabels={sampleProductImageGalleryLabels}
      copy={tableGridPreviewLabels}
      responseDelayMs={180}
      selectors={true}
    />
  ),
};

export const viewPromotionDetailsDoc: ComponentDoc = {
  id: "view-promotion-details",
  name: "ViewPromotionDetails",
  category: "Promotions",
  description:
    "Enterprise master-card promotion details view matching SimpliShelf-Admin standards with offer terms, discount structure, campaign lifecycle, audience eligibility, administrative guidelines, and audit trail.",
  tags: ["Promotions", "Details", "Master Cards", "Discounts", "Vouchers"],
  props: [
    {
      name: "data",
      type: "ViewPromotionData",
      required: true,
      description:
        "Full promotion data object with promoCode, discountValue, isPercent, usageLimit, dates, and audit.",
    },
    {
      name: "labels",
      type: "ViewPromotionLabels",
      required: true,
      description: "Section headings, subtitles, and audit labels.",
    },
  ],
  code: `import { ViewPromotionDetails } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data = ${JSON.stringify(samplePromotionData, null, 2)};
const labels = ${JSON.stringify(samplePromotionLabels, null, 2)};

export default function Example() {
  return <ViewPromotionDetails data={data} labels={labels} />;
}`,
  render: () => (
    <ViewPromotionDetails
      data={samplePromotionData}
      labels={samplePromotionLabels}
    />
  ),
};

export const promotionsComponents: ComponentDoc[] = [
  promoGridDoc,
  viewPromotionDetailsDoc,
  {
    id: "add-edit-promotion",
    name: "AddEditPromotion",
    category: "Promotions",
    description: "Create or edit discount campaigns using OpsCards card shells and PolyForm sections for terms, schedule, audience rules, and notes.",
    tags: ["Campaigns", "Promotions", "PolyForm", "Create", "Edit"],
    props: [
      { name: "mode / initialValues", type: '"add" | "edit" / Partial<AddEditPromotionValues>', required: false, description: "Select create or edit mode and optionally preload a promotion." },
      { name: "onSubmit", type: "(values: AddEditPromotionValues) => void | Promise<void>", required: false, description: "Receives promotion terms, schedule, audience scope, redemption rules, and notes." },
      { name: "testData", type: "Partial<AddEditPromotionValues>", required: false, description: "Payload used by Fill test data." },
      { name: "onCustomConsoleLog", type: "(event: string, payload: unknown) => void", required: false, description: "Receives form interaction and submit payloads for host logging." },
      { name: "disabled / submitLabel", type: "boolean / string", required: false, description: "Disable editing or override the top-right submit label." },
    ],
    code: `import { AddEditPromotion, promotionFormTestData } from "@simplishelf/opscards";\nimport "@simplishelf/opscards/style.css";\n\nexport default function PromotionEditor() {\n  return <AddEditPromotion testData={promotionFormTestData} />;\n}`,
    render: () => <AddEditPromotion testData={promotionFormTestData} onCustomConsoleLog={logToShowcaseConsole} />,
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
