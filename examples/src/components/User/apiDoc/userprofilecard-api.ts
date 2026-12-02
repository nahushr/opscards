import type { ComponentDoc } from "../../../types";

export const userProfileCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "user-profile-card",
  name: "UserProfileCard",
  description: "Responsive team profile card with optional contact facts, configurable custom fields, and saved addresses.",
  tags: ["User Profile", "Team", "Identity"],
  props: [
    { name: "firstName / lastName / email / phone / role / dateOfBirth", type: "string", required: false, description: "Optional user identity fields; missing detail tiles are omitted." },
    { name: "addresses", type: "GridShippingAddressData[]", required: false, description: "Optional saved addresses rendered with GridShippingAddressCell in card mode." },
    { name: "customFields / fieldLayout / columns", type: "array / object / number", required: false, description: "Custom detail tiles with icons/grid placement and responsive desktop column count." },
    { name: "labels", type: "Partial<UserProfileCardLabels>", required: false, description: "Optional label overrides; defaults to `DEFAULT_USER_PROFILE_CARD_LABELS`." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
