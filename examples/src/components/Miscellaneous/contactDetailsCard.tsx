import { ContactDetailsCard, type ContactDetailsCardProps } from "@simplishelf/opscards";
import type { ComponentDoc } from "../../types";

const contactDetailsCardProps: ContactDetailsCardProps = {
  data: {
    id: "austin-dc-contact",
    name: "Sofia Bennett",
    email: "sofia.bennett@simplishelf.com",
    phone: "+1 (512) 555-0140",
    countryCode: "US",
  },
  labels: { emptyValue: "No contact details available." },
  testId: "contact-details-card-example",
};

function ContactDetailsCardExample(): JSX.Element {
  return <ContactDetailsCard {...contactDetailsCardProps} style={{ width: "100%", maxWidth: 520 }} />;
}

export const contactDetailsCardComponent: ComponentDoc = {
  id: "contact-details-card",
  name: "ContactDetailsCard",
  category: "Miscellaneous",
  description: "Reusable contact identity card for a person's name, linked email, and clickable phone number with a country flag. It shares the identity display used by view activity cards and inventory location cards.",
  tags: ["Contact", "User", "Phone", "Email", "Reusable"],
  props: [
    { name: "data", type: "ContactDetailsCardData", required: true, description: "Contact identity and optional email, phone, country code, and avatar data." },
    { name: "labels", type: "Partial<ContactDetailsCardLabels>", required: false, description: "Optional empty-state text and address labels." },
    { name: "title", type: "ReactNode", required: false, description: "Optional heading rendered inside the same green actor card style used by Record activity." },
    { name: "showAvatar / showNameIcon / showPhone / showAddress / showEmptyFields", type: "boolean", required: false, description: "Controls the identity details displayed in the card." },
    { name: "cardTone", type: "'default' | 'green'", required: false, description: "Selects the pale green contact card surface when a title is not supplied." },
    { name: "className / style / testId", type: "string / CSSProperties / string", required: false, description: "Optional wrapper styling and test selector." },
  ],
  dataSchema: {
    name: "ContactDetailsCardProps",
    description: "Caller-controlled contact identity data, optional display switches, labels, and root attributes.",
    typescriptInterface: `export interface ContactDetailsCardProps {
  data: ContactDetailsCardData;
  labels?: Partial<ContactDetailsCardLabels>;
  title?: ReactNode;
  showAvatar?: boolean;
  showNameIcon?: boolean;
  showPhone?: boolean;
  showAddress?: boolean;
  showEmptyFields?: boolean;
  cardTone?: "default" | "green";
  className?: string;
  style?: CSSProperties;
  testId?: string;
}

export interface ContactDetailsCardData extends GridUserDetailsCellData {}

export interface ContactDetailsCardLabels {
  emptyValue: string;
  address?: GridChipAddressLabels;
}`,
  },
  dataPreview: contactDetailsCardProps,
  code: `import { ContactDetailsCard, type ContactDetailsCardProps } from "@simplishelf/opscards";
import "@simplishelf/opscards/style.css";

const props: ContactDetailsCardProps = ${JSON.stringify(contactDetailsCardProps, null, 2)};

export default function Example() {
  return <ContactDetailsCard {...props} />;
}`,
  render: () => <ContactDetailsCardExample />,
};
