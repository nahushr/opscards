import { CompanySettingsForm } from "@simplishelf/opscards";
import { companySettingsFormProps } from "../data/companysettingsform-data.tsx";

export default function CompanySettingsFormExample(): JSX.Element {
  return (
    <CompanySettingsForm
      {...companySettingsFormProps}
      onSave={(values) => {
        console.log("Saved company settings:", values);
      }}
    />
  );
}
