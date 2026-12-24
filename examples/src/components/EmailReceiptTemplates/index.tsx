import type { ComponentDoc, FeatureGroup } from "../../types";
import { addEditEmailReceiptTemplateApiDoc } from "./apiDoc/add-edit-email-receipt-template-api";
import { addEditWebTemplateApiDoc } from "./apiDoc/add-edit-web-template-api";
import AddEditEmailReceiptTemplateExample from "./components/AddEditEmailReceiptTemplateExample";
import addEditEmailReceiptTemplateCode from "./components/AddEditEmailReceiptTemplateExample.tsx?raw";
import AddEditWebTemplateExample from "./components/AddEditWebTemplateExample";
import addEditWebTemplateCode from "./components/AddEditWebTemplateExample.tsx?raw";
import {
  createEmailTemplatePreviewValues,
  emailReceiptTemplateLabels,
  emailReceiptTemplateRecords,
} from "./data";
import { initialWebTemplateData, webTemplateLabels, webTemplateOptions } from "./data/web-template-data";

const emailTemplateEditorComponent: ComponentDoc = {
  ...addEditEmailReceiptTemplateApiDoc,
  category: "Email & Receipt Templates",
  dataPreview: {
    templates: emailReceiptTemplateRecords,
    selectedTemplateId: "storefront_order_confirmation",
    previewValues: createEmailTemplatePreviewValues(
      emailReceiptTemplateRecords.find((template) => template.id === "storefront_order_confirmation")?.requiredVariables ?? [],
      "storefront_order_confirmation",
    ),
    labels: emailReceiptTemplateLabels,
  },
  code: addEditEmailReceiptTemplateCode,
  render: () => <AddEditEmailReceiptTemplateExample />,
};

const webTemplateEditorComponent: ComponentDoc = {
  ...addEditWebTemplateApiDoc,
  category: "Email & Receipt Templates",
  dataPreview: {
    data: initialWebTemplateData,
    options: webTemplateOptions,
    labels: webTemplateLabels,
  },
  code: addEditWebTemplateCode,
  render: () => <AddEditWebTemplateExample />,
};

const emailReceiptTemplateComponents = [emailTemplateEditorComponent, webTemplateEditorComponent];

export const emailReceiptTemplatesCategory: FeatureGroup = {
  id: "EmailReceiptTemplates",
  name: "Email & Receipt Templates",
  icon: "email",
  badge: `${emailReceiptTemplateComponents.length} Components`,
  description: "Edit SQL-seeded email and receipt templates or configure a storefront and inspect its live website project preview.",
  components: emailReceiptTemplateComponents,
};
