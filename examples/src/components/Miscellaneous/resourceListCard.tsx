import { useMemo, useState } from "react";
import ContactsOutlinedIcon from "@mui/icons-material/ContactsOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocalPhoneOutlinedIcon from "@mui/icons-material/LocalPhoneOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import {
  ContactDetailsCard,
  ProductDetailsCard,
  ResourceList,
  type ResourceListItem,
  type ResourceListProps,
} from "@simplishelf/opscards";
import type { ComponentDoc } from "../../types";

interface LeadEntry {
  id: string;
  name: string;
  badge: string;
  subtitle: string;
  email: string;
  phone: string;
  countryCode: string;
}

const phoneItems: ResourceListItem[] = Array.from({ length: 200 }, (_, index) => {
  const n = index + 1;
  const formats = [
    { countryCode: "US", value: `+1 (${200 + (n % 700)}) 555-${String(1000 + n * 17).slice(-4)}` },
    { countryCode: "CA", value: `+1 (416) 555-${String(2000 + n * 19).slice(-4)}` },
    { countryCode: "GB", value: `+44 20 7946 ${String(3000 + n * 23).slice(-4)}` },
    { countryCode: "AU", value: `+61 2 9374 ${String(4000 + n * 13).slice(-4)}` },
    { countryCode: "DE", value: `+49 30 ${String(100000 + n * 31).slice(-6)}` },
    { countryCode: "IN", value: `+91 9820${String(10000 + n * 29).slice(-5)}` },
  ];
  return { id: `phone-${n}`, type: "phone" as const, ...formats[n % formats.length]! };
});

const leadFirstNames = ["Hannah", "Marcus", "Priya", "Daniel", "Sofia", "Liam", "Aisha", "Noah", "Chloe", "Ethan", "Maya", "Lucas", "Olivia", "Arjun", "Elena", "Mateo"];
const leadLastNames = ["Chen", "Brooks", "Nair", "Morales", "Alvarez", "O'Connor", "Patel", "Takahashi", "Bennett", "Wright", "Kim", "Rivera", "Foster", "Sharma", "Novak", "Hayes"];
const leadRoles = ["VP of Supply Chain", "Director of Procurement", "Head of Operations", "Warehouse Manager", "E-Commerce Director", "Retail Buyer", "Logistics Lead", "COO", "Merchandising Lead", "Regional Buyer"];
const leadCompanies = ["Northstar Retail", "Alpine Gear Co.", "Cascade Outdoors", "Summit Supply", "Timberline Goods", "Harbour Outfitters", "Ridgecrest Apparel", "Pacific Trail Supply", "Boreal Outdoor", "Glacier Wholesale"];
const leadStages = ["New", "Contacted", "Discovery", "Qualified", "Proposal", "Negotiation"];
const leadSources = ["Website", "LinkedIn", "Referral", "Trade show", "Outbound", "Partner"];
const leadCountries = [
  { code: "US", dial: "+1 (206) 555-" },
  { code: "CA", dial: "+1 (416) 555-" },
  { code: "GB", dial: "+44 20 7946 " },
  { code: "AU", dial: "+61 2 9374 " },
];

const leadEntries: LeadEntry[] = Array.from({ length: 200 }, (_, index) => {
  const n = index + 1;
  const first = leadFirstNames[index % leadFirstNames.length]!;
  const last = leadLastNames[Math.floor(index / 2) % leadLastNames.length]!;
  const company = leadCompanies[index % leadCompanies.length]!;
  const slug = company.toLowerCase().replace(/[^a-z0-9]+/g, "");
  const role = leadRoles[index % leadRoles.length]!;
  const stage = leadStages[index % leadStages.length]!;
  const source = leadSources[index % leadSources.length]!;
  const country = leadCountries[index % leadCountries.length]!;
  return {
    id: `lead-${n}`,
    name: `${first} ${last}`,
    badge: index % 2 === 0 ? "CRM Lead" : "Enriched Lead",
    subtitle: `${role} · Stage: ${stage} · Source: ${source}`,
    email: `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, "")}${n}@${slug}.example`,
    phone: `${country.dial}${String(1000 + n * 17).slice(-4)}`,
    countryCode: country.code,
  };
});

const emailItems: ResourceListItem[] = Array.from({ length: 200 }, (_, index) => {
  const n = index + 1;
  const prefixes = ["operations", "fulfillment", "sales", "support", "logistics", "billing", "partners", "orders"];
  const domains = ["northstar.example", "alpinegear.example", "cascadeoutdoors.example", "summitsupply.example", "example.com"];
  return {
    id: `email-${n}`,
    type: "email" as const,
    value: `${prefixes[index % prefixes.length]}-${n}@${domains[index % domains.length]}`,
  };
});

