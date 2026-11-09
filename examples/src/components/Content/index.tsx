import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  OpsContentCard,
  OpsCollectionPage,
  OpsEmailPreview,
  OpsPill,
  OpsTokenList,
  PolyFormContentCard,
  EventDetailsCard,
  ReferenceDataCard,
  RichTextCard,
  StorefrontCard,
  StorefrontFormCard,
  StorefrontFilterCard,
  StorefrontHeader,
  StorefrontFooter,
  WebsiteProjectRenderer,
  HtmlRenderer,
  StorefrontPressable,
} from "@simplishelf/opscards";
import { sampleEvent, sampleTokens, sampleStorefrontBranding } from "./data";

export const contentComponents: ComponentDoc[] = [
  {
    id: "ops-content-card",
    name: "OpsContentCard",
    category: "Content",
    description: "Versatile operations content container with header icon, action slots, and structured body layouts.",
    tags: ["Container", "Surface", "Card Layout"],
    props: [
      { name: "title", type: "string", required: true, description: "Card title." },
      { name: "subtitle", type: "string", required: false, description: "Subtitle description." },
      { name: "children", type: "ReactNode", required: true, description: "Body contents." },
    ],
    code: `import React from "react";
import { OpsContentCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsContentCardExample() {
  return (
    <div style={{ maxWidth: 460 }}>
      <OpsContentCard
        title="Warehouse Dispatch Protocols"
        subtitle="Standard operating procedures for hazardous materials"
      >
        <p style={{ margin: 0, color: "#475569", fontSize: "14px", lineHeight: 1.6 }}>
          All lithium-ion battery consignments exceeding 100 Wh require Class 9 hazard labeling,
          UN 3480 packaging compliance, and pre-alert manifests transmitted to the line-haul carrier.
        </p>
      </OpsContentCard>
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <OpsContentCard
          title="Warehouse Dispatch Protocols"
          subtitle="Standard operating procedures for hazardous materials"
        >
          <p style={{ margin: 0, color: "#475569", fontSize: "14px", lineHeight: 1.6 }}>
            All lithium-ion battery consignments exceeding 100 Wh require Class 9 hazard labeling,
            UN 3480 packaging compliance, and pre-alert manifests transmitted to the line-haul carrier.
          </p>
        </OpsContentCard>
      </div>
    ),
  },
  {
    id: "event-details-card",
    name: "EventDetailsCard",
    category: "Content",
    description: "Calendar operations card presenting start/end times, timezone, meeting room, organizer contact, and attendee count.",
    tags: ["Calendar", "Operations Review", "Event"],
    props: [
      { name: "data", type: "EventDetailsCardData", required: true, description: "Meeting record with dates, location, organizer, and attendees." },
    ],
    code: `import React from "react";
import { EventDetailsCard, type EventDetailsCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const event: EventDetailsCardData = {
  id: "evt-procure-review",
  title: "Q4 High-Velocity Assortment Review",
  startAt: "2026-10-18T14:00:00-04:00",
  endAt: "2026-10-18T15:30:00-04:00",
  timeZone: "America/Toronto",
  location: "Executive Boardroom 4A · SimpliShelf HQ",
  organizer: { name: "Elena Rostova", role: "Global Procurement", phone: "+1 416 555 0184" },
  attendeeCount: 8,
  priority: "High",
  status: "CONFIRMED",
};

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
  },
  {
    id: "ops-collection-page",
    name: "OpsCollectionPage",
    category: "Content",
    description: "Full-page resource collection layout featuring page header, search filter bar, and responsive card grid.",
    tags: ["Collection", "Page Layout", "Grid Container"],
    props: [
      { name: "title", type: "string", required: true, description: "Collection page title." },
      { name: "description", type: "string", required: false, description: "Subtitle summary." },
      { name: "children", type: "ReactNode", required: true, description: "Collection items." },
    ],
    code: `import React from "react";
import { OpsCollectionPage, OpsContentCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsCollectionPageExample() {
  return (
    <OpsCollectionPage
      title="Active Warehouse Facilities"
      description="14 regional hubs operating across North America"
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
        <OpsContentCard title="Chicago Depot #2" subtitle="Active · 99.8% SLA">
          On-hand units: 48,200
        </OpsContentCard>
        <OpsContentCard title="Toronto West Hub" subtitle="Active · 99.4% SLA">
          On-hand units: 32,900
        </OpsContentCard>
      </div>
    </OpsCollectionPage>
  );
}`,
    render: () => (
      <OpsCollectionPage
        title="Active Warehouse Facilities"
        description="14 regional hubs operating across North America"
      >
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          <OpsContentCard title="Chicago Depot #2" subtitle="Active · 99.8% SLA">
            On-hand units: 48,200
          </OpsContentCard>
          <OpsContentCard title="Toronto West Hub" subtitle="Active · 99.4% SLA">
            On-hand units: 32,900
          </OpsContentCard>
        </div>
      </OpsCollectionPage>
    ),
  },
  {
    id: "ops-email-preview",
    name: "OpsEmailPreview",
    category: "Content",
    description: "Email message inspector card displaying sender, recipients, timestamp, subject header, and sanitized HTML email preview.",
    tags: ["Email", "Messaging", "Preview"],
    props: [
      { name: "from", type: "string", required: true, description: "Sender email address." },
      { name: "to", type: "string", required: true, description: "Recipient email address." },
      { name: "subject", type: "string", required: true, description: "Email subject line." },
      { name: "bodyHtml", type: "string", required: true, description: "HTML message content." },
    ],
    code: `import React from "react";
import { OpsEmailPreview } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsEmailPreviewExample() {
  return (
    <div style={{ maxWidth: 500 }}>
      <OpsEmailPreview
        from="orders@simplishelf.com"
        to="alex.vance@northstar.com"
        subject="Purchase Order #PO-8819 Confirmed"
        bodyHtml="<p>Your order has been allocated to <strong>Chicago Hub #2</strong> for next-day dispatch.</p>"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 500 }}>
        <OpsEmailPreview
          from="orders@simplishelf.com"
          to="alex.vance@northstar.com"
          subject="Purchase Order #PO-8819 Confirmed"
          bodyHtml="<p>Your order has been allocated to <strong>Chicago Hub #2</strong> for next-day dispatch.</p>"
        />
      </div>
    ),
  },
  {
    id: "ops-pill",
    name: "OpsPill",
    category: "Content",
    description: "Compact status indicator pill with semantic color themes (success, warning, error, info, neutral).",
    tags: ["Pill", "Badge", "Status Indicator"],
    props: [
      { name: "label", type: "string", required: true, description: "Pill text label." },
      { name: "variant", type: "'success' | 'warning' | 'error' | 'info' | 'neutral'", required: false, default: "'neutral'", description: "Color theme." },
    ],
    code: `import React from "react";
import { OpsPill } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function OpsPillExample() {
  return (
    <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
      <OpsPill label="Active" variant="success" />
      <OpsPill label="Pending Approval" variant="warning" />
      <OpsPill label="Tender Expired" variant="error" />
      <OpsPill label="In Transit" variant="info" />
      <OpsPill label="Draft Record" variant="neutral" />
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
        <OpsPill label="Active" variant="success" />
        <OpsPill label="Pending Approval" variant="warning" />
        <OpsPill label="Tender Expired" variant="error" />
        <OpsPill label="In Transit" variant="info" />
        <OpsPill label="Draft Record" variant="neutral" />
      </div>
    ),
  },
  {
    id: "ops-token-list",
    name: "OpsTokenList",
    category: "Content",
    description: "Structured key-value token list card for displaying configuration parameters, metadata, and technical specifications.",
    tags: ["Tokens", "Key-Value", "Metadata"],
    props: [
      { name: "tokens", type: "Array<{ label: string; value: string }>", required: true, description: "Key-value token pairs." },
      { name: "title", type: "string", required: false, description: "Optional title header." },
    ],
    code: `import React from "react";
import { OpsTokenList } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const tokens = [
  { label: "Client Code", value: "NS-2048" },
  { label: "Warehouse ID", value: "WH-CHI-04" },
  { label: "Rate Agreement", value: "TIER-1-ENTERPRISE" },
  { label: "Currency", value: "USD ($)" },
];

export default function OpsTokenListExample() {
  return (
    <div style={{ maxWidth: 400 }}>
      <OpsTokenList tokens={tokens} title="Account Configuration" />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 400 }}>
        <OpsTokenList tokens={sampleTokens} title="Account Configuration" />
      </div>
    ),
  },
  {
    id: "polyform-cards",
    name: "PolyFormContentCard",
    category: "Content",
    description: "Form card container with header icon, card title, customizable action row, and responsive grid layout.",
    tags: ["Forms", "Card Container", "Actions"],
    props: [
      { name: "title", type: "string", required: true, description: "Card title." },
      { name: "children", type: "ReactNode", required: true, description: "Form fields." },
    ],
    code: `import React from "react";
import { PolyFormContentCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function PolyFormCardsExample() {
  return (
    <div style={{ maxWidth: 460 }}>
      <PolyFormContentCard title="Notification Preferences">
        <div style={{ padding: "8px 0", color: "#64748b", fontSize: "14px" }}>
          Configure SMS and email dispatch exception notifications.
        </div>
      </PolyFormContentCard>
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <PolyFormContentCard title="Notification Preferences">
          <div style={{ padding: "8px 0", color: "#64748b", fontSize: "14px" }}>
            Configure SMS and email dispatch exception notifications.
          </div>
        </PolyFormContentCard>
      </div>
    ),
  },
  {
    id: "reference-data-card",
    name: "ReferenceDataCard",
    category: "Content",
    description: "Lookup data card displaying system IDs, ISO codes, entity timestamps, and revision numbers.",
    tags: ["Reference Data", "Lookup", "System Specs"],
    props: [
      { name: "title", type: "string", required: true, description: "Card headline." },
      { name: "data", type: "Record<string, any>", required: true, description: "Key-value dictionary." },
    ],
    code: `import React from "react";
import { ReferenceDataCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const data = {
  "Entity UUID": "8f902b-10294-48ac",
  "Schema Version": "v2.6.4",
  "Created At": "2026-02-14 09:30 UTC",
  "Sync Status": "Synced with SAP ERP",
};

export default function ReferenceDataCardExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <ReferenceDataCard title="System Reference Data" data={data} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 420 }}>
        <ReferenceDataCard
          title="System Reference Data"
          data={{
            "Entity UUID": "8f902b-10294-48ac",
            "Schema Version": "v2.6.4",
            "Created At": "2026-02-14 09:30 UTC",
            "Sync Status": "Synced with SAP ERP",
          }}
        />
      </div>
    ),
  },
  {
    id: "rich-text-card",
    name: "RichTextCard",
    category: "Content",
    description: "Card container rendering sanitized HTML content safely with typography styling.",
    tags: ["Rich Text", "HTML", "Sanitized"],
    props: [
      { name: "title", type: "string", required: false, description: "Card headline." },
      { name: "html", type: "string", required: true, description: "HTML content string." },
    ],
    code: `import React from "react";
import { RichTextCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const html = "<h3>Dispatch Guidelines</h3><p>Ensure all pallets are shrink-wrapped to <strong>60 gauge thickness</strong>.</p>";

export default function RichTextCardExample() {
  return (
    <div style={{ maxWidth: 460 }}>
      <RichTextCard html={html} />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 460 }}>
        <RichTextCard html="<h3>Dispatch Guidelines</h3><p>Ensure all pallets are shrink-wrapped to <strong>60 gauge thickness</strong>.</p>" />
      </div>
    ),
  },
  {
    id: "storefront-card",
    name: "StorefrontCard",
    category: "Content",
    description: "Storefront container wrapper card applying storefront shadows, border radiuses, and padding.",
    tags: ["Storefront", "Surface", "Card Layout"],
    props: [
      { name: "children", type: "ReactNode", required: true, description: "Card body." },
    ],
    code: `import React from "react";
import { StorefrontCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function StorefrontCardExample() {
  return (
    <div style={{ maxWidth: 380 }}>
      <StorefrontCard>
        <p style={{ margin: 0, fontSize: "14px", color: "#334155" }}>
          Clean, modern consumer storefront card surface with soft elevation and subtle borders.
        </p>
      </StorefrontCard>
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 380 }}>
        <StorefrontCard>
          <p style={{ margin: 0, fontSize: "14px", color: "#334155" }}>
            Clean, modern consumer storefront card surface with soft elevation and subtle borders.
          </p>
        </StorefrontCard>
      </div>
    ),
  },
  {
    id: "storefront-form-card",
    name: "StorefrontFormCard",
    category: "Content",
    description: "Consumer checkout input card with card titles, input fields, and submission buttons.",
    tags: ["Form Card", "Storefront", "Inputs"],
    props: [
      { name: "title", type: "string", required: true, description: "Form header." },
      { name: "children", type: "ReactNode", required: true, description: "Form elements." },
    ],
    code: `import React from "react";
import { StorefrontFormCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function StorefrontFormCardExample() {
  return (
    <div style={{ maxWidth: 400 }}>
      <StorefrontFormCard title="Billing Information">
        <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
          Form inputs for credit card billing and verification.
        </p>
      </StorefrontFormCard>
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 400 }}>
        <StorefrontFormCard title="Billing Information">
          <p style={{ margin: 0, color: "#64748b", fontSize: "14px" }}>
            Form inputs for credit card billing and verification.
          </p>
        </StorefrontFormCard>
      </div>
    ),
  },
  {
    id: "storefront-filter-card",
    name: "StorefrontFilterCard",
    category: "Content",
    description: "Catalog facet filter card for categories, price bands, brand selections, and size checkboxes.",
    tags: ["Filters", "Facets", "Storefront"],
    props: [
      { name: "title", type: "string", required: true, description: "Filter section name." },
      { name: "children", type: "ReactNode", required: true, description: "Filter checkboxes or sliders." },
    ],
    code: `import React from "react";
import { StorefrontFilterCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function StorefrontFilterCardExample() {
  return (
    <div style={{ maxWidth: 280 }}>
      <StorefrontFilterCard title="Product Category">
        <div style={{ display: "grid", gap: "8px", fontSize: "14px" }}>
          <label><input type="checkbox" defaultChecked /> Outerwear (42)</label>
          <label><input type="checkbox" /> Footwear (18)</label>
          <label><input type="checkbox" /> Accessories (9)</label>
        </div>
      </StorefrontFilterCard>
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 280 }}>
        <StorefrontFilterCard title="Product Category">
          <div style={{ display: "grid", gap: "8px", fontSize: "14px" }}>
            <label><input type="checkbox" defaultChecked /> Outerwear (42)</label>
            <label><input type="checkbox" /> Footwear (18)</label>
            <label><input type="checkbox" /> Accessories (9)</label>
          </div>
        </StorefrontFilterCard>
      </div>
    ),
  },
  {
    id: "storefront-header",
    name: "StorefrontHeader",
    category: "Content",
    description: "Complete storefront navigation bar with branding logo, catalog navigation, wishlist counter, and cart badge.",
    tags: ["Storefront Header", "Navigation", "Cart Badge"],
    props: [
      { name: "branding", type: "BrandingResponse", required: true, description: "Branding info with logo and client name." },
      { name: "cartCount", type: "number", required: true, description: "Items in shopping cart." },
      { name: "favouriteCount", type: "number", required: true, description: "Items in wishlist." },
      { name: "onNavigate", type: "(page: string) => void", required: false, description: "Route callback." },
      { name: "PressableComponent", type: "ComponentType", required: true, description: "Pressable component implementation." },
      { name: "styles", type: "any", required: true, description: "Storefront theme styles." },
    ],
    code: `import React from "react";
import { StorefrontHeader, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const branding = {
  clientName: "Northstar Outfitters",
  logoUrl: "https://via.placeholder.com/180x48?text=Northstar",
  storefrontFeatures: ["VIEW_ORDERS", "ADDRESS_BOOK", "PAYMENT_BOOK", "HOME_PAGE"],
};

export default function StorefrontHeaderExample() {
  return (
    <StorefrontHeader
      branding={branding as any}
      domain="northstar.simplishelf.com"
      cartCount={3}
      favouriteCount={2}
      session={null}
      onSignOut={() => alert("Sign out")}
      onOpenAuth={() => alert("Open login")}
      PressableComponent={StorefrontPressable}
      styles={{}}
    />
  );
}`,
    render: () => (
      <div style={{ width: "100%", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8 }}>
        <StorefrontHeader
          branding={sampleStorefrontBranding as any}
          domain="northstar.simplishelf.com"
          cartCount={3}
          favouriteCount={2}
          session={null}
          onSignOut={() => alert("Sign out")}
          onOpenAuth={() => alert("Open login")}
          PressableComponent={StorefrontPressable}
          styles={{}}
        />
      </div>
    ),
  },
  {
    id: "storefront-footer",
    name: "StorefrontFooter",
    category: "Content",
    description: "Storefront footer displaying brand copyright, customer support contact link, and powered-by badge.",
    tags: ["Storefront Footer", "Copyright", "Support"],
    props: [
      { name: "branding", type: "BrandingResponse", required: true, description: "Storefront brand record." },
      { name: "styles", type: "any", required: true, description: "Theme styling." },
    ],
    code: `import React from "react";
import { StorefrontFooter } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const branding = {
  clientName: "Northstar Outfitters",
};

export default function StorefrontFooterExample() {
  return (
    <StorefrontFooter
      branding={branding as any}
      domain="northstar.simplishelf.com"
      styles={{}}
    />
  );
}`,
    render: () => (
      <div style={{ width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8 }}>
        <StorefrontFooter
          branding={sampleStorefrontBranding as any}
          domain="northstar.simplishelf.com"
          styles={{}}
        />
      </div>
    ),
  },
  {
    id: "website-project-renderer",
    name: "WebsiteProjectRenderer",
    category: "Content",
    description: "Multi-file website project renderer displaying live HTML pages, navigation menus, and client brand styles.",
    tags: ["Website", "Project", "Renderer"],
    props: [
      { name: "project", type: "WebsiteProject", required: true, description: "Project with HTML files and styles." },
    ],
    code: `import React from "react";
import { WebsiteProjectRenderer } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const project = {
  projectId: 1,
  files: [
    { fileId: 1, path: "index.html", content: "<h2>Welcome to Northstar</h2><p>Explore our cold-weather collection.</p>" },
  ],
};

export default function WebsiteProjectRendererExample() {
  return (
    <WebsiteProjectRenderer project={project as any} />
  );
}`,
    render: () => (
      <div style={{ maxWidth: 500, padding: 16, background: "#fff", borderRadius: 8, border: "1px solid #e2e8f0" }}>
        <WebsiteProjectRenderer
          project={{
            projectId: 1,
            files: [
              { fileId: 1, path: "index.html", content: "<h2>Welcome to Northstar</h2><p>Explore our cold-weather collection.</p>" },
            ],
          } as any}
        />
      </div>
    ),
  },
  {
    id: "html-renderer",
    name: "HtmlRenderer",
    category: "Content",
    description: "Lightweight HTML block renderer extracting plain text, headers, and bulleted lists safely.",
    tags: ["HTML", "Safe Text", "Renderer"],
    props: [
      { name: "html", type: "string", required: true, description: "HTML content to render." },
    ],
    code: `import React from "react";
import { HtmlRenderer } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function HtmlRendererExample() {
  return (
    <HtmlRenderer html="<p>Lightweight <strong>safe</strong> HTML content rendering.</p>" />
  );
}`,
    render: () => (
      <div style={{ maxWidth: 400, padding: 16, background: "#fff", borderRadius: 8, border: "1px solid #e2e8f0" }}>
        <HtmlRenderer html="<p>Lightweight <strong>safe</strong> HTML content rendering.</p>" />
      </div>
    ),
  },
];

export const contentCategory: FeatureGroup = {
  id: "Content",
  name: "Content & Storefront",
  icon: "layout",
  badge: "16 Cards",
  description: "Versatile content containers, calendar events, email previews, token lists, and full storefront headers/footers.",
  components: contentComponents,
};
