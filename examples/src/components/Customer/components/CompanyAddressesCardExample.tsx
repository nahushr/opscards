import { CompanyAddressesCard } from "@simplishelf/opscards";
import { companySettingsFormProps } from "../data/companysettingsform-data.tsx";

export default function CompanyAddressesCardExample(): JSX.Element {
  return (
    <CompanyAddressesCard
      {...companySettingsFormProps}
      onSave={(values) => console.log("Saved company addresses:", values)}
    />
  );
}