const resourceListLabels: ResourceListProps["labels"] = {
  searchPlaceholder: "Search contacts and details",
  searchAriaLabel: "Search contacts and details",
  listAriaLabel: "Contact and text details",
  emptyMessage: "No items to show.",
  noResultsMessage: "No items match your search.",
  showMoreLabel: "Show more",
  resultCountTemplate: "{visible} of {total}",
};

const resourceListProps: ResourceListProps = {
  pageSize: 20,
  items: phoneItems,
  labels: resourceListLabels,
  testId: "resource-list-example",
};

type ResourceTabKey = "phones" | "leads" | "emails";

function LeadContactCardsTab(): JSX.Element {
  const pageSize = 24;
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return leadEntries;
    return leadEntries.filter((entry) =>
      `${entry.name} ${entry.badge} ${entry.subtitle} ${entry.email} ${entry.phone}`.toLowerCase().includes(q),
    );
  }, [query]);
  const visible = filtered.slice(0, visibleCount);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%", minWidth: 0 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: "1 1 260px", maxWidth: 420 }}>
          <SearchRoundedIcon
            sx={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              fontSize: 18,
              color: "#60796d",
              pointerEvents: "none",
            }}
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisibleCount(pageSize);
            }}
            placeholder="Search leads"
            aria-label="Search leads"
            style={{
              width: "100%",
              height: 40,
              padding: "0 14px 0 38px",
              borderRadius: 10,
              border: "1px solid #d5e5d9",
              backgroundColor: "#ffffff",
              color: "#173e2c",
              fontSize: 13.5,
              outline: "none",
              boxSizing: "border-box",
            }}
          />
        </div>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: "#52695f" }}>
          {visible.length} of {filtered.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <p style={{ margin: 0, padding: "24px 0", textAlign: "center", color: "#5c7268", fontSize: 13.5 }}>
          No leads match your search.
        </p>
      ) : (
        <div
          role="list"
          aria-label="Leads"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
            gap: 14,
            width: "100%",
            maxHeight: 560,
            overflowY: "auto",
            paddingRight: 4,
          }}
        >
          {visible.map((entry) => (
            <div key={entry.id} role="listitem" style={{ minWidth: 0 }}>
              <ContactDetailsCard
                data={{
                  name: entry.name,
                  email: entry.email,
                  phone: entry.phone,
                  phoneCountryCode: entry.countryCode,
                }}
                title={entry.badge}
                subtitle={entry.subtitle}
                showPhone
                showAddress={false}
                labels={{ emptyValue: "—" }}
                testId={`${entry.id}-card`}
              />
            </div>
          ))}
        </div>
      )}

      {visible.length < filtered.length && (
        <button
          type="button"
          onClick={() => setVisibleCount((prev) => Math.min(prev + pageSize, filtered.length))}
          style={{
            alignSelf: "center",
            height: 36,
            padding: "0 18px",
            borderRadius: 9,
            border: "1px solid #087d70",
            backgroundColor: "#eef8f3",
            color: "#087d70",
            fontSize: 13,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Show more ({filtered.length - visible.length} remaining)
        </button>
      )}
    </div>
  );
}

const tabsConfig: Array<{
  key: ResourceTabKey;
  label: string;
  count: number;
  icon: JSX.Element;
}> = [
  { key: "phones", label: "Phones", count: phoneItems.length, icon: <LocalPhoneOutlinedIcon sx={{ fontSize: 17 }} /> },
  { key: "leads", label: "Leads", count: leadEntries.length, icon: <PersonOutlineOutlinedIcon sx={{ fontSize: 17 }} /> },
  { key: "emails", label: "Emails", count: emailItems.length, icon: <EmailOutlinedIcon sx={{ fontSize: 17 }} /> },
];

