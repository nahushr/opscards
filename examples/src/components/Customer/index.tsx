import React, { useState } from "react";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import AssignmentReturnOutlined from "@mui/icons-material/AssignmentReturnOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import type { CountryCode } from "libphonenumber-js";
import { AppButton } from "@simplishelf/polyform/mui";
import { PhoneInput, SelectInput, TextFieldInput } from "@simplishelf/polyform";
import type { ComponentDoc, FeatureGroup } from "../../types";
import {
  ClientCard,
  SupportTicketCard,
  ProspectFinderSearchPanel,
  StorefrontAddressBookCard,
  StorefrontTemplateCard,
  OpsModal,
  OpsModalActions,
  OpsModalContent,
  type StorefrontAddressBookCardData,
  type StorefrontTemplateCardData,
  type GridActionDefinition,
} from "@simplishelf/opscards";
import {
  sampleClients,
  sampleTickets,
  sampleStorefrontAddresses,
  sampleStorefrontTemplates,
} from "./data";

const storefrontCountries = [
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
];

const supportTicketIcons = [
  <SupportAgentOutlined />,
  <PaymentsOutlined />,
  <Inventory2Outlined />,
  <AssignmentReturnOutlined />,
];

function storefrontTemplateActions(template: StorefrontTemplateCardData): GridActionDefinition[] {
  return [
    { key: "edit", label: `Edit ${template.title}`, icon: <EditOutlinedIcon />, onClick: () => console.log("Edit template:", template.id) },
    { key: "delete", label: `Delete ${template.title}`, icon: <DeleteOutlineOutlinedIcon style={{ color: "#e11d48" }} />, color: "error", onClick: () => console.log("Delete template:", template.id) },
    { key: "open", label: `Open ${template.website}`, icon: <OpenInNewOutlinedIcon />, href: template.websiteUrl },
  ];
}

function StorefrontTemplateDemo(): JSX.Element {
  return (
    <div style={{ display: "grid", width: "100%", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 380px))", gap: 14 }}>
      {sampleStorefrontTemplates.map((template) => (
        <StorefrontTemplateCard
          key={template.id}
          data={{
            ...template,
            icon: <StorefrontOutlinedIcon />,
            actions: storefrontTemplateActions(template),
          }}
        />
      ))}
    </div>
  );
}

