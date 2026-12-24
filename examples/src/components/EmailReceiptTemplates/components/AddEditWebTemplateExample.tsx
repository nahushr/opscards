import { useState } from "react";
import { AddEditWebTemplate, type AddEditWebTemplateData } from "@simplishelf/opscards";
import { initialWebTemplateData, webTemplateLabels, webTemplateOptions } from "../data/web-template-data";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function AddEditWebTemplateExample(): JSX.Element {
  const [data, setData] = useState<AddEditWebTemplateData>(initialWebTemplateData);

  const updateField = <K extends keyof AddEditWebTemplateData>(
    field: K,
    value: AddEditWebTemplateData[K],
  ): void => {
    setData((current) => ({ ...current, [field]: value }));
    logToShowcaseConsole({ field }, "Storefront template field changed");
  };

  return (
    <AddEditWebTemplate
      data={data}
      options={webTemplateOptions}
      labels={webTemplateLabels}
      onFieldChange={updateField}
      onCheckDomain={(domain) => logToShowcaseConsole({ domain }, "Storefront domain availability requested")}
      onSave={(template) => logToShowcaseConsole({
        templateName: template.templateName,
        domain: template.domain,
        productCount: template.productIds.length,
        projectFileCount: template.websiteProject.files.length,
      }, "Saved storefront template draft")}
    />
  );
}
