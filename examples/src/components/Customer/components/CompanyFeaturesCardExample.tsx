import { CompanyFeaturesCard } from "@simplishelf/opscards";
import { companySettingsFormProps } from "../data/companysettingsform-data.tsx";

export default function CompanyFeaturesCardExample(): JSX.Element {
  return (
    <CompanyFeaturesCard
      {...companySettingsFormProps}
      onSave={(values) => console.log("Saved company features:", values)}
    />
  );
}
