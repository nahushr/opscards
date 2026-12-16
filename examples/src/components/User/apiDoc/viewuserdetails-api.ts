import type { ComponentDoc } from "../../../types";

export const viewUserDetailsApiDoc: Omit<ComponentDoc, "category" | "code" | "render" | "dataPreview"> = {
  id: "view-user-details",
  name: "ViewUserDetails",
  description: "Full-width enterprise master-card user identity view with profile facts, status chips, primary address, assigned groups, permissions matrix, administrative notes, and audit trail.",
  tags: ["Users", "Details", "Master Cards", "Identity"],
  props: [
    { name: "data", type: "ViewUserData", required: false, description: "Structured user identity record including profile, address, groups, permissions, notes, and audit metadata." },
    { name: "detailFields", type: "readonly OpsViewDetailField[]", required: false, description: "Cardless title/value rows supplied by the host, each with an optional semantic icon key or icon node." },
    { name: "profile / groups / permissions", type: "UserProfileCardProps / IdentityGroup[] / IdentityPermission[]", required: false, description: "Optional individual overrides merged when `data` omits those sections." },
    { name: "labels", type: "Partial<ViewIdentityLabels>", required: false, description: "Optional copy overrides; defaults to `DEFAULT_VIEW_USER_LABELS`." },
    { name: "className / style / testId", type: "OpsBaseComponentProps", required: false, description: "Root class name, inline style (defaults to full width), and test ID (`data-testid` / `data-test-id`)." },
  ],
};
