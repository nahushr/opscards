import type { ComponentDoc } from "../../../types";

export const loginOpsCardApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "login-ops-card",
  name: "LoginOpsCard",
  description: "Responsive sign-in card with PolyForm email, password, remember-me, and submit controls with optional defaulted copy.",
  tags: ["Login", "Authentication", "Identity"],
  props: [
    { name: "logo / tagline / title / subtitle", type: "ReactNode", required: false, description: "Optional brand mark, supporting copy, and heading (defaults to 'Sign in')." },
    { name: "email / defaultEmail / password / defaultPassword / rememberMe / defaultRememberMe", type: "string / boolean", required: false, description: "Controlled or uncontrolled form field state." },
    { name: "onEmailChange / onPasswordChange / onRememberMeChange / onSubmit / onForgotPassword", type: "callbacks", required: false, description: "Form change, forgot-password, and submit callbacks." },
    { name: "emailLabel / passwordLabel / submitLabel / rememberMeLabel / forgotPasswordLabel", type: "string", required: false, description: "Optional copy overrides; standard English labels default automatically." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root container class name, inline style, and test ID (`data-testid` / `data-test-id`)." },
  ],
};
