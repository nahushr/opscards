import type { ComponentDoc } from "../../../types";

export const forgotPasswordCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "forgot-password-card",
  name: "ForgotPasswordCard",
  description: "Responsive password reset form with email validation, loading and error states, and host-controlled navigation.",
  tags: ["Authentication", "Password Reset", "Identity"],
  props: [
    { name: "data / email", type: "ForgotPasswordCardData / string", required: false, description: "Initial email in data or an explicit controlled email value." },
    { name: "labels", type: "Partial<ForgotPasswordCardLabels>", required: false, description: "Overrides for all visible copy." },
    { name: "icons", type: "ForgotPasswordCardIcons", required: false, description: "Optional brand mark displayed above the form." },
    { name: "isSubmitting / emailError", type: "boolean / string", required: false, description: "Host-driven pending and validation error states." },
    { name: "onEmailChange / onSubmit / onBackToSignIn", type: "callbacks", required: false, description: "Email updates, reset request submission, and return navigation." },
  ],
};
