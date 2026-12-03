import { AddEditUser, toast } from "@simplishelf/opscards";
import { userFormTestData } from "../data/userFormTestData";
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
