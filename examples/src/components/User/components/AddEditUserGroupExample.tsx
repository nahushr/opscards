import { AddEditUserGroup, toast } from "@simplishelf/opscards";
import { userGroupFormTestData } from "../data/userFormTestData";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function AddEditUserGroupExample() {
  return (
    <AddEditUserGroup
      testData={userGroupFormTestData}
      onSubmit={(values) => {
        logToShowcaseConsole(`[AddEditUserGroup] submit: ${JSON.stringify(values)}`);
        toast.success(`Saved group "${values.name}"`);
      }}
    />
  );
}
