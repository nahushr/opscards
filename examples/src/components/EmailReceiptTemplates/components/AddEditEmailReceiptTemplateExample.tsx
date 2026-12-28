import { useState } from "react";
import {
  AddEditEmailReceiptTemplate,
  type EmailReceiptTemplateRecord,
} from "@simplishelf/opscards";
import {
  createEmailTemplatePreviewValues,
  emailReceiptTemplateLabels,
  emailReceiptTemplateRecords,
} from "../data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

const initialPreviewValues = Object.fromEntries(
  emailReceiptTemplateRecords.map((template) => [
    template.id,
    createEmailTemplatePreviewValues(template.requiredVariables, template.emailKey),
  ]),
);

export default function AddEditEmailReceiptTemplateExample(): JSX.Element {
  const [templates, setTemplates] = useState<readonly EmailReceiptTemplateRecord[]>(emailReceiptTemplateRecords);
  const [selectedTemplateId, setSelectedTemplateId] = useState("storefront_order_confirmation");
  const [previewValuesByTemplate, setPreviewValuesByTemplate] = useState<Record<string, Record<string, string>>>(initialPreviewValues);
  const activePreviewValues = previewValuesByTemplate[selectedTemplateId] ?? {};

  const updateTemplate = (
    templateId: string,
    changes: Partial<Pick<EmailReceiptTemplateRecord, "subject" | "htmlContent" | "plainTextContent" | "requiredVariables">>,
  ): void => {
    setTemplates((current) => current.map((template) =>
      template.id === templateId ? { ...template, ...changes } : template,
    ));
    logToShowcaseConsole({ templateId, changes: Object.keys(changes) }, "Template fields changed");
  };

  return (
    <AddEditEmailReceiptTemplate
      data={{ templates, selectedTemplateId, previewValues: activePreviewValues }}
      labels={emailReceiptTemplateLabels}
      onTemplateSelect={(templateId) => {
        setSelectedTemplateId(templateId);
        logToShowcaseConsole(`[AddEditEmailReceiptTemplate] selected ${templateId}`);
      }}
      onTemplateChange={updateTemplate}
      onPreviewValueChange={(variable, value) => {
        setPreviewValuesByTemplate((current) => ({
          ...current,
          [selectedTemplateId]: { ...current[selectedTemplateId], [variable]: value },
        }));
      }}
      onSave={(template) => logToShowcaseConsole({
        emailKey: template.emailKey,
        subject: template.subject,
        htmlLength: template.htmlContent.length,
      }, "Saved template draft")}
    />
  );
}