function ResourceListExample(): JSX.Element {
  const [activeTab, setActiveTab] = useState<ResourceTabKey>("phones");

  return (
    <div style={{ width: "100%", minWidth: 0 }}>
      <ProductDetailsCard
        title="Resources & contacts"
        subtitle="Browse phone numbers, lead contact cards, and email addresses."
        icon={<ContactsOutlinedIcon />}
        testId="resource-list-master-card"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", minWidth: 0 }}>
          <div
            role="tablist"
            aria-label="Resource categories"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              borderBottom: "1px solid #e4ece6",
              paddingBottom: 12,
              flexWrap: "wrap",
            }}
          >
            {tabsConfig.map((tab) => {
              const selected = tab.key === activeTab;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.key)}
                  data-testid={`resource-list-tab-${tab.key}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 7,
                    height: 36,
                    padding: "0 14px",
                    borderRadius: 9,
                    border: selected ? "1px solid #087d70" : "1px solid #dce9df",
                    backgroundColor: selected ? "#eef8f3" : "#ffffff",
                    color: selected ? "#087d70" : "#365044",
                    fontSize: 13.5,
                    fontWeight: selected ? 700 : 600,
                    cursor: "pointer",
                    transition: "all 120ms ease",
                  }}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "2px 7px",
                      borderRadius: 999,
                      backgroundColor: selected ? "#087d70" : "#f0f5f2",
                      color: selected ? "#ffffff" : "#52695f",
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {activeTab === "leads" ? (
            <LeadContactCardsTab />
          ) : (
            <ResourceList
              key={activeTab}
              pageSize={20}
              items={activeTab === "phones" ? phoneItems : emailItems}
              labels={{
                ...resourceListLabels,
                searchPlaceholder: activeTab === "phones" ? "Search phone numbers" : "Search email addresses",
                searchAriaLabel: activeTab === "phones" ? "Search phone numbers" : "Search email addresses",
              }}
              testId={`resource-list-${activeTab}`}
              style={{ width: "100%" }}
            />
          )}
        </div>
      </ProductDetailsCard>
    </div>
  );
}

export const resourceListComponent: ComponentDoc = {
  id: "resource-list",
  name: "ResourceList",
  category: "Miscellaneous",
  description: "A searchable, padded list for clickable email and phone contacts or plain-text resource entries.",
  tags: ["List", "Email", "Phone", "Search", "Contact"],
  props: [
    { name: "items", type: "readonly ResourceListItem[]", required: true, description: "List entries with a unique ID, a type of email, phone, or text, a displayed value, and an optional phone country code or text icon." },
    { name: "labels", type: "ResourceListLabels", required: true, description: "Search, list accessibility, empty state, no-match, and result-count copy." },
    { name: "searchable", type: "boolean", required: false, default: "true", description: "Shows the live search field and matching item count." },
    { name: "pageSize", type: "number", required: false, default: "20", description: "Number of list entries shown initially and added after each Show more action. Search filters the complete list and starts with the first page of matches." },
    { name: "maxHeight", type: "CSSProperties['maxHeight']", required: false, default: "min(62vh, 620px)", description: "Maximum height of the scrollable list body." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Root styling and test selector." },
  ],
  dataSchema: {
    name: "ResourceListProps",
    description: "Typed resource entries. Email and phone values render as clickable links, phone values can show a country flag, and text values render without a link.",
    typescriptInterface: `export type ResourceListDataType = "email" | "phone" | "text";

export interface ResourceListItem {
  id: string | number;
  type: ResourceListDataType;
  value: string;
  countryCode?: string;
  icon?: ReactNode;
}

export interface ResourceListLabels {
  searchPlaceholder: string;
  searchAriaLabel: string;
  listAriaLabel: string;
  emptyMessage: string;
  noResultsMessage: string;
  showMoreLabel: string;
  resultCountTemplate: string;
}

export interface ResourceListProps {
  items: readonly ResourceListItem[];
  labels: ResourceListLabels;
  searchable?: boolean;
  pageSize?: number;
  maxHeight?: CSSProperties["maxHeight"];
  className?: string;
  style?: CSSProperties;
  testId?: string;
}`,
    fields: [
      { name: "items[].type / items[].value", type: '"email" | "phone" | "text" / string', required: true, description: "Chooses a mail link, phone link with optional flag, or plain text row." },
      { name: "items[].countryCode / items[].icon", type: "string / ReactNode", required: false, description: "Country flag source for phone entries and optional leading icon for text rows." },
      { name: "labels.resultCountTemplate", type: "string", required: true, description: "Result count text. Supports {visible} and {total}." },
    ],
  },
  dataPreview: resourceListProps,
  code: `import { ProductDetailsCard, ResourceList, type ResourceListProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ResourceListProps = ${JSON.stringify(resourceListProps, null, 2)};

export default function ResourceListExample() {
  return (
    <ProductDetailsCard title="Resources & contacts" subtitle="Browse phone numbers, lead contact cards, and email addresses.">
      <ResourceList {...props} />
    </ProductDetailsCard>
  );
}`,
  render: () => <ResourceListExample />,
};
