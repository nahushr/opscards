import type { ComponentDoc } from "../../../types";

export const confirmUserCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "confirm-user-card",
  name: "ConfirmUserCard",
  description: "Email confirmation result surface with loading, success, and error states. The host handles token validation and navigation.",
  tags: ["Authentication", "Email Confirmation", "Identity"],
  props: [
    { name: "data", type: "ConfirmUserCardData", required: true, description: "Confirmation status with optional email and host-provided message." },
    { name: "labels", type: "Partial<ConfirmUserCardLabels>", required: false, description: "Overrides for the title, state messages, and action label." },
    { name: "icons", type: "ConfirmUserCardIcons", required: false, description: "Optional loading, success, and error icon content." },
    { name: "onAction", type: "() => void", required: false, description: "Shown in the error state, typically to return to sign in." },
  ],
};
