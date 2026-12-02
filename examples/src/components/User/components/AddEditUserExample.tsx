import { AddEditUser, toast, userFormTestData } from "@simplishelf/opscards";
import { logToShowcaseConsole } from "../../../utils/showcaseLogger";

export default function AddEditUserExample() {
  return (
    <AddEditUser
      testData={userFormTestData}
      onSubmit={(values) => {
        logToShowcaseConsole(`[AddEditUser] submit: ${JSON.stringify(values)}`);
        toast.success(`Saved user ${values.firstName} ${values.lastName}`);
      }}
    />
  );
}
