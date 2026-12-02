import { AddEditUserGroup, toast, userGroupFormTestData } from "@simplishelf/opscards";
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
