import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  EventDetailsCard,
  StorefrontFooter,
} from "@simplishelf/opscards";
import { storefrontTemplateCardApiDoc } from "../Customer/apiDoc/storefronttemplatecard-api";
import { storefrontTemplateCardProps } from "../Customer/data/legacy-data";
import StorefrontTemplateCardExample from "../Customer/components/StorefrontTemplateCardExample";
import storefrontTemplateCardCode from "../Customer/components/StorefrontTemplateCardExample.tsx?raw";
import { storefrontAddressBookCardApiDoc } from "../User/apiDoc/storefrontaddressbookcard-api";
import { loginOpsCardApiDoc } from "../User/apiDoc/loginopscard-api";
import { storefrontAddressBookCardProps, loginOpsCardProps } from "../User/data";
import StorefrontAddressBookCardExample from "../User/components/StorefrontAddressBookCardExample";
import LoginOpsCardExample from "../User/components/LoginOpsCardExample";
import storefrontAddressBookCardCode from "../User/components/StorefrontAddressBookCardExample.tsx?raw";
import loginOpsCardCode from "../User/components/LoginOpsCardExample.tsx?raw";
import { sampleEvent, sampleStorefrontBranding } from "./data";

export const eventDetailsComponent: ComponentDoc = {
  id: "event-details-card",
  name: "EventDetailsCard",
  category: "Events",
  description: "Calendar operations card presenting start/end times, timezone, meeting room, organizer contact, and attendee count.",
  tags: ["Calendar", "Operations Review", "Event"],
  props: [
    { name: "data", type: "EventDetailsCardData", required: true, description: "Meeting record with dates, location, organizer, and attendees." },
  ],
  code: `import React from "react";
import { EventDetailsCard, type EventDetailsCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const event: EventDetailsCardData = ${JSON.stringify(sampleEvent, null, 2)};

export default function EventDetailsCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <EventDetailsCard data={event} />
    </div>
  );
}`,
  render: () => (
    <div style={{ maxWidth: 440 }}>
      <EventDetailsCard data={sampleEvent} />
    </div>
  ),
};