function StorefrontAddressBookDemo(): JSX.Element {
  const [addresses, setAddresses] = useState<StorefrontAddressBookCardData[]>([...sampleStorefrontAddresses]);
  const [draft, setDraft] = useState<StorefrontAddressBookCardData | null>(null);

  const updateDraft = <K extends keyof StorefrontAddressBookCardData,>(
    field: K,
    value: StorefrontAddressBookCardData[K],
  ): void => {
    setDraft((current) => current ? { ...current, [field]: value } : current);
  };

  const saveAddress = (): void => {
    if (!draft) return;
    setAddresses((current) => current.map((address) => address.addressId === draft.addressId ? draft : address));
    setDraft(null);
  };

  const makeDefault = (selected: StorefrontAddressBookCardData): void => {
    setAddresses((current) => current.map((address) => ({
      ...address,
      isPrimary: address.addressId === selected.addressId,
    })));
  };

  return (
    <>
      {addresses.length ? (
        <div style={{ width: "100%" }}>
          <StorefrontAddressBookCard
            addresses={addresses}
            onOpenContact={(href) => console.log("Open contact:", href)}
            onEdit={(selected) => setDraft({ ...selected })}
            onMakeDefault={makeDefault}
            onRemove={(selected) => setAddresses((current) => current.filter((address) => address.addressId !== selected.addressId))}
          />
        </div>
      ) : (
        <div className="storefront-address-book-empty">
          <strong>No saved addresses</strong>
          <span>Reload the example to restore the international address book.</span>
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
    id: "storefront-template-card",
    name: "StorefrontTemplateCard",
    category: "Customer",
    description: "Storefront identity card with a configurable icon, linked website, status chip, and PolyForm action buttons.",
    tags: ["Storefront", "Web Templates", "Website", "Actions"],
    props: [
      { name: "data", type: "StorefrontTemplateCardData", required: true, description: "Template title, website, optional status, leading icon, and row actions." },
      { name: "data.statusColor / data.statusOnClick", type: "string / MouseEventHandler", required: false, description: "Customize the status chip color and optional status action." },
      { name: "data.actions", type: "GridActionDefinition[]", required: false, description: "Optional icon actions rendered with PolyForm buttons." },
    ],
    code: `import React from "react";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import { StorefrontTemplateCard, type StorefrontTemplateCardData, type GridActionDefinition } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const templates: StorefrontTemplateCardData[] = [
  { id: "spring", title: "Northstar Spring Collection", website: "northstar-spring.surge.sh", websiteUrl: "https://northstar-spring.surge.sh", statusLabel: "Deployed", statusColor: "#15803d" },
  { id: "outlet", title: "Northstar Outlet", website: "northstar-outlet.surge.sh", websiteUrl: "https://northstar-outlet.surge.sh", statusLabel: "Draft", statusColor: "#64748b" },
];

export default function StorefrontTemplateCardExample() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 320px), 380px))", gap: 14 }}>
      {templates.map((template) => {
        const actions: GridActionDefinition[] = [
          { key: "edit", label: "Edit " + template.title, icon: <EditOutlinedIcon />, onClick: () => console.log("Edit", template.id) },
          { key: "delete", label: "Delete " + template.title, icon: <DeleteOutlineOutlinedIcon />, color: "error", onClick: () => console.log("Delete", template.id) },
          { key: "open", label: "Open " + template.website, icon: <OpenInNewOutlinedIcon />, href: template.websiteUrl },
        ];
        return <StorefrontTemplateCard key={template.id} data={{ ...template, icon: <StorefrontOutlinedIcon />, actions }} />;
      })}
    </div>
  );
}`,
    render: () => <StorefrontTemplateDemo />,
  },
  {
    id: "client-card",
    name: "ClientCard",
    category: "Customer",
    description: "Responsive client account cards with optional client logos, location, account details, and performance metrics.",
    tags: ["CRM", "Client Account", "B2B Accounts"],
    props: [
      { name: "data", type: "ClientCardData | ClientCardData[]", required: true, description: "One client record or a list of client records. Each record can provide a logoUrl." },
      { name: "onClick", type: "(data: ClientCardData) => void", required: false, description: "Card click handler." },
      { name: "selectedClientId", type: "string", required: false, description: "Client ID to highlight when data is an array." },
    ],
    code: `import React from "react";
import { ClientCard, type ClientCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const clients: ClientCardData[] = [
  { id: "northstar-retail", name: "Northstar Retail Group", logoUrl: "/clients/northstar.svg", location: "Austin, TX · 14 Outlets", industry: "Apparel & Retail Logistics", plan: "Enterprise Plus", metrics: [{ label: "Annual GMV", value: "$12.4M" }, { label: "Monthly Orders", value: "32.4K" }, { label: "Fulfillment SLA", value: "99.8%" }] },
  { id: "alpine-outfitters", name: "Alpine Outfitters", logoUrl: "/clients/alpine.svg", location: "Denver, CO · 8 Stores", industry: "Outdoor Retail", plan: "Growth", metrics: [{ label: "Annual GMV", value: "$4.8M" }, { label: "Monthly Orders", value: "11.2K" }, { label: "Fulfillment SLA", value: "98.6%" }] },
  { id: "harbor-home", name: "Harbor Home & Living", logoUrl: "/clients/harbor.svg", location: "Portland, ME · 6 Stores", industry: "Home & Lifestyle", plan: "Enterprise", metrics: [{ label: "Annual GMV", value: "$7.1M" }, { label: "Monthly Orders", value: "18.6K" }, { label: "Fulfillment SLA", value: "97.9%" }] },
];

export default function ClientCardExample() {
  return (
    <ClientCard
      data={clients}
      selectedClientId="northstar-retail"
      onClick={(client) => alert(\`Client: \${client.name}\`)}
    />
  );
}`,
    render: () => <ClientCard data={sampleClients} selectedClientId="northstar-retail" onClick={(client) => console.log("Selected client:", client.name)} />,
  },
  {
    id: "support-ticket-card",
    name: "SupportTicketCard",
    category: "Customer",
    description: "Operations support ticket card displaying priority level, ticket ID, customer contact, and status badge.",
    tags: ["Support", "Tickets", "Customer Service"],
    props: [
      { name: "data", type: "SupportTicketCardData", required: true, description: "Ticket record with priority, contact info, and status." },
      { name: "icon", type: "ReactNode", required: false, description: "Any custom icon element for the support request header. Defaults to a headset icon." },
      { name: "onClick", type: "(data: SupportTicketCardData) => void", required: false, description: "Selection click handler." },
    ],
    code: `import React from "react";
import SupportAgentOutlined from "@mui/icons-material/SupportAgentOutlined";
import PaymentsOutlined from "@mui/icons-material/PaymentsOutlined";
import Inventory2Outlined from "@mui/icons-material/Inventory2Outlined";
import AssignmentReturnOutlined from "@mui/icons-material/AssignmentReturnOutlined";
import { SupportTicketCard, type SupportTicketCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const tickets: SupportTicketCardData[] = [
  {
    id: "TKT-4819",
    ticketNumber: "#4819",
    summary: "Urgent: Expedited freight reroute requested for Purchase Order #PO-8819.",
    status: "In Progress",
    priority: "High",
    createdAt: "2026-10-14T08:30:00-04:00",
    locale: "en-US",
    timeZone: "America/New_York",
    requester: { name: "Sofia Bennett", email: "sofia.bennett@example.com", phone: "+1 512 555 0194", phoneCountryCode: "US", avatarUrl: "/avatars/sofia-bennett.svg" },
    assignee: "Marcus Vance",
    category: "Carrier Exception",
  },
  {
    id: "TKT-4826",
    ticketNumber: "#4826",
    summary: "Payment authorization failed for the replacement shipment.",
    status: "open",
    priority: "urgent",
    createdAt: "2026-11-10T09:15:00+00:00",
    locale: "en-GB",
    timeZone: "Europe/London",
    requester: { name: "Oliver Grant", email: "oliver.grant@example.co.uk", phone: "+44 20 7946 0958", phoneCountryCode: "GB" },
    category: "Payment issue",
  },
  {
    id: "TKT-4831",
    ticketNumber: "#4831",
    summary: "Please confirm when the backordered jacket sizes will be available.",
    status: "waiting",
    priority: "normal",
    createdAt: "2026-11-09T14:40:00-08:00",
    locale: "en-CA",
    timeZone: "America/Vancouver",
    requester: { name: "Maya Chen", email: "maya.chen@example.ca", phone: "+1 604 555 0142", phoneCountryCode: "CA" },
    assignee: "Priya Shah",
    category: "Inventory availability",
  },
  {
    id: "TKT-4838",
    ticketNumber: "#4838",
    summary: "Return label received; customer confirmed the exchange is complete.",
    status: "resolved",
    priority: "low",
    createdAt: "2026-11-07T16:05:00+01:00",
    locale: "de-DE",
    timeZone: "Europe/Berlin",
    requester: { name: "Lena Fischer", email: "lena.fischer@example.de", phone: "+49 30 901820", phoneCountryCode: "DE" },
    assignee: "Jonas Weber",
    category: "Returns & exchanges",
  },
];

const ticketIcons = [
  <SupportAgentOutlined />,
  <PaymentsOutlined />,
  <Inventory2Outlined />,
  <AssignmentReturnOutlined />,
];

export default function SupportTicketCardExample() {
  return (
    <div style={{ display: "grid", width: "100%", maxWidth: 1100, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))", gap: 16 }}>
      {tickets.map((ticket, index) => (
        <SupportTicketCard
          key={ticket.id}
          data={ticket}
          icon={ticketIcons[index % ticketIcons.length]}
          onClick={(t) => alert(\`Ticket \${t.ticketNumber}: \${t.summary}\`)}
        />
      ))}
    </div>
  );
}`,
    render: () => (
      <div style={{ display: "grid", width: "100%", maxWidth: 1100, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 460px), 1fr))", gap: 16 }}>
        {sampleTickets.map((ticket, index) => (
          <SupportTicketCard
            key={ticket.id}
            data={ticket}
            icon={supportTicketIcons[index % supportTicketIcons.length]}
            onClick={(t) => console.log("Selected ticket:", t.ticketNumber)}
          />
        ))}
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
    description: "Responsive storefront address book grid with international contacts, default selection, removal, and an editable address modal.",
    tags: ["Storefront", "Address Book", "Consumer"],
    props: [
      { name: "addresses", type: "StorefrontAddressBookCardData[]", required: true, description: "Saved addresses rendered as a responsive address book grid." },
      { name: "typeLabel / typeIcon", type: "string", required: false, description: "Optional address label and leading icon." },
      { name: "emailHref / phoneHref", type: "string | (address) => string", required: false, description: "Optional link overrides; mailto and tel links are derived from each address by default." },
      { name: "onOpenContact", type: "(href: string) => void", required: false, description: "Callback used to open the email or phone link." },
      { name: "onEdit / onMakeDefault / onRemove", type: "(address: StorefrontAddressBookCardData) => void", required: false, description: "Aligned actions receive the address record they were clicked on; onMakePrimary remains as a compatibility alias." },
    ],
    code: `import React, { useState } from "react";
import SaveOutlined from "@mui/icons-material/SaveOutlined";
import { AppButton } from "@simplishelf/polyform/mui";
import { TextFieldInput } from "@simplishelf/polyform";
import { StorefrontAddressBookCard, OpsModal, OpsModalActions, OpsModalContent, type StorefrontAddressBookCardData } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const addresses: StorefrontAddressBookCardData[] = [
  {
    addressId: 1,
    addressType: "Home",
    isPrimary: true,
    streetAddress: "400 Congress Avenue, Suite 1800",
    city: "Austin",
    state: "TX",
    postalCode: "78701",
    country: "United States",
    countryCode: "US",
    nameOnAddress: "Alex Vance",
    emailOnAddress: "alex.vance@example.com",
    phoneOnAddress: "+1 (512) 555-0194",
  },
  {
    addressId: 2,
    addressType: "Office",
    streetAddress: "1055 Dunsmuir Street, Floor 12",
    city: "Vancouver",
    state: "BC",
    postalCode: "V7X 1K8",
    country: "Canada",
    countryCode: "CA",
    nameOnAddress: "Alex Vance",
    emailOnAddress: "alex.vance@northstar.example",
    phoneOnAddress: "+1 604 555 0142",
  },
  {
    addressId: 3,
    addressType: "Billing",
    streetAddress: "25 King Street",
    streetAddress2: "St. James's",
    city: "London",
    postalCode: "SW1Y 6QY",
    country: "United Kingdom",
    countryCode: "GB",
    nameOnAddress: "Northstar Retail Finance",
    emailOnAddress: "billing@northstar.example",
    phoneOnAddress: "+44 20 7946 0958",
  },
];

export default function StorefrontAddressBookCardExample() {
  const [savedAddresses, setSavedAddresses] = useState(addresses);
  const [draft, setDraft] = useState<StorefrontAddressBookCardData | null>(null);
  const saveAddress = () => {
    if (draft) setSavedAddresses((current) => current.map((address) => address.addressId === draft.addressId ? draft : address));
    setDraft(null);
  };

  return (
    <>
      <StorefrontAddressBookCard
        addresses={savedAddresses}
        onOpenContact={(href) => window.open(href, "_self")}
        onEdit={(address) => setDraft({ ...address })}
        onMakeDefault={(selected) => setSavedAddresses((current) => current.map((address) => ({
          ...address,
          isPrimary: address.addressId === selected.addressId,
        })))}
        onRemove={(selected) => setSavedAddresses((current) => current.filter((address) => address.addressId !== selected.addressId))}
      />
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
  badge: "5 Cards",
  description: "Storefront templates, account profiles, support tickets, prospect filters, and storefront address books.",
  components: customerComponents,
};
