import { AddEditLead, leadFormTestData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function AddEditLeadExample(): JSX.Element {
  return (
    <AddEditLead
      testData={leadFormTestData}
      onSubmit={(values) => {
        logToShowcaseConsole(`[AddEditLead] submit: ${JSON.stringify({ firstName: values.firstName, lastName: values.lastName, company: values.company })}`);
      }}
      testId="add-edit-lead-example"
    />
  );
}
