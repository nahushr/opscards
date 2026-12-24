import type { FeatureGroup } from "../../types";
import { emailReceiptTemplateComponent } from "../Navigation";

const emailReceiptTemplateComponents = [emailReceiptTemplateComponent];

export const emailReceiptTemplatesCategory: FeatureGroup = {
  id: "EmailReceiptTemplates",
  name: "Email & Receipt Templates",
  icon: "email",
  badge: `${emailReceiptTemplateComponents.length} Card`,
  description: "Browse and preview reusable email and receipt templates.",
  components: emailReceiptTemplateComponents,
};
