import type { ComponentDoc } from "../../../types";

export const storefrontAddressBookCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "storefront-address-book-card",
  name: "StorefrontAddressBookCard",
  description: "Responsive storefront address book grid with international contacts, default selection, removal, and an editable address modal.",
  tags: ["Storefront", "Address Book", "User", "Identity", "Addresses"],
  props: [
    { name: "addresses", type: "StorefrontAddressBookCardData[]", required: true, description: "Saved addresses rendered as a responsive address book grid." },
    { name: "labels", type: "Partial<StorefrontAddressBookCardLabels>", required: false, description: "Optional visible/accessible copy; defaults to `DEFAULT_STOREFRONT_ADDRESS_BOOK_LABELS`." },
    { name: "onOpenContact / onEdit / onMakeDefault / onRemove", type: "callbacks", required: false, description: "Interactive handlers invoked for contact links, edit modal, default selection, and deletion." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
