import React, { useState } from "react";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ClientCard,
  ClientAddressesSection,
  AddressCards,
  AddressPopoverCard,
  AddressDetailsView,
  SupportTicketCard,
  ProspectFinderSearchPanel,
  StorefrontAddressBookCard,
  StorefrontPressable,
} from "@simplishelf/opscards";
import { sampleClient, sampleTicket, sampleAddress } from "./data";

export const customerComponents: ComponentDoc[] = [
  {
    id: "client-card",
    name: "ClientCard",
    category: "Customer",
    description: "Executive account card featuring company avatar, account status pills, SLAs, and key performance metric tiles.",
    tags: ["CRM", "Client Account", "B2B Accounts"],
    props: [
      { name: "data", type: "ClientCardData", required: true, description: "Client account record with GMV, SLA, and status indicators." },
      { name: "onClick", type: "(data: ClientCardData) => void", required: false, description: "Card click handler." },
    ],
    code: `import React from "react";
import { ClientCard, type ClientCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const client: ClientCardData = {
  id: "northstar-retail",
  name: "Northstar Retail Group",
  clientCode: "CLIENT · NS-2048",
  description: "Omnichannel lifestyle apparel brand with nationwide warehouse delivery networks.",
  industry: "Apparel & Retail Logistics",
  location: "Austin, TX · 14 Outlets",
  status: "Healthy",
  plan: "Enterprise Plus",
  accentColor: "#0284c7",
  metrics: [
    { label: "Annual GMV", value: "$12.4M" },
    { label: "Monthly Orders", value: "32.4K" },
    { label: "Fulfillment SLA", value: "99.8%" },
  ],
};

export default function ClientCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <ClientCard
        data={client}
        onClick={(c) => alert(\`Client: \${c.name}\`)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <ClientCard
          data={sampleClient}
          onClick={(c) => console.log("Selected client:", c.name)}
        />
      </div>
    ),
  },
  {
    id: "support-ticket-card",
    name: "SupportTicketCard",
    category: "Customer",
    description: "Operations support ticket card displaying priority level, ticket ID, customer contact, and status badge.",
    tags: ["Support", "Tickets", "Customer Service"],
    props: [
      { name: "data", type: "SupportTicketCardData", required: true, description: "Ticket record with priority, contact info, and status." },
      { name: "onClick", type: "(data: SupportTicketCardData) => void", required: false, description: "Selection click handler." },
    ],
    code: `import React from "react";
import { SupportTicketCard, type SupportTicketCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const ticket: SupportTicketCardData = {
  id: "TKT-4819",
  ticketNumber: "#4819",
  summary: "Urgent: Expedited freight reroute requested for Purchase Order #PO-8819.",
  status: "In Progress",
  priority: "High",
  createdAt: "2026-10-14T08:30:00-04:00",
  requester: { name: "Sofia Bennett", phone: "+1 512 555 0194", phoneCountryCode: "US" },
  assignee: "Marcus Vance",
  category: "Carrier Exception",
};

export default function SupportTicketCardExample() {
  return (
    <div style={{ maxWidth: 440 }}>
      <SupportTicketCard
        data={ticket}
        onClick={(t) => alert(\`Ticket \${t.ticketNumber}: \${t.summary}\`)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 440 }}>
        <SupportTicketCard
          data={sampleTicket}
          onClick={(t) => console.log("Selected ticket:", t.ticketNumber)}
        />
      </div>
    ),
  },
  {
    id: "address-cards",
    name: "AddressCards",
    category: "Customer",
    description: "Structured physical address card with phone icon, verified location pill, and action menu.",
    tags: ["Address", "Billing", "Shipping"],
    props: [
      { name: "address", type: "AddressCardData", required: true, description: "Structured postal address record." },
      { name: "title", type: "string", required: false, description: "Title header." },
    ],
    code: `import React from "react";
import { AddressCards } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const address = {
  name: "Northstar Distribution Center",
  street: "400 Congress Avenue, Suite 1800",
  city: "Austin",
  state: "TX",
  postalCode: "78701",
  country: "United States",
  phone: "+1 512 555 0194",
  isDefault: true,
};

export default function AddressCardsExample() {
  return (
    <div style={{ maxWidth: 420 }}>
      <AddressCards address={address} title="Primary Billing Address" />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 420 }}>
        <AddressCards address={sampleAddress} title="Primary Billing Address" />
      </div>
    ),
  },
  {
    id: "address-popover-card",
    name: "AddressPopoverCard",
    category: "Customer",
    description: "Hover/click popover preview displaying customer address info with phone number and quick copy button.",
    tags: ["Popover", "Tooltip", "Address"],
    props: [
      { name: "address", type: "AddressCardData", required: true, description: "Postal address details." },
      { name: "title", type: "string", required: false, description: "Popover header." },
    ],
    code: `import React from "react";
import { AddressPopoverCard } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function AddressPopoverCardExample() {
  return (
    <div style={{ maxWidth: 360 }}>
      <AddressPopoverCard
        address={{
          name: "Austin Hub",
          street: "400 Congress Ave",
          city: "Austin",
          state: "TX",
          postalCode: "78701",
          country: "USA",
          phone: "+1 512 555 0194",
        }}
        title="Delivery Address"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 360 }}>
        <AddressPopoverCard
          address={sampleAddress}
          title="Delivery Address"
        />
      </div>
    ),
  },
  {
    id: "address-details-view",
    name: "AddressDetailsView",
    category: "Customer",
    description: "Inline address details component formatting recipient, multiple address lines, postal code, and country with icons.",
    tags: ["Address View", "Recipient", "Inline"],
    props: [
      { name: "streetAddress", type: "string", required: true, description: "Primary street line." },
      { name: "city", type: "string", required: true, description: "City name." },
      { name: "state", type: "string", required: true, description: "State or province." },
      { name: "country", type: "string", required: true, description: "Country name." },
    ],
    code: `import React from "react";
import { AddressDetailsView } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function AddressDetailsViewExample() {
  return (
    <div style={{ maxWidth: 400, padding: 16, background: "#fff", borderRadius: 8, border: "1px solid #e2e8f0" }}>
      <AddressDetailsView
        streetAddress="400 Congress Avenue, Suite 1800"
        city="Austin"
        state="TX"
        postalCode="78701"
        country="United States"
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 400, padding: 16, background: "#fff", borderRadius: 8, border: "1px solid #e2e8f0" }}>
        <AddressDetailsView
          streetAddress="400 Congress Avenue, Suite 1800"
          city="Austin"
          state="TX"
          postalCode="78701"
          country="United States"
        />
      </div>
    ),
  },
  {
    id: "client-addresses-section",
    name: "ClientAddressesSection",
    category: "Customer",
    description: "Full client address book section with multiple address tiles, default indicators, edit forms, and delete dialogs.",
    tags: ["Address Book", "Addresses Section", "Multi Address"],
    props: [
      { name: "addresses", type: "ClientAddressItem[]", required: true, description: "Array of customer addresses." },
      { name: "canCreate", type: "boolean", required: false, default: "true", description: "Enables new address addition." },
      { name: "canEdit", type: "boolean", required: false, default: "true", description: "Enables address editing." },
      { name: "canDelete", type: "boolean", required: false, default: "true", description: "Enables address removal." },
    ],
    code: `import React, { useState } from "react";
import { ClientAddressesSection } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ClientAddressesSectionExample() {
  const [addresses, setAddresses] = useState([
    {
      addressId: 1,
      streetAddress: "400 Congress Avenue, Suite 1800",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "United States",
      isDefault: true,
    },
  ]);

  return (
    <div style={{ maxWidth: 540 }}>
      <ClientAddressesSection
        addresses={addresses}
        canCreate
        canEdit
        canDelete
        onAddAddress={async (newAddr) => {
          setAddresses([...addresses, { ...newAddr, addressId: Date.now() }]);
        }}
        onDeleteAddress={async (id) => {
          setAddresses(addresses.filter((a) => a.addressId !== id));
        }}
      />
    </div>
  );
}`,
    render: function RenderClientAddressesSection() {
      const [addresses, setAddresses] = useState([
        {
          addressId: 1,
          streetAddress: "400 Congress Avenue, Suite 1800",
          city: "Austin",
          state: "TX",
          postalCode: "78701",
          country: "United States",
          isDefault: true,
        },
      ]);
      return (
        <div style={{ maxWidth: 540 }}>
          <ClientAddressesSection
            addresses={addresses}
            canCreate
            canEdit
            canDelete
            onAddAddress={async (newAddr) => {
              setAddresses([...addresses, { ...newAddr, addressId: Date.now() }]);
            }}
            onDeleteAddress={async (id) => {
              setAddresses(addresses.filter((a) => a.addressId !== id));
            }}
          />
        </div>
      );
    },
  },
  {
    id: "prospect-finder-search-panel",
    name: "ProspectFinderSearchPanel",
    category: "Customer",
    description: "B2B prospect discovery filter panel with industry checkboxes, company revenue filters, and location selectors.",
    tags: ["Prospecting", "B2B Lead Finder", "Filters"],
    props: [
      { name: "onSearch", type: "(criteria: any) => void", required: true, description: "Search submit callback." },
      { name: "loading", type: "boolean", required: false, default: "false", description: "Search progress indicator." },
    ],
    code: `import React from "react";
import { ProspectFinderSearchPanel } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

export default function ProspectFinderSearchPanelExample() {
  return (
    <div style={{ maxWidth: 500 }}>
      <ProspectFinderSearchPanel
        onSearch={(criteria) => console.log("Search criteria:", criteria)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 500 }}>
        <ProspectFinderSearchPanel
          onSearch={(criteria) => console.log("Search criteria:", criteria)}
        />
      </div>
    ),
  },
  {
    id: "storefront-address-book-card",
    name: "StorefrontAddressBookCard",
    category: "Customer",
    description: "Storefront consumer address card displaying delivery recipient, street lines, default delivery badge, and edit triggers.",
    tags: ["Storefront", "Address Book", "Consumer"],
    props: [
      { name: "address", type: "StorefrontAddressBookCardData", required: true, description: "Storefront address data record." },
      { name: "onSelect", type: "() => void", required: false, description: "Select address callback." },
      { name: "onEdit", type: "() => void", required: false, description: "Edit address callback." },
      { name: "PressableComponent", type: "ComponentType", required: true, description: "Pressable component implementation." },
      { name: "styles", type: "any", required: true, description: "Storefront theme styles." },
    ],
    code: `import React from "react";
import { StorefrontAddressBookCard, StorefrontPressable } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const address = {
  id: 1,
  recipientName: "Alex Vance",
  streetAddress: "400 Congress Avenue, Suite 1800",
  city: "Austin",
  state: "TX",
  postalCode: "78701",
  country: "United States",
  isDefault: true,
};

export default function StorefrontAddressBookCardExample() {
  return (
    <div style={{ maxWidth: 380 }}>
      <StorefrontAddressBookCard
        address={address as any}
        onSelect={() => alert("Selected address")}
        onEdit={() => alert("Edit address")}
        PressableComponent={StorefrontPressable}
        styles={{}}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ maxWidth: 380 }}>
        <StorefrontAddressBookCard
          address={{
            id: 1,
            recipientName: "Alex Vance",
            streetAddress: "400 Congress Avenue, Suite 1800",
            city: "Austin",
            state: "TX",
            postalCode: "78701",
            country: "United States",
            isDefault: true,
          } as any}
          onSelect={() => alert("Selected address")}
          onEdit={() => alert("Edit address")}
          PressableComponent={StorefrontPressable}
          styles={{}}
        />
      </div>
    ),
  },
];

export const customerCategory: FeatureGroup = {
  id: "Customer",
  name: "Customer & CRM",
  icon: "user",
  badge: "8 Cards",
  description: "Account profiles, support tickets, multi-address sections, prospect filters, and storefront address books.",
  components: customerComponents,
};
