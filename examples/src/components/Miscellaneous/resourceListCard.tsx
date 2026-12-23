import { ResourceList, type ResourceListProps } from "@simplishelf/opscards";
import type { ComponentDoc } from "../../types";

const additionalResourceItems = Array.from({ length: 27 }, (_, index) => {
  const itemNumber = index + 1;
  if (index % 3 === 0) {
    return { id: `email-${itemNumber}`, type: "email" as const, value: `team-${itemNumber}@example.com` };
  }
  if (index % 3 === 1) {
    const examples = [
      { countryCode: "US", value: `+1 (512) 555-${String(1000 + itemNumber).slice(-4)}` },
      { countryCode: "CA", value: `+1 (416) 555-${String(2000 + itemNumber).slice(-4)}` },
      { countryCode: "GB", value: `+44 20 7946 ${String(3000 + itemNumber).slice(-4)}` },
    ];
    const phone = examples[itemNumber % examples.length]!;
    return { id: `phone-${itemNumber}`, type: "phone" as const, ...phone };
  }
  return { id: `text-${itemNumber}`, type: "text" as const, value: `Support resource ${itemNumber} · Weekdays, 8:00 AM–5:00 PM` };
});

const resourceListProps: ResourceListProps = {
  pageSize: 20,
  items: [
    { id: "email-1", type: "email", value: "operations@example.com" },
    { id: "phone-1", type: "phone", value: "+1 (512) 555-0184", countryCode: "US" },
    { id: "text-1", type: "text", value: "Primary support window · 8:00 AM–5:00 PM CT" },
    { id: "email-2", type: "email", value: "fulfillment@example.com" },
    { id: "phone-2", type: "phone", value: "+44 20 7946 0321", countryCode: "GB" },
    ...additionalResourceItems,
  ],
  labels: {
    searchPlaceholder: "Search contacts and details",
    searchAriaLabel: "Search contacts and details",
    listAriaLabel: "Contact and text details",
    emptyMessage: "No items to show.",
    noResultsMessage: "No items match your search.",
    showMoreLabel: "Show more",
    resultCountTemplate: "{visible} of {total}",
  },
  testId: "resource-list-example",
};

function ResourceListExample(): JSX.Element {
  return <ResourceList {...resourceListProps} style={{ width: "100%", maxWidth: 860, margin: "0 auto" }} />;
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
  code: `import { ResourceList, type ResourceListProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ResourceListProps = ${JSON.stringify(resourceListProps, null, 2)};

export default function ResourceListExample() {
  return <ResourceList {...props} />;
}`,
  render: () => <ResourceListExample />,
};
