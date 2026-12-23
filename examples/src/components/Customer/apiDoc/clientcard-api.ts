import type { ComponentDoc } from "../../../types";

export const clientCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "client-card",
  name: "ClientCard",
  description: "Responsive client account cards with company logo images, clickable contact links, social profiles, category chips, business profile and status details, account information, and performance metrics.",
  tags: ["CRM", "Client Account", "B2B Accounts"],
  props: [
    { name: "data", type: "ClientCardData | readonly ClientCardData[]", required: true, description: "One client record or a list of client records. `logoUrl` renders the company's logo image, phone and email values become click-to-call and mail links, and social profile URLs render as direct icon links." },
    { name: "labels", type: "Partial<ClientCardLabels>", required: false, description: "Optional company fact, contact, business-profile, and selected-state accessibility labels." },
    { name: "onClick / onHover", type: "(data: ClientCardData) => void", required: false, description: "Card interaction callbacks." },
    { name: "layout", type: '"horizontal" | "vertical"', required: false, description: "Horizontal places company identity beside the account details. Vertical keeps the stacked profile layout and is the default." },
    { name: "websiteAsIcon", type: "boolean", required: false, description: "Places the website link in the social media row as a globe icon instead of showing a full website text row." },
    { name: "selectedClientId / selected / compact", type: "string / boolean", required: false, description: "Selection highlight and compact picker sizing." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root layout class, style, and `data-testid` / `data-test-id` attribute." },
  ],
  dataSchema: {
    name: "ClientCardProps",
    description: "Client account summary with clickable company contact information and optional social media profiles.",
    typescriptInterface: `export interface ClientCardSocialLinks {
  linkedin?: string;
  instagram?: string;
  facebook?: string;
  x?: string;
  youtube?: string;
}

export interface ClientCardBusinessProfileData {
  subTitle?: string;
  categoryName?: string;
  price?: string;
  claimThisBusiness?: boolean;
  permanentlyClosed?: boolean;
  temporarilyClosed?: boolean;
  isAdvertisement?: boolean;
  rank?: string | number;
  domain?: string;
  businessProfileId?: string;
  kgmid?: string;
  fid?: string;
  searchPageUrl?: string;
  language?: string;
  additionalDetails?: Readonly<Record<string, unknown>>;
}

export interface ClientCardData {
  id?: string;
  name: string;
  description?: string;
  ownerDescription?: string;
  employees?: number | string;
  annualRevenue?: number | string;
  phone?: string;
  phoneCountryCode?: string;
  fax?: string;
  faxCountryCode?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  logoAlt?: string;
  categories?: string[];
  socialLinks?: ClientCardSocialLinks;
  businessProfile?: ClientCardBusinessProfileData;
  // Other account identity, location, plan, and metric fields remain optional.
}

export type ClientCardProps = Omit<OpsCardProps<ClientCardData>, "data"> & {
  data: ClientCardData | readonly ClientCardData[];
  labels?: Partial<ClientCardLabels>;
  layout?: "horizontal" | "vertical";
  websiteAsIcon?: boolean;
  selectedClientId?: string;
  compact?: boolean;
  testId?: string;
};`,
    fields: [
      { name: "data.name / clientCode / industry / metrics", type: "string / array", required: false, description: "Account identity and KPI metrics." },
      { name: "data.description / data.ownerDescription", type: "string", required: false, description: "Business description and a separately labeled owner-provided description." },
      { name: "data.employees / data.annualRevenue", type: "number | string", required: false, description: "Company size and annual revenue, shown as labeled company facts." },
      { name: "data.phone / data.phoneCountryCode / data.fax / data.faxCountryCode", type: "string", required: false, description: "Clickable phone and fax links. Country codes render a matching flag." },
      { name: "data.email / data.website", type: "string", required: false, description: "Clickable mail and external website links." },
      { name: "data.logoUrl / data.logoAlt", type: "string", required: false, description: "Company logo image source and accessible alternative text. Missing or failed images fall back to client initials." },
      { name: "data.categories", type: "string[]", required: false, description: "Company category labels rendered as individual chips in the card details area." },
      { name: "data.socialLinks", type: "ClientCardSocialLinks", required: false, description: "Optional LinkedIn, Instagram, Facebook, X, and YouTube profile URLs rendered as directly clickable brand icons." },
      { name: "data.businessProfile", type: "ClientCardBusinessProfileData", required: false, description: "Optional listing status chips, search rank and price facts, plus an expandable list of subtitle, category, identifiers, language, URLs, and nested business-specific fields." },
    ],
  },
};