export const contentComponents: ComponentDoc[] = [
  {
    ...storefrontTemplateCardApiDoc,
    category: "Content",
    dataPreview: { ...storefrontTemplateCardProps },
    code: storefrontTemplateCardCode,
    render: () => <StorefrontTemplateCardExample />,
  },
  {
    ...storefrontAddressBookCardApiDoc,
    category: "Content",
    dataPreview: { ...storefrontAddressBookCardProps },
    code: storefrontAddressBookCardCode,
    render: () => <StorefrontAddressBookCardExample />,
  },
  {
    ...loginOpsCardApiDoc,
    category: "Content",
    dataPreview: { ...loginOpsCardProps },
    code: loginOpsCardCode,
    render: () => <LoginOpsCardExample />,
  },
  {
    id: "storefront-footer",
    name: "StorefrontFooter",
    category: "Content",
    description: "Professional responsive storefront footer with configurable brand content, navigation sections, trust badges, and color styling.",
    tags: ["Storefront Footer", "Dynamic Sections", "Branding"],
    props: [
      { name: "sections", type: "StorefrontFooterSection[]", required: false, description: "Footer columns are prop-driven: each section accepts a title, description, links with href or onPress handlers, and an optional backgroundColor." },
      { name: "brandName", type: "string", required: false, description: "Store name override. Defaults to the name in branding or the provided domain." },
      { name: "brandDescription", type: "string", required: false, description: "Optional brand description shown alongside the store name or logo." },
      { name: "brandLogoUrl", type: "string", required: false, description: "Optional logo URL override for the storefront brand." },
      { name: "brandHref", type: "string", required: false, description: "Optional safe destination for the brand logo or name." },
      { name: "trustItems", type: "StorefrontFooterTrustItem[]", required: false, description: "Optional trust and service badges." },
      { name: "copyrightText", type: "string", required: false, description: "Optional copyright line." },
      { name: "poweredBy", type: "StorefrontFooterLink", required: false, description: "Optional linked attribution in the bottom bar." },
      { name: "backgroundColor / sectionBackgroundColor", type: "string", required: false, description: "Set the overall footer background and navigation section card background." },
      { name: "borderColor / headingColor / textColor / mutedTextColor", type: "string", required: false, description: "Customize dividers, section headings, body copy, and copyright colors." },
      { name: "linkColor / trustItemBackgroundColor", type: "string", required: false, description: "Customize navigation link and trust badge colors." },
      { name: "themeColor", type: "string", required: false, description: "Fallback accent color. Defaults to storefront branding or OpsCards teal." },
      { name: "contentMaxWidth", type: "number", required: false, description: "Maximum width for the centered footer content." },
      { name: "styles", type: "StorefrontStyles", required: false, description: "Optional style overrides; the component includes responsive default styling." },
    ],
    code: `import React from "react";
import { StorefrontFooter, type StorefrontFooterSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const branding = {
  clientName: "Northstar Outfitters",
  themeColor: "#0f766e",
};

const sections: StorefrontFooterSection[] = [
  {
    id: "help",
    title: "Help & Support",
    links: [
      { label: "Contact support", href: "mailto:support@northstar.example" },
      { label: "Shipping information", href: "/shipping" },
      { label: "Returns & exchanges", href: "/returns" },
    ],
  },
  {
    id: "company",
    title: "Company",
    links: [
      { label: "About Northstar", href: "/about" },
      { label: "Privacy policy", href: "/privacy" },
      { label: "Terms of service", href: "/terms" },
    ],
  },
];

export default function StorefrontFooterExample() {
  return (
    <StorefrontFooter
      branding={branding as any}
      domain="northstar.simplishelf.com"
      brandDescription="Reliable outdoor essentials, thoughtfully selected for every journey."
      backgroundColor="#f5f8f5"
      sectionBackgroundColor="#ffffff"
      borderColor="#dce7dd"
      headingColor="#1f3327"
      textColor="#52645a"
      mutedTextColor="#728176"
      linkColor="#087f5b"
      trustItemBackgroundColor="#e7f3ec"
      contentMaxWidth={1180}
      sections={sections}
      trustItems={[
        { id: "secure", icon: "✓", label: "Secure checkout" },
        { id: "delivery", icon: "↗", label: "Tracked delivery" },
      ]}
      copyrightText="© 2026 Northstar Outfitters. All rights reserved."
      poweredBy={{ label: "Powered by OpsCards", href: "https://opscards.com" }}
    />
  );
}`,
    render: () => (
      <div style={{ width: "100%", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
        <StorefrontFooter
          branding={sampleStorefrontBranding as any}
          domain="northstar.simplishelf.com"
          brandDescription="Reliable outdoor essentials, thoughtfully selected for every journey."
          backgroundColor="#f5f8f5"
          sectionBackgroundColor="#ffffff"
          borderColor="#dce7dd"
          headingColor="#1f3327"
          textColor="#52645a"
          mutedTextColor="#728176"
          linkColor="#087f5b"
          trustItemBackgroundColor="#e7f3ec"
          contentMaxWidth={1180}
          sections={[
            {
              id: "help",
              title: "Help & Support",
              links: [
                { label: "Contact support", href: "mailto:support@northstar.example" },
                { label: "Shipping information", href: "/shipping" },
                { label: "Returns & exchanges", href: "/returns" },
              ],
            },
            {
              id: "company",
              title: "Company",
              links: [
                { label: "About Northstar", href: "/about" },
                { label: "Privacy policy", href: "/privacy" },
                { label: "Terms of service", href: "/terms" },
              ],
            },
          ]}
          trustItems={[
            { id: "secure", icon: "✓", label: "Secure checkout" },
            { id: "delivery", icon: "↗", label: "Tracked delivery" },
          ]}
          copyrightText="© 2026 Northstar Outfitters. All rights reserved."
          poweredBy={{ label: "Powered by OpsCards", href: "https://opscards.com" }}
        />
      </div>
    ),
  },
];

export const contentCategory: FeatureGroup = {
  id: "Content",
  name: "Content & Storefront",
  icon: "layout",
  badge: `${contentComponents.length} Cards`,
  description: "Storefront templates, address books, and storefront footers.",
  components: contentComponents,
};
