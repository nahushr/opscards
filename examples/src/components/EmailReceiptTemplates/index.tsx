import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";
import { buildEmailReceiptDashboard } from "../emailReceiptDashboardData";
import type { ComponentDoc, FeatureGroup } from "../../types";
import { makeMcpGuide } from "../mcpGuides";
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

export const webTemplateEditorComponent: ComponentDoc = {
  ...addEditWebTemplateApiDoc,
  category: "Content",
  dataPreview: {
    data: initialWebTemplateData,
    options: webTemplateOptions,
    labels: webTemplateLabels,
  },
  code: addEditWebTemplateCode,
  render: () => <AddEditWebTemplateExample />,
};

const emailReceiptDashboardComponent: ComponentDoc = {
  id: "email-receipt-executive-dashboard",
  name: "EmailReceiptExecutiveDashboard",
  category: "Email & Receipt Templates",
  description: "Executive email & receipt telemetry dashboard showing total sends, top email template, delivery & bounce rates, open engagement, failures by template, and category mix.",
  tags: ["Dashboard", "Executive", "Email", "Receipts", "Deliverability", "KPI", "Charts"],
  props: [{ name: "config", type: "ExecutiveDashboardConfig", required: true, description: "Prop-driven KPI, health, alert, leaderboard, and chart snapshot derived from all email & receipt templates." }],
  dataPreview: buildEmailReceiptDashboard(),
  code: `import { ExecutiveDashboardView } from "../ExecutiveDashboardPrimitives";\nimport { buildEmailReceiptDashboard } from "../emailReceiptDashboardData";\n\nexport default function EmailReceiptExecutiveDashboard() {\n  return <ExecutiveDashboardView config={buildEmailReceiptDashboard()} />;\n}`,
  render: () => <ExecutiveDashboardView config={buildEmailReceiptDashboard()} />,
};

const emailReceiptTemplateComponents = [emailReceiptDashboardComponent, emailTemplateEditorComponent];

export const emailReceiptTemplatesCategory: FeatureGroup = {
  id: "EmailReceiptTemplates",
  name: "Email & Receipt Templates",
  icon: "email",
  badge: `${emailReceiptTemplateComponents.length} Components`,
  description: "Edit transactional email and receipt templates with complete component data, required merge variables, and live HTML previews.",
  mcpEnabled: true,
  mcpGuide: makeMcpGuide(
    "email-receipt-templates",
    "opscards-email-receipt-templates",
    "Email & Receipt Templates covers editable transactional templates, merge variables, and rendered HTML previews. Connect AI to this template module only (--scope email-receipt-templates) or to the entire OpsCards project (--scope all).",
    ["get_module_overview", "list_feature_modules", "list_all_mcp_servers"],
  ),
  components: emailReceiptTemplateComponents,
};
