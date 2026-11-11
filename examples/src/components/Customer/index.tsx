import React, { useState } from "react";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import type { CountryCode } from "libphonenumber-js";
import { AppButton } from "@simplishelf/polyform/mui";
import { PhoneInput, SelectInput, TextFieldInput } from "@simplishelf/polyform";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ClientCard,
  SupportTicketCard,
  ProspectFinderSearchPanel,
  StorefrontAddressBookCard,
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  type StorefrontAddressBookCardData,
} from "@simplishelf/opscards";
import {
  sampleClient,
  sampleTicket,
  sampleStorefrontAddress,
} from "./data";

const storefrontCountries = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
];

function StorefrontAddressBookDemo(): JSX.Element {
  const [address, setAddress] = useState<StorefrontAddressBookCardData | null>(sampleStorefrontAddress);
  const [draft, setDraft] = useState<StorefrontAddressBookCardData | null>(null);

  const updateDraft = <K extends keyof StorefrontAddressBookCardData,>(
    field: K,
    value: StorefrontAddressBookCardData[K],
  ): void => {
    setDraft((current) => current ? { ...current, [field]: value } : current);
  };

  const saveAddress = (): void => {
    if (!draft) return;
    setAddress(draft);
    setDraft(null);
  };

  return (
    <>
      {address ? (
        <div style={{ width: "100%", maxWidth: 480 }}>
          <StorefrontAddressBookCard
            address={address}
            emailHref={address.emailOnAddress ? `mailto:${address.emailOnAddress}` : undefined}
            phoneHref={address.phoneOnAddress ? `tel:${address.phoneOnAddress.replace(/[^+\d]/gu, "")}` : undefined}
            onOpenContact={(href) => console.log("Open contact:", href)}
            onEdit={() => setDraft({ ...address })}
            onMakeDefault={() => setAddress((current) => current ? { ...current, isPrimary: true } : current)}
            onRemove={() => setAddress(null)}
          />
        </div>
      ) : (
        <div className="storefront-address-book-empty">
          <strong>Address removed</strong>
          <span>Reload the example to restore the sample address.</span>
        </div>
      )}

      <OpsModal
        open={Boolean(draft)}
        onClose={() => setDraft(null)}
        title="Edit saved address"
        subtitle={`Update contact and delivery details for ${draft?.addressType ?? "this address"}.`}
        maxWidth="sm"
        fullWidth
      >
        <OpsModalContent dividers>
          <div className="storefront-address-book-form">
            <div className="storefront-address-book-form__section">Recipient & contact</div>
            <TextFieldInput
              label="Recipient name"
              required
              value={draft?.nameOnAddress ?? ""}
              onChange={(event) => updateDraft("nameOnAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Email address"
              value={draft?.emailOnAddress ?? ""}
              onChange={(event) => updateDraft("emailOnAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <PhoneInput
              label="Phone number"
              value={draft?.phoneOnAddress ?? ""}
              defaultCountry={(draft?.countryCode ?? "US") as CountryCode}
              onChange={(value) => {
                const phone = typeof value === "string" ? value : value?.target?.value ?? "";
                updateDraft("phoneOnAddress", phone);
              }}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <div className="storefront-address-book-form__section">Address</div>
            <TextFieldInput
              label="Address line 1"
              required
              value={draft?.streetAddress ?? ""}
              onChange={(event) => updateDraft("streetAddress", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Address line 2"
              value={draft?.streetAddress2 ?? ""}
              onChange={(event) => updateDraft("streetAddress2", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="Address line 3"
              value={draft?.streetAddress3 ?? ""}
              onChange={(event) => updateDraft("streetAddress3", event.target.value)}
              variant="outlined"
              className="storefront-address-book-form__wide"
            />
            <TextFieldInput
              label="City"
              required
              value={draft?.city ?? ""}
              onChange={(event) => updateDraft("city", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="State / region"
              value={draft?.state ?? ""}
              onChange={(event) => updateDraft("state", event.target.value)}
              variant="outlined"
            />
            <TextFieldInput
              label="Postal code"
              value={draft?.postalCode ?? ""}
              onChange={(event) => updateDraft("postalCode", event.target.value)}
              variant="outlined"
            />
            <SelectInput
              label="Country"
              required
              value={draft?.country ?? "United States"}
              onChange={(event) => {
                const selected = storefrontCountries.find((country) => country.name === event.target.value);
                updateDraft("country", selected?.name ?? String(event.target.value));
                updateDraft("countryCode", selected?.code ?? "US");
              }}
              options={storefrontCountries.map((country) => ({
                value: country.name,
                label: `${country.flag} ${country.name}`,
              }))}
              variant="outlined"
            />
          </div>
        </OpsModalContent>
        <OpsModalActions>
          <AppButton
            variant="contained"
            fullWidth
            startIcon={<SaveOutlined />}
            onClick={saveAddress}
            style={{ backgroundColor: "#087d70", color: "#ffffff", minHeight: 42, borderRadius: 9, fontWeight: 700 }}
          >
            Save address
          </AppButton>
        </OpsModalActions>
      </OpsModal>
    </>
  );
}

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
    <div style={{ width: "100%" }}>
      <ProspectFinderSearchPanel
        onSearch={(criteria) => console.log("Search criteria:", criteria)}
      />
    </div>
  );
}`,
    render: () => (
      <div style={{ width: "100%" }}>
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
    description: "Storefront address card with international contacts, default selection, removal, and an editable address modal.",
    tags: ["Storefront", "Address Book", "Consumer"],
    props: [
      { name: "address", type: "StorefrontAddressBookCardData", required: true, description: "Storefront address data record." },
      { name: "typeLabel / typeIcon", type: "string", required: false, description: "Optional address label and leading icon." },
      { name: "emailHref / phoneHref", type: "string", required: false, description: "Optional mailto and tel links for contact details." },
      { name: "onOpenContact", type: "(href: string) => void", required: false, description: "Callback used to open the email or phone link." },
      { name: "onEdit / onMakeDefault / onRemove", type: "() => void", required: false, description: "Aligned address actions; onMakePrimary remains as a compatibility alias." },
    ],
    code: `import React, { useState } from "react";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import { AppButton } from "@simplishelf/polyform/mui";
import { TextFieldInput } from "@simplishelf/polyform";
import { StorefrontAddressBookCard, OpsModal, OpsModalActions, OpsModalContent, type StorefrontAddressBookCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const address: StorefrontAddressBookCardData = {
  addressId: 1,
  addressType: "Home",
  isPrimary: false,
  streetAddress: "400 Congress Avenue, Suite 1800",
  city: "Austin",
  state: "TX",
  postalCode: "78701",
  country: "United States",
  countryCode: "US",
  nameOnAddress: "Alex Vance",
  emailOnAddress: "alex.vance@example.com",
  phoneOnAddress: "+1 (512) 555-0194",
};

export default function StorefrontAddressBookCardExample() {
  const [savedAddress, setSavedAddress] = useState(address);
  const [draft, setDraft] = useState<StorefrontAddressBookCardData | null>(null);
  const [removed, setRemoved] = useState(false);
  const saveAddress = () => {
    if (draft) setSavedAddress(draft);
    setDraft(null);
  };

  return (
    <>
      {!removed ? (
        <div style={{ width: "100%", maxWidth: 480 }}>
          <StorefrontAddressBookCard
            address={savedAddress}
            emailHref={savedAddress.emailOnAddress ? `mailto:${savedAddress.emailOnAddress}` : undefined}
            phoneHref={savedAddress.phoneOnAddress ? `tel:${savedAddress.phoneOnAddress.replace(/[^+\\d]/gu, "")}` : undefined}
            onOpenContact={(href) => console.log("Open contact:", href)}
            onEdit={() => setDraft({ ...savedAddress })}
            onMakeDefault={() => setSavedAddress({ ...savedAddress, isPrimary: true })}
            onRemove={() => setRemoved(true)}
          />
        </div>
      ) : <div>Address removed. Reload the example to restore it.</div>}

      <OpsModal open={Boolean(draft)} onClose={() => setDraft(null)} title="Edit saved address" maxWidth="sm" fullWidth>
        <OpsModalContent dividers>
          <TextFieldInput
            label="Recipient name"
            required
            value={draft?.nameOnAddress ?? ""}
            onChange={(event) => setDraft((current) => current ? { ...current, nameOnAddress: event.target.value } : current)}
            variant="outlined"
          />
          <TextFieldInput
            label="Address line 1"
            required
            value={draft?.streetAddress ?? ""}
            onChange={(event) => setDraft((current) => current ? { ...current, streetAddress: event.target.value } : current)}
            variant="outlined"
          />
        </OpsModalContent>
        <OpsModalActions>
          <AppButton variant="contained" fullWidth startIcon={<SaveOutlined />} onClick={saveAddress}>
            Save address
          </AppButton>
        </OpsModalActions>
      </OpsModal>
    </>
  );
}`,
    render: () => <StorefrontAddressBookDemo />,
  },
];

export const customerCategory: FeatureGroup = {
  id: "Customer",
  name: "Customer & CRM",
  icon: "user",
  badge: "4 Cards",
  description: "Account profiles, support tickets, prospect filters, and storefront address books.",
  components: customerComponents,
};
